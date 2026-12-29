const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
async function generate(task,key,call=fetch,wait=sleep,tracking={}){
 const url='https://api.fashn.ai/v1/', headers={Authorization:'Bearer '+key,'Content-Type':'application/json'}
 async function request(endpoint,body){
  const res=await call(url+endpoint,{headers,method:body?'POST':'GET',body:body&&JSON.stringify(body),signal:AbortSignal.timeout(30000),redirect:'error'})
  if(!res.ok)throw Error('HTTP '+res.status)
  return res.json()
 }
 const resume=Object.hasOwn(tracking,'id')
 const id=resume?tracking.id:(await request('run',task)).id
 if(typeof id!=='string'||!/^[-a-zA-Z0-9_]{1,150}$/.test(id))throw Error('ID')
 if(!resume)tracking.record?.(id)
 for(let i=0;i<80;i++){
  await wait(2500)
  let data
  try{data=await request('status/'+encodeURIComponent(id))}
  catch(e){if(i<2)continue;throw e}
  if(data.status==='completed'&&!data.error&&Array.isArray(data.output)&&data.output.length===1&&image(data.output[0]))return data.output[0]
  if(!['starting','processing','in_queue','queued','pending'].includes(data.status))throw Error('result')
 }
 throw Error('timeout')
}
function image(x){return typeof x==='string'&&x.length<16000000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/i.test(x)}
function task(face,base,product){
 const inputs={product_image:product,return_base64:true,resolution:'1k',generation_mode:'balanced'}
 return base?{model_name:'tryon-max',inputs:{...inputs,model_image:base}}:
 {model_name:'product-to-model',inputs:{...inputs,face_reference:face,num_images:1,aspect_ratio:'9:16',prompt:'Full length portrait of an adult, shoes visible, neutral studio, relaxed standing pose, arms at sides, match entire outfit.'}}
}
function limits24(policy={},file=':memory:',now=()=>new Date(),shared=null){
 const {daily=0,perRequest=0,perJob=daily,parallel=1,rates={}}=policy
 const prices=new Map(Object.entries(rates))
 if(![daily,perRequest,perJob,parallel,...prices.values()].every(x=>Number.isSafeInteger(x)&&x>=0)||!parallel)throw Error('Invalid pilot limits')
 const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'})
 const db=shared||new (require('node:sqlite').DatabaseSync)(file)
 db.exec("CREATE TABLE IF NOT EXISTS requests(id TEXT PRIMARY KEY, day TEXT NOT NULL, amount INTEGER NOT NULL, active INTEGER NOT NULL); CREATE INDEX IF NOT EXISTS request_day ON requests(day)")
 db.exec("CREATE TABLE IF NOT EXISTS stages(job TEXT NOT NULL, position INTEGER NOT NULL, model TEXT NOT NULL, cents INTEGER NOT NULL, state TEXT NOT NULL, PRIMARY KEY(job,position))")
 function reserve(id,model){
  const stages=Array.isArray(model)?model:[model]
  if(!stages.length||!daily||!perJob||!perRequest)return [403,'disabled']
  let amount=0
  for(const stage of stages){
   const rate=prices.get(stage)
   if(!rate)return [403,'disabled']
   if(rate>perRequest)return [403,'request_limit']
   if(rate>perJob-amount)return [403,'job_limit']
   amount+=rate
  }
  const own=!db.isTransaction
  if(own)db.exec('BEGIN IMMEDIATE')
  try{
   const date=day.format(now())
   if(db.prepare('SELECT 1 FROM requests WHERE id=?').get(id))return [409,'duplicate']
   if(db.prepare('SELECT count(*) AS n FROM requests WHERE active=1').get().n>=parallel)return [429,'busy']
   const spent=db.prepare('SELECT coalesce(sum(amount),0) AS n FROM requests WHERE day=?').get(date).n
   if(amount>daily-spent)return [429,'daily_limit']
   db.prepare('INSERT INTO requests VALUES (?,?,?,1)').run(id,date,amount)
   const insert=db.prepare("INSERT INTO stages VALUES (?,?,?,?,'reserved')")
   stages.forEach((name,i)=>insert.run(id,i+1,name,prices.get(name)))
   if(own)db.exec('COMMIT')
   return null
  }finally{if(own&&db.isTransaction)db.exec('ROLLBACK')}
 }
 function transition(id,n,from,to){
  const change=db.prepare("UPDATE stages SET state=? WHERE job=? AND position=? AND state=? AND NOT EXISTS (SELECT 1 FROM stages WHERE job=? AND position<? AND state!='completed') AND EXISTS (SELECT 1 FROM requests WHERE id=? AND active=1)")
  if(change.run(to,id,n,from,id,n,id).changes!==1)throw Error('Invalid stage transition')
 }
 function finish(id){
  const own=!db.isTransaction
  if(own)db.exec('BEGIN IMMEDIATE')
  try{
   const active=db.prepare('SELECT active FROM requests WHERE id=?').get(id)
   if(!active?.active)return false
   const release=db.prepare("SELECT coalesce(sum(cents),0) AS n FROM stages WHERE job=? AND state='reserved'").get(id).n
   db.prepare("UPDATE stages SET state=CASE state WHEN 'reserved' THEN 'released' WHEN 'started' THEN 'uncertain' ELSE state END WHERE job=?").run(id)
   db.prepare('UPDATE requests SET active=0,amount=amount-? WHERE id=?').run(release,id)
   if(own)db.exec('COMMIT')
   return true
  }finally{if(own&&db.isTransaction)db.exec('ROLLBACK')}
 }
 return {reserve,finish,start:(id,n)=>transition(id,n,'reserved','started'),
  complete:(id,n)=>transition(id,n,'started','completed'),
  report:id=>db.prepare('SELECT position,model,cents,state FROM stages WHERE job=? ORDER BY position').all(id),
  close:()=>{if(!shared)db.close()}}
}
function server(key='',run=generate,policy={}){
 const guard=key?limits24(policy,policy.file||path.join(__dirname,'pilot-budget.sqlite')):null
 const ids=new Set()
 const app=http.createServer(async(req,res)=>{
 const host='127.0.0.1:'+req.socket.localPort
 function send(status,data){res.writeHead(status,{'Content-Type':typeof data==='string'?'text/html; charset=utf-8':'application/json','Cache-Control':'no-store','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff'});res.end(typeof data==='string'?data:JSON.stringify(data))}
 if(req.headers.host!==host)return send(403,{})
 if(req.method==='GET'&&req.url==='/'){
 if(key)return send(200,'Kombin testi')
 const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
 return send(200,html.replace('<html lang="tr">','<html lang="tr" data-pilot="demo">').replace("default-src 'none';","default-src 'none'; connect-src 'self';"))
 }
 if(req.url!=='/preview'||req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return send(403,{})
 let data
 try{let body='',size=0;for await(const b of req){size+=b.length;if(size>26000000)return send(413,{});body+=b}data=JSON.parse(body)}catch{return send(400,{})}
 const {id,face,base,product,secondProduct,consent,live}=data||{}
 const legacy=data?.products===undefined
 const products=legacy?[product,secondProduct]:data.products
 if(!Array.isArray(products)||products.length<1||products.length>5||!products.every(image)||(!legacy&&(product!==undefined||secondProduct!==undefined)))return send(400,{})
 const respond=outputs=>send(200,legacy?{first:outputs[0],src:outputs[1],live}:{outputs,live})
 if(typeof id!=='string'||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id)||!image(face)||base!==undefined||live!==!!key||consent!==true)return send(400,{})
 if(!guard){
  if(ids.has(id))return send(409,{error:'duplicate'})
  ids.add(id)
  return respond(products)
 }
 // No verified server-side sale or live budget. Never trust a client quote.
 if(run===generate)return send(403,{error:'live_budget_zero'})
 const models=products.map((_,i)=>i?'tryon-max':'product-to-model')
 try{
  const denied=guard.reserve(id,models)
  if(denied)return send(denied[0],{error:denied[1]})
 }catch{return send(503,{error:'budget_unavailable'})}
 try{
  const outputs=[]
  for(const [i,item] of products.entries()){
   if(res.destroyed)return
   const job=task(i?null:face,outputs[0],item)
   if(job.model_name!==models[i])throw Error('Unexpected model')
   guard.start(id,i+1)
   const src=await run(job,key)
   if(!image(src))throw Error('Invalid result')
   guard.complete(id,i+1)
   outputs.push(src)
  }
  respond(outputs)
 }
 catch{send(502,{})}
 finally{try{guard.finish(id)}catch{console.error('Pilot reservation requires review')}}
 })
 app.once('close',()=>guard?.close())
 return app
}
module.exports={server,generate,limits24,task}
if(require.main===module&&process.argv[2]==='--report'){
 const file=path.join(__dirname,'pilot-budget.sqlite')
 if(!fs.existsSync(file))console.log('Henüz sunucu bütçe kaydı yok.')
 else{
  const db=new (require('node:sqlite').DatabaseSync)(file,{readOnly:true})
  try{
   const hasStages=db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='stages'").get()
   if(hasStages)console.table(db.prepare("SELECT day,position,model,state,count(*) AS jobs,sum(cents) AS kurus FROM stages JOIN requests ON requests.id=stages.job GROUP BY day,position,model,state ORDER BY day DESC,position").all())
   console.table(db.prepare('SELECT day,sum(amount) AS retainedKurus,sum(active) AS active FROM requests GROUP BY day ORDER BY day DESC').all())
  }finally{db.close()}
 }
}else if(require.main===module){
 const demo=server()
 demo.listen(4187,'127.0.0.1',()=>console.log('Project V demo http://127.0.0.1:4187/'))
}
