'use strict'
const {randomUUID}=require('node:crypto')
const {templates,ready}=require('./mobile/studio')

// Test-only identifiers. No paths, URLs, image bytes or provider credentials.
const validId=value=>typeof value==='string' && /^[A-Za-z0-9_-]{1,64}$/.test(value)
const synthetic=value=>validId(value) && value.startsWith('sim_') && value.length>4

function createJobService(){
  const jobs=new Map()
  const requests=new Map()

  // account comes from the trusted caller, never from the job payload.
  function create(account,input){
    if(!validId(account)||!input||!validId(input.requestId))throw Error('INVALID_REQUEST')
    const {requestId,template,face,looks}=input
    if(!Number.isInteger(template)||!templates[template]||!synthetic(face)||
       !Array.isArray(looks)||!ready({template,face,looks}))throw Error('INVALID_INPUT')
    const ordered=Array.from(looks)
    if(!ordered.every(synthetic))throw Error('INVALID_INPUT')
    const key=JSON.stringify([account,requestId])
    const content=JSON.stringify([template,face,ordered])
    const previous=requests.get(key)
    if(previous){
      if(previous.content!==content)throw Error('REQUEST_CONFLICT')
      return get(account,previous.id)
    }
    const id=randomUUID()
    const job=Object.freeze({id,requestId,template,face,looks:Object.freeze(ordered),status:'queued'})
    jobs.set(id,{account,job})
    requests.set(key,{id,content})
    return job
  }
  function get(account,id){
    const entry=jobs.get(id)
    return entry && entry.account===account ? entry.job : null
  }
  return {create,get}
}
module.exports={createJobService}
