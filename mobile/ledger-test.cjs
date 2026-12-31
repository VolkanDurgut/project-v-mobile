'use strict'
const assert=require('node:assert/strict')
const {openLedger}=require('./ledger')
function files(){
 return [0,1].map(()=>({exists:false,create(){this.exists=true},writeSync(text){this.text=text},
   textSync(){return this.text},delete(){this.exists=false;delete this.text}}))
}
function begin(db,amount=37){
 db.dispatch({type:'open',amount})
 return db.dispatch({type:'begin',count:1,title:'Outfit Spin'})
}
for(const review of [true,false]){
 const pair=files(),db=openLedger(pair)
 assert.equal(begin(db).balance,63)
 if(review)db.dispatch({type:'tick',step:0})
 const reopened=openLedger(pair)
 assert.equal(reopened.recovered,37)
 assert.equal(reopened.initial.balance,100)
 assert.equal(openLedger(pair).initial.balance,100)
 reopened.checkpoint()
 reopened.checkpoint()
 const again=openLedger(pair)
 assert.equal(again.recovered,0)
 assert.deepEqual(again.initial.history.map(e=>e.delta),[37,-37])
}
const pair=files(),db=openLedger(pair)
db.dispatch({type:'pack',index:1,version:0})
begin(db,40)
db.dispatch({type:'tick',step:0})
const result=db.dispatch({type:'approve',title:'Spin',seconds:8,photos:['file:///private.jpg','file:///look.jpg']})
assert.equal(result.productions[0].photos.length,2)
assert.ok(!JSON.stringify(pair).includes('file:///'))
db.dispatch({type:'exit'})
const next=openLedger(pair)
assert.equal(next.initial.balance,180)
assert.deepEqual(next.initial.productions,[{title:'Spin',count:1,seconds:8}])
next.dispatch({type:'clearPhotos'})
assert.deepEqual(openLedger(pair).initial.productions,[])
next.clear()
assert.ok(pair.every(f=>!f.exists))
assert.equal(openLedger(pair).initial.balance,100)
const bad=files(),book=openLedger(bad)
book.dispatch({type:'pack',index:0,version:0})
bad[1].writeSync=()=>{throw Error('disk full')}
assert.throws(()=>book.dispatch({type:'pack',index:0,version:1}),/disk full/)
bad[1].text='{'
const fallback=openLedger(bad)
assert.equal(fallback.initial.balance,140)
assert.ok(fallback.warning)
console.log('PASS 042-B23 restart, one refund, metadata only, reset, corrupt and failed writes')

// Catalog disappeared during review. A full disk must not produce a success alert.
{
 const {applyChecked}=require('./team')
 const slots=files(),ledger=openLedger(slots)
 const blocked={reason:'offline',action:{type:'cancel'}}
 begin(ledger)
 ledger.dispatch({type:'tick',step:0})
 const writers=slots.map(slot=>slot.writeSync)
 for(const slot of slots)slot.writeSync=()=>{throw Error('disk full')}
 let failures=0
 const send=action=>{
   try{return ledger.dispatch(action)}
   catch(e){assert.match(e.message,/disk full/);failures++}
 }
 assert.equal(applyChecked(blocked,send),null)
 assert.equal(failures,1)
 assert.equal(openLedger(slots).recovered,37)
 slots.forEach((slot,i)=>{slot.writeSync=writers[i]})
 assert.match(applyChecked(blocked,send),/iade edildi/)
 const restored=openLedger(slots)
 assert.equal(restored.recovered,0)
 assert.equal(restored.initial.balance,100)
 assert.deepEqual(restored.initial.history.map(e=>e.delta),[37,-37])
 assert.equal(applyChecked(blocked,()=>({status:'review'})),null)
 assert.match(applyChecked({reason:'offline',action:{type:'exit'}},send),/Jeton ayrılmadı/)
 console.log('PASS 042-B47 failed refund write, retry, restart and accurate alerts')
}

