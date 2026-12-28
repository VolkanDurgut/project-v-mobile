const {server,limits24}=require('./pilot.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
module.exports=async function(){
 const file=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'pv-limits-')),'test.sqlite')
 const policy={file,daily:200,perRequest:100,parallel:1,rates:{'product-to-model':100,'tryon-max':101}}
 const zero=limits24()
 assert.equal(zero.reserve('a','missing')[1],'disabled');zero.close()
 assert.throws(()=>limits24({daily:-1}))
 let clock=new Date('2026-12-28T20:59:59Z')
 const open=()=>limits24(policy,file,()=>clock)
 const a=open(),b=open()
 assert.equal(a.reserve('x','tryon-max')[1],'request_limit')
 assert.equal(a.reserve('x','product-to-model'),null)
 assert.equal(b.reserve('x','product-to-model')[1],'duplicate')
 assert.equal(b.reserve('y','product-to-model')[1],'busy')
 a.finish('x');a.close()
 assert.equal(b.reserve('y','product-to-model'),null)
 b.finish('y');b.close()
 const c=open()
 assert.equal(c.reserve('z','product-to-model')[1],'daily_limit')
 clock=new Date('2026-12-28T21:00:00Z')
 assert.equal(c.reserve('x','product-to-model')[1],'duplicate')
 assert.equal(c.reserve('z','product-to-model'),null)
 c.finish('z');c.close()
 const pic='data:image/jpeg;base64,YQ=='
 let calls=0,release,started
 const ready=new Promise(r=>started=r)
 const s=server('fake',async()=>{
  calls++
  if(calls===1){started();await new Promise(r=>release=r);return pic}
  throw Error('unknown cost')
 },{...policy,file:':memory:'})
 await new Promise(r=>s.listen(0,'127.0.0.1',r))
 try{
  const origin='http://127.0.0.1:'+s.address().port
  const post=async(id,extra={})=>{
   const response=await fetch(origin+'/preview',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({id,face:pic,product:pic,live:true,consent:true,amount:0,...extra})})
   return (await response.json()).error||response.status
  }
  const id=crypto.randomUUID(),id2=crypto.randomUUID()
  assert.equal(await post(id,{face:null,base:pic}),'request_limit')
  const first=post(id);await ready
  assert.equal(await post(id),'duplicate')
  assert.equal(await post(id2),'busy')
  release();assert.equal(await first,200)
  assert.equal(await post(id2),502)
  assert.equal(await post(id2),'duplicate')
  assert.equal(await post(crypto.randomUUID()),'daily_limit')
  assert.equal(calls,2)
 }finally{release?.();s.close()}
 console.log('PASS budget, concurrency, Istanbul midnight, persistence, duplicate and failure')
}
