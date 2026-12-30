'use strict'
// Only explicitly saved copies belong to this folder. Never delete picker originals.
const limit=24
const pattern=/^(face|add)-(\d+)-([a-f0-9]{32})\.(jpg|jpeg|png|webp|heic|heif)$/i
function archive({File,Directory,Paths}){
  const dir=new Directory(Paths.document,'project-v-archive-v1')
  function list(){
    if(!dir.exists)return []
    return dir.list().flatMap(file=>{
      const match=file instanceof File&&pattern.exec(file.name)
      return match&&file.size>0?[{role:match[1],uri:file.uri,time:Number(match[2]),hash:match[3]}]:[]
    }).sort((a,b)=>b.time-a.time)
  }
  async function save(role,uri){
    const extension=/\.(jpg|jpeg|png|webp|heic|heif)$/i.exec(uri)?.[1]
    if(!['face','add'].includes(role)||!extension||!uri.startsWith('file://'))throw Error('FORMAT')
    const source=new File(uri)
    if(!source.exists||!source.size||source.size>16*1024*1024)throw Error('SIZE')
    const hash=source.md5
    if(!/^[a-f0-9]{32}$/i.test(hash))throw Error('READ')
    const items=list()
    if(items.some(x=>x.hash===hash&&x.role===role))throw Error('DUPLICATE')
    if(items.length>=limit)throw Error('FULL')
    if(!dir.exists)dir.create()
    const name=role+'-'+Date.now()+'-'+hash+'.'+extension
    const temp=new File(dir,name+'.part')
    const target=new File(dir,name)
    try{
      await source.copy(temp)
      if(temp.size!==source.size||temp.md5!==hash)throw Error('COPY')
      temp.moveSync(target)
    }catch(error){
      if(temp.exists)temp.delete()
      throw error
    }
    return target.uri
  }
  const draftFile=()=>new File(dir,'draft-v1.json')
  function forget(){const file=draftFile();if(file.exists)file.delete()}
  function load(){
    const file=draftFile()
    if(!file.exists)return null
    const {template,face,looks}=JSON.parse(file.textSync())
    const item=Number.isInteger(template)&&require('./studio').templates[template]
    if(!item||!Array.isArray(looks)||looks.length>item[2]||(face===null&&!looks.length))throw Error('INVALID')
    const items=list()
    function resolve(role,name){
      const match=items.find(x=>x.role===role&&new File(x.uri).name===name)
      if(!match)throw Error('MISSING')
      return match.uri
    }
    return {template,face:face===null?null:resolve('face',face),looks:looks.map(n=>resolve('add',n))}
  }
  async function store({custom,template,face,looks}){
    if(custom||draftFile().exists||(!face&&!looks.length))throw Error('INVALID')
    const added=[]
    async function keep(role,uri){
      const hash=new File(uri).md5
      let path=list().find(x=>x.role===role&&x.hash===hash)?.uri
      if(!path){path=await save(role,uri);added.push(path)}
      return new File(path).name
    }
    try{
      const data={template,face:face?await keep('face',face):null,looks:[]}
      for(const uri of looks)data.looks.push(await keep('add',uri))
      const file=draftFile()
      file.create()
      file.write(JSON.stringify(data))
      return load()
    }catch(error){
      forget()
      for(const uri of added)new File(uri).delete()
      throw error
    }
  }
  function remove(uri){
    if(!list().some(x=>x.uri===uri))throw Error('MISSING')
    let draft
    try{draft=load()}catch{forget()}
    if(draft&&[draft.face,...draft.looks].includes(uri))forget()
    new File(uri).delete()
  }
  function clear(){if(dir.exists)dir.delete()}
  return {list,save,remove,clear,load,store,forget}
}
module.exports={archive,limit}
