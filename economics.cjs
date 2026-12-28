'use strict'
const {templates}=require('./mobile/studio')
const {price}=require('./mobile/demo')
const {mediaLibrary}=require('./team-media.cjs')
const path=require('node:path')
// Fictional scenario. All money values in 0.001 USD, net after deductions.
const defaults=Object.freeze({credit:75,block:350,secondsPerBlock:5,netToken:30,reserve:20,target:25,cap:1500})
function estimate({looks,seconds,tokens},p=defaults){
  const within=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max
  if(!within(looks,0,5)||!Number.isFinite(seconds)||seconds<1||seconds>60||!within(tokens,1,100)||
    ![p.credit,p.block,p.netToken,p.cap].every(v=>within(v,1,1000000))||
    !within(p.secondsPerBlock,1,60)||!within(p.reserve,0,100)||!within(p.target,0,99))throw Error('INVALID_SCENARIO')
  const stills=(2+2*looks)*p.credit
  const motion=Math.ceil(seconds/p.secondsPerBlock)*p.block
  const cost=Math.ceil((stills+motion)*(100+p.reserve)/100)
  const revenue=tokens*p.netToken
  const minimum=Math.ceil(cost*100/((100-p.target)*p.netToken))
  const reasons=[]
  if(cost>p.cap)reasons.push('üst sınır')
  if(revenue<cost)reasons.push('zarar')
  else if(tokens<minimum)reasons.push('düşük marj')
  return {stills,motion,cost,revenue,contribution:revenue-cost,minimum,reasons,eligible:!reasons.length,liveAllowed:false}
}
function simulate(t,p=defaults){
  if(!Number.isInteger(t.min)||!Number.isInteger(t.max)||t.min<0||t.max>5||t.min>t.max)throw Error('INVALID_RANGE')
  const rows=[]
  for(let looks=t.min;looks<=t.max;looks++)rows.push({looks,...estimate({...t,looks},p)})
  return {rows,eligible:rows.every(r=>r.eligible)}
}
module.exports={defaults,estimate,simulate}
if(require.main===module){
  const p={...defaults,...(/^\d+$/.test(process.argv[2])?{netToken:Number(process.argv[2])}:JSON.parse(process.argv[2]||'{}'))}
  if(Object.keys(p).some(k=>!Object.hasOwn(defaults,k)))throw Error('UNKNOWN_OPTION')
  const all=templates.map(([title,min,max,seconds])=>({title,min,max,seconds,tokens:price}))
  all.push(...mediaLibrary(path.join(__dirname,'team-media')).list())
  console.log('ÇEVRİMDIŞI · Örnek değerler (0.001 USD) · Canlı limit 0',p)
  const money=v=>(v/1000).toFixed(3)
  for(const t of all){
    const {rows,eligible}=simulate(t,p)
    console.log('\n%s · %ds · %d jeton · %s',t.title,t.seconds,t.tokens,eligible?'Simülasyona uygun':'DUR')
    console.log('Kombin | FASHN | fal.ai | Paylı maliyet | Net gelir | Katkı | Hedef jeton | USD')
    for(const r of rows)console.log([r.looks,...[r.stills,r.motion,r.cost,r.revenue,r.contribution].map(money),r.minimum,r.reasons.join(', ')||'uygun'].join(' | '))
  }
}
