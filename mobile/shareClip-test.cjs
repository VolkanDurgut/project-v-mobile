const assert=require('node:assert/strict')
const {shareClip}=require('./shareClip')
async function test(){
  let uri='file:///cache/sample.mp4',calls=[]
  const asset={type:'mp4',downloadAsync:async()=>({localUri:uri})}
  const Asset={fromModule:()=>asset}
  const Share={share:async payload=>{calls.push(payload);return {action:'dismissedAction'}}}
  let copies=0,closed=false
  class File{
    constructor(...parts){this.uri=parts.join('/')}
    async copy(target,options){
      assert.equal(this.uri,uri)
      assert.equal(options.overwrite,true)
      copies++
    }
  }
  const deps={File,cache:'file:///cache',demos:{0:0,2:1,3:2}}
  const run=(id=0,active=true)=>shareClip(id,Asset,Share,()=>active&&!closed,deps)
  assert.equal((await run()).action,'dismissedAction')
  await run(1)
  await run(2)
  assert.deepEqual(calls,['Outfit-Spin','Weekly-Outfits','Luxury-Walk'].map(name=>({url:'file:///cache/Project-V-'+name+'-Demo.mp4'})))
  await assert.rejects(run(999))
  await shareClip(0,Asset,Share,()=>!closed,{...deps,File:class extends File{async copy(){closed=true}}})
  closed=false
  await run(1,false)
  await assert.rejects(run('file:///private.jpg'))
  for(uri of [null,'https://example.org/a.mp4','file:///cache/photo.jpg'])await assert.rejects(run())
  asset.type='jpg'
  await assert.rejects(run())
  assert.equal(calls.length,3);assert.equal(copies,3)
  console.log('PASS demo MP4 only, cancellation, unmount, invalid media')
}
test().catch(e=>{console.error(e);process.exitCode=1})
