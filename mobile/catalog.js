const {templates}=require('./studio')
function parseCatalog(input){
  if(!input||input.version!==1||!Array.isArray(input.ids)||input.ids.length>templates.length||
    new Set(input.ids).size!==input.ids.length||
    input.ids.some(i=>!Number.isInteger(i)||i<0||i>=templates.length))throw Error('INVALID_CATALOG')
  return {version:1,ids:[...input.ids]}
}
function featured(results,ids,demos,all){
  const picks=ids.filter(i=>results.includes(i))
  return [...picks,...results.filter(i=>!picks.includes(i)&&(all||demos[i]!=null))]
}
module.exports={parseCatalog,featured}

function previewLabel(id,demos,videos={}){
  return videos[id]?'Galeri videosu':demos[id]!=null?'Örnek video':'Görsel önizleme'
}
function browseCatalog(results,picks,demos,videos,all){
  const ordered=featured(results,picks,demos,true)
  return all?ordered:ordered.filter(id=>videos[id]||demos[id]!=null)
}
module.exports.previewLabel=previewLabel
module.exports.browseCatalog=browseCatalog
