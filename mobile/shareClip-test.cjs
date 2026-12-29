const assert=require('node:assert/strict')
const {shareClip}=require('./shareClip')
async function test(){
  let uri='file:///cache/sample.mp4',calls=[]
  const asset={type:'mp4',downloadAsync:async()=>({localUri:uri})}
  const Asset={fromModule:()=>asset}
  const Share={share:async payload=>{calls.push(payload);return {action:'dismissedAction'}}}
  const run=(id=0,active=true)=>shareClip(id,Asset,Share,()=>active)
  assert.equal((await run()).action,'dismissedAction')
  assert.deepEqual(calls,[{url:uri}])
  await run(1,false)
  await assert.rejects(run('file:///private.jpg'))
  for(uri of [null,'https://example.org/a.mp4','file:///cache/photo.jpg'])await assert.rejects(run())
  asset.type='jpg'
  await assert.rejects(run())
  assert.equal(calls.length,1)
  console.log('PASS demo MP4 only, cancellation, unmount, invalid media')
}
test().catch(e=>{console.error(e);process.exitCode=1})
