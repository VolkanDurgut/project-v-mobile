'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {teamList}=require('./mobile/team')
function mediaLibrary(root){
  function info(name){
    const stat=fs.lstatSync(path.join(root,name))
    if(!stat.isFile()||!stat.size||stat.size>50*1024**2)throw Error('INVALID_FILE')
    return stat
  }
  function read(id,internal=false){
    try{
      if(typeof id!=='string'||!/^[a-f0-9]{32}$/.test(id)||info(id+'.json').size>16384)return null
      const item=JSON.parse(fs.readFileSync(path.join(root,id+'.json'),'utf8'))
      if(item.id!==id)return null
      info(id+'.jpg')
      info(id+'.mp4')
      const {id:key,title,min,max,tokens,seconds,plan}=item
      const entry=teamList([{id:key,title,min,max,tokens,seconds}])[0]
      if(!entry||plan===undefined)return internal?null:entry||null
      if(plan?.format!==1||min!==max||min<1||!Array.isArray(plan.prompts)||plan.prompts.length!==min||
        !Array.isArray(plan.seconds)||plan.seconds.length!==min||
        plan.seconds.some(n=>!Number.isInteger(n)||n<1)||plan.seconds.reduce((a,b)=>a+b,0)!==seconds||
        !Number.isInteger(plan.cover)||plan.cover<0||plan.cover>=seconds*24||
        plan.prompts.some(p=>typeof p!=='string'||!p.trim()||Array.from(p).length>160||
          /[\x00-\x1f\x7f]/.test(p)||p.toLowerCase().replaceAll('\u0307','').includes('belirsiz')))return null
      entry.revision=require('node:crypto').createHash('sha256').update(JSON.stringify([entry,plan])).digest('hex')
      return internal?{entry,plan}:entry
    }catch{return null}
  }
  // In-memory offline queue only. Each request re-reads the published revision.
  function rehearse(id,revision){
    const snapshot=read(id,true)
    if(!snapshot||snapshot.entry.revision!==revision)return null
    const {plan}=snapshot
    let cursor=0
    const queue=plan.seconds.map((seconds,i)=>{
      const start=cursor
      cursor+=seconds*24
      return {look:i+1,prompt:plan.prompts[i],start,end:cursor}
    })
    return {id,revision,cover:plan.cover,queue}
  }
  function list(){
    if(!fs.existsSync(root))return []
    return fs.readdirSync(root).filter(n=>n.endsWith('.json')).map(n=>read(n.slice(0,-5))).filter(Boolean)
  }
  function serve(req,res){
    const m=/^\/team\/([a-f0-9]{32})\.(jpg|mp4)$/.exec(req.url)
    if(!m||!read(m[1])){res.writeHead(404);return res.end()}
    const name=m[1]+'.'+m[2],size=info(name).size
    let start=0,end=size-1
    const range=req.headers.range
    if(range){
      const parts=/^bytes=(\d+)-(\d*)$/.exec(range)
      if(parts){start=Number(parts[1]);if(parts[2])end=Math.min(end,Number(parts[2]))}
      if(!parts||start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end()}
      res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
    }
    res.writeHead(range?206:200,{'Content-Type':m[2]==='jpg'?'image/jpeg':'video/mp4',
      'Content-Length':end-start+1,'Cache-Control':'no-store','Accept-Ranges':'bytes'})
    if(req.method==='HEAD')return res.end()
    const file=fs.createReadStream(path.join(root,name),{start,end})
    res.once('close',()=>file.destroy())
    file.on('error',()=>res.destroy()).pipe(res)
  }
  return {list,serve,rehearse}
}
module.exports={mediaLibrary}
