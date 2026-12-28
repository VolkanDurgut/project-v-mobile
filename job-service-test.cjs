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
  const svc=createJobService()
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
  assert.equal(calls,0)
  console.log('PASS 040-A: offline, owner isolation, replay, conflict, immutable order, all template bounds')
}finally{mock.restoreAll()}
