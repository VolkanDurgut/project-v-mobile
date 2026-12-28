'use strict'
// Local fixtures only. No live fallback, keys, URLs or media.
function fakeFashn({failAt,rejectAt,stallAt}={}){
  const calls=[]
  async function generate(request,signal){
    calls.push(request)
    const n=request.position
    if(n===stallAt)return new Promise((_,reject)=>{
      signal.addEventListener('abort',()=>reject(signal.reason),{once:true})
    })
    if(n===failAt)throw Error('SIM_FAILURE')
    if(n===rejectAt)return {rejected:true}
    return {image:'sim_'+request.id+'_'+n}
  }
  return {calls,generate}
}

async function runNext(service,provider,{signal,timeoutMs=5000}={}){
  if(typeof provider?.generate!=='function')throw Error('PROVIDER_REQUIRED')
  if(!Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>55000)throw Error('INVALID_TIMEOUT')
  if(signal?.aborted)return {status:'cancelled'}
  service.recover()
  const claim=service.claim()
  if(!claim||claim.blocked)return claim
  const {job,ticket}=claim
  const {id,face,looks}=job
  const frames=[]
  const controller=new AbortController()
  const cancel=()=>controller.abort('cancelled')
  signal?.addEventListener('abort',cancel,{once:true})
  const timer=setTimeout(()=>controller.abort('timeout'),timeoutMs)
  const stop=new Promise((_,reject)=>{
    controller.signal.addEventListener('abort',()=>reject(controller.signal.reason),{once:true})
  })
  function expired(){
    service.recover()
    return {id,status:'uncertain'}
  }
  let reason='provider_error'
  try{
    for(let i=0;i<Math.max(looks.length,1);i++){
      if(controller.signal.aborted)throw controller.signal.reason
      const position=i+1
      const request={id,position,model:!looks.length?'demo-portrait':i?'tryon-max':'product-to-model',
        reference:i?frames[0]:face,product:looks[i]??null}
      if(!service.stage(id,ticket,position,'start'))return expired()
      const result=await Promise.race([provider.generate(request,controller.signal),stop])
      if(controller.signal.aborted)throw controller.signal.reason
      if(result?.rejected){reason='rejected';throw Error(reason)}
      if(typeof result?.image!=='string'||!/^sim_[a-zA-Z0-9_-]{1,60}$/.test(result.image))throw Error('INVALID_OUTPUT')
      if(!service.stage(id,ticket,position,'complete',result.image))return expired()
      frames.push(result.image)
    }
    if(!service.finish(id,ticket,'awaiting_approval'))return expired()
    return {id,status:'awaiting_approval',frames}
  }catch{
    if(controller.signal.aborted)reason=controller.signal.reason
    const status=reason==='cancelled'?'cancelled':'failed'
    if(!service.finish(id,ticket,status))return expired()
    return {id,status,reason}
  }finally{
    clearTimeout(timer)
    signal?.removeEventListener('abort',cancel)
  }
}
module.exports={fakeFashn,runNext}
