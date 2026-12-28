const assert=require('node:assert/strict')
const {paired,forecast}=require('./benchmark.cjs')
const ok={cost:1150,seconds:60,scores:[4,5,4,4,5],critical:false}
const cases=[1,2,3].map(id=>({id,standard:ok,pro:{...ok,cost:1570}}))
assert.equal(paired(cases).standard.reviewOnly,true)
assert.equal(paired(cases).pro.reviewOnly,false)
cases[0].standard={...ok,scores:[],seconds:30}
const a=paired(cases).standard
assert.equal(a.secondsPerAccepted,75)
assert.equal(a.perAccepted,1725)
assert.equal(a.reserve,2070)
assert.equal(a.reviewOnly,false)
assert.equal(paired(cases.slice(0,1)).standard.target,null)
cases[0].standard={...ok,critical:true}
assert.ok(paired(cases).standard.stops.includes('IDENTITY'))
assert.throws(()=>paired([cases[0],cases[0]]))
assert.throws(()=>paired([{id:1,standard:ok}]))
assert.throws(()=>paired([{id:1,standard:ok,pro:{...ok,seconds:-1}}]))
assert.equal(forecast('standard',3).target,64)
assert.equal(forecast('pro',3).reserve,1884)
assert.equal(forecast('standard',0).withinCap,false)
console.log('PASS 041-F paired costs, time, quality, caps and zero delivery')
