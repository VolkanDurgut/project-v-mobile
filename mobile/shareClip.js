async function shareClip(moduleId,Asset,Share,active){
  if(!Number.isInteger(moduleId)||moduleId<0)throw Error('INVALID_CLIP')
  const asset=Asset.fromModule(moduleId)
  if(asset.type!=='mp4')throw Error('INVALID_TYPE')
  const {localUri}=await asset.downloadAsync()
  if(!active())return
  if(typeof localUri!=='string'||!/^file:\/\/\/[^?#]+\.mp4$/i.test(localUri))throw Error('NOT_LOCAL')
  return Share.share({url:localUri})
}
module.exports={shareClip}
