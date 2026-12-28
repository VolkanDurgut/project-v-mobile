'use strict'
const assert=require('node:assert/strict')
const {mock}=require('node:test')
let calls=0
function blocked(){calls++; throw Error('NETWORK_DISABLED')}
for(const [target,key] of [[globalThis,'fetch'],[require('node:net').Socket.prototype,'connect'],
  [require('node:http'),'request'],[require('node:https'),'request']])mock.method(target,key,blocked)
try{
  const {createJobService}=require('./job-service.cjs')
  const {templates}=require('./mobile/studio')
  const svc=createJobService(':memory:')
  const input={requestId:'r1',template:0,face:'sim_face',looks:['sim_red','sim_blue']}
  const submit=patch=>svc.create('alice',{...input,...patch})
  const first=submit()
  assert.equal(first.status,'queued')
  assert.equal(submit({looks:[...input.looks]}).id,first.id)
  assert.deepEqual(svc.get('alice',first.id),first)
  for(const patch of [{template:7},{face:'sim_new'},{looks:[...input.looks].reverse()}])
    assert.throws(()=>submit(patch),/REQUEST_CONFLICT/)
  const other=svc.create('bob',input)
  assert.notEqual(first.id,other.id)
  assert.equal(svc.get('bob',first.id),null)
  assert.equal(svc.get('alice',other.id),null)
  assert.equal(svc.get('alice','missing'),null)
  input.looks.reverse()
  assert.equal(first.looks[0],'sim_red')
  assert.throws(()=>first.looks.reverse(),TypeError)
  assert.throws(()=>svc.create('',input),/INVALID_REQUEST/)
  for(const patch of [{template:'0'},{template:8},{face:'file:///a'},{looks:Array(2)},
    {looks:['sim_a','https://example.invalid']},{looks:null}]){
    assert.throws(()=>submit({...patch,requestId:'bad'}),/INVALID_INPUT/)
  }
  for(const [template,[,min,max]] of templates.entries()){
    for(let n=0;n<=6;n++){
      const requestId='test_'+template+'_'+n
      const run=count=>submit({template,requestId,looks:Array.from({length:count},(_,i)=>'sim_'+i)})
      if(n<min||n>max){
        assert.throws(()=>run(n),/INVALID_INPUT/)
        assert.equal(run(min).looks.length,min)
      }else assert.equal(run(n).looks.length,n)
    }
  }
  svc.close()
  assert.equal(calls,0)
  console.log('PASS 040-A: offline, owner isolation, replay, conflict, immutable order, all template bounds')
}finally{mock.restoreAll()}

const fs=require('node:fs')
const path=require('node:path')
const {Worker}=require('node:worker_threads')
const {createJobService}=require('./job-service.cjs')
async function queueTest(){
  const file=path.join(require('node:os').tmpdir(),'pv-'+require('node:crypto').randomUUID()+'.sqlite')
  let time=1000,db
  const open=()=>createJobService(file,()=>time)
  const input={requestId:'one',template:0,face:'sim_face',looks:['sim_a','sim_b']}
  try{
    db=open()
    const first=db.create('alice',input)
    db.close()
    db=open()
    assert.deepEqual(db.create('alice',input),first)
    assert.throws(()=>db.create('alice',{...input,face:'sim_z'}),/REQUEST_CONFLICT/)
    assert.equal(db.decide('alice',first.id,'completed'),false)
    const race=()=>new Promise((resolve,reject)=>{
      const w=new Worker(`
        const {parentPort,workerData}=require('node:worker_threads')
        const s=require(workerData.module).createJobService(workerData.file,()=>1000)
        const result=s.claim()
        s.close()
        parentPort.postMessage(result)
      `,{eval:true,workerData:{file,module:require.resolve('./job-service.cjs')}})
      w.once('message',resolve)
      w.once('error',reject)
    })
    const winners=(await Promise.all([race(),race()])).filter(Boolean)
    assert.equal(winners.length,1)
    const {ticket,job}=winners[0]
    assert.equal(job.id,first.id)
    assert.equal(db.finish(job.id,'wrong','failed'),false)
    assert.equal(db.finish(job.id,ticket,'awaiting_approval'),false)
    for(const n of [1,2]){
      assert.ok(db.stage(job.id,ticket,n,'start'))
      assert.ok(db.stage(job.id,ticket,n,'complete','sim_frame_'+n))
    }
    assert.ok(db.finish(job.id,ticket,'awaiting_approval'))
    assert.equal(db.finish(job.id,ticket,'failed'),false)
    assert.equal(db.decide('bob',job.id,'completed'),false)
    assert.equal(db.decide('alice',job.id,'completed'),true)
    assert.equal(db.decide('alice',job.id,'cancelled'),false)
    const add=requestId=>db.create('alice',{...input,requestId})
    const a=add('a'),b=add('b'),c=add('c')
    assert.ok(db.decide('alice',c.id,'cancelled'))
    const active=db.claim()
    assert.equal(active.job.id,a.id)
    assert.ok(db.finish(a.id,active.ticket,'failed'))
    const lost=db.claim()
    assert.equal(lost.job.id,b.id)
    db.close()
    time+=60000
    db=open()
    assert.equal(add('b').status,'uncertain')
    assert.equal(db.finish(b.id,lost.ticket,'failed'),false)
    assert.equal(db.recover(),0)
    assert.equal(db.claim(),null)
    assert.equal(add('one').status,'completed')
    console.log('PASS 040-B: SQLite restart, two workers, FIFO, approval, failure, cancellation, uncertain jobs')
  }finally{
    db.close()
    fs.unlinkSync(file)
  }
}
queueTest().catch(e=>{console.error(e);process.exitCode=1})
