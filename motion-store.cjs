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
  function deliver(account,id,ref){
    return active(account,id,()=>{
      if(typeof ref!=='string'||!/^sim_[a-zA-Z0-9_-]{1,60}$/.test(ref)||!step.get(id,2)?.video)return false
      if(!db.prepare('INSERT OR IGNORE INTO spin_receipts VALUES(?,?)').run(id,ref).changes)return false
      db.prepare("UPDATE pv_jobs SET status='completed',deadline=NULL WHERE id=?").run(id)
      settle(id,'charge')
      return true
    })
  }
  function fail(account,id){
    return active(account,id,()=>{
      db.prepare("UPDATE pv_jobs SET status='failed',deadline=NULL WHERE id=?").run(id)
      settle(id,'refund')
      return true
    })
  }
  return {start,claim,record,deliver,fail}
}
module.exports={motionStore}
