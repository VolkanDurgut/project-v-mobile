const price=40
const start={balance:100,status:'idle',step:0}
function demo(s,a){
  const active=s.status==='running'||s.status==='review'
  switch(a.type){
    case 'sample':return s.status==='idle'?{...start,status:'quote'}:s
    case 'open':return s.status==='idle'?{...s,status:'quote'}:s
    case 'begin':
      if(s.status!=='quote'||s.balance<price||!Number.isInteger(a.count)||a.count<1||a.count>5)return s
      return {status:'running',step:0,total:a.count,balance:s.balance-price}
    case 'tick':
      if(s.status!=='running'||s.step!==a.step)return s
      return {...s,step:s.step+1,status:s.step+1===s.total?'review':'running'}
    case 'fail':case 'cancel':
      return active?{...s,status:a.type,balance:s.balance+price}:s
    case 'approve':return s.status==='review'?{...s,status:'done'}:s
    case 'exit':return active?s:{...start,balance:s.balance}
    default:return s
  }
}
module.exports={demo,start,price}
