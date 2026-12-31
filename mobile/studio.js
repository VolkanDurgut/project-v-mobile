const templates = [
  ['Outfit Spin',2,4,8], ['Fashion Transition',3,5,10],
  ['Weekly Outfits',5,5,15], ['Luxury Walk',1,1,6],
  ['Flaş Portre',0,1,6], ['Get Ready With Me',3,5,12],
  ['Viral Dance',1,3,10], ['Runway Collection',2,5,15]
];
function current(s){
  const t=s.custom
  return t?[t.title,t.min,t.max,t.seconds]:templates[s.template]
}
const initial = {template:0, face:null, looks:[], videos:{}};
function ready(s){
  const [,min,max]=current(s);
  return Boolean(s.face && s.looks.length>=min && s.looks.length<=max);
}
function update(s,a){
  const looks=[...s.looks];
  switch(a.type){
    case 'restore': return {...initial,...a.draft,videos:s.videos};
    case 'custom':
      if(!require('./team').valid(a.item)||looks.length>a.item.max)return s
      return {...s,custom:a.item}
    case 'template':
      if(!Number.isInteger(a.id)||!templates[a.id])return s;
      if(a.keep!==undefined){
        const [,min,max]=templates[a.id]
        if(!Array.isArray(a.keep)||looks.length<=max||a.keep.length<min||a.keep.length>max)return s
        const kept=looks.filter((_,i)=>a.keep.includes(i))
        if(kept.length!==a.keep.length)return s
        return {...s,custom:null,template:a.id,looks:kept}
      }
      if(looks.length>templates[a.id][2])return s;
      return {...s,custom:null,template:a.id};
    case 'video': {
      const target=a.id??s.template;
      if(!Number.isInteger(target)||!templates[target])return s;
      return {...s,videos:{...s.videos,[target]:a.uri}};
    }
    case 'face': return {...s,[a.type]:a.uri};
    case 'add': return {...s,looks:[...looks,...a.uris].slice(0,current(s)[2])};
    case 'replace':
      if(!Number.isInteger(a.index)||!looks[a.index]||!a.uri)return s;
      looks[a.index]=a.uri;
      return {...s,looks};
    case 'remove': looks.splice(a.index,1); return {...s,looks};
    case 'move':
      if(!looks[a.index] || !looks[a.to])return s;
      looks.splice(a.to,0,looks.splice(a.index,1)[0]);return {...s,looks};
    case 'reset': return {...initial,template:s.template,...(s.custom?{custom:s.custom}:{})};
    default: return s;
  }
}
function catalog(count){
  return templates.map((_,id)=>id).filter(id=>{
    const [,min,max]=templates[id];
    return count===null || (count>=min && count<=max);
  });
}
function toggleFavorite(ids,id){
  if(!Number.isInteger(id)||!templates[id])return ids;
  return ids.includes(id)?ids.filter(i=>i!==id):[id,...ids];
}
module.exports={current,toggleFavorite,catalog,templates,initial,ready,update};

function nextSlot(selected,count,action){
  switch(action.type){
    case 'add': return count
    case 'move': return action.to
    case 'remove': return Math.min(action.index,count-2)
    case 'face': case 'reset': case 'template': case 'custom': return -1
    default: return selected
  }
}
module.exports.nextSlot=nextSlot

// -1 selects the selfie. The first free slot opens the add panel.
function studioFocus(state,selected,action){
  const next=update(state,action)
  const count=next.looks.length
  const [,min,max]=current(next)
  if(!next.face)return -1
  if(count<min&&['face','add','restore','remove','template','custom'].includes(action.type))return count
  if(action.type==='restore')return -1
  const index=nextSlot(selected,state.looks.length,action)
  return Math.min(index,count,max-1)
}
module.exports.studioFocus=studioFocus

function templateHint(state,id){
  const [,min,max]=templates[id]
  const count=state.looks.length
  if(count>max)return (count-max)+' kombin çıkar'
  const missing=[]
  if(!state.face)missing.push('Selfie')
  if(count<min)missing.push((min-count)+' kombin')
  return missing.length?missing.join(' + ')+' ekle':'Fotoğraflar hazır'
}
module.exports.templateHint=templateHint

function matchingTemplates(state){
  return templates.map((_,i)=>i).filter(template=>ready({...state,custom:null,template}))
}
module.exports.matchingTemplates=matchingTemplates
