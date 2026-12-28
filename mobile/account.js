const {templates}=require('./studio')
const packs=[{tokens:40,tl:99},{tokens:120,tl:269},{tokens:240,tl:499}]
function readFavorites(file){
  if(!file.exists)return []
  const ids=JSON.parse(file.textSync())
  if(!Array.isArray(ids))throw Error('Invalid favorites')
  return [...new Set(ids.filter(i=>Number.isInteger(i)&&templates[i]))]
}
function writeFavorites(file,ids){
  if(!file.exists)file.create()
  file.write(JSON.stringify(ids))
}
module.exports={packs,readFavorites,writeFavorites}
