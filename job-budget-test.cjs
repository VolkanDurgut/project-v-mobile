'use strict'
const assert=require('node:assert/strict')
const {createJobService}=require('./job-service.cjs')
const {Worker}=require('node:worker_threads')
const fs=require('node:fs')
const file=require('node:path').join(require('node:os').tmpdir(),require('node:crypto').randomUUID()+'.sqlite')
let time=Date.parse('2026-12-28T20:58:00Z')
const policy={daily:30,perRequest:20,perJob:30,parallel:2,rates:{first:20,next:10,portrait:10}}
const open=()=>createJobService(file,()=>time,policy)
const input={template:0,face:'sim_face',looks:['sim_a','sim_b'],requestId:'one',price:0}
function worker(){
  return new Promise((resolve,reject)=>{
    const w=new Worker(`
      const {parentPort,workerData:d}=require('node:worker_threads')
      const db=require(d.module).createJobService(d.file,()=>d.time,d.policy)
      const result=db.claim()
      db.close()
      parentPort.postMessage(result)
    `,{eval:true,workerData:{module:require.resolve('./job-service.cjs'),file,time,policy}})
    w.once('error',reject)
    w.once('message',resolve)
  })
}
async function test(){
  for(const [change,reason] of [[{daily:0},'disabled'],[{perRequest:19},'request_limit'],[{perJob:29},'job_limit']]){
    const svc=createJobService(':memory:',()=>time,{...policy,...change})
    const job=svc.create('user',input)
    assert.equal(svc.claim().blocked,reason)
    assert.deepEqual(svc.report(job.id),[])
    svc.close()
  }
  let db=open()
  try{
    const first=db.create('a',input),second=db.create('b',input)
    const results=await Promise.all([worker(),worker()])
    assert.equal(results.filter(r=>r.blocked==='daily_limit').length,1)
    const {job,ticket}=results.find(r=>r.job)
    assert.equal(job.id,first.id)
    assert.deepEqual(db.report(job.id).map(x=>x.cents),[20,10])
    assert.deepEqual(db.report(second.id),[])
    assert.equal(db.stage(job.id,'wrong',1,'start'),false)
    assert.throws(()=>db.stage(job.id,ticket,2,'start'),/Invalid stage/)
    assert.ok(db.stage(job.id,ticket,1,'start'))
    db.close()
    time+=61000
    db=open()
    assert.deepEqual(db.report(job.id).map(x=>x.state),['uncertain','released'])
    assert.equal(db.claim().blocked,'daily_limit')
    assert.ok(db.decide('b',second.id,'cancelled'))
    const portrait=db.create('a',{...input,template:4,looks:[],requestId:'portrait'})
    const p=db.claim()
    assert.equal(p.job.id,portrait.id)
    assert.ok(db.finish(p.job.id,p.ticket,'failed'))
    assert.equal(db.report(p.job.id)[0].state,'released')
    const next=db.create('a',{...input,requestId:'next'})
    time=Date.parse('2026-12-28T20:59:59.999Z')
    assert.equal(db.claim().blocked,'daily_limit')
    time++
    assert.equal(db.claim().job.id,next.id)
    console.log('PASS 040-C: server pricing, caps, two workers, restart, partial release, Istanbul midnight')
  }finally{db.close();fs.unlinkSync(file)}
}
test().catch(e=>{console.error(e);process.exitCode=1})
