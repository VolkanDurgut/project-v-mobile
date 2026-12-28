'use strict'
const assert=require('node:assert/strict')
const db=require('./job-service.cjs').createJobService(':memory:')
const api=require('./local-demo.cjs').localDemo(db,{delay:5})
const {connect,privateIp}=require('./mobile/sync')
async function test(){
  const base=await api.listen(0,false)
  const code=base.slice(7)+':'+api.session('tester')
  for(const ip of ['0.0.0.0','192.168.1.256','8.8.8.8','010.0.0.1'])assert.ok(!privateIp(ip))
  assert.ok(privateIp('192.168.1.124'))
  assert.throws(()=>connect('bad'))
  let lost=true
  const client=connect(code,async(url,options)=>{
    const response=await fetch(url,options)
    if(lost){lost=false;await response.text();throw Error('OFFLINE')}
    return response
  })
  await assert.rejects(client.submit(0,2),/OFFLINE/)
  assert.equal(client.pending(),true)
  const job=await client.submit(0,2)
  assert.equal((await client.sync()).jobs.length,1)
  await api.tick()
  const state=await client.sync()
  assert.equal(state.wallet.held,40)
  assert.equal(state.jobs[0].frames.length,2)
  await client.decide(job.id,'approve')
  const again=connect(code)
  assert.equal((await again.sync()).wallet.available,60)
  const second=await again.submit(3,1)
  await again.decide(second.id,'cancel')
  assert.equal((await again.sync()).jobs[0].status,'cancelled')
  console.log('PASS sync: lost response, retry, single charge, reconnect and owner history')
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await api.close();db.close()})
