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
