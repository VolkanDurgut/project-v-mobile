'use strict'
// Offline only. Amounts are in thousandths of USD to preserve $0.075 credits.
const caps=Object.freeze({job:1500,total:4500})
function plan(mode='quality',approved=3){
  if(!['balanced','quality'].includes(mode)||!Number.isInteger(approved)||approved<0||approved>3)throw Error('INVALID_PLAN')
  const credits=2+2*(mode==='quality'?2:1)
  const stills=3*credits*75
  const motion=approved*2*350
  return {mode,creditsPerPair:credits,stills,motion,total:stills+motion,liveLimit:0}
}
function evaluate(rows){
  if(!Array.isArray(rows)||rows.length>3)throw Error('INVALID_ROWS')
  let total=0,accepted=0
  const stops=new Set()
  for(const row of rows){
    const {cost,scores,critical}=row
    if(!Number.isSafeInteger(cost)||cost<0||cost>1000000||typeof critical!=='boolean'||
       !Array.isArray(scores)||![0,3,5].includes(scores.length)||
       Array.from(scores).some(v=>!Number.isInteger(v)||v<1||v>5))throw Error('INVALID_ROW')
    total+=cost
    if(critical)stops.add('IDENTITY')
    if(cost>caps.job)stops.add('JOB_CAP')
    if(scores.length===5&&!critical&&scores.every(n=>n>=4))accepted++
  }
  if(total>caps.total)stops.add('TOTAL_CAP')
  if(rows.length===3&&accepted<2)stops.add('QUALITY')
  return {total,accepted,perAccepted:accepted?total/accepted:null,
    decision:stops.size?'STOP':rows.length===3?'REVIEW':'INCOMPLETE',stops:[...stops],liveLimit:0}
}
module.exports={plan,evaluate}
if(require.main===module){
  const usd=n=>'$'+(n/1000).toFixed(3)
  for(const mode of ['balanced','quality']){
    const p=plan(mode)
    console.log(mode,'3 pairs',usd(p.stills),'6 clips',usd(p.motion),'total',usd(p.total))
  }
  if(process.argv[2])console.log(evaluate(JSON.parse(process.argv[2])))
  console.log('OFFLINE / LIVE LIMIT $0')
}
