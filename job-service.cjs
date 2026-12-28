'use strict'
const {randomUUID}=require('node:crypto')
const {templates,ready}=require('./mobile/studio')

// Test-only identifiers. No paths, URLs, image bytes or provider credentials.
const validId=value=>typeof value==='string' && /^[A-Za-z0-9_-]{1,64}$/.test(value)
const synthetic=value=>validId(value) && value.startsWith('sim_') && value.length>4


const {DatabaseSync}=require('node:sqlite')
function createJobService(file='project-v-jobs.sqlite',now=Date.now){
  const db=new DatabaseSync(file)
  db.exec(`
    PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS pv_jobs(
      id TEXT PRIMARY KEY, account TEXT NOT NULL, requestId TEXT NOT NULL,
      content TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'queued',
      ticket TEXT, deadline INTEGER, UNIQUE(account,requestId)
    );
    CREATE INDEX IF NOT EXISTS pv_status ON pv_jobs(status);
  `)
  function unpack(row){
    if(!row)return null
    const {id,requestId,status,content}=row
    const [template,face,looks]=JSON.parse(content)
    return Object.freeze({id,requestId,status,template,face,looks:Object.freeze(looks)})
  }
  // account comes from the trusted caller, never from the job payload.
  function create(account,input){
    if(!validId(account)||!input||!validId(input.requestId))throw Error('INVALID_REQUEST')
    const {requestId,template,face,looks}=input
    if(!Number.isInteger(template)||!templates[template]||!synthetic(face)||
       !Array.isArray(looks)||!ready({template,face,looks}))throw Error('INVALID_INPUT')
    const ordered=Array.from(looks)
    if(!ordered.every(synthetic))throw Error('INVALID_INPUT')

    const content=JSON.stringify([template,face,ordered])
    db.prepare('INSERT INTO pv_jobs(id,account,requestId,content) VALUES(?,?,?,?) ON CONFLICT(account,requestId) DO NOTHING')
      .run(randomUUID(),account,requestId,content)
    const row=db.prepare('SELECT * FROM pv_jobs WHERE account=? AND requestId=?').get(account,requestId)
    if(row.content!==content)throw Error('REQUEST_CONFLICT')
    return unpack(row)
  }
  function get(account,id){
    if(!validId(account)||!validId(id))return null
    return unpack(db.prepare('SELECT * FROM pv_jobs WHERE account=? AND id=?').get(account,id))
  }
  // Internal worker only. The one-use ticket never appears in account queries.
  function claim(){
    const row=db.prepare(`UPDATE pv_jobs SET status='running',ticket=?,deadline=?
      WHERE rowid=(SELECT rowid FROM pv_jobs WHERE status='queued' ORDER BY rowid LIMIT 1)
      AND status='queued' RETURNING *`).get(randomUUID(),now()+60000)
    return row?{job:unpack(row),ticket:row.ticket}:null
  }
  function finish(id,ticket,status){
    if(!['awaiting_approval','failed'].includes(status)||!validId(ticket))return false
    return db.prepare(`UPDATE pv_jobs SET status=?,ticket=NULL,deadline=NULL
      WHERE id=? AND status='running' AND ticket=? AND deadline>?`).run(status,id,ticket,now()).changes===1
  }
  function decide(account,id,status){
    if(!validId(account)||!validId(id))return false
    const allowed=status==='completed'?"status='awaiting_approval'":
      status==='cancelled'?"status IN ('queued','awaiting_approval')":null
    if(!allowed)return false
    return db.prepare('UPDATE pv_jobs SET status=? WHERE account=? AND id=? AND '+allowed)
      .run(status,account,id).changes===1
  }
  // An expired worker may already have incurred costs. Never auto-retry.
  function recover(){
    return db.prepare(`UPDATE pv_jobs SET status='uncertain',ticket=NULL,deadline=NULL
      WHERE status='running' AND deadline<=?`).run(now()).changes
  }
  recover()
  return {create,get,claim,finish,decide,recover,close:()=>db.close()}
}
module.exports={createJobService}
