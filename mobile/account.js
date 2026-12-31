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
  file.writeSync(JSON.stringify(ids))
}
function suggestedPack(balance,amount){
  if(balance>=amount)return -1
  return packs.findIndex(pack=>pack.tokens>=amount-balance)
}
function confirmPack(alert,index,version,send){
  const pack=packs[index]
  if(!pack)return
  alert('Ücretsiz demo',pack.tokens+' deneme jetonu eklensin mi? Ödeme alınmaz.',[
    {text:'Vazgeç',style:'cancel'},
    {text:'Ekle',onPress:()=>send({type:'pack',index,version})}
  ])
}
module.exports={packs,suggestedPack,confirmPack,readFavorites,writeFavorites}
