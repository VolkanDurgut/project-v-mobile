'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const execFile=require('node:util').promisify(require('node:child_process').execFile)
const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'projectv-'))
const media=require('./team-media.cjs').mediaLibrary(root)
const db=require('./job-service.cjs').createJobService(':memory:')
const api=require('./local-demo.cjs').localDemo(db,{media})
const {demo,start}=require('./mobile/demo')
const {update,initial,ready,current}=require('./mobile/studio')
// Keep the local HTTP server and idle socket timers running during video edits.
async function python(code){
 const {stdout}=await execFile('python',['-B','-c','from team_studio import *; import sys; root=Path(sys.argv[1]); '+code,root],{cwd:__dirname,encoding:'utf8',windowsHide:true})
 return stdout.trim()
}
// Same two-slot file interface as the phone, backed by temporary real files.
async function restartProbe(client,offer){
 const {openLedger,recoveryNotice}=require('./mobile/ledger')
 const {teamList,checkAction,applyChecked}=require('./mobile/team')
 const names=[0,1].map(i=>path.join(root,'probe-'+i+'.json'))
 function reopen(){
   return openLedger(names.map(name=>({
     get exists(){return fs.existsSync(name)},
     create(){fs.writeFileSync(name,'',{flag:'wx'})},
     write(text){fs.writeFileSync(name,text)},
     textSync(){return fs.readFileSync(name,'utf8')},
     delete(){fs.unlinkSync(name)}
   })))
 }
 try{
   let ledger=reopen()
   for(const phase of ['running','review','done']){
     const item=teamList((await client.sync()).team).find(t=>t.id===offer.id)
     assert.deepEqual(item,offer)
     let state=update(initial,{type:'custom',item})
     state=update(state,{type:'face',uri:'file:///private/selfie.jpg'})
     state=update(state,{type:'add',uris:Array.from({length:5},(_,i)=>'file:///private/'+i+'.jpg')})
     assert.ok(ready(state))
     ledger.dispatch({type:'open',amount:item.tokens})
     let session
     const send=action=>session=ledger.dispatch(action)
     const begin=await checkAction(client,item,{type:'begin',title:item.title,count:state.looks.length})
     assert.equal(applyChecked(begin,send),null)
     assert.equal(session.balance,60)
     assert.equal(session.sceneFrames.reduce((a,b)=>a+b),360)
     for(let step=0;step<(phase==='running'?2:5);step++)send({type:'tick',step})
     if(phase==='done'){
       const approve=await checkAction(client,item,{type:'approve',title:item.title,
         seconds:item.seconds,photos:[state.face,...state.looks]})
       assert.equal(applyChecked(approve,send),null)
     }
     assert.equal(session.status,phase)
     ledger=reopen()
     assert.equal(ledger.warning,false)
     assert.equal(ledger.recovered,phase==='done'?0:40)
     recoveryNotice(ledger)
     ledger=reopen()
     assert.equal(recoveryNotice(ledger),null)
     assert.equal(ledger.initial.balance,phase==='done'?60:100)
     assert.deepEqual(ledger.initial.productions,phase==='done'?[{title:item.title,seconds:15,count:5}]:[])
     for(const name of names)assert.doesNotMatch(fs.readFileSync(name,'utf8'),/file:|private|pose0|photos|sceneFrames/)
   }
   assert.deepEqual(ledger.initial.history.map(e=>e.delta),[0,-40,40,-40,40,-40])
   console.log('PASS 042-B50 disk restart during work, review and delivery, two refunds, one charge, metadata only')
 }finally{
   for(const name of names)if(fs.existsSync(name))fs.unlinkSync(name)
 }
}
async function test(){
 const url=await api.listen(0,false)
 const client=require('./mobile/sync').connect(url.slice(7)+':'+api.session('tester'))
 const id=await python("print(save('Local',1,2,65,'mobile/clips/outfit.mp4','mobile/clips/look0.jpg',True,True,root))")
 assert.deepEqual((await client.sync()).team,[])
 await python("toggle(root,next(root.glob('*.draft')))")
 const [item]=(await client.sync()).team
 assert.equal(item.id,id)
 const {checkAction}=require('./mobile/team')
 const begin={type:'begin',count:1}
 assert.deepEqual((await checkAction(client,item,begin)).action,begin)
 const changed={sync:async()=>({team:[{...item,tokens:99}]})}
 assert.equal((await checkAction(changed,item,begin)).action.type,'exit')
 const offline={sync:async()=>{throw Error('offline')}}
 assert.equal((await checkAction(offline,item,{type:'approve'})).action.type,'cancel')
 const clip=client.media(id,'mp4')
 assert.equal((await fetch(clip.uri)).status,401)
 const part=await fetch(clip.uri,{headers:{...clip.headers,Range:'bytes=0-15'}})
 assert.equal(part.status,206)
 assert.equal((await part.arrayBuffer()).byteLength,16)
 const cover=client.media(id,'jpg')
 const jpg=await fetch(cover.uri,{headers:cover.headers})
 assert.equal(jpg.status,200)
 await jpg.arrayBuffer()
 let s=update({...initial,face:'a'},{type:'custom',item})
 assert.deepEqual(current(s),['Local',1,2,8])
 const reset=update(s,{type:'reset'})
 assert.equal(reset.custom.id,id)
 assert.equal(reset.face,null)
 assert.deepEqual(reset.looks,[])
 assert.equal(ready(s),false)
 s=update(s,{type:'add',uris:['a','b','c']})
 assert.equal(s.looks.length,2)
 assert.ok(ready(s))
 const quote=demo(start,{type:'open',amount:item.tokens})
 const run=demo(quote,{type:'begin',count:2})
 assert.equal(run.balance,35)
 assert.equal(demo(run,{type:'cancel'}).balance,100)
 const review=demo(demo(run,{type:'tick',step:0}),{type:'tick',step:1})
 assert.equal(demo(review,{type:'approve'}).balance,35)
 await python("toggle(root,next(root.glob('*.json')))")
 assert.deepEqual((await client.sync()).team,[])
 assert.equal((await fetch(clip.uri,{headers:clip.headers})).status,404)
 const blocked=await checkAction(client,item,{type:'approve'})
 assert.equal(blocked.action.type,'cancel')
 assert.equal(demo(review,blocked.action).balance,100)
 assert.equal((await checkAction(client,item,begin)).action.type,'exit')
 const packaged=await python([
   'from team_rhythm import production_package',
   'from team_cuts import package_plan,PLANS,cut,TemporaryDirectory',
   'tmp=TemporaryDirectory()',
   "path=Path(tmp.name)/'demo.vpack.json'",
   "path.write_text(json.dumps(production_package({},0,'Summer',True)))",
   'index,title,_=package_plan(path)',
   "video,image=cut(PLANS[index],['mobile/clips/outfit.mp4','mobile/clips/weekly.mp4'],tmp.name)",
   'key=save(title,2,2,40,video,image,True,True,root,plan=PLANS[index])',
   "toggle(root,root/(key+'.draft'))",
   'print(key)',
   'tmp.cleanup()'
 ].join('; '))
 const [entry]=require('./mobile/team').teamList((await client.sync()).team)
 assert.equal(entry.id,packaged)
 assert.equal(entry.tokens,40)
 const selected=update(s,{type:'custom',item:entry})
 assert.deepEqual(current(selected),['Summer',2,2,8])
 assert.equal(ready(selected),true)
 assert.deepEqual(selected.looks,s.looks)
 const preview=client.media(entry.id,'mp4')
 const res=await fetch(preview.uri,{headers:{...preview.headers,Range:'bytes=0-15'}})
 assert.equal(res.status,206)
 await res.arrayBuffer()
 assert.deepEqual((await client.rehearse(entry.id,entry.revision)).frames,[96,96])
 const five=await python('from team_rehearsal import publish; print(publish(root))')
 const lookup=async()=> (await client.sync()).team.find(t=>t.id===five)
 const offer=await lookup()
 assert.ok(offer.revision)
 assert.ok(!JSON.stringify(offer).includes('pose0'))
 const run5=media.rehearse(five,offer.revision)
 assert.deepEqual(run5.queue.map(s=>[s.prompt,s.start,s.end]),[
   ['pose0',0,96],['pose1',96,168],['pose2',168,216],['pose3',216,264],['pose4',264,360]])
 assert.equal(run5.cover,168)
 const downloads=[]
 try{
   for(const ext of ['mp4','jpg']){
     const asset=client.media(five,ext)
     const response=await fetch(asset.uri,{headers:asset.headers})
     assert.equal(response.status,200)
     const local=path.join(root,'received.'+ext)
     fs.writeFileSync(local,Buffer.from(await response.arrayBuffer()),{flag:'wx'})
     downloads.push(local)
   }
   assert.equal(await python("from team_rehearsal import verify; print(verify(root/'received.mp4',root/'received.jpg'))"),'360')
 }finally{for(const file of downloads)fs.unlinkSync(file)}
 let studio=update(initial,{type:'custom',item:offer})
 studio=update(studio,{type:'face',uri:'face'})
 studio=update(studio,{type:'add',uris:['a','b','c','d']})
 assert.equal(ready(studio),false)
 studio=update(studio,{type:'add',uris:['e']})
 assert.ok(ready(studio))
 const begin5={type:'begin',count:5}
 const quote5=demo(start,{type:'open',amount:40})
 const state=demo(quote5,(await checkAction(client,offer,begin5)).action)
 assert.deepEqual(state.sceneFrames,[96,72,48,48,96])
 assert.equal(state.balance,60)
 let review5=state
 for(let step=0;step<5;step++)review5=demo(review5,{type:'tick',step})
 assert.equal(review5.status,'review')
 const approval=(await checkAction(client,offer,{type:'approve',title:offer.title,
   seconds:offer.seconds,photos:[studio.face,...studio.looks]})).action
 const delivered=demo(review5,approval)
 assert.equal(delivered.status,'done')
 assert.equal(delivered.balance,60)
 assert.equal(demo(delivered,approval),delivered)
 assert.deepEqual(delivered.productions[0].photos,['face','a','b','c','d','e'])
 const failed=demo(state,{type:'fail'})
 assert.equal(failed.balance,100)
 assert.equal(demo(failed,{type:'fail'}),failed)
 console.log('PASS 042-B49 five encoded clips, 360 decoded frames, cover 168, mobile demo charge and single refund')
 await restartProbe(client,offer)
 const file=path.join(root,five+'.json')
 const saved=JSON.parse(fs.readFileSync(file,'utf8'))
 saved.plan.prompts[0]='new movement'
 fs.writeFileSync(file,JSON.stringify(saved))
 const fresh=await lookup()
 assert.notEqual(offer.revision,fresh.revision)
 assert.equal(media.rehearse(five,fresh.revision).queue[0].prompt,'new movement')
 await assert.rejects(client.rehearse(five,offer.revision),/409/)
 const rejected=await checkAction(client,offer,begin5)
 assert.equal(rejected.action.type,'exit')
 assert.equal(demo(quote5,rejected.action).balance,100)
 assert.equal(demo(review5,(await checkAction(client,offer,{type:'approve'})).action).balance,100)
 saved.plan.seconds[0]=1
 fs.writeFileSync(file,JSON.stringify(saved))
 assert.equal(await lookup(),undefined)
 console.log('PASS 042-B48 five private cues, exact frames, stale revision blocked and refunded')
 console.log('PASS package -> cut -> local catalog -> mobile preview and studio')
 console.log('PASS local draft, publish, session, video range, cover, bounds, pricing, refund and removal')
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{
 await api.close();db.close()
 for(const f of fs.readdirSync(root))if(/^[a-f0-9]{32}\.(mp4|jpg|draft|json)$/.test(f))fs.unlinkSync(path.join(root,f))
 fs.rmdirSync(root)
})
