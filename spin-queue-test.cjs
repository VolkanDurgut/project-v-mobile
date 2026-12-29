const assert=require('node:assert/strict')
const {createJobService}=require('./job-service.cjs')
const {fakeFashn,runNext}=require('./demo-worker.cjs')
const {rehearse}=require('./spin-queue.cjs')
async function test(){
  const db=createJobService(':memory:')
  try{
    const {id}=db.create('team',{requestId:'demo',template:0,face:'sim_face',looks:['sim_a','sim_b']})
    const job=await runNext(db,fakeFashn())
    await assert.rejects(rehearse(db,'team',id),/APPROVED/)
    assert.ok(db.motion.start('team',id))
    await assert.rejects(rehearse(db,'other',id),/APPROVED/)
    const before=db.get('team',id)
    let n=0,polls=0
    const out=await rehearse(db,'team',id,async(method,url,body)=>{
      if(method==='POST'){
        assert.equal(body.image_url,'https://frames.invalid/'+job.frames[n]+'.jpg')
        assert.equal(body.keep_original_sound,false)
        assert.equal(body.character_orientation,'video')
        polls=0
        return {request_id:'r'+(++n),status_url:'https://wrong.invalid/'}
      }
      assert.ok(url.startsWith('https://queue.fal.run/fal-ai/kling-video/requests/r'+n))
      if(url.endsWith('/status'))return {status:['IN_QUEUE','IN_PROGRESS','COMPLETED'][polls++]}
      return {video:{url:'https://demo.invalid/v'+n+'.mp4'}}
    })
    assert.equal(n,2)
    assert.deepEqual(out.clips.map(c=>c.output),[[0,96],[96,192]])
    assert.equal(out.liveLimit,0)
    for(const [state,pattern] of [['IN_QUEUE',/UNCERTAIN/],['FAILED',/MOTION_FAILED/],['COMPLETED',/INVALID_VIDEO/]]){
      const {id:other}=db.create(state,{requestId:'demo',template:0,face:'sim_face',looks:['sim_a','sim_b']})
      await runNext(db,fakeFashn())
      assert.ok(db.motion.start(state,other))
      let submits=0
      await assert.rejects(rehearse(db,state,other,async m=>m==='POST'?{request_id:state+(++submits)}:{status:state}),pattern)
      assert.equal(submits,1)
      if(state==='FAILED'){
        assert.equal(db.wallet(state).available,100)
        assert.equal(db.motion.fail(state,other),false)
      }
    }
    assert.deepEqual(db.get('team',id),before)
    console.log('PASS 041-J offline approved frames -> two motion jobs -> 192-frame edit plan')
  }finally{db.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
