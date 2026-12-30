'use strict'
// Offline only. Integer thousandths of USD. Compare the demo with the selected motion provider.
const {storyboard,spinRecipe}=require('./motion-plan.cjs')
const {quote,margin,netRate}=require('./pricing.cjs')
const {packs}=require('./mobile/account')
const {task}=require('./pilot.cjs')
// On-demand tariff snapshot, 2026-12-30. Recheck before any live run.
// https://help.fashn.ai/plans-and-pricing/api-pricing
// https://fal.ai/models/fal-ai/kling-video/v2.6/standard/motion-control
// https://fal.ai/learn/tools/how-to-generate-ai-videos-with-an-api
function estimate(){
  const recipe=spinRecipe(2)
  const requests=[task('face',null,'first'),task(null,'approved','second')]
  const seconds=recipe.shots.reduce((sum,s)=>sum+(s.reference[1]-s.reference[0])/recipe.fps,0)
  const mode=requests[0].inputs.generation_mode
  const p=storyboard('standard',mode)
  if(requests.some(r=>r.inputs.resolution!=='1k'||r.inputs.generation_mode!==mode)||
     requests[0].model_name!=='product-to-model'||!requests[0].inputs.face_reference||
     requests[1].model_name!=='tryon-max'||seconds!==10||recipe.frames!==192||
     recipe.liveLimit!==0||recipe.publish)throw Error('REVIEW_PILOT')
  const credit=75,first=3*credit,second=credit,clip=5*70
  const fashnLoad=100*credit,falLoad=1000
  if(mode!=='balanced'||p.stills!==first+second||p.motion!==2*clip||
     recipe.shots.length!==2||recipe.shots.some(s=>s.reference[1]-s.reference[0]!==5*recipe.fps))
    throw Error('REVIEW_TARIFF')
  const net=Math.min(...packs.map(pack=>netRate(pack,30,50)))
  const reserved=Math.ceil(p.total*1.2)
  return {first,second,clip,fashnLoad,falLoad,initial:fashnLoad+falLoad,
    remainingCredits:(fashnLoad-p.stills)/credit,remainingFal:falLoad-p.motion,
    withRetry:p.total+clip,retryShortfall:Math.max(0,p.motion+clip-falLoad),
    mode,seconds,stills:p.stills,motion:p.motion,total:p.total,reserved,
    minimum:margin(reserved,1,net).minimum,demoMotion:quote(2,8,'Standard').motion}
}
module.exports={estimate}
if(require.main===module){
  const x=estimate(), usd=n=>'$'+(n/1000).toFixed(3)
  console.log('Outfit Spin · 2 kombin · '+x.mode+' 1K · Standard · Çevrimdışı · Canlı limit 0')
  console.log('FASHN',usd(x.stills),'| fal.ai',x.seconds+' sn',usd(x.motion),'| Tek deneme',usd(x.total))
  console.log('30.12.2026 · Tahmin · Yüz referanslı ilk görsel',usd(x.first),'· İkinci görsel',usd(x.second),'· 2 × 5 sn hareket, klip başına',usd(x.clip))
  console.log('Sıfır bakiyeden yükleme · FASHN',usd(x.fashnLoad),'· fal.ai',usd(x.falLoad),'· Toplam',usd(x.initial),'· Ödeme ekranında doğrula')
  console.log('Bir başarılı denemeden sonra · FASHN',x.remainingCredits,'kredi · fal.ai',usd(x.remainingFal))
  console.log('Bir ücretli klip tekrarıyla toplam',usd(x.withRetry),'· fal.ai bakiye açığı',usd(x.retryShortfall),'· Otomatik yükleme yok')
  console.log('%20 paylı',usd(x.reserved),'| örnek kur 50 TL/USD, %30 kesinti, %25 katkı, vergi hariç',x.minimum,'jeton')
  if(x.demoMotion!==x.motion)console.log('DUR · Demo hareket tutarı',usd(x.demoMotion),'canlı teklif için kullanılamaz.')
}
