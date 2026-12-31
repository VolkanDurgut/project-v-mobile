'use strict'
const {demo,start}=require('./demo')
const integer=n=>Number.isSafeInteger(n)&&n>=0
const validTitle=t=>typeof t==='string'&&t.length>0&&t.length<=100
function record(state,version){
  const held=['running','review'].includes(state.status)?state.amount:0
  const history=(state.history||[]).map(({label,delta,balance,title})=>({label,delta,balance,title}))
  const productions=(state.productions||[]).map(({title,seconds,photos,count})=>
    ({title,seconds,count:photos?photos.length-1:count}))
  return JSON.stringify({format:1,version,balance:state.balance,held,history,productions})
}
function read(text){
  const {format,version,balance,held,history,productions}=JSON.parse(text)
  if(format!==1||!integer(version)||!integer(balance)||!integer(held)||held>100||
     !Array.isArray(history)||!Array.isArray(productions)||productions.length>10)throw Error('DATA')
  let total=start.balance,hold=0
  for(let i=history.length-1;i>=0;i--){
    const e=history[i]
    if(!Number.isSafeInteger(e.delta)||!integer(e.balance)||e.balance!==total+e.delta||
       (e.title!==undefined&&!validTitle(e.title)))throw Error('LEDGER')
    if(e.label==='Ayrıldı'&&!hold&&e.delta<0&&e.delta>=-100)hold=-e.delta
    else if(e.label==='Teslim · rezervasyon kullanıldı'&&hold&&e.delta===0)hold=0
    else if(['Hata iadesi','İptal iadesi','Kesinti iadesi'].includes(e.label)&&hold&&e.delta===hold)hold=0
    else if(e.label!=='Demo paketi'||hold||e.delta<=0)throw Error('ENTRY')
    total=e.balance
  }
  if(total!==balance||hold!==held||!integer(balance+held))throw Error('BALANCE')
  for(const p of productions){
    if(!validTitle(p.title)||!integer(p.count)||p.count>5||!Number.isFinite(p.seconds)||p.seconds<1||p.seconds>60)throw Error('ITEM')
  }
  // Recovery is derived from the same snapshot until the next durable change.
  if(held)history.unshift({label:'Kesinti iadesi',delta:held,balance:balance+held})
  return {version,held,state:{...start,balance:balance+held,history,productions}}
}
function openLedger(files){
  let version=0,state=start,warning=false,slot=-1,recovered=0
  files.forEach((file,i)=>{
    try{
      if(!file.exists)return
      const saved=read(file.textSync())
      if(saved.version>version){version=saved.version;state=saved.state;slot=i;recovered=saved.held}
    }catch{warning=true}
  })
  function persist(next){
    const index=slot===0?1:0
    const file=files[index]
    const text=record(next,version+1)
    read(text)
    if(!file.exists)file.create()
    file.writeSync(text)
    if(file.textSync()!==text)throw Error('WRITE')
    version++
    slot=index
  }
  function checkpoint(){
    if(recovered){persist(state);recovered=0}
  }
  function dispatch(action){
    const next=demo(state,action)
    if(next===state)return state
    if(next.history!==state.history||next.productions!==state.productions){
      persist(next)
      if(action.type==='clearPhotos'){
        const old=files[1-slot]
        if(old.exists)old.delete()
      }
    }
    state=next
    return state
  }
  function clear(){
    for(const i of slot===0?[1,0]:[0,1])if(files[i].exists)files[i].delete()
    slot=-1
    version=0
    state=start
    return state
  }
  return {initial:state,dispatch,clear,warning,recovered,checkpoint}
}
function recoveryNotice(ledger){
  try{ledger.checkpoint()}
  catch{return ['Kayıt başarısız','İade bu oturumda uygulandı. Depolama alanını kontrol et.']}
  if(ledger.warning)return ['Yerel kayıt okunamadı','Son geçerli kayıt varsa geri yüklendi. Bakiyeni ve geçmişini kontrol et.']
  if(ledger.recovered)return ['Yarım kalan demo',ledger.recovered+' deneme jetonu geri verildi.']
  return null
}
module.exports={openLedger,recoveryNotice}
