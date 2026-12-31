const assert=require('node:assert/strict')
const fs=require('node:fs')
const {templates,initial,ready,update}=require('./studio')
const web=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8')
const shared=JSON.parse(web.match(/,T=(\[\[.*?\]\]);/)[1].replaceAll("'",'"'))
assert.deepEqual(templates,shared.map(t=>t.slice(0,4)))
for(const [id,[name,min,max]] of templates.entries()){
 let s=update(initial,{type:'template',id})
 assert.equal(ready(s),false)
 for(let n=0;n<=6;n++){
  const withLooks=update(s,{type:'add',uris:Array.from({length:n},(_,i)=>String(i))})
  assert.equal(withLooks.looks.length,Math.min(n,max),name)
  assert.equal(ready(withLooks),false)
  assert.equal(ready(update(withLooks,{type:'face',uri:'selfie'})),n>=min,name)
 }
}
let s=update(initial,{type:'add',uris:['a','b','c']})
assert.equal(update(s,{type:'template',id:3}),s)
s=update(s,{type:'move',index:2,to:0})
assert.deepEqual(s.looks,['c','a','b'])
s=update(s,{type:'remove',index:1})
assert.deepEqual(s.looks,['c','b'])
s=update(s,{type:'video',uri:'clip'})
assert.equal(s.videos[0],'clip')
let other=update(s,{type:'template',id:1})
assert.equal(other.videos[1],undefined)
other=update(other,{type:'video',uri:'clip2'})
assert.equal(other.videos[1],'clip2')
other=update(other,{type:'video',uri:null})
assert.equal(other.videos[1],null)
assert.equal(update(other,{type:'template',id:0}).videos[0],'clip')
assert.deepEqual(update(other,{type:'reset'}).videos,{})
assert.deepEqual(update(s,{type:'reset'}),initial)
console.log('PASS eight templates, selfie, bounds, ordering, video selection state, reset')

const {catalog}=require('./studio')
assert.equal(catalog(null).length,8)
assert.deepEqual(catalog(0),[4])
assert.deepEqual(catalog(1),[3,4,6])
assert.deepEqual(catalog(2),[0,6,7])
assert.deepEqual(catalog(3),[0,1,5,6,7])
assert.deepEqual(catalog(4),[0,1,5,7])
assert.deepEqual(catalog(5),[1,2,5,7])
assert.deepEqual(catalog(6),[])
console.log('PASS catalog filters 0-5 and bounds')

const {toggleFavorite}=require('./studio')
const saved=toggleFavorite(toggleFavorite([],0),3)
assert.deepEqual(saved,[3,0])
assert.deepEqual(toggleFavorite(saved,0),[3])
assert.equal(toggleFavorite(saved,8),saved)
assert.deepEqual(saved,[3,0])
console.log('PASS favorites ordering, removal, bounds and immutability')
const {search,clips,guides}=require('./discovery')
assert.equal(guides.length,templates.length)
assert.deepEqual(search(null,'','  FLAS PORTRE '),[4])
assert.deepEqual(search(null,'','SPİN'),[0])
assert.deepEqual(search(5,'Seri',''),[2,5])
assert.deepEqual(search(5,'Geçiş','Spin'),[])
assert.deepEqual(search(null,'','podyum runway'),[7])
assert.deepEqual(clips(search(null,'',''),{6:'test'},{0:1,2:2,3:3}),[0,2,3,6])
console.log('PASS Turkish search, combined filters, empty results and playable feed')
const draft=update({...initial,template:2,face:'selfie'},{type:'add',uris:['a','b','c','d','e']})
const browsing=update(draft,{type:'video',id:3,uri:'walk'})
assert.equal(browsing.template,2)
assert.equal(browsing.videos[3],'walk')
assert.equal(browsing.videos[2],undefined)
assert.equal(ready(browsing),true)
assert.equal(update(browsing,{type:'template',id:3}),browsing)
assert.equal(update(browsing,{type:'video',id:9,uri:'bad'}),browsing)
assert.deepEqual(update(browsing,{type:'video',id:3,uri:null}).looks,draft.looks)
assert.deepEqual(update(browsing,{type:'template',id:1}).looks,draft.looks)
console.log('PASS independent clip target, draft preservation and incompatible template guard')

