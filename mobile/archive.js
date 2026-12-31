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
  function draftFile(id=0){
    if(!Number.isSafeInteger(id)||id<0)throw Error('INVALID')
    return new File(dir,id?'draft-'+id+'.json':'draft-v1.json')
  }
  function drafts(){
    if(!dir.exists)return []
    const items=list()
    return dir.list().flatMap(file=>{
      if(!(file instanceof File))return []
      const match=/^draft-([1-9][0-9]*)\.json$/.exec(file.name)
      const id=file.name==='draft-v1.json'?0:Number(match?.[1])
      if(!Number.isSafeInteger(id))return []
      try{return [{id,...load(id,items)}]}catch{return [{id,invalid:true}]}
    }).sort((a,b)=>b.id-a.id)
  }
  function forget(id){
    const file=draftFile(id)
    for(const entry of [new File(dir,file.name+'.bak'),new File(dir,file.name+'.part'),file]){
      if(entry.exists)entry.delete()
    }
  }
  function replace(id,data){
    const file=draftFile(id),backup=new File(dir,file.name+'.bak')
    const temp=new File(dir,file.name+'.part')
    const previous=file.textSync(),next=JSON.stringify(data)
    if(temp.exists)temp.delete()
    temp.create()
    temp.writeSync(previous)
    if(temp.textSync()!==previous)throw Error('WRITE')
    temp.moveSync(backup)
    file.writeSync(next)
    if(file.textSync()!==next)throw Error('WRITE')
    backup.delete()
  }
  function rename(id,value){
    const name=value.trim()
    if(!name||name.length>40||!load(id))throw Error('INVALID')
    replace(id,{...JSON.parse(draftFile(id).textSync()),name})
  }
  function load(id,items=list()){
    const file=draftFile(id)
    if(!file.exists)return null
    const backup=new File(dir,file.name+'.bak')
    if(backup.exists){
      const previous=backup.textSync()
      if(file.textSync()!==previous)file.writeSync(previous)
      if(file.textSync()!==previous)throw Error('WRITE')
      backup.delete()
    }
    const {template,face,looks,name}=JSON.parse(file.textSync())
    if(name!==undefined&&(typeof name!=='string'||!name.trim()||name.length>40))throw Error('INVALID')
    const item=Number.isInteger(template)&&require('./studio').templates[template]
    if(!item||!Array.isArray(looks)||looks.length>item[2]||(face===null&&!looks.length))throw Error('INVALID')
    function resolve(role,name){
      const match=items.find(x=>x.role===role&&new File(x.uri).name===name)
      if(!match)throw Error('MISSING')
      return match.uri
    }
    return {...(name?{name}:{}),template,face:face===null?null:resolve('face',face),looks:looks.map(n=>resolve('add',n))}
  }
  async function addDraft(state){
    let id=Date.now()
    while(draftFile(id).exists)id++
    await store(state,id)
    return id
  }
  async function store({custom,template,face,looks},id=0,editing=false){
    const old=editing?load(id):null
    const item=Number.isInteger(template)&&require('./studio').templates[template]
    if(custom||!item||looks.length>item[2]||(editing?!old:draftFile(id).exists)||(!face&&!looks.length))throw Error('INVALID')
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
      if(editing){
        replace(id,{...data,name:old.name})
        return
      }
      const file=draftFile(id)
      file.create()
      file.writeSync(JSON.stringify(data))
      return load(id)
    }catch(error){
      if(!editing)forget(id)
      for(const uri of added)new File(uri).delete()
      throw error
    }
  }
  function remove(uri){
    if(!list().some(x=>x.uri===uri))throw Error('MISSING')
    for(const draft of drafts()){
      if(!draft.invalid&&[draft.face,...draft.looks].includes(uri))forget(draft.id)
    }
    new File(uri).delete()
  }
  function clear(){if(dir.exists)dir.delete()}
  return {list,save,remove,clear,load,store,forget,drafts,addDraft,rename,updateDraft:(id,state)=>store(state,id,true)}
}
module.exports={archive,limit}
