'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const file=require('node:path').join(require('node:os').tmpdir(),require('node:crypto').randomUUID()+'.json')
const {readCatalog}=require('./catalog-source.cjs')
const {parseCatalog,featured}=require('./mobile/catalog')
const db=require('./job-service.cjs').createJobService(':memory:')
const api=require('./local-demo.cjs').localDemo(db,{catalog:()=>readCatalog(file)})
async function test(){
  const url=await api.listen(0,false)
  const client=require('./mobile/sync').connect(url.slice(7)+':'+api.session('test'))
  assert.equal((await fetch(url+'/sync')).status,401)
  const sync=async()=>parseCatalog((await client.sync()).catalog).ids
  assert.deepEqual(await sync(),[])
  fs.writeFileSync(file,JSON.stringify({version:1,ids:[7,3],source:'private'}))
  const data=await client.sync()
  assert.deepEqual(data.catalog,{version:1,ids:[7,3]})
  const ids=parseCatalog(data.catalog).ids
  assert.deepEqual(featured([0,1,2,3,7],ids,{0:1,2:2,3:3},false),[7,3,0,2])
  assert.deepEqual(featured([2,7],ids,{2:1},false),[7,2])
  for(const bad of ['{','x'.repeat(1025),'{"version":1,"ids":[3,3]}','{"version":1,"ids":[8]}']){
    fs.writeFileSync(file,bad)
    await assert.rejects(sync,/INVALID_CATALOG/)
    assert.equal((await client.sync()).wallet.available,100)
  }
  fs.writeFileSync(file,'{"version":1,"ids":[]}')
  assert.deepEqual(await sync(),[])
  console.log('PASS catalog sync, access check, refresh, invalid file, filters and reset')
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await api.close();db.close();if(fs.existsSync(file))fs.unlinkSync(file)})
