import React,{useReducer,useRef,useState,useEffect} from 'react';
import {Alert,AppState,Image,Pressable,ScrollView,StatusBar,StyleSheet,Text,View} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import * as Picker from 'expo-image-picker';
import {useVideoPlayer,VideoView} from 'expo-video';
const {templates,initial,ready,update}=require('./studio');

function Button({label,onPress,primary,disabled}){
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
    style={({pressed})=>[s.button,primary&&s.primary,{opacity:disabled?.4:pressed?.68:1}]}>
    <Text style={s.buttonText}>{label}</Text></Pressable>;
}
function Player({uri}){
  const player=useVideoPlayer(uri,p=>{p.loop=true;p.muted=true;});
  const [error,setError]=useState(false);
  useEffect(()=>{
    const sub=AppState.addEventListener('change',next=>{if(next!=='active')player.pause();});
    const status=player.addListener('statusChange',e=>setError(e.status==='error'));
    return ()=>{sub.remove();status.remove();};
  },[player]);
  return error?<Text style={s.copy}>Video açılamadı. Başka bir klip seç.</Text>:
    <VideoView style={s.player} player={player} nativeControls contentFit="contain"/>;
}
function Preview({photos,seconds}){
  const [index,set]=useState(0);
  useEffect(()=>{
    const timer=setInterval(()=>set(i=>(i+1)%photos.length),seconds*1000/photos.length);
    return ()=>clearInterval(timer);
  },[photos.length,seconds]);
  return <View><Image source={{uri:photos[index]}} style={s.player} resizeMode="contain"/>
    <Text style={s.kicker}>{index?'KOMBİN '+index:'SELFIE'}   /   {index+1} · {photos.length}</Text></View>;
}
function Studio(){
  const [state,dispatch]=useReducer(update,initial);
  const [busy,lock]=useState(false),[preview,show]=useState(false);
  const gate=useRef(false),scroll=useRef(null);
  const {face,looks,template,video}=state;
  const [title,min,max,seconds]=templates[template],remaining=max-looks.length;
  const change=action=>{show(false);dispatch(action);};
  async function pick(type,camera=false){
    if(gate.current)return;
    gate.current=true;lock(true);
    try{
      if(camera&&!(await Picker.requestCameraPermissionsAsync()).granted){
        Alert.alert('Kamera izni gerekli','Ayarlar’dan izin verebilir veya galeriyi kullanabilirsin.');return;
      }
      const multi=type==='add'&&!camera&&remaining>1;
      const config={mediaTypes:type==='video'?['videos']:['images'],quality:1};
      const result=camera?await Picker.launchCameraAsync({...config,cameraType:type==='face'?Picker.CameraType.front:Picker.CameraType.back}):
        await Picker.launchImageLibraryAsync({...config,allowsMultipleSelection:multi,selectionLimit:multi?remaining:1});
      if(result.canceled)return;
      const uris=result.assets.map(a=>a.uri);
      change({type,uri:uris[0],uris});
      if(type==='video')scroll.current?.scrollTo({y:0});
    }catch{Alert.alert('Medya açılamadı','İzinleri ve dosya biçimini kontrol edip tekrar dene.');}
    finally{gate.current=false;lock(false);}
  }
  const missing=[!face?'1 selfie':'',min>looks.length?(min-looks.length)+' kombin':''].filter(Boolean);
  return <SafeAreaView style={s.bg}>
    <StatusBar barStyle="light-content"/>
    <ScrollView ref={scroll} contentContainerStyle={s.page}>
      <View style={s.row}><Text style={s.brand}>V  /  STÜDYO</Text>
        <Button label="Temizle" disabled={busy} onPress={()=>Alert.alert('Seçimler temizlensin mi?','Galerideki dosyalar korunur.',[
          {text:'Vazgeç',style:'cancel'},{text:'Temizle',style:'destructive',onPress:()=>change({type:'reset'})}])}/></View>
      <View pointerEvents={busy?'none':'auto'} style={s.stack}>
        <Text style={s.title}>{title}</Text>
        <Text style={s.copy}>{seconds} sn  ·  1 selfie  ·  {min===max?min:min+'–'+max} kombin</Text>
        {preview&&ready(state)?<View style={s.stack}>
          <Preview photos={[face,...looks]} seconds={seconds}/>
          <Text style={s.copy}>Yerel fotoğraf sırası · Sanal giydirme ve video dışa aktarma kapalı.</Text>
          <Button label="Düzenlemeye dön" onPress={()=>show(false)}/>
        </View>:<>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.rail}>
            {templates.map(([name,,,time],i)=><Pressable key={name} accessibilityRole="button" accessibilityState={{selected:i===template}}
              style={[s.card,template===i&&s.selected]} onPress={()=>{
                if(looks.length>templates[i][2])return Alert.alert('Seçimlerin korundu','Bu şablon için en fazla '+templates[i][2]+' kombin bırak.');
                change({type:'template',id:i});
              }}>
              <Text style={s.kicker}>{String(i+1).padStart(2,'0')}   /   {time} sn</Text>
              <Text style={s.name}>{name}</Text>
            </Pressable>)}
          </ScrollView>
          {video&&<Player key={video} uri={video}/>}
          <View style={s.row}><Button label={video?'Klibi değiştir':'Örnek video seç'} onPress={()=>pick('video')}/>
          {video&&<Button label="Kaldır" onPress={()=>change({type:'video',uri:null})}/>}</View>
          <Text style={s.section}>01   Selfie</Text>
          {face&&<Image style={s.photo} source={{uri:face}} resizeMode="contain"/>}
          <View style={s.row}><Button label="Kamera" onPress={()=>pick('face',true)}/><Button label="Galeriden seç" onPress={()=>pick('face')}/></View>
          <Text style={s.section}>02   Kombinler   {looks.length}/{max}</Text>
          <Text style={s.copy}>Her görselde tek kombin kullan. Başkasının yüzünü seçimden önce kırp.</Text>
          {looks.map((uri,i)=><View key={i} style={s.tile}>
            <Image style={s.photo} source={{uri}} resizeMode="contain"/>
            <Text style={s.kicker}>KOMBİN {i+1}</Text>
            <View style={s.row}>
              <Button label="Öne" disabled={!i} onPress={()=>change({type:'move',index:i,to:i-1})}/>
              <Button label="Arkaya" disabled={i===looks.length-1} onPress={()=>change({type:'move',index:i,to:i+1})}/>
              <Button label="Sil" onPress={()=>change({type:'remove',index:i})}/>
            </View></View>)}
          {remaining>0&&<View style={s.row}><Button label="Kamera" onPress={()=>pick('add',true)}/><Button label="Galeriden ekle" onPress={()=>pick('add')}/></View>}
          <Text style={s.copy}>Seçimler bu oturumda kalır. Fotoğraflar sunucuya gönderilmez.</Text>
        </>}
      </View>
    </ScrollView>
    {!preview&&<View style={s.dock}><Button primary disabled={busy||!ready(state)} label={busy?'Medya açılıyor…':missing.length?missing.join(' + ')+' ekle':'Fotoğraf sırasını izle  →'} onPress={()=>{show(true);scroll.current?.scrollTo({y:0});}}/></View>}
  </SafeAreaView>;
}
export default function App(){return <SafeAreaProvider><Studio/></SafeAreaProvider>;}
const s=StyleSheet.create({
  bg:{flex:1,backgroundColor:'#0d0a13'},page:{padding:18,gap:22},stack:{gap:13},
  row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:6},
  brand:{color:'#ccafff',fontSize:14,letterSpacing:2,fontWeight:'800'},title:{color:'white',fontSize:32,fontWeight:'800'},
  section:{color:'#f2eaff',fontSize:20,fontWeight:'700',marginTop:10},copy:{color:'#c4bcd1',lineHeight:21},
  button:{minHeight:46,justifyContent:'center',backgroundColor:'#292236',borderRadius:16,paddingHorizontal:14,paddingVertical:10},
  primary:{backgroundColor:'#783fda',minHeight:54},buttonText:{color:'white',textAlign:'center',fontWeight:'700'},
  rail:{gap:10},card:{width:146,minHeight:110,justifyContent:'space-between',backgroundColor:'#211a30',padding:14,borderRadius:20,borderWidth:1,borderColor:'#403255'},
  selected:{backgroundColor:'#48217e',borderColor:'#c194ff'},name:{color:'white',fontSize:17,fontWeight:'700'},
  kicker:{color:'#dbc2ff',fontSize:12,letterSpacing:1,fontWeight:'700'},tile:{gap:10,padding:12,backgroundColor:'#1b1624',borderRadius:18},
  photo:{width:'100%',height:182,backgroundColor:'#08070a',borderRadius:16},player:{width:'100%',aspectRatio:9/16,backgroundColor:'black',borderRadius:18},
  dock:{padding:14,borderTopWidth:1,borderColor:'#342842'}
});
