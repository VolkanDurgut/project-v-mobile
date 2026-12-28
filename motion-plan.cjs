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

// Original continuous take with a half-second handle at either end.
// All ranges are zero-based and end-exclusive. No pricing or provider calls.
function spinRecipe(count){
  const [,min,max,seconds]=require('./mobile/studio').templates[0]
  if(!Number.isInteger(count)||count<min||count>max)throw Error('INVALID_LOOK_COUNT')
  const fps=24,frames=seconds*fps,window=5*fps,lead=fps/2
  const master=frames+2*lead
  const shots=Array.from({length:count},(_,i)=>{
    const start=Math.round(i*frames/count),end=Math.round((i+1)*frames/count)
    const offset=Math.max(0,Math.min(master-window,Math.floor((start+end+2*lead-window)/2)))
    return {look:i+1,reference:[offset,offset+window],
      trim:[start+lead-offset,end+lead-offset],output:[start,end]}
  })
  return {template:'Outfit Spin',fps,masterFrames:master,frames,shots,keepAudio:false,
    liveLimit:0,publish:false}
}
module.exports.spinRecipe=spinRecipe
