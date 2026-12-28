console.error('start07');const nap=ms=>new Promise(r=>setTimeout(r,ms))
async function until(fn,msg){for(let i=0;i<140;i++){if(fn())return;await nap(100)}throw Error(msg)}
function ok(x,msg){if(!x)throw Error(msg)}
await until(()=>window.readyV,'boot')
if(sessionStorage.done){ok(el('vFee').textContent==='15 TL','campaign reload')}
else{
 const act=id=>el(id).click()
 act('manage');el('campaign').open=true
 ok(el('campaign').scrollWidth<=el('campaign').clientWidth+1,'campaign layout')
 act('vBuy');act('vRefund');ok(el('vOrders').textContent==='0 / 0','order')
 for(const id of ['vClick','vBuy','vRefund']){act(id);act(id)}
 ok(el('vClicks').textContent==='1'&&el('vOrders').textContent==='1 / 1'&&el('vFee').textContent==='0 TL','refund')
 act('vNext');act('vClick');act('vBuy');act('vBuy')
 ok(el('vRevenue').textContent==='100 TL'&&el('vFee').textContent==='15 TL','fee')
 el('campaign').open=false;act('discover')
}
console.error('boot07');if(sessionStorage.done){ok(!calcM(2).signed,909);ok(trends.length===1&&calcTr(trends[0]).state==='Beklemede','trend restore');
 ok(totalV(ledger)===100&&ledger.length===7,123);ok(T.length===9&&videos[8]&&T[8][4]===88&&t===8,'reload')
 await until(()=>video.currentTime>0,'playback')
 ok(likes.includes(0),'saved favorite');ok(!face&&!items.length,'privacy')
 ok(wardrobe.name==='Tester'&&wardrobe.face&&wardrobe.looks.length===2&&wardrobe.looks[0].fav,'persist')
ok(['YQ==','YWI=','YWJj'].every((v,i)=>photoBytes18('data:image/jpeg;base64,'+v)===i+1),'padding')
el('manage').click()
el('usage18').open=true
await nap(100);await measure18()
const photoTotal=[wardrobe.face,...wardrobe.looks.map(x=>x.src)].reduce((n,s)=>n+atob(s.split(',')[1]).length,0)
ok(el('total18').textContent===mediaSize18(photoTotal+Number(sessionStorage.testClipBytes)),'media total')
ok(el('looks18').textContent.startsWith('2 adet'),'looks count')
el('toPhotos18').click();askDelete(wardrobe.looks[0].id);await el('removeC').onclick()
ok(wardrobe.looks.length===1,'single delete')
el('wipeC').click();await el('removeC').onclick();await loadC()
ok(!wardrobe.face&&!wardrobe.looks.length&&!wardrobe.name&&totalV(ledger)===100,'wipe')
ok(el('usedPhotos').textContent.endsWith('0 B'),'empty photos')
el('closeC').click()
await until(()=>el('total18').textContent===mediaSize18(Number(sessionStorage.testClipBytes)),'archive isolated')
el('toClips18').click()
await until(()=>el('archiveRows').children.length===1,'open archive from usage')
const historyRows=el('archiveRows')
await el('onlyFavV').onclick()
ok(historyRows.children.length===1,'archive persistence')
const replay=historyRows.querySelector('video')
await replay.play();await until(()=>replay.currentTime>0,'archive playback')
historyRows.querySelectorAll('button')[1].click()
ok(t===0&&tab==='editTab'&&!face&&!items.length,'archive reuse')
await el('archiveTab').onclick()
const controls=historyRows.querySelectorAll('button')
controls[2].click();controls[3].click();ok(!controls[2].hidden,'cancel removal')
controls[2].click();await controls[4].onclick()
await el('onlyFavV').onclick()
ok(!historyRows.children.length&&el('usedClips').textContent.endsWith('0 B'),'archive removal')
await measure18();ok(el('total18').textContent==='0 B','empty media')
el('closeArchive').click()

 report('PASS export, import, playback, ordering, visibility, counters, price, persistence');return
}
el('manage').click()
const setM=(id,n)=>{el(id).value=n;el(id).oninput()}
ok(!el('margin').hidden&&calcM(0).records.length===15,'15 cases')
ok(T.reduce((v,x,i)=>v+calcM(i).records.length,0)===100,'case count')
const v=calcM(0).worst
ok(v.pack===2400&&v.n===2&&v.threshold===164&&Math.abs(v.cost-61.32)<.00001,'pricing')
ok(el('approveM').disabled,'target lock')
setM('gM0',100);ok(calcM(0).status==='Zarar riski','loss')
setM('gM0','');ok(calcM(0)===null&&el('approveM').disabled,'invalid')
setM('gM0',50);setM('gM1',60);ok(calcM(0).worst.threshold===null,'impossible')
setM('gM1',15);setM('cM2',.04);el('approveM').click();ok(calcM(0).signed,'approve')
setM('gM2',21);ok(!calcM(0).signed,'revoke')
setM('gM2',20);el('defaultsM').click();selectM(2);ok(!calcM(2).blocked,'weekly')
el('approveM').click();ok(calcM(2).signed,'signed')
el('openTr').click();el('newTr').click()
const dateTr=h=>new Date(Date.now()-h*36e5-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16)
const submitTr=()=>el('trForm').onsubmit({preventDefault(){}})
el('trUrl').value='https://www.instagram.com/reel/DEMO123/?utm_source=test'
el('trName').value='Test';el('trModel').value=2;el('trIdea').value='Test fikri';el('trTime').value=dateTr(3)
el('trViews').value=10000;el('trLikes').value=500;el('trComments').value=100
await submitTr()
ok(trends.length===1&&trends[0].url.endsWith('DEMO123/'),'trend create')
const key=trends[0].id
await toggleTr(key);ok(!trends[0].queued,'rights lock')
el('newTr').click();el('trUrl').value='https://instagram.com/reel/DEMO123';await submitTr();ok(el('trNote').textContent.includes('kayıtlı'),'duplicate trend')
trEdit(trends[0],'measure');el('trTime').value=dateTr(2.8);el('trViews').value=20000;el('trLikes').value=900;el('trComments').value=100
await submitTr();ok(trends[0].log.length===1,'early')
el('trTime').value=dateTr(1);await submitTr()
ok(calcTr(trends[0]).score===50,'score')
trEdit(trends[0],'edit');el('trRights').value='own';el('trProof').value='test file';await submitTr()
await toggleTr(key);ok(calcTr(trends[0]).state==='Üretim sırası','queue')
ok(calcTr(trends[0],Date.now()+8*864e5).state==='Beklemede','stale')
el('closeTr').click();setM('gM0',200);ok(calcTr(trends[0]).state==='Beklemede','cost lock')
setM('gM0',50);selectM(2);el('approveM').click()
console.error('Trend checks passed')

