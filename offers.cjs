'use strict'
const {templates}=require('./mobile/studio')
const {packs}=require('./mobile/account')
const {quote,margin,netRate}=require('./pricing.cjs')
const net=Math.min(...packs.map(p=>netRate(p,30,50)))
function offer(template,count,model){
  if(!Number.isInteger(template)||!templates[template]||!Number.isInteger(count)||
    !['Standard','Pro'].includes(model))return null
  const [,min,max,seconds]=templates[template]
  if(count<min||count>max)return null
  if(!count)return {template,count,model,reason:'portrait'}
  const {cost}=quote(count,seconds,model)
  const {minimum}=margin(cost,1,net)
  return {template,count,model,amount:minimum,reason:margin(cost,minimum,net).eligible?null:'cap'}
}
const offers=templates.flatMap(([,min,max],i)=>Array.from({length:max-min+1},(_,n)=>
  ['Standard','Pro'].map(m=>offer(i,n+min,m))).flat())
module.exports={offer,offers}
