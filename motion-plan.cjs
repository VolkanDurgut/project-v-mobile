'use strict'
// Offline storyboard only. USD thousandths. No provider calls or media inputs.
const {plan}=require('./pilot-review.cjs')
const rates={freeform:70,standard:70,pro:112}
function storyboard(method='standard',mode='quality'){
  if(!Object.hasOwn(rates,method))throw Error('INVALID_METHOD')
  const stills=plan(mode,0).stills/3
  const motion=2*5*rates[method]
  const total=stills+motion
  const shots=[0,1].map(i=>({
    look:i+1,
    reference:method==='freeform'?null:[96*i,96*i+120],
    trim:[12,108],output:[96*i,96*i+96]
  }))
  return {method,mode,stills,motion,total,three:3*total,liveLimit:0,
    withinProposedCaps:total<=1500&&3*total<=4500,
    orientation:method==='freeform'?null:'video',keepAudio:false,
    fps:24,shots}
}
function compare(mode='quality'){
  const a=storyboard('standard',mode),b=storyboard('freeform',mode)
  return {one:a.stills+a.motion+b.motion,three:3*(a.stills+a.motion+b.motion),liveLimit:0}
}
module.exports={storyboard,compare}
if(require.main===module){
  for(const method of Object.keys(rates)){
    const p=storyboard(method)
    console.log(method,'USD/job',(p.total/1000).toFixed(3),'USD/3',(p.three/1000).toFixed(3),
      p.withinProposedCaps?'within proposed limits':'OVER PROPOSED LIMITS')
  }
  console.log('A/B shared stills USD/3',(compare().three/1000).toFixed(3),'LIVE LIMIT $0')
}