el('discover').click()
console.error('margin test passed')
el('qa21').open=true
await until(()=>el('note21').textContent.includes('Henüz'),'qa boot')
async function trial21(id,score,mode=0){
 el('model21').value='Pilot';el('mode21').selectedIndex=mode;el('id21').value=id;el('cost21').value='10'
 el('out21').selectedIndex=score?0:1;el('out21').onchange()
 const all=el('marks21').querySelectorAll('select');ok(all.length===12,'12 scores')
 all.forEach((s,i)=>s.value=i===7?String(score):'5')
 await el('form21').onsubmit({preventDefault(){}})
}
await trial21('a',0);ok(el('totals21').textContent.includes('Kabul yok'),'zero pass')
await trial21('b',3);await trial21('c',4);await trial21('c',5)
ok(el('history21').children.length===3&&el('totals21').textContent.includes('1 / 3')&&el('totals21').textContent.includes('30,00'),'cost and duplicate')
const prior22=modelM.common.slice()
modelM.common[1]=15;modelM.common[3]=40
const results22=()=>el('totals21').textContent
document.dispatchEvent(new Event('pricing22'))
el('template22').value='0';el('template22').onchange()
ok(results22().includes('35,30')&&results22().includes('66,67')&&results22().includes('81 jeton')&&results22().includes('Hedefte'),'round up targets')
ok(el('totals21').querySelectorAll(':scope article > details > p').length===packagesV.length,'package count')
function set23(id,value){el(id).value=value;el(id).oninput()}
ok(el('status23').textContent.includes('Durdur'),'zero budget')
set23('budget23',50);set23('next23',10)
ok(el('status23').textContent.includes('2 deneme'),'budget includes failed attempts')
set23('next23',21);ok(el('status23').textContent.includes('Durdur'),'stop overrun')
set23('commission23',15);ok(results22().includes('100,00')&&results22().includes('121 jeton'),'creator commission')
set23('commission23',90);ok(results22().includes('hesaplanamaz'),'no net revenue')
set23('commission23',0)
el('count23').value='3';el('count23').onchange()
ok(!el('totals21').children.length&&el('marks21').querySelectorAll('select').length===17,'separate count')
el('template22').value='2';el('template22').onchange()
ok(el('marks21').querySelectorAll('select').length===27,'five looks')
el('template22').value='0';el('template22').onchange()
modelM.common[1]=85;el('template22').onchange()
ok(results22().includes('Zarar riski')&&results22().includes('Ulaşılamaz'),'loss with impossible target')
modelM.common[1]=null;el('template22').onchange()
ok(results22().includes('kontrol et'),'incomplete settings')
modelM.common=prior22;el('template22').onchange()
await trial21('a',5,1);ok(el('totals21').children.length===2,'separate modes')
const qaButtons=el('history21').firstChild.querySelectorAll('button')
qaButtons[0].click();await qaButtons[2].onclick()
ok(el('totals21').children.length===1,'remove trial')
el('qa21').open=false
el('editTab').click()
ok(!wardrobe.looks.length&&!wardrobe.face,'no autosave')
const slots19test=el('slots19')
for(const i of order){
 t=i;render()
 ok(slots19test.children.length===T[i][2]+1&&slots19test.querySelectorAll('.optional').length===T[i][2]-T[i][1],'photo plan '+i)
 ok(slots19test.scrollWidth<=slots19test.clientWidth+1,'plan width')
}
t=4;face=screenV.toDataURL();render()
ok(!el('go').disabled&&el('status19').textContent.includes('hazır'),'portrait optional')
t=0;face='';render()
ok(el('go').disabled&&el('status19').textContent.includes('2 kombin'),'required looks')
const pic=n=>{paint(n);return screenV.toDataURL('image/jpeg')}
const saveC=async()=>{await el('saveForm').onsubmit({preventDefault(){}});await nap(40)}
face=pic(0);const uno=pic(2400),dos=pic(5100)
items=[{src:uno,original:face,box:[10,0,0,0]},{src:dos,original:dos,box:[0,0,0,0]}];render()
ok(slots19test.querySelectorAll('img').length===3&&!el('go').disabled,'slots filled')
el('saveSelf').click();el('cancelSave').click();await nap(60);ok(!wardrobe.face,'cancel')
el('saveSelf').click();await saveC()
for(let i=0;i<2;i++){document.querySelectorAll('.keep')[i].click();await saveC()}
ok(wardrobe.looks.length===2&&wardrobe.looks[1].src===uno&&!wardrobe.looks[1].original,'save crop')
el('reset').click();el('closetTab').click();ok(closet.open,'dialog')
el('nickC').value='Tester';await el('profileC').onsubmit({preventDefault(){}})
await document.querySelector('.heartC').onclick();el('onlyFav').click()
ok(el('cardsC').children.length===1,'favorite')
el('onlyFav').click();el('useFace').click()
document.querySelectorAll('.chooseC')[1].click();document.querySelectorAll('.chooseC')[0].click();el('useC').click()
ok(items.length===2&&items[0].src===uno&&items[1].src===dos&&face===wardrobe.face,'ordered')
el('reset').click();selectV(3);el('openCloset').click()
document.querySelectorAll('.chooseC')[1].click();document.querySelectorAll('.chooseC')[0].click()
ok(picked.length===1,'limit')
el('closeC').click();selectV(0);el('discover').click()
console.error('wardrobe checks passed')

