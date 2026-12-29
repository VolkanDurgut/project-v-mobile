const assert=require('node:assert/strict')
const {archive,limit}=require('./archive')
const {demo,start}=require('./demo')
const files=new Map()
class File {
  constructor(dir,name){this.uri=name?dir.uri+'/'+name:dir}
  get name(){return this.uri.split('/').pop()}
  get exists(){return files.has(this.uri)}
  get size(){return files.get(this.uri)?.size}
  get md5(){return files.get(this.uri)?.hash}
  async copy(target){
    files.set(target.uri,files.get(this.uri))
    if(this.size===1)throw Error('DISK')
  }
  moveSync(target){files.set(target.uri,files.get(this.uri));this.delete()}
  delete(){files.delete(this.uri)}
}
class Directory {
  constructor(base,name){this.uri=base+'/'+name}
  get exists(){return files.has(this.uri)}
  create(){files.set(this.uri,null)}
  list(){return [...files.keys()].filter(k=>k.startsWith(this.uri+'/')).map(k=>new File(k))}
  delete(){this.list().forEach(f=>f.delete());files.delete(this.uri)}
}
const open=()=>archive({File,Directory,Paths:{document:'file:///local'}})
async function test(){
  const src='file:///picker/photo.jpg'
  const photo=(n,size=42)=>files.set(src,{size,hash:n.toString(16).padStart(32,'0')})
  const a=open()
  photo(1)
  assert.deepEqual(a.list(),[])
  await assert.rejects(a.save('face','https://example.org/a.jpg'),/FORMAT/)
  const face=await a.save('face',src)
  await assert.rejects(a.save('face',src),/DUPLICATE/)
  const look=await a.save('add',src)
  const b=open()
  assert.equal(b.list().find(x=>x.uri===face).role,'face')
  assert.throws(()=>b.remove(src),/MISSING/)
  b.remove(face)
  assert.deepEqual(a.list().map(x=>x.uri),[look])
  const other={photos:[src,look]}
  const state=demo({...start,productions:[{title:'A',seconds:8,photos:[face,look]},other]},{type:'removeArchived',uri:face})
  assert.deepEqual(state.productions,[{title:'A',seconds:8,count:1},other])
  photo(2,1)
  await assert.rejects(a.save('add',src),/DISK/)
  assert.ok(![...files.keys()].some(k=>k.endsWith('.part')))
  photo(2,16777217)
  await assert.rejects(a.save('add',src),/SIZE/)
  for(let i=2;i<=limit;i++){photo(i);await a.save('add',src)}
  photo(limit+1)
  await assert.rejects(a.save('add',src),/FULL/)
  b.clear()
  assert.deepEqual(open().list(),[])
  assert.deepEqual([...files.keys()],[src])
  console.log('PASS 042-B26 archive restart, duplicate, removal, previews, failed copy, limits and reset')
}
test().catch(error=>{console.error(error);process.exitCode=1})
