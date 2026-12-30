const {packs}=require('./account')
const price=40
const start={balance:100,status:'idle',step:0}
function transition(s,a){
  const amount=s.amount??price
  const active=s.status==='running'||s.status==='review'
  switch(a.type){
    case 'sample':return s.status==='idle'?{...start,status:'quote'}:s
    case 'open':return s.status==='idle'&&(a.amount===undefined||Number.isInteger(a.amount)&&a.amount>=1&&a.amount<=100)?{...s,amount:a.amount??price,status:'quote'}:s
    case 'begin':
      if(s.status!=='quote'||s.balance<amount||!Number.isInteger(a.count)||a.count<1||a.count>5)return s
      return {...(a.sceneFrames?{sceneFrames:a.sceneFrames}:{}),amount,status:'running',step:0,total:a.count,balance:s.balance-amount}
    case 'tick':
      if(s.status!=='running'||s.step!==a.step)return s
      return {...s,step:s.step+1,status:s.step+1===s.total?'review':'running'}
    case 'fail':case 'cancel':
      return active?{...s,status:a.type,balance:s.balance+amount}:s
    case 'approve':return s.status==='review'?{...s,status:'done'}:s
    case 'exit':return active?s:{...start,balance:s.balance}
    default:return s
  }
}
function demo(s,a){
  if(a.type==='sample')return transition(s,a)
  const history=s.history||[]
  const productions=s.productions||[]
  if(a.type==='removeArchived')return {...s,productions:productions.map(p=>
    p.photos?.includes(a.uri)?{title:p.title,seconds:p.seconds,count:p.photos.length-1}:p)}
  if(a.type==='forgetPhotos')return {...s,productions:productions.map(({title,seconds,count,photos})=>
    ({title,seconds,count:photos?photos.length-1:count}))}
  if(a.type==='clearPhotos')return {...s,productions:[]}
  if(a.type==='pack'){
    const pack=packs[a.index]
    if(s.status!=='idle'||!Number.isInteger(a.index)||!pack||a.version!==history.length)return s
    const balance=s.balance+pack.tokens
    return {...s,balance,history:[{label:'Demo paketi',delta:pack.tokens,balance},...history]}
  }
  const next=transition(s,a)
  if(next===s)return s
  const label={begin:'Ayrıldı',fail:'Hata iadesi',cancel:'İptal iadesi',approve:'Teslim · rezervasyon kullanıldı'}[a.type]
  const entry={label,delta:next.balance-s.balance,balance:next.balance,title:a.title}
  return {...next,history:label?[entry,...history]:history,
    productions:a.type==='approve'&&a.photos?[{title:a.title,seconds:a.seconds,photos:[...a.photos]},...productions].slice(0,10):productions}
}
module.exports={demo,start,price}