{
 const {recoveryNotice}=require('./ledger')
 const pair=files()
 begin(openLedger(pair))
 const reopened=openLedger(pair)
 const writers=pair.map(slot=>slot.writeSync)
 for(const slot of pair)slot.writeSync=()=>{throw Error('disk full')}
 assert.equal(recoveryNotice(reopened)[0],'Kayıt başarısız')
 assert.equal(reopened.initial.balance,100)
 pair.forEach((slot,i)=>{slot.writeSync=writers[i]})
 assert.equal(recoveryNotice(openLedger(pair))[0],'Yarım kalan demo')
 assert.equal(recoveryNotice(openLedger(pair)),null)
 assert.deepEqual(openLedger(pair).initial.history.map(e=>e.delta),[37,-37])
 console.log('PASS 042-B50 storage error suppresses refund success until durable restart')
}

{
 const pair=files()
 for(const file of pair)file.write=()=>assert.fail('Async write cannot precede textSync')
 const db=openLedger(pair)
 const pack={type:'pack',index:2,version:0}
 assert.equal(db.dispatch(pack).balance,340)
 assert.equal(db.dispatch(pack).balance,340)
 const restored=openLedger(pair).initial
 assert.equal(restored.balance,340)
 assert.equal(restored.history.length,1)
 console.log('PASS 044-C 240 demo tokens once, synchronous save and restart')
}

{
 const {initial,templates,update,ready}=require('./studio')
 for(const [template,[title,min,max,seconds]] of templates.entries()){
   for(let count=min;count<=max;count++){
     const pair=files(),db=openLedger(pair)
     const looks=Array.from({length:count},(_,i)=>'fixture-look-'+i)
     let studio=update(initial,{type:'template',id:template})
     studio=update(studio,{type:'face',uri:'fixture-face'})
     studio=update(studio,{type:'add',uris:looks})
     assert.ok(ready(studio))
     const total=Math.max(1,count)
     db.dispatch({type:'open'})
     db.dispatch({type:'begin',count:total,title})
     for(let step=0;step<total;step++)db.dispatch({type:'tick',step})
     const approve={type:'approve',title,seconds,photos:[studio.face,...studio.looks]}
     const writers=pair.map(file=>file.writeSync)
     for(const file of pair)file.writeSync=()=>{throw Error('disk full')}
     assert.throws(()=>db.dispatch(approve),/disk full/)
     pair.forEach((file,i)=>{file.writeSync=writers[i]})
     assert.equal(db.dispatch(approve).status,'done')
     db.dispatch(approve)
     const saved=openLedger(pair).initial
     assert.equal(saved.balance,60)
     assert.equal(saved.history.length,2)
     assert.deepEqual(saved.productions,[{title,seconds,count}])
     assert.ok(!JSON.stringify(pair).includes('fixture-'))
   }
 }
 console.log('PASS 044-J all template counts, failed save, retry, duplicate and restart')
}

{
 const pair=files()
 let db=openLedger(pair)
 ;[2,1,0,0].forEach((index,version)=>db.dispatch({type:'pack',index,version}))
 assert.equal(openLedger(pair).initial.balance,540)
 const startSpin=()=>{
   db.dispatch({type:'open'})
   assert.equal(db.dispatch({type:'begin',count:2,title:'Outfit Spin'}).balance,500)
   db.dispatch({type:'tick',step:0})
 }
 startSpin()
 db.dispatch({type:'cancel'})
 db.dispatch({type:'cancel'})
 db.dispatch({type:'tick',step:1})
 db=openLedger(pair)
 assert.equal(db.initial.balance,540)
 startSpin()
 db.dispatch({type:'tick',step:1})
 db.dispatch({type:'approve',title:'Outfit Spin',seconds:8,photos:['face','a','b']})
 db.dispatch({type:'cancel'})
 const saved=openLedger(pair).initial
 assert.equal(saved.balance,500)
 assert.deepEqual(saved.history.slice(0,4).map(e=>e.delta),[0,-40,40,-40])
 assert.equal(saved.productions.length,1)
 console.log('PASS 044-L studio 540 -> 500 -> cancel 540 -> delivery 500 across restarts')
}
