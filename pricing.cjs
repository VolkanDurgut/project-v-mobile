'use strict'
const {packs}=require('./mobile/account')
const {templates}=require('./mobile/studio')
const {price}=require('./mobile/demo')
const {mediaLibrary}=require('./team-media.cjs')
const path=require('node:path')
// Integer milli-USD. Balanced 1K, first output with face reference.
// Each additional look uses Try-On Max. No supported still path for zero looks.
function quote(looks,seconds,model,separate=true){
  if(!Number.isInteger(looks)||looks<1||looks>5||!Number.isFinite(seconds)||seconds<1||seconds>60||
     !['Standard','Pro'].includes(model)||typeof separate!=='boolean')throw Error('Unsupported production')
  const clips=separate?looks:1
  const blocks=clips*Math.ceil(seconds/(clips*5))
  const stills=(looks+2)*75, motion=blocks*(model==='Standard'?210:350)
  return {blocks,stills,motion,cost:Math.ceil((stills+motion)*120/100)}
}
function margin(cost,tokens,net){
  if(![cost,tokens,net].every(n=>Number.isSafeInteger(n)&&n>0&&n<=1000000))throw Error('Invalid price')
  const minimum=Math.ceil(cost*100/(75*net))
  return {minimum,eligible:cost<=1500&&tokens>=minimum,contribution:tokens*net-cost}
}
function netRate(pack,fee,fx){
  if(![15,30].includes(fee)||!Number.isFinite(fx)||fx<1||fx>1000||
     !Number.isSafeInteger(pack.tokens)||pack.tokens<1||!Number.isFinite(pack.tl)||pack.tl<=0)throw Error('Invalid package')
  return Math.floor(pack.tl*10*(100-fee)/(fx*pack.tokens))
}
module.exports={quote,margin,netRate}
if(require.main===module){
  const fx=Number(process.argv[2]||50)
  const items=templates.map(([title,min,max,seconds])=>({title,min,max,seconds,tokens:price}))
  items.push(...mediaLibrary(path.join(__dirname,'team-media')).list())
  console.log('Senaryo · TL/USD',fx,'· Vergi hariç · %20 maliyet payı · %25 katkı hedefi · Canlı limit 0')
  for(const fee of [15,30]){
    const rates=packs.map(p=>netRate(p,fee,fx))
    const net=Math.min(...rates)
    console.log('Kesinti %'+fee+' · USD/jeton',packs.map((p,i)=>p.tokens+' jeton/'+p.tl+' TL = '+(rates[i]/1000).toFixed(3)).join(' | '))
    if(!net)throw Error('Jeton geliri hesap hassasiyetinin altında')
    for(const t of items){
      console.log('%s · %d jeton',t.title,t.tokens)
      for(let n=t.min;n<=t.max;n++){
        if(!n){console.log('0 kombin · model tanımsız · DUR');continue}
        const results=['Standard','Pro'].map(m=>{
          const single=quote(n,t.seconds,m,false),multi=quote(n,t.seconds,m)
          const r=margin(multi.cost,t.tokens,net)
          return m+' tek/ayrı $'+(single.cost/1000).toFixed(3)+'/'+(multi.cost/1000).toFixed(3)+
            ' · ayrı hedef '+r.minimum+' jeton · '+(multi.cost>1500?'DUR limit':r.eligible?'uygun':'DUR marj')
        })
        console.log(n+' kombin | '+results.join(' | '))
      }
    }
  }
}
