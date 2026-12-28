'use strict'
const {randomUUID}=require('node:crypto')
const {templates,ready}=require('./mobile/studio')

// Test-only identifiers. No paths, URLs, image bytes or provider credentials.
const validId=value=>typeof value==='string' && /^[A-Za-z0-9_-]{1,64}$/.test(value)
const synthetic=value=>validId(value) && value.startsWith('sim_') && value.length>4


const {DatabaseSync}=require('node:sqlite')
const {limits24}=require('./pilot.cjs')
// Synthetic units only. This module never sends a provider request.
const simulation={daily:500,perJob:60,perRequest:20,parallel:1,rates:{portrait:10,first:20,next:10}}
function createJobService(file='project-v-jobs.sqlite',now=Date.now,policy=simulation){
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

  const budget=limits24(policy,null,()=>new Date(now()),db)
  function atomic(fn){
    db.exec('BEGIN IMMEDIATE')
    try{
      const result=fn()
      db.exec('COMMIT')
      return result
    }finally{if(db.isTransaction)db.exec('ROLLBACK')}
  }
  // Demo tokens are independent from provider costs. Only a claim creates a hold.
  const grant=100, price=40
  db.exec(`CREATE TABLE IF NOT EXISTS demo_tokens(
    job TEXT NOT NULL REFERENCES pv_jobs(id),
    account TEXT NOT NULL,
    kind TEXT NOT NULL CHECK(kind IN ('hold','charge','refund')),
    amount INTEGER NOT NULL CHECK(amount>0),
    created INTEGER NOT NULL,
    PRIMARY KEY(job,kind)
  );
  CREATE UNIQUE INDEX IF NOT EXISTS one_settlement ON demo_tokens(job) WHERE kind!='hold';
  CREATE INDEX IF NOT EXISTS token_owner ON demo_tokens(account);`)
  function wallet(account){
    if(!validId(account))throw Error('INVALID_ACCOUNT')
    const history=db.prepare('SELECT job,kind,amount,created FROM demo_tokens WHERE account=? ORDER BY rowid').all(account)
    let held=0,spent=0
    for(const {kind,amount} of history){
      held+=kind==='hold'?amount:-amount
      if(kind==='charge')spent+=amount
    }
    return {grant,available:grant-held-spent,held,spent,history}
  }
  function settle(id,kind){
    // Jobs already in progress before migration had no hold and remain free.
    db.prepare(`INSERT INTO demo_tokens(job,account,kind,amount,created)
      SELECT job,account,?,amount,? FROM demo_tokens WHERE job=? AND kind='hold'`).run(kind,now(),id)
  }
  // Charges finalize an existing hold, so only refunds restore availability.
  const available=db.prepare(`SELECT ? - COALESCE(SUM(CASE kind
    WHEN 'hold' THEN amount WHEN 'refund' THEN -amount ELSE 0 END),0) AS balance
    FROM demo_tokens WHERE account=?`)
  function claim(){
    return atomic(()=>{
      const rowToClaim=db.prepare("SELECT * FROM pv_jobs WHERE status='queued' ORDER BY rowid LIMIT 1").get()
      const job=unpack(rowToClaim)
      if(!job)return null
      const {account}=rowToClaim
      if(available.get(grant,account).balance<price){
        db.prepare("UPDATE pv_jobs SET status='failed' WHERE id=?").run(job.id)
        return {blocked:'insufficient_tokens'}
      }
      const models=job.looks.length?job.looks.map((_,i)=>i?'next':'first'):['portrait']
      const denied=budget.reserve(job.id,models)
      if(denied){
        const [code,reason]=denied
        if(code!==429)db.prepare("UPDATE pv_jobs SET status=? WHERE id=?").run(code===409?'uncertain':'failed',job.id)
        return {blocked:reason}
      }
      db.prepare("INSERT INTO demo_tokens VALUES(?,?,'hold',?,?)").run(job.id,account,price,now())
      const ticket=randomUUID()
      const row=db.prepare("UPDATE pv_jobs SET status='running',ticket=?,deadline=? WHERE id=? RETURNING *")
        .get(ticket,now()+60000,job.id)
      return {job:unpack(row),ticket}
    })
  }
  function owns(id,ticket){
    return validId(ticket)&&db.prepare("SELECT 1 FROM pv_jobs WHERE id=? AND status='running' AND ticket=? AND deadline>?").get(id,ticket,now())
  }
  function stage(id,ticket,n,action){
    return atomic(()=>{
      if(!owns(id,ticket)||!Number.isInteger(n)||!['start','complete'].includes(action))return false
      budget[action](id,n)
      return true
    })
  }
  function finish(id,ticket,status){
    return atomic(()=>{
      if(!['awaiting_approval','failed','cancelled'].includes(status)||!owns(id,ticket))return false
      const stages=budget.report(id)
      if(status==='awaiting_approval'&&(!stages.length||stages.some(x=>x.state!=='completed')))return false
      if(!budget.finish(id))return false
      if(status!=='awaiting_approval')settle(id,'refund')
      db.prepare('UPDATE pv_jobs SET status=?,ticket=NULL,deadline=NULL WHERE id=?').run(status,id)
      return true
    })
  }
  function decide(account,id,status){
    if(!validId(account)||!validId(id))return false
    const allowed=status==='completed'?"status='awaiting_approval'":
      status==='cancelled'?"status IN ('queued','awaiting_approval')":null
    if(!allowed)return false
    return atomic(()=>{
      const changed=db.prepare('UPDATE pv_jobs SET status=? WHERE account=? AND id=? AND '+allowed)
        .run(status,account,id).changes
      if(changed)settle(id,status==='completed'?'charge':'refund')
      return changed===1
    })
  }
  // An expired worker may already have incurred costs. Never auto-retry.
  function recover(){
    return atomic(()=>{
      const rows=db.prepare("UPDATE pv_jobs SET status='uncertain',ticket=NULL,deadline=NULL WHERE status='running' AND deadline<=? RETURNING id").all(now())
      for(const {id} of rows){
        budget.finish(id)
        settle(id,'refund')
      }
      return rows.length
    })
  }
  recover()
  return {create,get,wallet,claim,stage,report:budget.report,finish,decide,recover,close:()=>db.close()}
}
module.exports={createJobService}