function swipe(y1,y2){
 for(const [event,y] of [['pointerdown',y1],['pointerup',y2]])heroV.dispatchEvent(new PointerEvent(event,{clientY:y,clientX:110,isPrimary:true,pointerType:'touch'}))
}
ok(window.innerWidth<=510,'mobile width '+window.innerWidth)
ok(el('choose').getBoundingClientRect().bottom<=innerHeight,'CTA '+innerHeight+' '+el('choose').getBoundingClientRect().bottom)
swipe(360,100);ok(t===1,'swipe up')
swipe(100,360);ok(t===0,'swipe down')
el('prev').click();ok(t===7,'wrap')
el('next').click();ok(t===0,'next')
function searchTest(value){queryV.value=value;queryV.dispatchEvent(new Event('input'))}
const cardsVTest=el('cardsV').children
ok(el('cardsV').scrollWidth>el('cardsV').clientWidth&&document.documentElement.scrollWidth<=innerWidth,'horizontal collections')
cardsVTest[2].click();ok(t===4&&listV().length===1,'portrait')
searchTest('spin');ok(feedEmpty,'collection search')
el('allV').click();cardsVTest[1].click();ok(!listV().includes(4),'fashion')
el('filters').children[2].click();ok(listV().every(i=>T[i][2]===5&&T[i][1]>0),'collection filter')
el('resetCollection').click();cardsVTest[0].click();ok(listV().length===4,'editor picks')
el('picksV').lastChild.click();ok(t===6&&el('nameV').textContent===T[6][0],'open pick')
el('resetCollection').click();window.scrollTo(0,0)
searchTest('  FLAS  portre ');ok(t===4&&listV().length===1,'Turkish search')
searchTest('5 kombin weekly');ok(t===2&&listV().length===1,'count and title')
searchTest('SPİN 3 kombin');ok(t===0&&listV().length===1,'range')
searchTest('spin 5 kombin');ok(feedEmpty,'outside range')
el('allV').click();ok(!queryV.value&&listV().length===8,'reset search')
el('filters').children[1].click();ok(feedEmpty&&heroV.hidden,'empty')
el('allV').click();el('fav').click();el('filters').children[3].click();ok(listV().length===1&&t===0,'fav')
searchTest('weekly');ok(feedEmpty,'favorites intersection')
searchTest('spin');ok(listV().length===1&&t===0,'favorite found')
searchTest('')
el('filters').children[2].click();ok(t===1&&T[t][2]===5,'filter 5')
el('filters').firstChild.click();el('prev').click();ok(t===0,'return')

