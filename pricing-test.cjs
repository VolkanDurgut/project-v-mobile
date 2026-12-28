const assert=require('node:assert/strict')
const {quote,margin,netRate}=require('./pricing.cjs')
const {server}=require('./pilot.cjs')
assert.equal(quote(2,8,'Standard').cost,864)
assert.equal(quote(2,8,'Pro').cost,1200)
assert.equal(quote(4,8,'Standard').blocks,4)
assert.equal(quote(4,8,'Standard',false).blocks,2)
assert.throws(()=>quote(0,8,'Pro'))
assert.throws(()=>netRate({tokens:40,tl:99},15,NaN))
assert.equal(netRate({tokens:240,tl:499},30,50),29)
assert.equal(margin(864,40,29).eligible,true)
assert.equal(margin(864,39,29).eligible,false)
assert.equal(margin(1548,100,35).eligible,false)
async function check(){
 const request=global.fetch
 let calls=0
 global.fetch=async()=>{calls++;throw Error('no network')}
 const app=server('fake',undefined,{file:':memory:',daily:300,perRequest:200,rates:{'product-to-model':100,'tryon-max':200}})
 await new Promise(r=>app.listen(0,'127.0.0.1',r))
 try{
   const origin='http://127.0.0.1:'+app.address().port
   const face='data:image/jpeg;base64,YQ=='
   const res=await request(origin+'/preview',{method:'POST',headers:{origin,'content-type':'application/json'},
     body:JSON.stringify({face,products:[face],id:crypto.randomUUID(),live:true,consent:true,eligible:true,net:999})})
   assert.equal(res.status,403)
   assert.equal((await res.json()).error,'live_budget_zero')
   assert.equal(calls,0)
   console.log('PASS pricing, store fees, multi-clip, cap, pilot zero budget')
 }finally{global.fetch=request;app.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
