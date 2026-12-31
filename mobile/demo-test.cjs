const assert=require('node:assert/strict')
const {start,demo}=require('./demo')
const go=(s,type,data={})=>demo(s,{type,...data})
const begin=(s,count=2)=>go(go(s,'open'),'begin',{count})
let s=begin(start)
assert.equal(s.balance,60)
assert.equal(begin(s),s)
for(const type of ['cancel','fail']){
 const end=go(s,type)
 assert.equal(go(end,type).balance,100)
}
for(const n of [5,1]){
 s=begin(go(go(s,'cancel'),'exit'),n)
 for(let step=0;step<n;step++)s=go(s,'tick',{step})
 assert.equal(s.status,'review')
 assert.equal(go(s,'cancel').balance,s.balance+40)
 s=go(s,'approve')
 assert.equal(go(s,'cancel'),s)
}
assert.equal(begin(go(s,'exit')).status,'quote')
assert.equal(s.balance,20)
console.log('PASS mobile demo balance, progress, double tap, refund, delivery, insufficient balance')

const trial=go(go(s,'exit'),'sample')
assert.equal(trial.balance,100)
assert.equal(s.balance,20)
const busy=go(trial,'begin',{count:2})
assert.equal(go(busy,'sample'),busy)
assert.equal(go(busy,'fail').balance,100)
console.log('PASS isolated sample session and active hold protection')
const {readFavorites,writeFavorites}=require('./account')
let raw
const file={exists:false,create(){this.exists=true},writeSync:data=>{raw=data},textSync:()=>raw}
writeFavorites(file,[2,3,2,99])
assert.deepEqual(readFavorites(file),[2,3])
const buy={type:'pack',index:1,version:0}
const loaded=demo(start,buy)
assert.equal(loaded.balance,220)
assert.equal(demo(loaded,buy),loaded)
let run=begin(loaded,1)
assert.equal(demo(run,{...buy,version:2}),run)
run=go(run,'tick',{step:0})
const done=go(run,'approve',{photos:['self','a'],title:'Test',seconds:6})
assert.equal(done.balance,180)
assert.deepEqual(done.history.map(e=>e.delta),[0,-40,120])
assert.equal(done.productions.length,1)
assert.deepEqual(go(done,'clearPhotos').productions,[])
assert.equal(go(done,'exit').productions.length,1)
assert.deepEqual(go(begin(start),'fail').history.map(e=>e.delta),[40,-40])
console.log('PASS favorite file roundtrip, pack replay, ledger, refund and preview clearing')

for(const amount of [1,37,100]){
  const held=go(go(start,'open',{amount}),'begin',{count:1})
  assert.equal(held.balance,100-amount)
  const review=go(held,'tick',{step:0})
  for(const phase of [held,review]){
    for(const action of ['cancel','fail']){
      const refunded=go(phase,action)
      assert.equal(refunded.balance,100)
      assert.equal(refunded.history[0].delta,amount)
      assert.equal(go(go(refunded,'fail'),'cancel'),refunded)
    }
  }
  const done=go(review,'approve')
  assert.equal(go(done,'cancel').balance,100-amount)
}
console.log('PASS variable price, duplicate refund and approval')

{
 const {suggestedPack,confirmPack}=require('./account')
 assert.equal(suggestedPack(40,40),-1)
 assert.equal(suggestedPack(20,40),0)
 assert.equal(suggestedPack(0,100),1)
 let buttons,state={...start,balance:20}
 confirmPack((title,message,actions)=>{buttons=actions},0,0,action=>{state=demo(state,action)})
 assert.equal(buttons[0].style,'cancel')
 assert.equal(state.balance,20)
 buttons[1].onPress()
 buttons[1].onPress()
 assert.equal(state.balance,60)
 assert.equal(state.history.length,1)
 assert.equal(state.status,'idle')
 assert.equal(begin(state).balance,20)
 console.log('PASS 043-J free demo pack, confirmation, duplicate guard and separate start')
}
