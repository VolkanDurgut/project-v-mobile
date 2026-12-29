'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {firstTask,secondTask}=require('./spin-preview.cjs')
const {generate}=require('./pilot.cjs')
const LIVE_CREDITS=0
async function once(packet,marker,send){
  const n=packet.indexOf(10)
  if(n<1||n>512)throw Error('HEADER')
  const {key,approved}=JSON.parse(packet.subarray(0,n).toString())
  if(approved!==3||typeof key!=='string'||!/^\S{1,256}$/.test(key))throw Error('DENIED')
  const data=packet.subarray(n+1)
  return runOnce(firstTask(data),data,marker,key,send)
}
// Offline integration only. No CLI, default transport or credential lookup.
async function secondOnce(data,marker,approved,send){
  if(approved!==true||typeof send!=='function')throw Error('DENIED')
  return runOnce(secondTask(data),data,marker+'.second',null,send)
}
async function runOnce(task,data,marker,key,send){
  // Claim before POST. Even a timeout or process restart must not repeat this pilot.
  const fingerprint=require('node:crypto').createHash('sha256').update(data).digest('hex')
  let tracking
  try{
    fs.writeFileSync(marker,'reserved',{flag:'wx',mode:0o600})
    tracking={record(id){
      fs.writeFileSync(marker,JSON.stringify({fingerprint,id}),{flush:true})
      tracking.id=id
    }}
  }catch(error){
    if(error.code!=='EEXIST')throw error
    const raw=fs.readFileSync(marker,'utf8')
    if(!raw.startsWith('{'))throw error
    const saved=JSON.parse(raw)
    if(saved.fingerprint!==fingerprint||!saved.id)throw error
    tracking={id:saved.id}
  }
  const result=await send(task,key,undefined,undefined,tracking)
  // Keep the provider ID for GET-only recovery until the desktop saves the JPEG.
  if(!tracking.id||task.model_name!=='product-to-model')fs.writeFileSync(marker,'completed')
  return result
}
module.exports={once,secondOnce}
if(require.main===module){
  if(process.argv[2]==='--rehearse-second'){
    const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'pv-rehearse-'))
    const marker=path.join(dir,'check')
    secondOnce(fs.readFileSync(0),marker,true,async task=>({
      model:task.model_name,liveLimit:0,simulated:true
    })).then(result=>process.stdout.write(JSON.stringify(result)))
      .catch(()=>{process.exitCode=1})
      .finally(()=>{fs.rmSync(marker+'.second',{force:true});fs.rmdirSync(dir)})
    return
  }
  if(process.argv[2]==='--limit'){
    process.stdout.write(String(LIVE_CREDITS))
    return
  }
  if(LIVE_CREDITS!==3)process.exit(3)
  const folder=path.join(require('node:os').homedir(),'.project-v')
  fs.mkdirSync(folder,{recursive:true})
  once(fs.readFileSync(0),path.join(folder,'first-041-u.lock'),generate)
    .then(uri=>process.stdout.write(Buffer.from(uri.split(',')[1],'base64')))
    .catch(()=>{process.exitCode=1})
}
