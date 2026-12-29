'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {once}=require('./spin-once.cjs')
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'pv-once-'))
const file=path.join(dir,'claim')
const jpeg=n=>Buffer.from([0,0,0,5,255,216,n,255,217])
const packet=(approved=3)=>Buffer.concat([Buffer.from(JSON.stringify({key:'fake-only',approved})+'\n'),jpeg(1),jpeg(2)])
async function test(){
  let posts=0
  const mock=async task=>{
    posts++
    assert.equal(task.inputs.num_images,1)
    assert.equal(task.model_name,'product-to-model')
    return 'sample'
  }
  assert.equal(require('node:child_process').spawnSync(process.execPath,[require.resolve('./spin-once.cjs')],{input:Buffer.alloc(0)}).status,3)
  await assert.rejects(once(packet(0),file,mock))
  await assert.rejects(once(Buffer.concat([packet(),jpeg(3)]),file,mock))
  assert.equal(await once(packet(),file,mock),'sample')
  await assert.rejects(once(packet(),file,mock),{code:'EEXIST'})
  assert.equal(fs.readFileSync(file,'utf8'),'completed')
  const lost=file+'-lost'
  await assert.rejects(once(packet(),lost,async()=>{throw Error('timeout')}))
  await assert.rejects(once(packet(),lost,mock),{code:'EEXIST'})
  assert.equal(posts,1)
  console.log('PASS 041-U locked CLI, consent, single frame, duplicate and timeout')
}
test().finally(()=>{for(const f of [file,file+'-lost'])fs.rmSync(f,{force:true});fs.rmdirSync(dir)})
