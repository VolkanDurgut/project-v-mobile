const {server,limits24}=require('./pilot.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
module.exports=async function(){
 const file=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'pv-sequence-')),'test.sqlite')
 const policy={file,daily:10000,perRequest:100,rates:{'product-to-model':100,'tryon-max':50}}
 const sample=i=>'data:image/png;base64,'+Buffer.from(String(i)).toString('base64')
 const face=sample('face'),products=Array.from({length:5},(_,i)=>sample(i))
 let calls=[],fail=0
 const app=server('fake',async job=>{
  calls.push(job)
  if(fail===calls.length)throw Error('synthetic failure')
  return sample('result'+calls.length)
 },policy)
 await new Promise(r=>app.listen(0,'127.0.0.1',r))
 const origin='http://127.0.0.1:'+app.address().port
 const post=(list,id=crypto.randomUUID())=>fetch(origin+'/preview',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({id,face,products:list,consent:true,live:true})})
 const ledger=limits24(policy,file)
 try{
  for(const invalid of [[],[...products,face],[face,'bad'],null])assert.equal((await post(invalid)).status,400)
  assert.equal(calls.length,0)
  for(let n=1;n<=5;n++){
   calls=[]
   const list=products.slice(0,n),id=crypto.randomUUID()
   const res=await post(list,id)
   assert.equal(res.status,200)
   assert.deepEqual((await res.json()).outputs,list.map((_,i)=>sample('result'+(i+1))))
   assert.deepEqual(calls.map(x=>x.inputs.product_image),list)
   assert.equal(calls[0].inputs.face_reference,face)
   for(const next of calls.slice(1))assert.equal(next.inputs.model_image,sample('result1'))
   assert.equal(ledger.report(id).reduce((a,x)=>a+x.cents,0),100+50*(n-1))
   assert.equal((await post(list,id)).status,409)
   assert.equal(calls.length,n)
  }
  calls=[];fail=3
  const id=crypto.randomUUID()
  assert.equal((await post(products,id)).status,502)
  assert.equal(calls.length,3)
  assert.deepEqual(ledger.report(id).map(s=>s.state),['completed','completed','uncertain','released','released'])
  console.log('PASS 1-5 ordered stages, fixed reference, limits, stop at 3')
 }finally{ledger.close();app.close()}
}
