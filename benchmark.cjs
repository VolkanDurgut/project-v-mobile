'use strict'
const {storyboard}=require('./motion-plan.cjs')
const {evaluate}=require('./pilot-review.cjs')
const {margin,netRate}=require('./pricing.cjs')
const {packs}=require('./mobile/account')
const net=Math.min(...packs.map(p=>netRate(p,30,50)))
const methods=['standard','pro']
// One row per case. Include all billed attempts and elapsed time, even for rejected cases.
function summarize(rows){
  const result=evaluate(rows)
  let seconds=0
  for(const row of rows){
    if(!Number.isFinite(row.seconds)||row.seconds<0||row.seconds>86400)throw Error('INVALID_TIME')
    seconds+=row.seconds
  }
  const reserve=result.accepted?Math.ceil(result.total*120/(100*result.accepted)):null
  return {...result,seconds,secondsPerAccepted:result.accepted?seconds/result.accepted:null,
    reserve,target:reserve===null?null:margin(reserve,1,net).minimum,
    reviewOnly:result.decision==='REVIEW'&&reserve<=1500}
}
function paired(cases){
  if(!Array.isArray(cases)||cases.length>3)throw Error('INVALID_CASES')
  const ids=new Set()
  for(const c of cases){
    if(!Number.isInteger(c.id)||c.id<1||c.id>3||ids.has(c.id)||!c.standard||!c.pro)throw Error('INVALID_PAIR')
    ids.add(c.id)
  }
  // Each arm includes standalone still costs. Never sum these as a shared invoice.
  return Object.fromEntries(methods.map(m=>[m,summarize(cases.map(c=>c[m]))]))
}
function forecast(method,accepted){
  if(!methods.includes(method)||!Number.isInteger(accepted)||accepted<0||accepted>3)throw Error('INVALID_SCENARIO')
  const {total}=storyboard(method,'quality')
  const reserve=accepted?Math.ceil(total*3*120/(100*accepted)):null
  return {total,reserve,target:reserve===null?null:margin(reserve,1,net).minimum,
    withinCap:reserve!==null&&reserve<=1500,liveLimit:0}
}
module.exports={forecast,paired}
if(require.main===module){
  console.log('041-F · Outfit Spin · Quality · Tahmin, gerçek ölçüm yok · Canlı limit 0')
  for(const method of methods)for(const n of [3,2,1,0]){
    const p=forecast(method,n)
    console.log(method,n+'/3 kabul',p.reserve===null?'teslim yok':
      (p.reserve/1000).toFixed(3)+' USD paylı · '+p.target+' jeton',p.withinCap?'limit içinde':'DUR')
  }
}
