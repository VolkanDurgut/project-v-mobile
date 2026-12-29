'use strict'
function valid(t){
  return t&&typeof t.id==='string'&&/^[a-f0-9]{32}$/.test(t.id)&&typeof t.title==='string'&&
    t.title.trim().length>0&&Array.from(t.title).length<=48&&
    Number.isInteger(t.min)&&Number.isInteger(t.max)&&t.min>=0&&t.min<=t.max&&t.max<=5&&
    Number.isInteger(t.tokens)&&t.tokens>=1&&t.tokens<=100&&Number.isFinite(t.seconds)&&t.seconds>=1&&t.seconds<=60
}
function teamList(items){
  if(!Array.isArray(items))return []
  return items.filter(valid).map(({id,title,min,max,seconds,tokens})=>({id,title,min,max,seconds,tokens}))
}
function available(items,item){
  return valid(item)&&items.some(t=>['id','title','min','max','seconds','tokens'].every(k=>t[k]===item[k]))
}
async function checkAction(client,item,action){
  let items=[]
  try{
    items=teamList((await client.sync()).team)
  }catch{
    return {items,reason:'Bağlantı doğrulanamadı.',action:{type:action.type==='approve'?'cancel':'exit'}}
  }
  if(!available(items,item)){
    return {items,reason:'Şablon kaldırıldı veya değişti.',action:{type:action.type==='approve'?'cancel':'exit'}}
  }
  return {items,action}
}
module.exports={teamList,valid,available,checkAction}
