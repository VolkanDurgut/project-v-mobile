'use strict'
// Local fixture clips stand in for provider outputs. Never read personal media or credentials.
const assert=require('node:assert/strict')
const fs=require('node:fs'), path=require('node:path'), os=require('node:os')
const {execFileSync}=require('node:child_process')
const {createJobService}=require('./job-service.cjs')
const {fakeFashn,runNext}=require('./demo-worker.cjs')
const {rehearse}=require('./spin-queue.cjs')
const run=(command,...args)=>execFileSync(command,args,{cwd:__dirname,stdio:'inherit',timeout:120000})
async function test(){
  run('python','-B','-m','unittest','spin_inputs_test')
  run(process.execPath,'--no-warnings','spin-once-test.cjs')
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pv-rehearsal-'))
  const refs=path.join(dir,'refs'), target=path.join(dir,'result.mp4')
  let db
  try{
    run('python','-B','spin_motion.py','--demo','--start','1.5','--out',refs)
    const plan=JSON.parse(fs.readFileSync(path.join(refs,'plan.json'),'utf8'))
    assert.equal(plan.offline,true)
    assert.equal(plan.liveLimit,0)
    assert.deepEqual(plan.jobs.map(j=>j.look),[1,2])
    db=createJobService(':memory:')
    const owner='pilot'
    const {id}=db.create(owner,{requestId:'dryrun',template:0,face:'sim_face',looks:['sim_a','sim_b']})
    const job=await runNext(db,fakeFashn())
    assert.ok(db.motion.start(owner,id))
    let posts=0
    const result=await rehearse(db,owner,id,async(method,url,body)=>{
      if(method==='POST'){
        const ref=plan.jobs[posts]
        assert.equal(body.image_url,'https://frames.invalid/'+job.frames[posts]+'.jpg')
        assert.equal(body.video_url,'https://motion.invalid/look-'+ref.look+'.mp4')
        assert.equal(body.keep_original_sound,false)
        return {request_id:'ref'+(++posts)}
      }
      assert.equal(method,'GET')
      if(url.endsWith('/status'))return {status:'COMPLETED'}
      assert.ok(url.endsWith('/ref'+posts))
      return {video:{url:'https://output.invalid/motion-'+posts+'.mp4'}}
    })
    assert.equal(posts,2)
    assert.equal(result.publish,false)
    assert.equal(result.liveLimit,0)
    assert.deepEqual(result.clips.map(c=>c.output),[[0,96],[96,192]])
    const clips=result.clips.map((clip,i)=>{
      const ref=plan.jobs[i]
      assert.equal(clip.video,'https://output.invalid/'+ref.file)
      assert.deepEqual(clip.reference,ref.reference)
      return path.join(refs,ref.file)
    })
    run('python','-B','spin_edit.py',...clips,'--out',target)
    const mp4=fs.readFileSync(target)
    assert.ok(db.motion.stageVideo(owner,id,mp4))
    assert.equal(db.motion.collect('other',id),null)
    assert.equal(db.wallet(owner).spent,0)
    for(let i=0;i<2;i++)assert.ok(db.motion.collect(owner,id).equals(mp4))
    assert.equal(db.wallet(owner).spent,40)
    assert.equal(db.wallet(owner).held,0)
    console.log('PASS 042-B31 offline fixtures, 2 simulated jobs, 192 frames, 2 reads, 1 demo charge')
  }finally{
    db?.close()
    fs.rmSync(dir,{recursive:true,force:true})
  }
}
test().catch(error=>{console.error(error);process.exitCode=1})
