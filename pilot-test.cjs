const {server,generate}=require('./pilot.cjs'),assert=require('node:assert/strict')
const pic='data:image/jpeg;base64,YQ==',other='data:image/jpeg;base64,Yg==',result='data:image/jpeg;base64,Yw=='
async function main(){
let posts=0,status=0
const call=async(url,opt)=>{
 if(opt.method==='POST'){posts++;return Response.json({id:'test'})}
 status++
 if(status===1)throw Error('offline')
 return Response.json(status===2?{status:'processing'}:{status:'completed',output:[pic]})
}
assert.equal(await generate({},'fake',call,async()=>{}),pic);assert.equal(posts,1);assert.equal(status,3)
await assert.rejects(generate({},'fake',async(u,o)=>Response.json(o.method==='POST'?{id:'x'}:{status:'failed'}),async()=>{}))
for(let live of [false,true]){
 let tasks=[]
 let s=server(live?'fake':'',async task=>{tasks.push(task);return result},{file:':memory:',daily:300,perRequest:200,rates:{'product-to-model':100,'tryon-max':200}})
 await new Promise(r=>s.listen(0,'127.0.0.1',r))
 try{
 const origin='http://127.0.0.1:'+s.address().port
 const html=await(await fetch(origin)).text()
 assert(html.includes('Kombin testi')&&!html.includes('LIVE_FLAG'))
 if(!live)assert(html.includes('data-pilot="demo"')&&html.includes("connect-src 'self'"))
 const body={id:crypto.randomUUID(),face:pic,product:pic,secondProduct:other,consent:true,live}
 const post=(x={},from=origin)=>fetch(origin+'/preview',{method:'POST',headers:{'Content-Type':'application/json',origin:from},body:JSON.stringify({...body,...x})})
 assert.equal((await post({consent:false})).status,400)
 assert.equal((await post({live:!live})).status,400)
 assert.equal((await post({},'https://example.com')).status,403)
 assert.equal((await post({product:'invalid'})).status,400)
 assert.equal((await post({secondProduct:undefined})).status,400)
 const pair=await post()
 assert.equal(pair.status,200)
 assert.deepEqual(await pair.json(),{first:live?result:pic,src:live?result:other,live})
 if(live){
  assert.equal(tasks[1].inputs.model_image,result)
  assert.equal(tasks[1].inputs.product_image,other)
 }
 assert.equal((await post()).status,409)
 assert.equal((await post({id:crypto.randomUUID(),base:pic,face:null})).status,400)
 assert.deepEqual(tasks.map(x=>x.model_name),live?['product-to-model','tryon-max']:[])
 }finally{s.close()}
}
await require('./sequence-test.cjs')()
await require('./budget-test.cjs')()
console.log('PASS provider, demo, simulated live')
}
main().catch(e=>{console.error(e);process.exitCode=1})

