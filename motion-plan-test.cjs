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
