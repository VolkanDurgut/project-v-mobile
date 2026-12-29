'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {createJobService}=require('./job-service.cjs')
const {fakeFashn,runNext}=require('./demo-worker.cjs')
const {rehearse}=require('./spin-queue.cjs')
async function test(){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pv-motion-'))
  let time=1000
  const open=()=>createJobService(path.join(dir,'jobs.sqlite'),()=>time)
  let db=open()
  async function start(requestId){
    const {id}=db.create('a',{requestId,template:0,face:'sim_face',looks:['sim_a','sim_b']})
    await runNext(db,fakeFashn())
    assert.ok(db.motion.start('a',id))
    assert.equal(db.decide('a',id,'completed'),false)
    assert.equal(db.motion.collect('a',id),null)
    return id
  }
  try{
    const id=await start('one')
    let posts=0,offline=true
    const transport=async(method,url)=>{
      if(method==='POST')return {request_id:'r'+(++posts)}
      if(offline&&url.includes('/r2/'))throw Error('DISCONNECTED')
      if(url.endsWith('/status'))return {status:'COMPLETED'}
      return {video:{url:'https://output.invalid/'+url.split('/').pop()+'.mp4'}}
    }
    await assert.rejects(rehearse(db,'a',id,transport),/DISCONNECTED/)
    db.close()
    db=open()
    offline=false
    const result=await rehearse(db,'a',id,transport)
    assert.equal(result.clips.length,2)
    await rehearse(db,'a',id,async()=>{throw Error('REPLAY')})
    assert.equal(posts,2)
    assert.equal(db.wallet('a').held,40)
    assert.equal(db.wallet('a').spent,0)
    const clip=name=>fs.readFileSync(path.join(__dirname,'mobile','clips',name+'.mp4'))
    const target=path.join(dir,'spin.mp4')
    require('node:child_process').execFileSync('python',['-B',path.join(__dirname,'spin_edit.py'),'--demo','--out',target])
    const video=fs.readFileSync(target)
    assert.equal(db.motion.stageVideo('a',id,video.subarray(0,-100)),false)
    assert.equal(db.motion.stageVideo('a',id,clip('luxury')),false)
    assert.equal(db.motion.collect('a',id),null)
    assert.equal(db.motion.stageVideo('b',id,video),false)
    assert.ok(db.motion.stageVideo('a',id,video))
    db.close()
    db=open()
    const audit=new (require('node:sqlite').DatabaseSync)(path.join(dir,'jobs.sqlite'))
    try{
      const write=audit.prepare('UPDATE spin_files SET video=? WHERE job=?')
      write.run(Buffer.from('broken'),id)
      assert.equal(db.motion.collect('a',id),null)
      write.run(video,id)
    }finally{audit.close()}
    assert.equal(db.motion.collect('b',id),null)
    assert.equal(db.wallet('a').spent,0)
    assert.ok(db.motion.collect('a',id).equals(video))
    assert.ok(db.motion.collect('a',id).equals(video))
    assert.equal(db.wallet('a').history.filter(x=>x.kind==='charge').length,1)
    console.log('PASS 041-L MP4 validation, restart, owner retrieval and free replay')
    assert.equal(db.wallet('a').spent,40)
    const lost=await start('lost')
    await assert.rejects(rehearse(db,'a',lost,async()=>{throw Error('LOST')}),/LOST/)
    db.close()
    db=open()
    await assert.rejects(rehearse(db,'a',lost,transport),/QUEUE_UNCERTAIN/)
    assert.equal(posts,2)
    time+=1800001
    assert.equal(db.wallet('a').held,0)
    assert.equal(db.wallet('a').available,60)
    assert.equal(db.get('a',lost).status,'expired')
    assert.equal(db.wallet('a').history.filter(x=>x.kind==='refund').length,1)
    console.log('PASS 041-K restart, no duplicate POST, one delivery charge, lost ID and expiry refund')
  }finally{db.close();fs.rmSync(dir,{recursive:true,force:true})}
}
test().catch(e=>{console.error(e);process.exitCode=1})
