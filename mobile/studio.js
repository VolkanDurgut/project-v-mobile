const templates = [
  ['Outfit Spin',2,4,8], ['Fashion Transition',3,5,10],
  ['Weekly Outfits',5,5,15], ['Luxury Walk',1,1,6],
  ['Flaş Portre',0,1,6], ['Get Ready With Me',3,5,12],
  ['Viral Dance',1,3,10], ['Runway Collection',2,5,15]
];
const initial = {template:0, face:null, looks:[], videos:{}};
function ready(s){
  const [,min,max]=templates[s.template];
  return Boolean(s.face && s.looks.length>=min && s.looks.length<=max);
}
function update(s,a){
  const looks=[...s.looks];
  switch(a.type){
    case 'template':
      if(!templates[a.id] || looks.length>templates[a.id][2])return s;
      return {...s,template:a.id};
    case 'video': {
      const target=a.id??s.template;
      if(!Number.isInteger(target)||!templates[target])return s;
      return {...s,videos:{...s.videos,[target]:a.uri}};
    }
    case 'face': return {...s,[a.type]:a.uri};
    case 'add': return {...s,looks:[...looks,...a.uris].slice(0,templates[s.template][2])};
    case 'replace':
      if(!Number.isInteger(a.index)||!looks[a.index]||!a.uri)return s;
      looks[a.index]=a.uri;
      return {...s,looks};
    case 'remove': looks.splice(a.index,1); return {...s,looks};
    case 'move':
      if(!looks[a.index] || !looks[a.to])return s;
      looks.splice(a.to,0,looks.splice(a.index,1)[0]);return {...s,looks};
    case 'reset': return {...initial,template:s.template};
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
module.exports={toggleFavorite,catalog,templates,initial,ready,update};
