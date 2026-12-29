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
const cwd=path.join(__dirname,'mobile')
function sameProject(root){
  try{return !!root && path.resolve(decodeURIComponent(root))===cwd}
  catch{return false}
}
async function running(ip,port){
  const host=ip+':'+port
  const get=(route,headers)=>fetch('http://'+host+route,{
    headers,redirect:'error',signal:AbortSignal.timeout(2000)})
  try{
    const status=await get('/status')
    if(!status.ok||!sameProject(status.headers.get('x-react-native-project-root'))||
       (await status.text()).trim()!=='packager-status:running')return false
    const manifest=await get('/',{'expo-platform':'ios',accept:'application/expo+json'})
    return manifest.ok&&new URL((await manifest.json()).launchAsset.url).host===host
  }catch{return false}
}
function qr(url){
  const bits=require(require.resolve('toqr',{paths:[cwd]})).toQR(url)
  const n=Math.sqrt(bits.length)
  if(!Number.isInteger(n))throw Error('QR boyutu geçersiz')
  const pixel=(x,y)=>x>=0&&y>=0&&x<n&&y<n&&bits[y*n+x]?1:0
  const rows=[]
  for(let y=-4;y<n+4;y+=2){
    let line=''
    for(let x=-4;x<n+4;x++)line+='█▄▀ '[pixel(x,y)+2*pixel(x,y+1)]
    rows.push(line)
  }
  return rows.join('\n')
}
async function start(){
  const ip=wifi(os.networkInterfaces())
  const ports=[8082,8083,8084,8085]
  const active=await Promise.all(ports.map(p=>running(ip,p)))
  const found=ports.filter((_,i)=>active[i])
  if(found.length){
    const url='exp://'+ip+':'+found.at(-1)
    console.log('Project V · Açık oturumlar '+found.join(', ')+' · '+url)
    if(!process.argv.includes('--check')){
      try{console.log(qr(url))}catch{console.log('Açık Expo penceresindeki QR kodunu kullan.')}
      console.log('Mevcut Expo penceresini açık bırak. Yeni sunucu başlatılmadı.')
    }
    return
  }
  console.log('Project V · Wi-Fi '+ip+' · 8082–8085 arasında açık Project V bulunamadı.')
  if(process.argv.includes('--check'))return
  const cli=require.resolve('expo/bin/cli',{paths:[cwd]})
  console.log('Bağlantı için aşağıdaki Expo QR kodunu ve Metro adresini kullan.')
  const result=spawnSync(process.execPath,[cli,'start','--go','--lan','--port','8082'],{
    cwd,stdio:'inherit',env:{...process.env,EXPO_NO_TELEMETRY:'1',REACT_NATIVE_PACKAGER_HOSTNAME:ip}})
  process.exitCode=result.status??1
}
module.exports={wifi,sameProject,qr}
if(require.main===module)start().catch(e=>{console.error(e.message);process.exitCode=1})
