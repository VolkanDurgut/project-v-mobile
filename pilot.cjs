const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
async function generate(task,key,call=fetch,wait=sleep){
 const url='https://api.fashn.ai/v1/', headers={Authorization:'Bearer '+key,'Content-Type':'application/json'}
 async function request(endpoint,body){
  const res=await call(url+endpoint,{headers,method:body?'POST':'GET',body:body&&JSON.stringify(body),signal:AbortSignal.timeout(30000),redirect:'error'})
  if(!res.ok)throw Error('HTTP '+res.status)
  return res.json()
 }
 const {id}=await request('run',task)
 if(!id)throw Error('ID')
 for(let i=0;i<80;i++){
  await wait(2500)
  let data
  try{data=await request('status/'+encodeURIComponent(id))}
  catch(e){if(i<2)continue;throw e}
  if(data.status==='completed'&&image(data.output?.[0]))return data.output[0]
  if(!['starting','processing','in_queue','queued','pending'].includes(data.status))throw Error('result')
 }
 throw Error('timeout')
}
function image(x){return typeof x==='string'&&x.length<16000000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/i.test(x)}
function task(face,base,product){
 const inputs={product_image:product,return_base64:true,resolution:'1k',generation_mode:'balanced'}
 return base?{model_name:'tryon-max',inputs:{...inputs,model_image:base}}:
 {model_name:'product-to-model',inputs:{...inputs,face_reference:face,aspect_ratio:'9:16',prompt:'Full length portrait of an adult, shoes visible, neutral studio, relaxed standing pose, arms at sides, match entire outfit.'}}
}
function server(key='',run=generate){
 let active=false
 const ids=new Set()
 return http.createServer(async(req,res)=>{
 const host='127.0.0.1:'+req.socket.localPort
 function send(status,data){res.writeHead(status,{'Content-Type':typeof data==='string'?'text/html; charset=utf-8':'application/json','Cache-Control':'no-store','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff'});res.end(typeof data==='string'?data:JSON.stringify(data))}
 if(req.headers.host!==host)return send(403,{})
 if(req.method==='GET'&&req.url==='/'){
 if(key)return send(200,'İki kombin testi')
 const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
 return send(200,html.replace('<html lang="tr">','<html lang="tr" data-pilot="demo">').replace("default-src 'none';","default-src 'none'; connect-src 'self';"))
 }
 if(req.url!=='/preview'||req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return send(403,{})
 let data
 try{let body='',size=0;for await(const b of req){size+=b.length;if(size>26000000)return send(413,{});body+=b}data=JSON.parse(body)}catch{return send(400,{})}
 const {id,face,base,product,consent,live}=data||{}
 if(!/^[a-f0-9-]{36}$/.test(id)||!image(product)||!(base?image(base)&&!face:image(face))||live!==!!key||!consent)return send(400,{})
 if(active||ids.has(id))return send(409,{})
 active=true;ids.add(id)
 try{const src=key?await run(task(face,base,product),key):product;send(200,{src,live:!!key})}
 catch{send(502,{})}finally{active=false}
 })
}
module.exports={server,generate}
if(require.main===module){
 const demo=server()
 demo.listen(4187,'127.0.0.1',()=>console.log('Project V demo http://127.0.0.1:4187/'))
}