const {curate}=require('./discovery')
const approved={0:1,2:2,3:3}
assert.deepEqual(curate(search(null,'',''),approved),[0,2,3])
assert.deepEqual(curate(search(5,'',''),approved),[2])
assert.equal(curate(search(null,'',''),approved,true).length,8)
console.log('PASS curated default, filters, optional covers')

{
 const {feedItems}=require('./discovery')
 const local={id:'team1',title:'Local',min:1,max:3,tokens:37,seconds:10}
 const rows=feedItems([3,0,1],{3:'selected'},{0:12,3:14,2:16},[local])
 assert.deepEqual(rows.map(r=>r.key),['team-team1','clip-3','clip-0'])
 assert.equal(rows[0].team,local)
 assert.equal(rows[0].tokens,37)
 assert.equal(rows[1].source,'selected')
 assert.equal(rows[2].source,12)
 assert.equal(rows[2].tokens,require('./demo').price)
 assert.deepEqual(feedItems([],{}, {},[]),[])
 console.log('PASS feed ordering, filtered clips, gallery override and team price')
}

{
 const {nextSlot}=require('./studio')
 assert.equal(nextSlot(-1,2,{type:'add'}),2)
 assert.equal(nextSlot(2,3,{type:'move',to:1}),1)
 assert.equal(nextSlot(2,3,{type:'remove',index:2}),1)
 assert.equal(nextSlot(0,1,{type:'remove',index:0}),-1)
 assert.equal(nextSlot(1,2,{type:'reset'}),-1)
 console.log('PASS compact studio selection, reorder, delete and reset')
}
{
  const {startAt}=require('./discovery')
  const check=require('node:assert/strict')
  const clips=[{key:'team-x'},{key:'clip-0'},{key:'clip-2'},{key:'clip-3'}]
  check.deepEqual(startAt(clips,'clip-2').map(x=>x.key),['clip-2','clip-3','team-x','clip-0'])
  check.equal(startAt(clips,'missing'),clips)
  check.equal(clips[0].key,'team-x')
  console.log('PASS selected clip first, original catalog order retained')
}

for(let count=2;count<=5;count++){
 const looks=Array.from({length:count},(_,i)=>'look'+i)
 const before={...initial,template:7,face:'selfie',looks}
 for(let index=0;index<count;index++)for(let to=0;to<count;to++){
  const action={type:'move',index,to}
  const after=update(before,action)
  assert.equal(after.looks[to],looks[index])
  assert.deepEqual(after.looks.filter((_,i)=>i!==to),looks.filter((_,i)=>i!==index))
  assert.equal(require('./studio').nextSlot(index,count,action),to)
  assert.equal(after.face,before.face)
  assert.ok(ready(after))
 }
}
console.log('PASS 043-D direct ordering and selection for 2-5 looks')

{
 const {studioFocus}=require('./studio')
 for(const [template,[,min,max]] of templates.entries()){
   let state={...initial,template},slot=-1
   function apply(action){
     slot=studioFocus(state,slot,action)
     state=update(state,action)
   }
   apply({type:'face',uri:'selfie'})
   assert.equal(slot,min?0:-1)
   for(let i=0;i<max;i++){
     apply({type:'add',uris:['look'+i]})
     assert.equal(slot,i+1<min?i+1:i)
   }
   apply({type:'reset'})
   assert.equal(slot,-1)
 }
 const draft={template:0,face:'face',looks:['a']}
 assert.equal(studioFocus(initial,-1,{type:'restore',draft}),1)
 assert.equal(studioFocus(initial,-1,{type:'add',uris:['a']}),-1)
 console.log('PASS 044-D selfie, required looks, optional portrait, draft and reset')
}

{
 const {templateHint}=require('./studio')
 for(const [id,[,min,max]] of templates.entries()){
   for(const face of [null,'face'])for(let count=0;count<=5;count++){
     const looks=Array.from({length:count},(_,i)=>String(i))
     const state={...initial,face,looks}
     const hint=templateHint(state,id)
     const next=update(state,{type:'template',id})
     assert.deepEqual(next.looks,looks)
     assert.equal(next.face,face)
     if(count>max){
       assert.equal(next,state)
       assert.equal(hint,(count-max)+' kombin çıkar')
     }else{
       assert.equal(hint==='Fotoğraflar hazır',ready(next))
       assert.equal(hint.includes('Selfie'),!face)
       if(count<min)assert.ok(hint.includes((min-count)+' kombin'))
     }
   }
 }
 console.log('PASS 044-N template hints and preserved selections across 96 cases')
}
