// Run with node test.cjs. The temporary profile never uses personal browser data.
const fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path'),os=require('node:os')
const {pathToFileURL}=require('node:url')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const page=read('index.html').replace("default-src 'none';","default-src 'none'; connect-src blob:;").replace('<script>','<script>window.onerror=(m,f,l)=>console.error("CHECK",m,l);window.onunhandledrejection=e=>console.error("CHECK",e.reason.stack)</script><script>')
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'project-v-'))
const testFile=path.join(temp,'test.html')
fs.writeFileSync(testFile,page.replace('</html>',()=>`<script>function report(x){console.error('CHECK',x)};(async()=>{try{${read('scenario.js')}}catch(e){report(e.stack)}})()</script></html>`))
const exe=process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const address=pathToFileURL(testFile).href
const child=cp.spawn(exe,['--headless','--disable-features=msEdgeFirstRunExperience','--no-default-browser-check','--window-size=390,844','--disable-gpu','--enable-logging=stderr','--no-first-run','--user-data-dir='+path.join(temp,'profile'),process.argv.includes('--app')?'--app='+address:address],{stdio:['ignore','ignore','pipe']})
process.exitCode=1
const timeout=setTimeout(()=>{console.error('Timeout');child.kill()},40000)
child.stderr.on('data',buf=>{for(const line of buf.toString().split('\n')){
 if(!line.includes('CONSOLE')||!line.includes('test.html'))continue
 console.log(line.slice(0,240))
 if(line.includes('CHECK')){process.exitCode=line.includes('CHECK PASS')?0:1;child.kill()}
}})
child.on('exit',()=>clearTimeout(timeout))
