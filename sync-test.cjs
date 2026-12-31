'use strict'
const assert=require('node:assert/strict')
const db=require('./job-service.cjs').createJobService(':memory:')
const api=require('./local-demo.cjs').localDemo(db,{delay:5})
const {connect,privateIp}=require('./mobile/sync')
async function test(){
  const {jobSummary}=require('./mobile/sync')
  const running={template:0,status:'running',frames:['sim_1'],looks:['a','b']}
  assert.equal(jobSummary([]),null)
  assert.equal(jobSummary([{...running,status:'completed'}]),null)
  assert.equal(jobSummary([running]),'Outfit Spin · İşleniyor · 1/2 kare')
  assert.equal(jobSummary([{...running,status:'queued'}]),'Outfit Spin · Sırada')
  assert.equal(jobSummary([running,{...running,template:3,status:'motion'}]),
    'Luxury Walk · Örnek video teslim bekliyor · 2 aktif iş')
  assert.throws(()=>jobSummary(null),/DATA/)
  const queue=require('./mobile/sync').resultQueue()
  const jobs=['first','second','cancel'].map(id=>({...running,id}))
  queue.observe(jobs)
  const done=jobs.map(j=>({...j,status:j.id==='cancel'?'cancelled':'completed'}))
  queue.observe(done)
  queue.observe(done)
  assert.deepEqual(queue.peek(),{id:'first',template:0,hasVideo:false})
  queue.dismiss('first')
  assert.equal(queue.peek().id,'second')
  queue.dismiss('second')
  queue.observe(done)
  assert.equal(queue.peek(),undefined)
  const base=await api.listen(0,false)
  const code=base.slice(7)+':'+api.session('tester')
  for(const ip of ['0.0.0.0','192.168.1.256','8.8.8.8','010.0.0.1'])assert.ok(!privateIp(ip))
  assert.ok(privateIp('192.168.1.124'))
  assert.throws(()=>connect('bad'))
  const reset=Object.assign(new TypeError('reset'),{cause:{code:'ECONNRESET'}})
  let calls=0
  const recover=connect(code,async(url,options)=>{
    if(++calls===1)throw reset
    return fetch(url,options)
  })
  assert.equal((await recover.sync()).jobs.length,0)
  assert.equal(calls,2)
  calls=0
  const broken=connect(code,async()=>{calls++;throw reset})
  await assert.rejects(broken.sync(),/reset/)
  assert.equal(calls,2)
  await assert.rejects(broken.submit(0,2,{}),/reset/)
  await assert.rejects(broken.decide('x','receipt'),/reset/)
  assert.equal(calls,4)
  const denied=connect(code,async()=>{calls++;return {ok:false,status:401}})
  await assert.rejects(denied.sync(),/401/)
  assert.equal(calls,5)
  console.log('PASS 042-B38 one reset retry on sync only, no POST or 401 retry')
  let posts=0,accepted=null
  const offline=connect(code,async(url,options)=>{
    if(options.method==='POST'){
      posts++
      accepted={...JSON.parse(options.body),id:'demo-id'}
      throw reset
    }
    return {ok:true,json:async()=>({wallet:{held:40},jobs:accepted?[accepted]:[]})}
  })
  await assert.rejects(offline.submit(0,2,{model:'Standard',amount:40}),/reset/)
  const original=accepted
  accepted={...original,requestId:'other'}
  await offline.sync()
  assert.ok(offline.pending())
  accepted=original
  assert.equal((await offline.sync()).jobs[0].id,'demo-id')
  assert.equal(offline.pending(),false)
  await assert.rejects(offline.submit(),/NO_PENDING/)
  assert.equal(posts,1)
  console.log('PASS 043-W lost response reconciled by request ID without second POST')
  let lost=true
  const client=connect(code,async(url,options)=>{
    const response=await fetch(url,options)
    if(lost){lost=false;await response.text();throw Error('OFFLINE')}
    return response
  })
  await assert.rejects(client.submit(0,2,{model:'Standard',amount:40}),/OFFLINE/)
  assert.equal(client.pending(),true)
  const job=await client.submit(0,2,{model:'Standard',amount:40})
  assert.equal((await client.sync()).jobs.length,1)
  await api.tick()
  const state=await client.sync()
  assert.equal(state.wallet.held,40)
  assert.equal(state.jobs[0].frames.length,2)
  await assert.rejects(client.decide(job.id,'approve'),/409/)
  await client.decide(job.id,'prepare')
  assert.ok((await client.sync()).jobs[0].hasVideo)
  const {uri,headers}=client.video(job.id)
  assert.equal((await fetch(uri)).status,401)
  const other=connect(base.slice(7)+':'+api.session('other'))
  assert.equal((await fetch(uri,{headers:other.video(job.id).headers})).status,404)
  assert.equal((await fetch(uri,{method:'HEAD',headers})).status,200)
  assert.equal((await fetch(uri,{headers:{...headers,Range:'bytes=999999999-'}})).status,416)
  await assert.rejects(client.decide(job.id,'receipt'),/409/)
  const part=await fetch(uri,{headers:{...headers,Range:'bytes=0-15'}})
  assert.equal(part.status,206)
  assert.equal(Buffer.from(await part.arrayBuffer()).toString('ascii',4,8),'ftyp')
  const full=await fetch(uri,{headers})
  assert.ok(Buffer.from(await full.arrayBuffer()).equals(require('node:fs').readFileSync(__dirname+'/mobile/clips/outfit.mp4')))
  assert.equal((await client.sync()).wallet.spent,0)
  lost=true
  await assert.rejects(client.decide(job.id,'receipt'),/OFFLINE/)
  await client.decide(job.id,'receipt')
  assert.equal((await client.sync()).wallet.spent,40)
  assert.equal((await fetch(uri,{headers,method:'HEAD'})).status,200)
  assert.deepEqual(client.results.peek(),{id:job.id,template:0,hasVideo:true})
  client.results.dismiss(job.id)
  assert.equal((await client.sync()).wallet.spent,40)
  assert.equal(client.results.peek(),undefined)
  console.log('PASS 043-Z completed results, correct MP4, cancellation and no duplicate')
  console.log('PASS 041-M owner MP4, byte ranges, explicit receipt and replay')
  const again=connect(code)
  assert.equal((await again.sync()).wallet.available,60)
  assert.equal(again.results.peek(),undefined)
  const second=await again.submit(3,1,{model:'Standard',amount:36})
  await again.decide(second.id,'cancel')
  assert.equal((await again.sync()).jobs[0].status,'cancelled')
  const options=(await again.sync()).offers.filter(o=>o.template===0)
  const premium=options.find(o=>o.model==='Pro'&&o.count===2)
  assert.equal(premium.amount,56)
  for(const [count,q] of [[2,{...premium,amount:1}],[3,premium],[4,options.find(o=>o.count===4)],[2,null]]){
    await assert.rejects(again.submit(0,count,q),/422/)
    assert.equal(again.pending(),false)
  }
  const pro=await again.submit(0,2,premium)
  await api.tick()
  assert.equal((await again.sync()).wallet.available,4)
  await again.decide(pro.id,'cancel')
  assert.equal((await again.sync()).wallet.available,60)
  const paid=await again.submit(0,2,premium)
  await api.tick()
  await again.decide(paid.id,'approve')
  assert.equal((await again.sync()).wallet.spent,96)
  await again.submit(0,2,premium)
  await api.tick()
  assert.equal((await again.sync()).wallet.available,4)
  let attempts=0
  const local=connect(base.slice(7)+':'+api.session('recovery'),async(url,options)=>{
    const response=await fetch(url,options)
    if(url.endsWith('/jobs')){
      attempts++
      await response.text()
      throw Error('OFFLINE')
    }
    return response
  })
  await assert.rejects(local.submit(0,2,{model:'Standard',amount:40}),/OFFLINE/)
  await api.tick()
  const resumed=await local.sync()
  assert.equal(local.pending(),false)
  assert.equal(resumed.jobs.length,1)
  assert.equal(resumed.wallet.held,40)
  assert.equal(attempts,1)
  const restarted=connect(base.slice(7)+':'+api.session('recovery'),async(url,options)=>{
    assert.equal(options.method,'GET')
    return fetch(url,options)
  })
  const recovered=await restarted.sync()
  assert.equal(recovered.jobs[0].id,resumed.jobs[0].id)
  assert.equal(recovered.jobs[0].status,'awaiting_approval')
  assert.equal(recovered.wallet.held,40)
  assert.equal(jobSummary(recovered.jobs),'Outfit Spin · Onay bekliyor')
  console.log('PASS 043-Y mobile status, priority, empty and recovered jobs')
  assert.equal(recovered.wallet.history.length,resumed.wallet.history.length)
  console.log('PASS 043-X fresh client, new code, read-only recovery and unchanged wallet')
  await local.decide(resumed.jobs[0].id,'cancel')
  assert.equal((await local.sync()).wallet.available,100)
  console.log('PASS 043-W local HTTP recovery, one hold and full refund')
  console.log('PASS dynamic quotes, cap, tampering, refund, approval and low balance')
  console.log('PASS sync: lost response, retry, single charge, reconnect and owner history')
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await api.close();db.close()})
