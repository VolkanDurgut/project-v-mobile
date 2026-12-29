'use strict'
const assert=require('node:assert/strict')
const {localDemo}=require('./local-demo.cjs')
const db=require('./job-service.cjs').createJobService(':memory:')
async function test(){
 const api=localDemo(db,{limit:17,delay:60})
 const a=api.session('alice'),b=api.session('bob')
 const url=await api.listen(0,false)
 async function call(token,path,code,body){
   const r=await fetch(url+path,{method:body?'POST':'GET',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body})
   assert.equal(r.status,code,path)
   return r.json()
 }
 try{
   await call('none','/wallet',401)
   await call(a,'/jobs',413,'x'.repeat(2049))
   await call(a,'/jobs',400,'{"account":"bob"}')
   const create=id=>call(a,'/jobs',200,JSON.stringify({requestId:id,model:'Standard',amount:40,face:'sim_f',template:0,looks:['sim_a','sim_b']}))
   const path='/jobs/'+(await create('one')).id
   const work=api.tick()
   await call(b,path,404)
   await call(b,path+'/cancel',404,'{}')
   await call(a,path+'/cancel',202,'{}')
   await work
   assert.equal((await call(a,'/wallet',200)).available,100)
   const next='/jobs/'+(await create('two')).id
   await api.tick()
   assert.equal((await call(a,next,200)).status,'awaiting_approval')
   await call(b,next+'/approve',404,'{}')
   await call(a,next+'/prepare',200,'{}')
   await call(a,next+'/approve',409,'{}')
   assert.equal((await call(a,'/wallet',200)).available,60)
   assert.equal((await call(a,'/profile',200)).account,'alice')
   assert.equal((await call(a,'/jobs',200))[0].frames.length,2)
   assert.deepEqual(await call(b,'/jobs',200),[])
   await call(a,'/wallet',429)
   console.log('PASS loopback session, size, owner, cancel, refund, approval, replay and limit')
 }finally{await api.close();db.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
