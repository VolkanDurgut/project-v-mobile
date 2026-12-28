'use strict'
const {spinRecipe}=require('./motion-plan.cjs')
const scenes={
  avlu:'Kiremit renkli kemerlerle çevrili avluda yumuşak sabah ışığı.',
  atolye:'Mavi fonlu tasarım atölyesinde yandan gelen sıcak ışık.'
}
function brief(kind,count,scene){
  if(!Object.hasOwn(scenes,scene))throw Error('Sahne seçimi geçersiz')
  const spin=kind==='donus'
  if(!spin && (kind!=='baslik'||count!==1))throw Error('Başlık için tek kombin veya dönüş için 2–4 kombin seç')
  const plan=spin?spinRecipe(count):null
  const prompt=['Dikey 9:16, sabit kamera, tek kişi tam boy, yüz ve kıyafet ayrıntıları sabit.',
    scenes[scene],spin?'Referans çekimindeki dönüşü izle. Ayaklar ve eller kadrajda kalsın.':
    'Kişi hafifçe başını kaldırıp kameraya baksın. Üstte boşluk bırak.',
    'Görüntüde yazı veya logo olmasın.'].join(' ')
  return {kind,scene,selfies:1,looks:count,liveLimit:0,publish:false,keepAudio:false,
    method:spin?'Ekibin izinli 9 sn çekimi, 24 fps. Her kombin için ayrı klip.':'Tek klip. Başlığı sonradan kurgu katmanında ekle.',
    cuts:plan?plan.shots.slice(1).map(s=>s.output[0]/plan.fps):[],
    clips:(plan?plan.shots:[{look:1}]).map(s=>({...s,prompt:'Kombin '+s.look+' görselini kullan. '+prompt})),
    review:['Yüz benzerliği','Kumaş ve renk','El ve ayaklar',spin?'Kesimde poz sürekliliği':'Başlığın okunurluğu','Tekrarlar dahil kabul edilen çıktı maliyeti']}
}
module.exports={brief}
if(require.main===module){
  const [kind,count,scene]=process.argv.slice(2)
  try{console.log(JSON.stringify(brief(kind,Number(count),scene),null,2))}
  catch(e){console.error('Örnek: node trend-brief.cjs donus 2 avlu | baslik 1 atolye',e.message);process.exitCode=1}
}
