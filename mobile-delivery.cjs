'use strict'
const {rehearse}=require('./spin-queue.cjs')
const fs=require('node:fs'),path=require('node:path')
async function prepare(db,account,job){
  if(job.status==='motion'&&db.motion.ready(account,job.id))return true
  if(job.model!=='Standard'||!db.motion.start(account,job.id))return false
  try{
    let n=0
    await rehearse(db,account,job.id,async(method,url)=>{
      if(method==='POST')return {request_id:job.id+'_'+(++n)}
      if(url.endsWith('/status'))return {status:'COMPLETED'}
      return {video:{url:'https://demo.invalid/clip'+n+'.mp4'}}
    })
    const file=fs.readFileSync(path.join(__dirname,'mobile','clips','outfit.mp4'))
    if(!db.motion.stageVideo(account,job.id,file))throw Error('INVALID_DEMO')
    return true
  }catch(e){db.motion.fail(account,job.id);throw e}
}
function stream(req,res,bytes){
  const size=bytes.length,range=req.headers.range
  let start=0,end=size-1
  if(range){
    const m=/^bytes=(\d*)-(\d*)$/.exec(range)
    if(m&&m[1]){
      start=Number(m[1])
      if(m[2])end=Math.min(end,Number(m[2]))
    }else if(m&&m[2])start=Math.max(0,size-Number(m[2]))
    else start=size
    if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end()}
    res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
  }
  res.writeHead(range?206:200,{'Content-Type':'video/mp4','Cache-Control':'no-store',
    'Accept-Ranges':'bytes','Content-Length':end-start+1})
  res.end(req.method==='HEAD'?undefined:bytes.subarray(start,end+1))
}
module.exports={prepare,stream}
