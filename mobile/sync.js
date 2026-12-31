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
  const results=resultQueue()
  let pending=null
  return {
    results,
    video:id=>({uri:base+'/jobs/'+id+'/video',contentType:'progressive',headers:{Authorization:'Bearer '+token}}),
    async sync(){
      const waiting=pending
      const state=await call('/sync')
      if(waiting&&pending===waiting&&state?.wallet&&Array.isArray(state.jobs)&&
          state.jobs.some(job=>job?.requestId===waiting.requestId&&job.id)){
        pending=null
      }
      if(state?.wallet&&Array.isArray(state.jobs))results.observe(state.jobs)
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
const labels={motion:'Örnek video teslim bekliyor',queued:'Sırada',running:'İşleniyor',awaiting_approval:'Onay bekliyor',completed:'Tamamlandı',failed:'Başarısız',cancelled:'İptal edildi',expired:'Onay süresi doldu',uncertain:'İnceleme gerekiyor'};
const active=j=>['queued','running','motion','awaiting_approval'].includes(j.status);

function jobSummary(jobs){
  if(!Array.isArray(jobs))throw Error('DATA')
  const running=jobs.filter(active)
  const current=running.find(j=>j.status==='awaiting_approval'||j.status==='motion')||running[0]
  if(!current)return null
  const title=require('./studio').templates[current.template]?.[0]
  if(!title||!Array.isArray(current.frames)||!Array.isArray(current.looks))throw Error('DATA')
  const count=running.length>1?' · '+running.length+' aktif iş':''
  const progress=current.status==='running'?' · '+current.frames.length+'/'+Math.max(1,current.looks.length)+' kare':''
  return title+' · '+labels[current.status]+progress+count
}
// A new connection starts with history, not a batch of unread notifications.
function resultQueue(){
  const tracked=new Set(),finished=new Set()
  let unread=[]
  return {
    observe(jobs){
      for(const job of jobs){
        if(!job?.id||finished.has(job.id))continue
        if(active(job)){tracked.add(job.id);continue}
        if(job.status==='completed'){
          if(tracked.has(job.id)&&require('./studio').templates[job.template]){
            unread.push({id:job.id,template:job.template,hasVideo:job.hasVideo===true})
          }
          finished.add(job.id)
        }
        tracked.delete(job.id)
      }
    },
    peek:()=>unread[0],
    dismiss(id){unread=unread.filter(item=>item.id!==id)}
  }
}
module.exports={connect,privateIp,labels,active,jobSummary,resultQueue}
