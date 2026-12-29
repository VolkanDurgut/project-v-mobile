'use strict'
// Server-only rehearsal. A null remote ID means a POST may have left the process.
function motionStore(db,atomic,now,expire,settle,get){
  db.exec(`CREATE TABLE IF NOT EXISTS spin_steps(
    job TEXT REFERENCES pv_jobs(id), look INTEGER CHECK(look IN (1,2)),
    remote TEXT UNIQUE, video TEXT, PRIMARY KEY(job,look), UNIQUE(job,video));
    CREATE TABLE IF NOT EXISTS spin_receipts(
    job TEXT PRIMARY KEY REFERENCES pv_jobs(id), ref TEXT UNIQUE NOT NULL);`)
  const step=db.prepare('SELECT remote,video FROM spin_steps WHERE job=? AND look=?')
  function start(account,id){
    return atomic(()=>{
      expire(now())
      const job=get(account,id)
      if(job?.status!=='awaiting_approval'||job.template!==0||job.looks.length!==2||
        new Set(job.frames).size!==2||(job.model&&job.model!=='Standard'))return false
      db.prepare("UPDATE pv_jobs SET status='motion',deadline=? WHERE id=?").run(now()+1800000,id)
      return true
    })
  }
  function active(account,id,fn){
    return atomic(()=>{
      expire(now())
      if(get(account,id)?.status!=='motion')return false
      return fn()
    })
  }
  function claim(account,id,look){
    return active(account,id,()=>{
      if(look!==1&&(look!==2||!step.get(id,1)?.video))return false
      const previous=step.get(id,look)
      if(previous)return previous
      db.prepare('INSERT INTO spin_steps(job,look) VALUES(?,?)').run(id,look)
      return {submit:true}
    })
  }
  function record(account,id,look,key,video){
    if(typeof key!=='string'||!/^[-a-zA-Z0-9_]{1,100}$/.test(key))return false
    return active(account,id,()=>{
      if(video===undefined)return !!db.prepare('UPDATE OR IGNORE spin_steps SET remote=? WHERE job=? AND look=? AND remote IS NULL').run(key,id,look).changes
      if(typeof video!=='string'||!/^https:\/\/[a-z0-9-]+\.invalid\/[a-zA-Z0-9_-]+\.mp4$/.test(video))return false
      return !!db.prepare('UPDATE OR IGNORE spin_steps SET video=? WHERE job=? AND look=? AND remote=? AND video IS NULL').run(video,id,look,key).changes
    })
  }
  db.exec(`CREATE TABLE IF NOT EXISTS spin_files(
    job TEXT PRIMARY KEY REFERENCES pv_jobs(id), digest TEXT NOT NULL, video BLOB NOT NULL);
    CREATE TRIGGER IF NOT EXISTS spin_discard AFTER UPDATE OF status ON pv_jobs
    WHEN NEW.status IN ('expired','failed','cancelled')
    BEGIN DELETE FROM spin_files WHERE job=NEW.id; END;`)
  const hash=bytes=>require('node:crypto').createHash('sha256').update(bytes).digest('hex')
  // Trusted local worker only. Decode before taking the transaction lock.
  function stageVideo(account,id,bytes){
    if(get(account,id)?.status!=='motion'||!step.get(id,2)?.video||
       !Buffer.isBuffer(bytes)||bytes.length>32*1024*1024||bytes.length<16)return false
    const input=Buffer.from(bytes)
    const check=require('node:child_process').spawnSync('python',
      ['-B',require('node:path').join(__dirname,'spin_validate.py')],
      {input,timeout:30000,windowsHide:true})
    if(check.error||check.signal)throw Error('VALIDATOR_UNAVAILABLE')
    if(check.status!==0)return false
    return active(account,id,()=>!!db.prepare('INSERT OR IGNORE INTO spin_files VALUES(?,?,?)')
      .run(id,hash(input),input).changes)
  }
  // Owner retrieval and first settlement share one transaction. Replays are free.
  function collect(account,id){
    return atomic(()=>{
      expire(now())
      const job=get(account,id)
      if(!job||!['motion','completed'].includes(job.status))return null
      const file=db.prepare('SELECT digest,video FROM spin_files WHERE job=?').get(id)
      if(!file||hash(file.video)!==file.digest)return null
      if(job.status==='motion'){
        db.prepare('INSERT INTO spin_receipts VALUES(?,?)').run(id,'demo_'+id)
        db.prepare("UPDATE pv_jobs SET status='completed',deadline=NULL WHERE id=?").run(id)
        settle(id,'charge')
      }
      return Buffer.from(file.video)
    })
  }
  function fail(account,id){
    return active(account,id,()=>{
      db.prepare("UPDATE pv_jobs SET status='failed',deadline=NULL WHERE id=?").run(id)
      settle(id,'refund')
      return true
    })
  }
  function ready(account,id){
    return !!db.prepare("SELECT 1 FROM spin_files f JOIN pv_jobs j ON f.job=j.id WHERE j.account=? AND j.id=? AND j.status IN ('motion','completed')").get(account,id)
  }
  function preview(account,id){
    if(!get(account,id)||!ready(account,id))return null
    const file=db.prepare('SELECT digest,video FROM spin_files WHERE job=?').get(id)
    return file&&hash(file.video)===file.digest?Buffer.from(file.video):null
  }
  return {start,claim,record,stageVideo,collect,fail,preview,ready}
}
module.exports={motionStore}
