const {templates,catalog}=require('./studio')
const guides=[
 ['Geçiş','Dönüş anında görünüm değişir. Kontrast renkli iki kombinle başla.'],
 ['Geçiş','Hızlı kesmeler için benzer açıdan çekilmiş, farklı renkli kıyafetler seç.'],
 ['Seri','Haftanın beş görünümünü pazartesiden cumaya doğru sırala.'],
 ['Podyum','Tek görünümle yürüyüş kurgusu. Ayakkabıları ve kıyafetin tamamını kadraja al.'],
 ['Portre','Flaş etkili yakın plan. Tek selfie yeterli, kıyafet isteğe bağlı.'],
 ['Seri','Hazırlık sırasını yansıtmak için gündelik görünümden gece stiline ilerle.'],
 ['Dans','Ritmik geçişler için hareket sırasında da ayırt edilen renkler seç.'],
 ['Podyum','Koleksiyonunu sade parçadan en iddialı görünüme doğru sırala.']
]
function fold(s){
 return s.toLowerCase().replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
}
function search(count,category,query){
 const terms=fold(query).split(/\s+/)
 return catalog(count).filter(i=>{
   const [tag,info]=guides[i]
   const text=fold([templates[i][0],tag,info].join(' '))
   return (!category||tag===category)&&terms.every(t=>text.includes(t))
 })
}
function clips(results,videos,demos){return results.filter(i=>videos[i]||demos[i])}
function curate(ids,demos,all=false){
  return ids.filter(id=>all||demos[id]!=null)
}
module.exports={guides,search,clips,curate}
const {price}=require('./demo')
function feedItems(ids,videos,demos,team){
  return [...team.map(t=>({...t,key:'team-'+t.id,team:t,kind:'EKİP'})),
    ...clips(ids,videos,demos).map(id=>{
      const [title,min,max,seconds]=templates[id]
      return {key:'clip-'+id,id,title,min,max,seconds,tokens:price,
        kind:videos[id]?'GALERİ':'İLLÜSTRASYON',source:videos[id]??demos[id]}
    })]
}
module.exports.feedItems=feedItems

function startAt(items,key){
  const i=items.findIndex(item=>item.key===key)
  return i>0?[...items.slice(i),...items.slice(0,i)]:items
}
module.exports.startAt=startAt
