'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {firstTask}=require('./spin-preview.cjs')
const {generate}=require('./pilot.cjs')
const LIVE_CREDITS=0
async function once(packet,marker,send){
  const n=packet.indexOf(10)
  if(n<1||n>512)throw Error('HEADER')
  const {key,approved}=JSON.parse(packet.subarray(0,n).toString())
  if(approved!==3||typeof key!=='string'||!/^\S{1,256}$/.test(key))throw Error('DENIED')
  const task=firstTask(packet.subarray(n+1))
  // Claim before POST. Even a timeout or process restart must not repeat this pilot.
  fs.writeFileSync(marker,'reserved',{flag:'wx',mode:0o600})
  const result=await send(task,key)
  fs.writeFileSync(marker,'completed')
  return result
}
module.exports={once}
if(require.main===module){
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
