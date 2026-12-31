'use strict'
const assert=require('node:assert/strict')
const {createJobService}=require('./job-service.cjs')
const {runNext,fakeFashn}=require('./demo-worker.cjs')
const fs=require('node:fs')
const file=require('node:path').join(require('node:os').tmpdir(),require('node:crypto').randomUUID()+'.sqlite')
let time=1000
const open=()=>createJobService(file,()=>time)
let db=open()
function restart(){db.close();db=open()}
function add(requestId){
  return db.create('alice',{requestId,template:0,face:'sim_face',looks:['sim_a','sim_b']})
}
async function test(){
  const user=db.profile('alice')
  const first=add('one')
  const result=await runNext(db,fakeFashn())
  time+=100
  restart()
  assert.deepEqual(db.profile('alice'),user)
  assert.deepEqual(db.list('bob'),[])
  assert.equal(db.get('bob',first.id),null)
  assert.deepEqual(add('one').frames,result.frames)
  const deadline=db.get('alice',first.id).approvalUntil
  assert.equal(deadline,1801000)
  time=deadline-1
  assert.equal(db.wallet('alice').held,40)
  time++
  assert.equal(db.decide('alice',first.id,'completed'),false)
  assert.equal(db.get('alice',first.id).status,'expired')
  assert.equal(db.wallet('alice').available,100)
  restart()
  assert.equal(db.recover(),0)
  assert.deepEqual(db.wallet('alice').history.map(x=>x.kind),['hold','refund'])
  for(const count of [1,2]){
    const job=add('crash'+count)
    const {ticket}=db.claim()
    for(let i=1;i<=count;i++){
      assert.ok(db.stage(job.id,ticket,i,'start'))
      assert.equal(db.stage(job.id,ticket,i,'complete','file:///x'),false)
      assert.ok(db.stage(job.id,ticket,i,'complete','sim_'+i))
    }
    time+=60000
    restart()
    const recovered=db.get('alice',job.id)
    assert.equal(recovered.frames.length,count)
    assert.equal(recovered.status,count===1?'uncertain':'awaiting_approval')
    assert.equal(db.claim(),null)
    assert.equal(db.decide('alice',job.id,'completed'),count===2)
  }
  restart()
  assert.equal(db.wallet('alice').available,60)
  assert.deepEqual(db.list('alice')[0].frames,['sim_1','sim_2'])
  const last=add('last')
  await runNext(db,fakeFashn())
  time+=1800001
  restart()
  assert.equal(db.get('alice',last.id).status,'expired')
  assert.equal(db.wallet('alice').available,60)
  const waiting=add('waiting')
  await runNext(db,fakeFashn())
  for(let i=0;i<51;i++)add('newer_'+i)
  restart()
  assert.equal(db.list('alice').length,50)
  assert.ok(!db.list('alice').some(j=>j.id===waiting.id))
  const snapshot=db.snapshot('alice')
  assert.equal(snapshot.jobs[0].id,waiting.id)
  assert.equal(snapshot.jobs[0].status,'awaiting_approval')
  assert.equal(snapshot.wallet.held,40)
  assert.equal(db.snapshot('bob').jobs.length,0)
  console.log('PASS 043-X pending approval survives restart and history limit')
  console.log('PASS account, restart, partial/full checkpoint, exact deadline, offline expiry and single settlement')
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{db.close();fs.unlinkSync(file)})
