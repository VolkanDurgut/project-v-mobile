'use strict'
function valid(t){
  return t&&(t.revision===undefined||typeof t.revision==='string'&&/^[a-f0-9]{64}$/.test(t.revision))&&typeof t.id==='string'&&/^[a-f0-9]{32}$/.test(t.id)&&typeof t.title==='string'&&
    t.title.trim().length>0&&Array.from(t.title).length<=48&&
    Number.isInteger(t.min)&&Number.isInteger(t.max)&&t.min>=0&&t.min<=t.max&&t.max<=5&&
    Number.isInteger(t.tokens)&&t.tokens>=1&&t.tokens<=100&&Number.isFinite(t.seconds)&&t.seconds>=1&&t.seconds<=60
}
function teamList(items){
  if(!Array.isArray(items))return []
  return items.filter(valid).map(({id,title,min,max,seconds,tokens,revision})=>({id,title,min,max,seconds,tokens,...(revision?{revision}:{})}))
}
function available(items,item){
  return valid(item)&&items.some(t=>['revision','id','title','min','max','seconds','tokens'].every(k=>t[k]===item[k]))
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
  if(item.revision&&action.type==='begin'){
    try{
      const {id,revision,frames}=await client.rehearse(item.id,item.revision)
      if(id!==item.id||revision!==item.revision||!Array.isArray(frames)||frames.length!==action.count||
        frames.some(n=>!Number.isSafeInteger(n)||n<=0||n%24)||frames.reduce((a,b)=>a+b,0)!==item.seconds*24)
        throw Error('PLAN')
      return {items,action:{...action,sceneFrames:frames}}
    }catch{
      return {items,reason:'Kurgu planı doğrulanamadı.',action:{type:'exit'}}
    }
  }
  return {items,action}
}
function applyChecked(result,send){
  const next=send(result.action)
  // A failed write already raised a storage error. Never report a refund for it.
  if(!result.reason||!next)return null
  if(result.action.type==='cancel'&&next.status==='cancel')
    return 'Ayrılan deneme jetonları iade edildi.'
  if(result.action.type==='exit'&&next.status==='idle')
    return 'Jeton ayrılmadı. Katalogdan tekrar seç.'
  return null
}
module.exports={teamList,valid,available,checkAction,applyChecked}
