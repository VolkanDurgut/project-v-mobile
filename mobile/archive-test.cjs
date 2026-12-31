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
  create(){files.set(this.uri,'')}
  writeSync(text){
    if(File.failNext&&this.name.endsWith('.json')){
      File.failNext=false
      files.set(this.uri,'{')
      throw Error('DISK')
    }
    files.set(this.uri,text)
  }
  textSync(){return files.get(this.uri)}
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
  const {update,initial}=require('./studio')
  const failed='file:///picker/bad.jpg'
  files.set(failed,{size:1,hash:'a'.repeat(32)})
  photo(9)
  await assert.rejects(a.store({template:0,face,looks:[src,failed]}),/DISK/)
  assert.equal(a.list().length,2)
  assert.equal(b.load(),null)
  files.delete(failed)
  await a.store({template:0,face,looks:[src,look]})
  const restored=open().load()
  assert.equal(restored.face,face)
  assert.equal(restored.looks[1],look)
  assert.notEqual(restored.looks[0],look)
  assert.equal(a.list().length,3)
  assert.deepEqual(update(initial,{type:'restore',draft:restored}).looks,restored.looks)
  await assert.rejects(a.store({template:1,face,looks:[]}),/INVALID/)
  b.forget()
  assert.equal(open().load(),null)
  assert.equal(a.list().length,3)
  b.remove(restored.looks[0])
  await a.store({template:2,face:null,looks:[look]})
  assert.deepEqual(open().load(),{template:2,face:null,looks:[look]})
  const key=[...files.keys()].find(k=>k.endsWith('/draft-v1.json'))
  files.set(key,JSON.stringify({template:0,face:null,looks:['../bad.jpg']}))
  assert.throws(()=>open().load(),/MISSING/)
  a.forget()
  await a.store({template:0,face,looks:[look]})
  await a.addDraft({template:2,face:null,looks:[look]})
  await b.addDraft({template:3,face,looks:[look]})
  const rows=open().drafts()
  assert.deepEqual(rows.map(d=>d.template),[3,2,0])
  assert.equal(rows[2].id,0)
  assert.equal(a.list().length,2)
  assert.throws(()=>a.forget('../photo'),/INVALID/)
  b.forget(rows[0].id)
  assert.deepEqual(open().drafts().map(d=>d.template),[2,0])
  assert.equal(a.list().length,2)
  await a.addDraft({template:3,face,looks:[]})
  const broken=open().drafts()[0].id
  files.set(key.replace('draft-v1','draft-'+broken),'bad')
  assert.equal(open().drafts()[0].invalid,true)
  assert.deepEqual(open().load(rows[1].id).looks,[look])
  a.forget(broken)
  await a.addDraft({template:3,face,looks:[]})
  b.remove(face)
  assert.deepEqual(open().drafts().map(d=>d.template),[2])
  assert.equal(open().drafts()[0].looks[0],look)
  console.log('PASS 043-L multiple drafts, legacy, shared photos, corruption and selective removal')
  assert.equal(open().load(),null)
  console.log('PASS 043-K partial draft, restart, order, rollback, invalid path and deletion')
  assert.deepEqual(a.list().map(x=>x.uri),[look])
  const id=open().drafts()[0].id
  assert.throws(()=>a.rename(id,'   '),/INVALID/)
  assert.throws(()=>a.rename(id,'x'.repeat(41)),/INVALID/)
  a.rename(id,'  İş günü  ')
  const before=open().load(id)
  assert.equal(before.name,'İş günü')
  photo(8)
  File.failNext=true
  await assert.rejects(b.updateDraft(id,{template:0,face:null,looks:[src,look]}),/DISK/)
  assert.deepEqual(open().load(id),before)
  assert.equal(a.list().length,1)
  await b.updateDraft(id,{template:0,face:null,looks:[src,look]})
  const saved=open().load(id)
  assert.equal(saved.template,0)
  assert.equal(saved.name,before.name)
  assert.equal(saved.looks[1],look)
  assert.equal(open().drafts().length,1)
  a.remove(saved.looks[0])
  assert.equal(open().load(id),null)
  console.log('PASS 043-M rename, update, restart and partial write recovery')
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
