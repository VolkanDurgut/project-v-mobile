'use strict'
const assert=require('node:assert/strict')
const {mock}=require('node:test')
let network=0
for(const [target,key] of [[globalThis,'fetch'],[require('node:net').Socket.prototype,'connect']]){
  mock.method(target,key,()=>{network++;throw Error('NETWORK_DISABLED')})
}
const {createJobService}=require('./job-service.cjs')
const {fakeFashn,runNext}=require('./demo-worker.cjs')
async function scenario(mode){
  const db=createJobService(':memory:')
  try{
    const portrait=mode==='portrait'
    const looks=portrait?[]:['sim_a','sim_b','sim_c','sim_d','sim_e']
    const input={requestId:'r',template:portrait?4:2,face:'sim_face',looks}
    const {id}=db.create('test',input)
    const provider=fakeFashn({failAt:mode==='error'?3:0,rejectAt:mode==='reject'?2:0,
      stallAt:['abort','timeout'].includes(mode)?1:0})
    const ac=new AbortController()
    await assert.rejects(runNext(db),/PROVIDER_REQUIRED/)
    const work=runNext(db,provider,{signal:ac.signal,timeoutMs:mode==='timeout'?15:5000})
    if(mode==='abort')ac.abort()
    const result=await work
    const stages=db.report(id).map(x=>x.state)
    assert.equal(db.get('test',id).status,result.status)
    assert.equal(provider.calls[0].reference,'sim_face')
    if(mode==='success'||portrait){
      assert.equal(result.status,'awaiting_approval')
      assert.equal(db.wallet('test').held,40)
      assert.equal(provider.calls[0].model,portrait?'demo-portrait':'product-to-model')
      assert.equal(result.frames.length,portrait?1:5)
      if(!portrait){
        assert.deepEqual(provider.calls.map(c=>c.product),looks)
        for(const c of provider.calls.slice(1)){
          assert.equal(c.model,'tryon-max')
          assert.equal(c.reference,result.frames[0])
        }
      }
      assert.ok(db.decide('test',id,portrait?'cancelled':'completed'))
      assert.equal(db.wallet('test').available,portrait?100:60)
    }else{
      const [reason,n]=({error:['provider_error',3],reject:['rejected',2],abort:['cancelled',1],timeout:['timeout',1]})[mode]
      assert.equal(result.reason,reason)
      assert.equal(result.status,mode==='abort'?'cancelled':'failed')
      assert.equal(provider.calls.length,n)
      assert.deepEqual(stages,looks.map((_,i)=>i<n-1?'completed':i===n-1?'uncertain':'released'))
      assert.equal(db.wallet('test').available,100)
      assert.deepEqual(db.wallet('test').history.map(x=>x.kind),['hold','refund'])
    }
    assert.equal(db.create('test',input).id,id)
    assert.equal(await runNext(db,provider),null)
  }finally{db.close()}
}
async function test(){
  for(const mode of ['success','portrait','error','reject','timeout','abort'])await scenario(mode)
  assert.equal(network,0)
  console.log('PASS 040-E offline: fixed reference, portrait, stage 3 stop, rejection, timeout, abort, refund, replay')
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>mock.restoreAll())
