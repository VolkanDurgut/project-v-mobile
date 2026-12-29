'use strict'
const os=require('node:os')
const path=require('node:path')
const {spawnSync}=require('node:child_process')
function wifi(networks){
  const ips=Object.entries(networks).filter(([name])=>/^wi-?fi(?: \d+)?$/i.test(name))
    .flatMap(([,list])=>list.filter(x=>x.family==='IPv4'&&!x.internal&&
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address)).map(x=>x.address))
  if(ips.length!==1)throw Error('Tek bir Wi-Fi IPv4 adresi bulunamadı. Wi-Fi bağlantını kontrol et.')
  return ips[0]
}
module.exports={wifi}
if(require.main===module){
  try{
    const ip=wifi(os.networkInterfaces())
    const cwd=path.join(__dirname,'mobile')
    const cli=require.resolve('expo/bin/cli',{paths:[cwd]})
    console.log('Project V · exp://'+ip+':8082 · http://'+ip+':8082/status')
    if(!process.argv.includes('--check')){
      const result=spawnSync(process.execPath,[cli,'start','--go','--lan','--port','8082'],{
        cwd,stdio:'inherit',env:{...process.env,EXPO_NO_TELEMETRY:'1',REACT_NATIVE_PACKAGER_HOSTNAME:ip}})
      process.exitCode=result.status??1
    }
  }catch(e){console.error(e.message);process.exitCode=1}
}
