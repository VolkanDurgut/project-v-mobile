async function chooseMedia(picker, type, camera, remaining){
  if(!['face','add','video'].includes(type)||camera&&type==='video')throw Error('Unsupported selection');
  if(type==='add'&&remaining<1)return {status:'full'};
  if(camera&&!(await picker.requestCameraPermissionsAsync()).granted)return {status:'denied'};
  const multi=type==='add'&&!camera&&remaining>1;
  const config={mediaTypes:type==='video'?['videos']:['images'],quality:1};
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
module.exports={chooseMedia};
