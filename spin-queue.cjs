'use strict'
// Offline transport contract. No default HTTP client, credentials or automatic resubmission.
const {spinRecipe}=require('./motion-plan.cjs')
const model='fal-ai/kling-video/v2.6/standard/motion-control'
const base='https://queue.fal.run/'+model
const media=url=>typeof url==='string'&&/^https:\/\/[a-z0-9-]+\.invalid\/[a-z0-9_-]+\.(mp4|jpg)$/i.test(url)

async function rehearse(service,account,id,transport){
  const job=service.get(account,id)
  if(!job||job.status!=='motion'||job.template!==0||job.looks.length!==2||
     job.frames.length!==2||new Set(job.frames).size!==2||job.model&&job.model!=='Standard')
    throw Error('APPROVED_SPIN_REQUIRED')
  if(typeof transport!=='function')throw Error('TEST_TRANSPORT_REQUIRED')
  const plan=spinRecipe(2), clips=[], ids=new Set()
  for(const shot of plan.shots){
    const frame=job.frames[shot.look-1]
    if(!/^sim_[a-zA-Z0-9_-]{1,60}$/.test(frame))throw Error('INVALID_FRAME')
    const input={image_url:'https://frames.invalid/'+frame+'.jpg',
      video_url:'https://motion.invalid/look-'+shot.look+'.mp4',
      character_orientation:'video',keep_original_sound:false}
    const saved=service.motion.claim(account,id,shot.look)
    if(!saved)throw Error('INACTIVE')
    if(saved.video){
      ids.add(saved.remote)
      clips.push({...shot,video:saved.video})
      continue
    }
    let key=saved.remote
    if(saved.submit){
      const reply=await transport('POST',base,input)
      key=reply?.request_id
      if(!service.motion.record(account,id,shot.look,key))throw Error('INVALID_QUEUE_ID')
    }
    if(!key)throw Error('QUEUE_UNCERTAIN')
    if(typeof key!=='string'||!/^[-a-zA-Z0-9_]{1,100}$/.test(key)||ids.has(key))
      throw Error('INVALID_QUEUE_ID')
    ids.add(key)
    const resultUrl='https://queue.fal.run/fal-ai/kling-video/requests/'+key
    let done=false
    for(let i=0;i<8;i++){
      const state=await transport('GET',resultUrl+'/status')
      if(state?.status==='FAILED'||(state?.status==='COMPLETED'&&state.error)){
        service.motion.fail(account,id)
        throw Error('MOTION_FAILED')
      }
      if(state?.error)throw Error('QUEUE_UNCERTAIN')
      if(state?.status==='COMPLETED'){done=true;break}
      if(!['IN_QUEUE','IN_PROGRESS'].includes(state?.status))throw Error('INVALID_STATE')
    }
    if(!done)throw Error('QUEUE_UNCERTAIN')
    const result=await transport('GET',resultUrl)
    const video=result?.video?.url
    if(!media(video)||!video.endsWith('.mp4')||clips.some(c=>c.video===video))throw Error('INVALID_VIDEO')
    if(!service.motion.record(account,id,shot.look,key,video))throw Error('INACTIVE')
    clips.push({...shot,video})
  }
  return {clips,frames:plan.frames,fps:plan.fps,liveLimit:0,publish:false}
}
module.exports={rehearse}