console.error('views07');await nap(2600);ok(stats[0][0]===1,'views')
el('choose').click();ok(stats[0][1]===1,'clicks')
face=screenV.toDataURL();paint(2400);items=[{src:screenV.toDataURL()},{src:face}];render();await el('go').onclick()
ok(frames.length===3&&price()===150,'frames')
ok(totalV(ledger)===150&&ledger.length===1,'initial')
for(let n=1;n<=5;n++){
 const steps=[]
 await preview20(new AbortController().signal,m=>steps.push(m),{id:crypto.randomUUID(),count:n},async(url,opts)=>{
  const body=JSON.parse(opts.body)
  ok(body.products.length===n&&new Set(body.products).size===n&&body.face!==face&&body.live===false,'synthetic only')
  return Response.json({outputs:body.products,live:false})
 })
 ok(steps.length===n&&steps[n-1].startsWith(n+' / '+n),'dynamic stages')
}
el('tryV').click();ok(receiptV.open&&!el('review20').hidden&&el('photos20').children.length===3,'dialog')
await el('confirmTx').onclick();ok(ledger.length===1&&pendingTx,'approval gate')
el('approve20').click()
const cancel20=el('confirmTx').onclick();el('closeTx').click();await cancel20
ok(ledger.length===1&&totalV(ledger)===150,'cancel pilot')
el('closeTx').click();el('tryV').click();el('approve20').click()
el('resultType').value='timeout'
const timed={...pendingTx,kind:'fail'}
await el('confirmTx').onclick()
ok(ledger.length===3&&totalV(ledger)===150&&el('receiptStatus').textContent.includes('Zaman aşımı')&&await writeBook(timed)==='duplicate','timeout single refund')
el('closeTx').click();el('tryV').click();el('approve20').click();el('resultType').value='fail'
await Promise.all([el('confirmTx').onclick(),el('confirmTx').onclick()])
ok(totalV(ledger)===150&&ledger.length===5&&ledger[4].kind==='refund','refund')
el('closeTx').click();el('tryV').click()
el('approve20').click();const same={...pendingTx}
await Promise.all([el('confirmTx').onclick(),el('confirmTx').onclick()])
ok(await writeBook(same)==='duplicate'&&totalV(ledger)===0&&ledger.length===6,'duplicate')
el('closeTx').click();el('tryV').click();await el('confirmTx').onclick()
ok(walletV.open&&totalV(ledger)===0,'low')
el('packs').firstChild.click();el('closeTx').click();ok(totalV(ledger)===0,'cancel')
el('packs').firstChild.click();await Promise.all([el('confirmTx').onclick(),el('confirmTx').onclick()])
ok(totalV(ledger)===100&&ledger.length===7,'pack');el('closeTx').click();el('closeWallet').click()
el('unitCost').value='15';economics();ok(el('netCash').textContent===tl(3999),'net')
ok(await writeBook({...same,id:crypto.randomUUID()})==='low','locked low')
console.error('wallet checks passed')
for(const w of [480,1080,720]){resolutionV(w);ok(screenV.width===w&&screenV.height==={480:854,1080:1920,720:1280}[w],'resolution')}
el('export').click()
await until(()=>output,'export '+el('kind').textContent)
ok(stats[0][2]===1,'clip')
console.error('blob07');const blob=await fetch(output).then(x=>x.blob())
sessionStorage.testClipBytes=blob.size
const playback=document.createElement('video');playback.src=output;await until(()=>playback.videoWidth>0,'decode');ok(playback.videoWidth===720&&playback.videoHeight===1280,'actual dimensions')
await el('archiveTab').onclick()
ok(!el('archiveRows').children.length,'archive opt in')
el('closeArchive').click()
await el('keepV').onclick();await el('keepV').onclick()
await el('archiveTab').onclick()
const ar=el('archiveRows')
ok(ar.children.length===1&&ar.querySelector('a').download.includes('Project-V'),'archive saved once')
await ar.querySelector('button').onclick()
await el('onlyFavV').onclick()
ok(ar.children.length===1,'archive favorites')
el('closeArchive').click()
let dt=new DataTransfer();dt.items.add(new File([blob],'video.webm',{type:'video/webm'}))
el('manage').click();el('vName').value='Test';el('vFile').files=dt.files
await form.onsubmit({preventDefault(){}})
ok(T.length===8,'rights')
el('rights').checked=true;await form.onsubmit({preventDefault(){}})
ok(T.length===9,el('formError').textContent)
edit(8);el('vFee').value=88;await form.onsubmit({preventDefault(){}})
function action(n,k){el('rows').children[n].querySelectorAll('button')[k].click()}
action(0,1);ok(order[1]===8,'down');action(1,0);action(0,3);ok(hidden[8],'hidden');action(0,3)
console.error('reload07');await nap(600);el('openBackup').click()
ok(!el('privateB').checked,'photo opt-out')
const plain=await makeB(false),full=await makeB(true)
const first=await decodeB(plain)
ok(!first.data.wardrobe11&&!(await plain.text()).includes(wardrobe.face),'excluded')
const corrupt=JSON.parse(await plain.text());corrupt.payload.data.wallet08[0].delta=999
const chooseBackup=async f=>el('fileB').onchange({target:{files:[f]}})
await chooseBackup(new Blob([JSON.stringify(corrupt)]));ok(!stagedB&&el('importB').disabled,'checksum')
corrupt.checksum=await digestB(corrupt.payload)
await chooseBackup(new Blob([JSON.stringify(corrupt)]));ok(!stagedB&&totalV(ledger)===100,'shape')
await chooseBackup(full)
ok(stagedB&&stagedB.wardrobe11.looks.length===2&&!el('restorePrivate').checked,'review')
ok(el('importB').disabled,'consent')
await commitCloset({name:'Unchanged'},'noteC')
await commitB(first.data,false);await loadC();ok(wardrobe.name==='Unchanged','preserve')
const bad=structuredClone(first.data);bad.wallet08=[{bad:true}];bad.trends10=()=>{}
let rejected=false
try{await commitB(bad,false)}catch{rejected=true}
await writeBook();ok(rejected&&totalV(ledger)===100,'rollback')
el('agreeB').click();el('restorePrivate').click();ok(el('importB').disabled,'reconfirm')
console.error('backup checks passed');el('agreeB').click();sessionStorage.done='yes';await el('importB').onclick()



