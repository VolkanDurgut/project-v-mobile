// Run with node test.cjs. The temporary profile never uses personal browser data.
const fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path'),os=require('node:os')
const {pathToFileURL}=require('node:url')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const compact=process.argv.includes('--compact')
const page=read('index.html').replace("default-src 'none';","default-src 'none'; connect-src blob:;").replace('<script>','<script>window.onerror=(m,f,l)=>console.error("CHECK",m,l);window.onunhandledrejection=e=>console.error("CHECK",e.reason.stack)</script><script>')
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'project-v-'))
const testFile=path.join(temp,'test.html')
fs.writeFileSync(testFile,page.replace('</html>',()=>`<script>function report(x){console.error('CHECK',x)};(async()=>{try{${read(compact?'compact-test.js':'scenario.js')}}catch(e){report(String(e))}})()</script></html>`))
const exe=process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
if(compact||process.argv.includes('--pilot')){
 const app=require('./pilot.cjs').server()
 const handle=app.listeners('request')[0]
 app.removeListener('request',handle)
 let requests=0
 app.on('request',(req,res)=>{
  if(compact&&req.url==='/frame'){
   res.setHeader('Content-Type','text/html; charset=utf-8')
   return res.end('<!doctype html><body style="margin:0"><iframe style="border:0" width="320" height="568" src="/test.html"></iframe>')
  }
  if(req.url==='/test.html'){
   res.setHeader('Content-Type','text/html; charset=utf-8')
   return res.end(fs.readFileSync(testFile,'utf8').replace('<html lang="tr">','<html lang="tr" data-pilot="demo">').replace('connect-src blob:',"connect-src 'self' blob:"))
  }
  if(req.url==='/preview')requests++
  return handle(req,res)
 })
 app.listen(0,'127.0.0.1',()=>launch('http://127.0.0.1:'+app.address().port+(compact?'/frame':'/test.html'),()=>{
  console.log('Pilot requests',requests)
  if(compact?requests<2||requests>3:requests<3||requests>4)process.exitCode=1
  app.close()
 }))
}else launch(pathToFileURL(testFile).href,()=>{})
function launch(address,done){
const child=cp.spawn(exe,['--headless','--disable-features=msEdgeFirstRunExperience','--no-default-browser-check','--window-size=390,844','--disable-gpu','--enable-logging=stderr','--no-first-run','--user-data-dir='+path.join(temp,'profile'),process.argv.includes('--app')?'--app='+address:address],{stdio:['ignore','ignore','pipe']})
process.exitCode=1
const timeout=setTimeout(()=>{console.error('Timeout');child.kill()},40000)
child.stderr.on('data',buf=>{for(const line of buf.toString().split('\n')){
 if(!line.includes('CONSOLE')||(!line.includes('test.html')&&!line.includes('CHECK')))continue
 console.log(line.slice(0,240))
 if(line.includes('CHECK')){process.exitCode=line.includes('CHECK PASS')?0:1;child.kill()}
}})
child.on('exit',()=>{clearTimeout(timeout);done()})
}
