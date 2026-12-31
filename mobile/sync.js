'use strict'
function privateIp(ip){
  if(!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip))return false
  const [a,b,...rest]=ip.split('.').map(Number)
  return [a,b,...rest].join('.')===ip&&[a,b,...rest].every(n=>n<=255)&&
    (ip==='127.0.0.1'||a===10||a===192&&b===168||a===172&&b>=16&&b<=31)
}
function connect(code,request=fetch){
  const [ip,port,token,...extra]=code.trim().split(':')
  if(extra.length||!privateIp(ip)||!/^\d{1,5}$/.test(port)||+port<1||+port>65535||
    !/^[0-9a-f-]{36}$/.test(token||''))throw Error('CODE')
  const base='http://'+ip+':'+port
  async function call(path,data){
    const ctrl=new AbortController()
    const timer=setTimeout(()=>ctrl.abort(),6000)
    try{
      const send=()=>request(base+path,{method:data?'POST':'GET',signal:ctrl.signal,
        headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(data)})
      let response
      try{response=await send()}
      catch(error){
        // Only replay a read after a transport reset, within the original deadline.
        const code=error?.cause?.code??error?.code
        if(path!=='/sync'||data||ctrl.signal.aborted||!['ECONNRESET','UND_ERR_SOCKET'].includes(code))throw error
        response=await send()
      }
      if(!response.ok)throw Error(String(response.status))
      return await response.json()
    }finally{clearTimeout(timer)}
  }
  let pending=null
  return {
    video:id=>({uri:base+'/jobs/'+id+'/video',contentType:'progressive',headers:{Authorization:'Bearer '+token}}),
    async sync(){
      const waiting=pending
      const state=await call('/sync')
      if(waiting&&pending===waiting&&state?.wallet&&Array.isArray(state.jobs)&&
          state.jobs.some(job=>job?.requestId===waiting.requestId&&job.id)){
        pending=null
      }
      return state
    },
    rehearse:(id,revision)=>call('/team/rehearse',{id,revision}),
    media:(id,ext)=>({uri:base+'/team/'+id+'.'+ext,headers:{Authorization:'Bearer '+token}}),
    async submit(template,count,offer){
      if(!pending&&template===undefined)throw Error('NO_PENDING')
      if(!pending)pending={requestId:'mob_'+Date.now()+'_'+Math.random().toString(36).slice(2),
        template,model:offer?.model,amount:offer?.amount,face:'sim_face',looks:Array.from({length:count},(_,i)=>'sim_look_'+i)}
      const sent=pending
      let job
      try{job=await call('/jobs',sent)}
      catch(e){if(pending===sent&&['400','409','422'].includes(e.message))pending=null;throw e}
      if(job.requestId!==sent.requestId)throw Error('MISMATCH')
      if(pending===sent)pending=null
      return job
    },
    pending:()=>!!pending,
    decide:(id,action)=>call('/jobs/'+id+'/'+action,{})
  }
}
module.exports={connect,privateIp}
