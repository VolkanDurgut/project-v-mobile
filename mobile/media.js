async function chooseMedia(picker, type, camera, remaining, crop=false){
  if(!['face','add','video'].includes(type)||camera&&type==='video')throw Error('Unsupported selection');
  if(type==='add'&&remaining<1)return {status:'full'};
  if(camera&&!(await picker.requestCameraPermissionsAsync()).granted)return {status:'denied'};
  const multi=!crop&&type==='add'&&!camera&&remaining>1;
  const config={mediaTypes:type==='video'?['videos']:['images'],quality:1,allowsEditing:crop&&type!=="video"};
  const result=camera
    ?await picker.launchCameraAsync({...config,cameraType:type==='face'?picker.CameraType.front:picker.CameraType.back})
    :await picker.launchImageLibraryAsync({...config,allowsMultipleSelection:multi,selectionLimit:multi?remaining:1});
  if(result.canceled)return {status:'cancelled'};
  const assets=result.assets;
  if(!Array.isArray(assets)||!assets.length||assets.length>(multi?remaining:1))return {status:'invalid'};
  const expected=type==='video'?'video':'image';
  if(assets.some(a=>!a||typeof a.uri!=='string'||!a.uri.trim()||a.type&&a.type!==expected))return {status:'invalid'};
  const uris=assets.map(a=>a.uri);
  return {status:'selected',action:{type,uri:uris[0],uris}};
}
function quality(width,height){
  if(![width,height].every(n=>Number.isFinite(n)&&n>0))return 'unknown';
  return Math.min(width,height)<720?'low':'ok';
}
module.exports={chooseMedia,quality};

// Only technical checks. No face recognition or provider upload.
async function inspectPhotos(photos,read){
  return Promise.all(photos.map(async(uri,i)=>{
    const name=i?'Kombin '+i:'Selfie';
    const duplicate=photos.indexOf(uri)!==i;
    try{
      const {width,height}=await read(uri);
      const size=quality(width,height);
      const wide=size!=='unknown'&&Math.max(width,height)>2*Math.min(width,height);
      return {name,size,wide,duplicate};
    }catch{
      return {name,size:'error',duplicate};
    }
  }));
}
module.exports.inspectPhotos=inspectPhotos;
