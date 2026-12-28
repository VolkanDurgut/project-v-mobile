'use strict'
const assert=require('node:assert/strict')
const {storyboard,compare}=require('./motion-plan.cjs')
const {plan}=require('./pilot-review.cjs')
for(const mode of ['quality','balanced']){
  const p=storyboard('standard',mode)
  assert.equal(p.three,plan(mode).total)
  assert.equal(p.total,storyboard('freeform',mode).total)
  assert.equal(p.liveLimit,0)
  const source=[]
  for(const s of p.shots){
    assert.equal(s.reference[1]-s.reference[0],5*p.fps)
    assert.equal(s.trim[1]-s.trim[0],s.output[1]-s.output[0])
    for(let i=s.trim[0];i<s.trim[1];i++)source.push(s.reference[0]+i)
  }
  assert.deepEqual(source,Array.from({length:192},(_,i)=>i+12))
}
assert.equal(storyboard('pro').three,4710)
assert.equal(storyboard('pro').withinProposedCaps,false)
assert.equal(storyboard('freeform').shots[0].reference,null)
assert.equal(compare().three,5550)
assert.equal(compare().one,1850)
assert.throws(()=>storyboard('unknown'))
assert.throws(()=>storyboard('standard','unknown'))
console.log('PASS 041-A: 192 contiguous reference frames, shared stills, pricing and caps')
const {spinRecipe}=require('./motion-plan.cjs')
for(const n of [2,3,4]){
  const p=spinRecipe(n)
  const timeline=[]
  assert.equal(p.shots.length,n)
  for(const [i,s] of p.shots.entries()){
    assert.equal(s.look,i+1)
    assert.equal(s.output[0],timeline.length)
    assert.equal(s.reference[1]-s.reference[0],120)
    assert.ok(s.reference[0]>=0&&s.reference[1]<=216)
    assert.ok(s.trim[0]>=0&&s.trim[1]<=120)
    for(let f=s.trim[0];f<s.trim[1];f++)timeline.push(s.reference[0]+f)
    assert.equal(s.output[1],timeline.length)
  }
  assert.deepEqual(timeline,Array.from({length:192},(_,i)=>i+12))
  assert.equal(p.publish,false)
  assert.equal(p.liveLimit,0)
}
assert.deepEqual(spinRecipe(2).shots,storyboard().shots)
for(const n of [0,1,2.5,5,'3'])assert.throws(()=>spinRecipe(n))
console.log('PASS Outfit Spin 2-4 looks, continuous 192 frames, no publishing')
