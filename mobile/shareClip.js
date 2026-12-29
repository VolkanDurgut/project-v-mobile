const names={0:'Outfit-Spin',2:'Weekly-Outfits',3:'Luxury-Walk'}
async function shareClip(moduleId,Asset,Share,active,{File,cache,demos}){
  if(!Number.isInteger(moduleId)||moduleId<0)throw Error('INVALID_CLIP')
  const index=Object.keys(names).find(key=>demos[key]===moduleId)
  if(index===undefined)throw Error('UNKNOWN_DEMO')
  const asset=Asset.fromModule(moduleId)
  if(asset.type!=='mp4')throw Error('INVALID_TYPE')
  const {localUri}=await asset.downloadAsync()
  if(!active())return
  if(typeof localUri!=='string'||!/^file:\/\/\/[^?#]+\.mp4$/i.test(localUri))throw Error('NOT_LOCAL')
  // Keep a bounded cache so iOS extensions can finish reading after dismissal.
  const target=new File(cache,'Project-V-'+names[index]+'-Demo.mp4')
  await new File(localUri).copy(target,{overwrite:true})
  if(active())return Share.share({url:target.uri})
}
module.exports={shareClip}
