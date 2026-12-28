'use strict'
const assert=require('node:assert/strict')
const {createJobService}=require('./job-service.cjs')
const fs=require('node:fs')
const file=require('node:path').join(require('node:os').tmpdir(),require('node:crypto').randomUUID()+'.sqlite')
let time=1000
const open=()=>createJobService(file,()=>time)
let db=open()
const other=open()
function add(requestId){
  return db.create('alice',{requestId,face:'sim_a',template:0,looks:['sim_x','sim_y'],price:1})
}
function balance(available,held,spent){
  const w=other.wallet('alice')
  assert.deepEqual([w.available,w.held,w.spent],[available,held,spent])
  assert.equal(w.available+w.held+w.spent,100)
}
function preview(){
  const {job,ticket}=db.claim()
  for(const n of [1,2]){
    assert.ok(db.stage(job.id,ticket,n,'start'))
    assert.ok(db.stage(job.id,ticket,n,'complete','sim_frame_'+n))
  }
  assert.ok(db.finish(job.id,ticket,'awaiting_approval'))
  return job.id
}
try{
  const queued=add('queued')
  assert.ok(db.decide('alice',queued.id,'cancelled'))
  assert.equal(db.wallet('alice').history.length,0)
  const failed=add('failed')
  const {ticket}=db.claim()
  balance(60,40,0)
  assert.equal(add('failed').id,failed.id)
  assert.ok(db.finish(failed.id,ticket,'failed'))
  assert.equal(other.finish(failed.id,ticket,'failed'),false)
  balance(100,0,0)
  assert.deepEqual(db.wallet('alice').history.map(x=>x.kind),['hold','refund'])
  add('cancel')
  const cancel=preview()
  assert.ok(other.decide('alice',cancel,'cancelled'))
  balance(100,0,0)
  add('done')
  const done=preview()
  db.close()
  db=open()
  balance(60,40,0)
  assert.equal(other.decide('bob',done,'completed'),false)
  assert.ok(db.decide('alice',done,'completed'))
  assert.equal(other.decide('alice',done,'completed'),false)
  balance(60,0,40)
  add('lost')
  const lost=db.claim()
  assert.ok(db.stage(lost.job.id,lost.ticket,1,'start'))
  time+=60000
  assert.equal(other.recover(),1)
  assert.equal(db.recover(),0)
  assert.equal(db.report(lost.job.id)[0].state,'uncertain')
  balance(60,0,40)
  add('pending')
  preview()
  balance(20,40,40)
  const poor=add('poor')
  assert.equal(other.claim().blocked,'insufficient_tokens')
  assert.deepEqual(db.report(poor.id),[])
  balance(20,40,40)
  assert.equal(db.wallet('bob').history.length,0)
  console.log('PASS 040-D: hold, delivery, duplicate failure, cancellation, restart, timeout, insufficient tokens')
}finally{
  db.close()
  other.close()
  fs.unlinkSync(file)
}
