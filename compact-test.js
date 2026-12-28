const wait29=ms=>new Promise(r=>setTimeout(r,ms))
function check29(ok,msg){if(!ok)throw Error(msg+' @ '+innerWidth)}
function accessible29(b){
 const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
 check29(r.height>=40&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&b.contains(document.elementFromPoint(x,y)),b.id+' '+JSON.stringify(r))
}
for(let i=0;i<100&&!window.readyV;i++)await wait29(50)
check29(window.readyV,'boot')
await writeBook({id:crypto.randomUUID(),kind:'pack',qty:550,cents:49999,name:'test'})
const before=totalV(ledger)
t=2;navigate('editTab')
face=screenV.toDataURL()
items=Array.from({length:5},()=>({src:face,original:face,box:[0,0,0,0]}))
render()
for(const [w,h] of [[320,568],[360,640],[375,667]]){
 frameElement.width=w;frameElement.height=h;await wait29(100)
 check29(innerWidth===w&&innerHeight===h,'size')
 check29(document.documentElement.scrollWidth<=w,'studio overflow '+document.documentElement.scrollWidth)
 const last=el('list').lastChild.querySelector('.keep')
 last.scrollIntoView({block:'center'});accessible29(last)
 el('tryV').click();check29(receiptV.open&&el('photos20').children.length===6,'six photos')
 check29(receiptV.scrollWidth<=receiptV.clientWidth+1,'dialog overflow')
 accessible29(el('closeTx'))
 receiptV.scrollTop=receiptV.scrollHeight
 accessible29(el('confirmTx'))
 el('closeTx').click()
 console.error('layout passed '+w)
}
frameElement.width=320;frameElement.height=568;await wait29(100)
async function run29(mode){
 el('tryV').click();el('approve20').click();el('resultType').value=mode;el('resultType').onchange()
 const result=el('confirmTx').onclick()
 accessible29(el('closeTx'))
 if(mode==='ok'&&ledger.length===2)window.dispatchEvent(new Event('pagehide'))
 await result
 accessible29(el('closeTx'))
 const rect=el('receiptStatus').getBoundingClientRect()
 check29(rect.top>=0&&rect.bottom<=el('actions29').getBoundingClientRect().top+1,'result hidden')
}
await run29('ok')
check29(totalV(ledger)===before&&ledger.length===2&&el('receiptStatus').textContent.includes('arka planda'),'interrupt')
el('closeTx').click()
await run29('fail')
check29(totalV(ledger)===before&&ledger.length===4&&el('receiptStatus').textContent.includes('325')&&el('rows28').lastChild.lastChild.dataset.state==='skip','refund')
el('closeTx').click()
await run29('ok')
check29(frames.length===6&&el('progress28').value===5&&totalV(ledger)===before-325,'success')
accessible29(el('watch28'))
report('PASS compact 5 outfits, interruption, refund, playback')
