const theme=require('./theme');
import EmptyState from './EmptyState';
import SyncScreen from './SyncScreen';
import {Guide,Progress} from './Visuals';
import {Directory,File,Paths} from 'expo-file-system';
import Account from './AccountScreen';
const {readFavorites,writeFavorites,packs,suggestedPack,confirmPack}=require('./account');
const favoriteFile=()=>new File(Paths.document,'project-v-favorites-v1.json');
import {Dock,Intro,Header,Tools,Sheet} from './Showcase';
import {Library,Profile} from './Navigation';
import Discover,{demos,KeepLooks} from './Discover';
import {Asset} from 'expo-asset';
import {Platform,Share} from 'react-native';
const {shareClip}=require('./shareClip');
import React,{useReducer,useRef,useState,useEffect} from 'react';
import {ActivityIndicator,useWindowDimensions,Alert,AppState,Image,TextInput,Pressable,ScrollView,StatusBar,StyleSheet,Text,View} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import * as Picker from 'expo-image-picker';
import {useVideoPlayer,VideoView} from 'expo-video';
const {templates,initial,ready,update,templateHint,matchingTemplates}=require('./studio');
const {chooseMedia,quality,inspectPhotos}=require('./media');

function Button({label,onPress,primary,disabled,loading=false}){
  return <Pressable accessibilityRole="button" accessibilityState={{disabled:!!disabled,busy:loading}} disabled={disabled} onPress={onPress}
    style={({pressed})=>[s.button,primary&&s.primary,{opacity:loading ? 1 : disabled ? 0.55 : pressed ? 0.68 : 1}]}>
    <View style={{flexDirection:'row',justifyContent:'center',alignItems:'center',gap:8}}>
      {loading&&<ActivityIndicator color={theme.ink}/>}
      <Text accessibilityLiveRegion="polite" style={[s.buttonText,primary&&theme.label,{flexShrink:1}]}>{label}</Text>
    </View></Pressable>;
}
function Player(props){
  const [attempt,retry]=useReducer(n=>n+1,0);
  return <Playback key={attempt} {...props} retry={retry}/>;
}
function FeedProgress({player}){
  const [progress,setProgress]=useState(0);
  useEffect(()=>require('./feedProgress').listen(player,setProgress),[player]);
  return <View pointerEvents="none" style={{position:'absolute',bottom:0,left:0,right:0,height:4,backgroundColor:'#ffffff38'}}>
    <View style={{height:4,width:progress+'%',backgroundColor:'#c6abff'}}/>
  </View>;
}
function Playback({onFirstFrameRender,onUnavailable,retry,uri,cinema=false,compact=false,visible=true,feed=false}){
  const {height,width}=useWindowDimensions();
  const view=useRef(null);
  async function fullscreen(){
    try{
      await view.current?.enterFullscreen();
      player.play();
    }catch{Alert.alert('Tam ekran açılamadı','Klibi ekrandaki oynatıcıdan izleyebilirsin.');}
  }
  const [paused,setPaused]=useState(false);
  const player=useVideoPlayer(uri,p=>{p.loop=true;p.muted=true;if(feed)p.timeUpdateEventInterval=0.1;});
  useEffect(()=>{
    if(!visible||(feed&&paused))player.pause();
    else if((feed||(compact&&(typeof uri==='number'||uri?.headers)))&&AppState.currentState==='active')player.play();
  },[player,visible,compact,uri,feed,paused]);
  const [error,setError]=useState(false);
  useEffect(()=>{
    let resume=false;
    const sub=AppState.addEventListener('change',next=>{
      if(next!=='active'){
        resume=resume||player.playing;
        player.pause();
      }else{
        if(visible&&resume)player.play();
        resume=false;
      }
    });
    setError(player.status==='error');
    const status=player.addListener('statusChange',e=>setError(e.status==='error'));
    return ()=>{sub.remove();status.remove();};
  },[player,visible]);
  useEffect(()=>{if(error)onUnavailable?.();},[error,onUnavailable]);
  return error?<View style={s.stack}>
    <Text style={s.copy}>{uri?.headers?'Video açılamadı. Bağlantıyı kontrol et. Sorun sürerse Profil’den kataloğu yenile.':'Video açılamadı. Tekrar dene veya başka bir klip seç.'}</Text>
    <Button label="Tekrar dene" onPress={retry}/>
  </View>:
    <View style={feed?{flex:1}:s.stack}>
      <VideoView onFirstFrameRender={onFirstFrameRender} ref={view} style={feed?{flex:1}:compact?[s.compact,{height:Math.min(width*1.45,Math.max(240,height*(cinema?0.51:0.46)))}]:s.player} player={player} nativeControls={!feed} contentFit="contain"/>
      {feed&&<Pressable accessibilityRole="button" accessibilityLabel={paused?'Oynat':'Duraklat'}
        style={{position:'absolute',inset:0,alignItems:'center',justifyContent:'center'}}
        onPress={()=>setPaused(value=>!value)}>
        {paused&&<Text style={{color:'white',fontSize:32,backgroundColor:'#100d19cc',padding:18,borderRadius:36}}>▶</Text>}
      </Pressable>}
      {feed&&paused&&<Pressable accessibilityRole="button" accessibilityLabel="Baştan oynat"
        style={{position:'absolute',bottom:14,alignSelf:'center',minHeight:44,justifyContent:'center',backgroundColor:'#281c40',paddingHorizontal:18,borderRadius:24}}
        onPress={()=>{player.currentTime=0;setPaused(false);}}>
        <Text style={{fontWeight:'700',color:theme.accent}}>↺  Baştan oynat</Text>
      </Pressable>}
      {feed&&<FeedProgress player={player}/>}
      {cinema&&<Pressable accessibilityRole="button" accessibilityLabel="Tam ekranda izle" onPress={fullscreen}
        style={{position:'absolute',right:8,top:8,minHeight:44,justifyContent:'center',paddingHorizontal:12,backgroundColor:'#120d21dd',borderRadius:22}}>
        <Text style={{color:'white',fontWeight:'700'}}>⤢  Tam ekran</Text>
      </Pressable>}
      {!feed&&!cinema&&<Button label="Tam ekranda izle" onPress={fullscreen}/>}
    </View>;
}
const teamMode=__DEV__&&process.env.EXPO_PUBLIC_TEAM_MODE==='1';
function TokenSummary({amount,balance}){
  const left=balance-amount;
  return <View style={{backgroundColor:'#21192f',borderRadius:18,padding:14,gap:8}}>
    <View style={s.row}><Text style={s.copy}>Deneme bakiyesi</Text><Text style={s.name}>{balance}</Text></View>
    <View style={s.row}><Text style={s.copy}>Bu demo</Text><Text style={s.name}>−{amount}</Text></View>
    <View style={{height:1,backgroundColor:'#49395e'}}/>
    <View style={s.row}><Text style={s.copy}>{left<0?'Eksik jeton':'Demo başlayınca kalan'}</Text>
      <Text style={left<0?s.warn:s.kicker}>{Math.abs(left)} jeton</Text></View>
  </View>;
}
function PhotoCheck({photos,amount,balance,open,server,busy,replacePhoto,addPack}){
  const key=JSON.stringify(photos);
  const [result,setResult]=useState(null);
  useEffect(()=>{
    let active=true;
    inspectPhotos(JSON.parse(key),uri=>Image.getSize(uri)).then(rows=>{
      if(active)setResult({key,rows});
    });
    return ()=>{active=false;};
  },[key]);
  const rows=result?.key===key?result.rows:null;
  const packIndex=suggestedPack(balance,amount);
  const blocked=busy||!rows||rows.some(r=>r.size==='error');
  return <View style={s.stack}>
    <Text style={s.copy}>Yüzün net ve aydınlık mı? Her karede tek kombin ve kıyafetin tamamı görünüyor mu? İçeriği sen kontrol et.</Text>
    {!rows&&<Text style={s.copy}>Görseller kontrol ediliyor…</Text>}
    {rows?.map((r,index)=>{
      const issues=[];
      if(r.size==='error')issues.push('Okunamadı. Yeni bir fotoğraf seç.');
      if(r.size==='unknown')issues.push('Boyut doğrulanamadı.');
      if(r.size==='low')issues.push('Kısa kenar 720 pikselin altında.');
      if(r.wide)issues.push('Uzun veya geniş kadraj. Kırpmayı kontrol et.');
      if(r.duplicate)issues.push('Aynı dosya daha önce seçildi.');
      return <View key={r.name}>
        <Text style={issues.length?s.warn:s.copy}>{r.name} · {issues.join(' ')||'Boyut uygun'}</Text>
        {issues.length>0&&<Button disabled={busy} label={r.name+' · Galeriden değiştir'} onPress={()=>replacePhoto(index)}/>}
      </View>;
    })}
    <TokenSummary amount={amount} balance={balance}/>
    <Text style={s.copy}>Çevrimdışı demo · Gerçek ödeme yok.</Text>
    {packIndex>=0&&!blocked?
      <Button primary label={packs[packIndex].tokens+' deneme jetonunu ücretsiz ekle'} onPress={()=>addPack(packIndex)}/>:
      <Button primary disabled={blocked||balance<amount} label="İşlem özetini gör" onPress={open}/>}
    {server&&<Button disabled={blocked} label="Sunucu demosuna geç" onPress={server}/>}
  </View>;
}
function Preview({photos,seconds}){
  const [index,set]=useState(0);
  const [paused,pause]=useState(false);
  const count=photos.length;
  useEffect(()=>{
    if(paused||count<2)return;
    let active=AppState.currentState==='active';
    const sub=AppState.addEventListener('change',next=>{active=next==='active';});
    const timer=setInterval(()=>active&&set(i=>(i+1)%count),seconds*1000/count);
    return ()=>{active=false;sub.remove();clearInterval(timer);};
  },[count,seconds,paused]);
  function move(delta){
    pause(true);
    set(i=>(i+delta+count)%count);
  }
  return <View style={s.stack}>
    <Image source={{uri:photos[index]}} style={s.player} resizeMode="contain"/>
    <Text style={s.kicker}>{index?'KOMBİN '+index:'SELFIE'}   /   {index+1} · {count}</Text>
    {count>1&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:6,justifyContent:'center'}}>
      <Button label="Önceki" onPress={()=>move(-1)}/>
      <Button label={paused?'Devam et':'Duraklat'} onPress={()=>pause(v=>!v)}/>
      <Button label="Sonraki" onPress={()=>move(1)}/>
    </View>}
  </View>;
}
function Photo({uri}){
  const [info,setInfo]=useState(null);
  return <View style={s.stack}>
    <Image style={s.photo} source={{uri}} resizeMode="contain"
      onLoad={e=>setInfo(e.nativeEvent.source)} onError={()=>setInfo('error')}/>
    {info==='error'?<Text style={s.warn}>Fotoğraf açılamadı. Lütfen yeniden seç.</Text>:
      info&&quality(info.width,info.height)!=='unknown'?
      <Text style={quality(info.width,info.height)==='low'?s.warn:s.copy}>
        {info.width} × {info.height} px · {quality(info.width,info.height)==='low'?'Kısa kenar 720 px altında. Daha büyük bir görsel önerilir.':'Önerilen boyutta'}
      </Text>:<Text style={s.copy}>Boyut bilgisi bekleniyor</Text>}
  </View>;
}
const {demo,start,price:defaultPrice}=require('./demo');
const samples=[require('./clips/portrait.jpg'),require('./clips/look0.jpg'),require('./clips/look1.jpg')];
function ClipActions({clip}){
  const busy=useRef(false);
  const mounted=useRef(true);
  const [loading,setLoading]=useState(false);
  useEffect(()=>{mounted.current=true;return ()=>{mounted.current=false;};},[]);
  async function open(){
    if(busy.current)return;
    busy.current=true;
    setLoading(true);
    try{
      await shareClip(clip,Asset,Share,()=>mounted.current,{File,cache:Paths.cache,demos});
    }catch{
      if(mounted.current)Alert.alert('Paylaşım açılamadı','Örnek klibi tekrar açıp dene. Ek jeton harcanmaz.');
    }finally{
      busy.current=false;
      if(mounted.current)setLoading(false);
    }
  }
  if(Platform.OS!=='ios')return null;
  return <View style={s.tile}>
    <Text style={s.copy}>Paylaşılan klipte kişisel fotoğrafların yer almaz. Galeriye eklemek için “Videoyu Kaydet”i seç.</Text>
    <Button primary disabled={loading} label={loading?'Klip hazırlanıyor…':'Hazır örnek klibi kaydet veya paylaş'} onPress={open}/>
  </View>;
}
function OutfitDemoActions(){
  return <ClipActions clip={demos[0]}/>;
}
function ResultNotice({client,disabled}){
  const [opened,setOpened]=useState(null);
  const item=client?.results.peek();
  if(!item)return null;
  function close(){
    client.results.dismiss(item.id);
    setOpened(null);
  }
  const title=templates[item.template][0];
  return opened?.id===item.id?<Sheet title={title} close={close}>
    <Text style={s.kicker}>SUNUCU DEMOSU · TAMAMLANDI</Text>
    {opened.source?<><Text style={s.copy}>Hazır örnek klip · Kişisel fotoğraf içermez.</Text>
      <Player compact uri={opened.source}/></>:
      <Text style={s.copy}>İşlem tamamlandı. Bu simülasyonda video dosyası oluşturulmadı.</Text>}
  </Sheet>:<Pressable disabled={disabled} accessibilityRole="button"
    onPress={()=>setOpened({id:item.id,source:item.hasVideo?client.video(item.id):null})}
    style={[s.row,{padding:14,backgroundColor:'#33254b',minHeight:52}]}>
    <View style={{flex:1,gap:4}}>
      <Text style={s.kicker}>SUNUCU DEMOSU · TAMAMLANDI</Text>
      <Text accessibilityLiveRegion="polite" style={s.copy}>{title}</Text>
    </View>
    <Text style={s.buttonText}>{item.hasVideo?'Örneği izle ›':'İşlem özeti ›'}</Text>
  </Pressable>;
}
function DemoResult({quick,photos,seconds,clip}){
  const [sample,showSample]=useState(false);
  const playing=clip!=null&&(quick||sample);
  return <View style={s.stack}>
    {!quick&&clip!=null&&<View accessibilityRole="tablist" style={s.resultTabs}>
      {['Fotoğraf sıram','Hazır klip'].map((label,i)=>{
        const selected=playing===(i===1);
        return <Pressable key={label} accessibilityRole="tab" accessibilityState={{selected}}
          onPress={()=>showSample(i===1)} style={[s.resultTab,selected&&{backgroundColor:'#c6abff'}]}>
          <Text style={[s.buttonText,selected&&{color:'#171022'}]}>{label}</Text>
        </Pressable>;
      })}
    </View>}
    {playing?<View style={s.stack}>
      <Text style={s.copy}>Hazır illüstrasyon videosu · Kişisel fotoğrafların bu klipte yer almaz.</Text>
      <Player compact uri={clip}/>
      <ClipActions clip={clip}/>
    </View>:!quick?<View style={s.stack}>
      <Text style={s.copy}>Fotoğraf sırası · Bu oturumda Üretimlerim’den tekrar izleyebilirsin. Video dosyası oluşturulmadı.</Text>
      <Preview photos={photos} seconds={seconds}/>
    </View>:<Text style={s.copy}>Örnek klip bulunamadı.</Text>}
  </View>;
}
function DemoScreen({session,send,photos,title,seconds,quick=false,clip}){
  const imageSource=i=>quick?photos[i]:{uri:photos[i]};
  const [active,setActive]=useState(AppState.currentState==='active');
  useEffect(()=>{
    const sub=AppState.addEventListener('change',next=>setActive(next==='active'));
    return ()=>sub.remove();
  },[]);
  const price=session.amount??defaultPrice;
  const {status,balance,step,total}=session;
  const running=status==='running',review=status==='review';
  const completing=useRef(false);
  const [saveFailed,setSaveFailed]=useState(false);
  function finishPreview(){
    const result=send({type:'approve',title,seconds,photos:quick?null:photos});
    setSaveFailed(result===false);
  }
  useEffect(()=>{
    if(!review){completing.current=false;return;}
    if(active&&!teamMode&&!completing.current){
      completing.current=true;
      finishPreview();
    }
  },[review,active,send,title,seconds,quick,photos]);
  return <SafeAreaView style={s.bg}>
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.brand}>V  /  ÇEVRİMDIŞI DEMO</Text>
      <Text style={s.title}>{title}</Text>
      <Text style={s.kicker}>Kullanılabilir {balance} jeton{(running||review)?'   ·   '+price+' ayrıldı':''}</Text>
      <Text style={s.copy}>Fotoğraflar cihazında kalır. Bu denemede ödeme alınmaz ve yapay zekâ videosu üretilmez.</Text>
      {quick&&<Text style={s.kicker}>Hazır çizimler · Ayrı deneme bakiyesi</Text>}
      {quick&&status==='quote'&&<View style={s.row}>{samples.map((src,i)=><Image key={i} source={src} style={{width:'31%',height:132,borderRadius:14}} resizeMode="contain"/>)}</View>}
      {status==='quote'&&<View style={s.tile}>
        <Text style={s.section}>İşlem özeti</Text>
        <Text style={s.copy}>1 selfie · {photos.length-1} kombin · {seconds} sn</Text>
        <Text style={s.copy}>{quick?'Hazır örnek klip oynatılır.':'Fotoğrafların sırayla gösterilir. Video dosyası oluşturulmaz.'}</Text>
        {!quick&&<ScrollView horizontal>{photos.map((uri,i)=><Image key={i} accessibilityLabel={i?'Kombin '+i:'Selfie'} source={imageSource(i)} style={{width:78,height:104,marginRight:6,borderRadius:10}} resizeMode="contain"/>)}</ScrollView>}
        <TokenSummary amount={price} balance={balance}/>
        <Text style={s.copy}>{balance>=price?'İptal veya hata durumunda ayrılan jetonlar geri döner.':'Bu demo için bakiyen yetersiz.'}</Text>
        <Button primary disabled={balance<price} label={'Demoyu başlat · '+price+' deneme jetonu ayır'} onPress={()=>send({type:'begin',title,count:Math.max(1,photos.length-1)})}/>
      </View>}
      {running&&<>
        <View style={s.tile}>
          <Text style={s.brand}>ÖNİZLEME   /   {active?'SİMÜLASYON':'DURAKLATILDI'}</Text>
          <Text style={s.section}>{photos.length===1?'Portre hazırlanıyor':'Kombin '+(step+1)+' / '+total}</Text>
          <Image style={s.photo} source={imageSource(photos.length===1?0:step+1)} resizeMode="contain"/>
          {session.sceneFrames&&<Text style={s.copy}>Plandaki sahne süresi · {session.sceneFrames[step]/24} sn</Text>}
          <Progress active={active} step={step} total={total} quick={quick} send={send}/>
          <View style={{flexDirection:'row',gap:8}}>
            {photos.slice(photos.length===1?0:1).map((_,i)=>
              <Image key={i} source={imageSource(photos.length===1?0:i+1)}
                style={{flex:1,height:52,borderRadius:10,borderWidth:2,borderColor:i===step?'#c6abff':'transparent',opacity:i>step?0.4:1}}/>)}
          </View>
          <Text style={s.copy}>{teamMode?'Sıradaki adım · Fotoğraf sırasını onayla':'Önizleme tamamlanınca otomatik açılır.'}</Text>
        </View>
        {teamMode&&<Button label="Hata ve iadeyi dene" onPress={()=>send({type:'fail'})}/>}
      </>}
      {!teamMode&&review&&saveFailed&&<View style={s.tile}>
        <Text accessibilityRole="alert" style={s.copy}>Önizleme kaydedilemedi. Tekrar denersen ek jeton ayrılmaz.</Text>
        <Button primary label="Kaydı tekrar dene" onPress={finishPreview}/>
      </View>}
      {teamMode&&review&&<>
        <Text style={s.name}>Fotoğraf sırasını onayla</Text>
        <ScrollView horizontal>{photos.map((uri,i)=><Image key={i} source={imageSource(i)} style={{width:110,height:150,marginRight:8}} resizeMode="contain"/>)}</ScrollView>
        <Button primary label="Sırayı onayla ve tamamla" onPress={()=>send({type:'approve',title,seconds,photos:quick?null:photos})}/>
      </>}
      {status==='done'&&<>
        <Text style={s.name}>{quick?'Demo tamamlandı · Hazır örnek klip':'Demo tamamlandı'}</Text>
        <Text style={s.copy}>{price} deneme jetonu kullanıldı.</Text>
        <DemoResult quick={quick} photos={photos} seconds={seconds} clip={clip}/>
      </>}
      {(status==='fail'||status==='cancel')&&<Text style={s.name}>{status==='fail'?'Deneme başarısız oldu.':'Deneme iptal edildi.'} {price} jeton geri döndü.</Text>}
      {!running&&!review&&<Button label={quick?'Keşfete dön':'Son kontrole dön'} onPress={()=>send({type:'exit'})}/>}
    </ScrollView>
    {(running||review)&&<View style={{paddingHorizontal:16,paddingVertical:8}}>
      <Button label={'İptal et ve '+price+' jetonu geri al'} onPress={()=>send({type:'cancel'})}/>
    </View>}
  </SafeAreaView>;
}
function LookPreview({looks,seconds,edit}){
  const [index,setIndex]=useState(0);
  const [playing,play]=useState(true);
  const {height}=useWindowDimensions();
  const count=looks.length;
  useEffect(()=>{
    if(!playing||count<2)return;
    let active=AppState.currentState==='active';
    const sub=AppState.addEventListener('change',state=>{active=state==='active';});
    const timer=setInterval(()=>{
      if(active)setIndex(i=>(i+1)%count);
    },seconds*1000/count);
    return ()=>{clearInterval(timer);sub.remove();};
  },[playing,count,seconds]);
  return <>
    <Text style={s.kicker}>KOMBİN {index+1} / {count} · {seconds} sn · Ücretsiz fotoğraf önizlemesi</Text>
    <Image key={looks[index]} source={{uri:looks[index]}} resizeMode="contain"
      style={{height:height*.38,backgroundColor:'#08070a',borderRadius:18}}/>
    <View style={s.row}>
      {looks.map((uri,i)=><Pressable key={i} accessibilityRole="button"
        accessibilityLabel={'Kombin '+(i+1)} accessibilityState={{selected:i===index}}
        onPress={()=>{play(false);setIndex(i);}}
        style={[s.position,i===index&&s.activePosition]}>
        <Image source={{uri}} style={{width:36,height:44,borderRadius:10,margin:4}}/>
      </Pressable>)}
    </View>
    <Button label={playing?'Duraklat':'Devam et'} onPress={()=>play(!playing)}/>
    <Button primary label={'Kombin '+(index+1)+' için düzenlemeye dön'} onPress={()=>edit(index)}/>
  </>;
}

function TemplatePicker({state,select}){
  const [target,setTarget]=useState(null);
  const [onlyReady,setOnlyReady]=useState(false);
  const ids=templates.map((_,i)=>i);
  const matches=matchingTemplates(state);
  const filtered=onlyReady&&matches.length>0;
  return <View style={s.stack}>
    {matches.length>0?<Pressable accessibilityRole="button"
      onPress={()=>setOnlyReady(!filtered)} style={[s.button,filtered&&s.selected]}>
      <Text style={s.buttonText}>{filtered?'Tüm şablonları göster':'Fotoğraflarıma uygun olanları göster · '+matches.length}</Text>
    </Pressable>:<Text style={s.copy}>Uygun şablonları görmek için selfie ekle.</Text>}
    <ScrollView key={filtered?'ready':'all'} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.rail}>
      {(filtered?matches:ids).map(i=>{
        const [name,,limit,time]=templates[i];
        const selected=!state.custom&&i===state.template;
        return <Pressable key={name} accessibilityRole="button" accessibilityState={{selected}}
          style={[s.card,{width:174,gap:8},selected&&s.selected]} onPress={()=>state.looks.length>limit?setTarget(i):select(i)}>
          <Text style={s.kicker}>{String(i+1).padStart(2,'0')}   /   {time} sn</Text>
          <Text style={s.name}>{name}</Text>
          <Text style={state.looks.length>limit?s.warn:s.copy}>{templateHint(state,i)}</Text>
        </Pressable>;
      })}
    </ScrollView>
    {target!==null&&<KeepLooks id={target} looks={state.looks} close={()=>setTarget(null)}
      apply={keep=>select(target,keep)}/>}
  </View>;
}
function Studio({restart}){
  const [watching,watch]=useState(false);
  const [archive]=useState(()=>require('./archive').archive({Directory,File,Paths}));
  const [library,refreshLibrary]=useState(()=>{
    try{return archive.list();}catch{return null;}
  });
  function readDraft(){
    try{return archive.drafts()}catch{return null}
  }
  const [drafts,setDraft]=useState(readDraft)
  const [draftPanel,panel]=useState(false)
  const [activeId,setActiveId]=useState(null)
  const [editing,setEditing]=useState(null)
  const currentDraft=drafts?.find(d=>d.id===activeId&&!d.invalid)
  function saveDraft(target){
    const question=target?'“'+(target.name||templates[target.template][0])+'” güncellensin mi?':'Yeni taslak kaydedilsin mi?'
    Alert.alert(question, 'Seçtiğin selfie ve kombinler cihazdaki medya arşivine kopyalanır. Taslağı silsen de fotoğraflar arşivde kalır.',[
      {text:'Vazgeç',style:'cancel'},{text:'Kaydet',onPress:async()=>{
        if(gate.current)return
        gate.current=true;lock(true);setSaving(true)
        try{
          if(target)await archive.updateDraft(target.id,state)
          else setActiveId(await archive.addDraft(state))
          setDraft(readDraft());refreshLibrary(archive.list());panel(true)
        }
        catch(e){setDraft(readDraft());Alert.alert('Taslak kaydedilemedi',e.message==='FULL'?'Arşiv dolu. Yer açıp tekrar dene.':'Fotoğrafları ve boş alanı kontrol et.')}
        finally{gate.current=false;lock(false);setSaving(false)}
      }}
    ])
  }
  function resumeDraft(id){
    const apply=()=>{
      const rows=readDraft()
      setDraft(rows)
      const fresh=rows?.find(row=>row.id===id)
      if(!fresh||fresh.invalid)return Alert.alert('Taslak açılamadı')
      setActiveId(id);setEditing(null);panel(false);change({type:'restore',draft:{template:fresh.template,face:fresh.face,looks:fresh.looks}});setSwitching(false)
    }
    if(face||looks.length)Alert.alert('Taslak açılsın mı?','Mevcut seçimlerin yerini kayıtlı taslak alacak.',[
      {text:'Vazgeç',style:'cancel'},{text:'Aç',onPress:apply}])
    else apply()
  }
  const [offers,setOffers]=useState([]);
  const [team,setTeam]=useState([]);
  const [picks,setPicks]=useState([]);
  const [client,setClient]=useState(null);
  const [ledger]=useState(()=>require('./ledger').openLedger([0,1].map(i=>
    new File(Paths.document,'project-v-demo-v1-'+i+'.json'))));
  const [session,updateSession]=useState(ledger.initial);
  const send=React.useCallback(action=>{
    try{
      const next=ledger.dispatch(action);
      updateSession(next);
      return next;
    }
    catch{
      if(action.type==='approve'&&!teamMode)return false;
      Alert.alert('Kayıt başarısız','İşlem tamamlanmadı. Tekrar denemeden önce uygulamayı yeniden açıp bakiyeni ve işlem geçmişini kontrol et.');}
  },[ledger]);
  const notifiedLedger=useRef(null);
  useEffect(()=>{
    if(notifiedLedger.current===ledger)return;
    notifiedLedger.current=ledger;
    const notice=require('./ledger').recoveryNotice(ledger);
    if(notice)Alert.alert(...notice);
  },[ledger]);
  function clearLocal(){
    Alert.alert('Cihazdaki demo verileri silinsin mi?',
      'Bakiye 100 jetona döner. Taslak, medya arşivi, favoriler, seçimler ve geçmiş silinir. Galerin ve sunucu kayıtları korunur.',[
        {text:'Vazgeç',style:'cancel'},
        {text:'Sil ve sıfırla',style:'destructive',onPress:()=>{
          try{
            const file=favoriteFile();
            if(file.exists)file.delete();
            setSaved({ids:[],ok:true});
            archive.clear();
            refreshLibrary([]);
            ledger.clear();
            restart();
          }catch{Alert.alert('Silme tamamlanamadı','Bazı kayıtlar kalmış olabilir. Tekrar dene.');}
        }}
      ]);
  }
  const [trial,tryDemo]=useReducer(demo,start);
  const [switching,setSwitching]=useState(false);
  const [showExample,setExample]=useState(false);
  const [slot,focusSlot]=useState(-1);
  const [state,dispatch]=useReducer(update,initial);
  const [saving,setSaving]=useState(false);
  const [busy,lock]=useState(false),[preview,show]=useState(false);
  const gate=useRef(false),scroll=useRef(null);
  const [mediaSlot,mediaMenu]=useState(null);
  const favoriteScroll=useRef({});
  const [page,setPage]=useState(-1);
  const [saved,setSaved]=useState(()=>{
    try{return {ids:readFavorites(favoriteFile()),ok:true};}
    catch{return {ids:[],ok:false};}
  });
  const favorites=saved.ids;
  function toggle(id){
    const ids=require('./studio').toggleFavorite(favorites,id);
    try{writeFavorites(favoriteFile(),ids);setSaved({ids,ok:true});}
    catch{setSaved({ids,ok:false});Alert.alert('Kaydedilemedi','Favoriler bu oturumda kullanılabilir.');}
  }
  const [inspected,inspect]=useState(null);
  const go=id=>{inspect(null);show(false);mediaMenu(null);setPage(id);};
  const trialStart=()=>tryDemo({type:'sample'});
  const tabs=<Dock page={page} go={go} disabled={busy}/>;
  const {face,looks,template,videos}=state,video=videos[template];
  const clipTest=__DEV__&&process.env.EXPO_PUBLIC_CLIP_TEST==='1';
  const detailId=inspected??template;
  function select(id,keep){
    const action={type:'template',id,keep};
    if(update(state,action)===state){
      Alert.alert('Seçimlerin korundu','Stüdyoda en fazla '+templates[id][2]+' kombin bırakıp tekrar dene.');
      return false;
    }
    if(keep!==undefined)setActiveId(null);
    setSwitching(false);change(action);return true;
  }
  const useTeamTemplate=item=>{
    if(looks.length>item.max)return Alert.alert('Seçimlerin korundu','Stüdyoda en fazla '+item.max+' kombin bırak.');
    setSwitching(false);change({type:'custom',item});go(1);
  };
  const catalog=require('./team');
  const available=!state.custom||catalog.available(team,state.custom);
  const [jobNotice,setJobNotice]=useState(null);
  const checking=useRef(false);
  useEffect(()=>{
    if(!client||![0,1,8].includes(page)||session.status!=='idle')return;
    let closed=false,loading=false;
    setJobNotice(null);
    async function refreshTeam(){
      if(loading||AppState.currentState!=='active')return;
      loading=true;
      try{
        const snapshot=await client.sync();
        if(closed)return;
        setTeam(catalog.teamList(snapshot.team));
        const summary=require('./sync').jobSummary(snapshot.jobs);
        setJobNotice(summary||(client.pending()?'Gönderim sonucu bekleniyor':null));
      }catch{
        if(!closed){
          setTeam([]);
          setJobNotice('Bağlantı sorunu · İş durumu doğrulanamadı');
        }
      }
      finally{loading=false;}
    }
    refreshTeam();
    const timer=setInterval(refreshTeam,15000);
    const sub=AppState.addEventListener('change',s=>{if(s==='active')refreshTeam();});
    return ()=>{closed=true;clearInterval(timer);sub.remove();};
  },[client,page,session.status]);
  async function sendTeam(action){
    if(checking.current)return;
    if(!['begin','approve'].includes(action.type))return send(action);
    checking.current=true;
    try{
      const result=await catalog.checkAction(client,state.custom,action);
      setTeam(result.items);
      const message=catalog.applyChecked(result,send);
      if(message){
        show(false);
        Alert.alert(result.reason,message);
      }
    }finally{checking.current=false;}
  }
  const [title,min,max,seconds]=require('./studio').current(state),remaining=max-looks.length;
  const change=(action,keepPreview=false)=>{
    if(action.type==='reset'||action.type==='custom')setActiveId(null)
    if(!keepPreview)show(false);
    if(['template','custom','reset','restore','face','add'].includes(action.type))setExample(false);
    focusSlot(prev=>require('./studio').studioFocus(state,prev,action));
    dispatch(action);
  };
  function keep(role,uri){
    Alert.alert('Medya arşivine kaydet?', 'Bu fotoğrafın bir kopyası uygulamada kalacak. Profil → Medya arşivim bölümünden silebilirsin.',[
      {text:'Vazgeç',style:'cancel'},
      {text:'Kaydet',onPress:async()=>{
        if(gate.current)return;
        gate.current=true;setSaving(true);lock(true);
        try{
          await archive.save(role,uri);
          refreshLibrary(archive.list());
          Alert.alert('Arşive kaydedildi', 'Fotoğrafı sonraki denemelerinde tekrar seçebilirsin.');
        }catch(e){
          Alert.alert('Kaydedilemedi',({SIZE:'Fotoğraf en fazla 16 MB olabilir.',DUPLICATE:'Bu fotoğraf zaten arşivinde.',FULL:'24 fotoğraf sınırına ulaştın. Arşivden bir fotoğraf sil.',FORMAT:'Yerel JPEG, PNG, WebP veya HEIC görseli seç.'})[e.message]||'Dosyayı ve cihazdaki boş alanı kontrol et.');
        }finally{gate.current=false;setSaving(false);lock(false);}
      }}
    ]);
  }
  function discard(uri){
    Alert.alert('Arşivden sil?', 'Bu fotoğrafı kullanan tüm taslaklar silinir. Fotoğraf seçim ve önizlemelerden kaldırılır. Telefon galerindeki orijinal korunur.',[
      {text:'Vazgeç',style:'cancel'},
      {text:'Sil',style:'destructive',onPress:()=>{
        try{
          archive.remove(uri);setDraft(readDraft());
          refreshLibrary(old=>old.filter(x=>x.uri!==uri));
          if(face===uri)change({type:'face',uri:null});
          if(looks.includes(uri))change({type:'remove',index:looks.indexOf(uri)});
          send({type:'removeArchived',uri});
        }catch{Alert.alert('Silinemedi','Arşivi yenileyip tekrar dene.');}
      }}
    ]);
  }
  function archiveItems(role){
    if(!library)return <Text style={s.warn}>Arşiv okunamadı.</Text>;
    const items=library.filter(x=>x.role===role);
    if(!items.length)return <EmptyState title={role==='face'?'Kayıtlı selfie yok':'Kayıtlı kombin yok'}>Stüdyoda fotoğrafını seçip arşive kaydet. Sonraki denemende buradan seçebilirsin.</EmptyState>;
    return <View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>
      {items.map(({uri},i)=>{
        const selected=face===uri||looks.includes(uri);
        const full=role==='add'&&!remaining;
        return <View key={uri} style={{width:'47%',gap:6}}>
          <Image source={{uri}} style={{width:'100%',aspectRatio:0.84,borderRadius:14}}/>
          <Button label={selected?'Seçildi':full?'Kombinler dolu':'Kullan'} disabled={selected||full||busy}
            onPress={()=>{
              try{
                if(!new File(uri).exists){refreshLibrary(archive.list());Alert.alert('Fotoğraf bulunamadı');return;}
              }catch{refreshLibrary(null);Alert.alert('Arşiv okunamadı');return;}
              mediaMenu(null);
              change(role==='face'?{type:'face',uri}:{type:'add',uris:[uri]});
              if(page===10)go(1);
            }}/>
          {page===10&&<Pressable accessibilityRole="button" accessibilityLabel={(role==='face'?'Selfie ':'Kombin ')+(i+1)+' sil'} onPress={()=>discard(uri)} style={{minHeight:44,justifyContent:'center'}}>
            <Text style={{textAlign:'center',color:'#ffafbc'}}>Sil</Text>
          </Pressable>}
        </View>;
      })}
    </View>;
  }
  async function pick(type,camera=false,crop=false,index=null,target=template,keepPreview=false){
    if(gate.current||(type==='video'&&!clipTest))return;
    gate.current=true;lock(true);
    try{
      const result=await chooseMedia(Picker,type,camera,index===null?remaining:1,crop);
      if(result.status==='cancelled'||result.status==='full')return;
      if(result.status==='denied'){
        Alert.alert('Kamera izni gerekli','Ayarlar’dan izin verebilir veya galeriyi kullanabilirsin.');return;
      }
      if(result.status!=='selected'){
        Alert.alert('Seçim tamamlanamadı','Seçimlerin korundu. Dosya türünü ve sayısını kontrol et.');return;
      }
      if(type==='video')change({...result.action,id:target});
      else change(index===null?result.action:{type:'replace',index,uri:result.action.uri},keepPreview);
      if(type==='video')scroll.current?.scrollTo({y:0});
    }catch{Alert.alert('Medya açılamadı','İzinleri ve dosya biçimini kontrol edip tekrar dene.');}
    finally{gate.current=false;lock(false);}
  }
  if(trial.status!=='idle')return <DemoScreen quick clip={demos[0]} session={trial} send={tryDemo} title="Outfit Spin" seconds={8} photos={samples}/>;
  if(session.status!=='idle')return <DemoScreen clip={state.custom?null:demos[state.template]} session={session} send={state.custom?sendTeam:send} title={title} seconds={seconds} photos={[face,...looks]}/>;
  if(page===7)return <SafeAreaView style={s.bg}>
    <SyncScreen ResultNotice={ResultNotice} useTeam={useTeamTemplate} OutfitDemoActions={OutfitDemoActions} Player={Player} setOffers={setOffers} setTeam={setTeam} setPicks={setPicks} client={client} setClient={setClient} draft={state} Button={Button} go={go}/>
    {tabs}
  </SafeAreaView>;
  if(page===10)return <SafeAreaView style={s.bg}>
    <ScrollView contentContainerStyle={s.page}>
      <Button label="‹ Profil" onPress={()=>go(3)}/>
      <Text style={s.title}>Medya arşivim</Text>
      <Text style={s.copy}>{library?.length??0}/24 fotoğraf · Yalnızca kendi seçtiğin kopyalar burada saklanır.</Text>
      <Button label="Arşivi yenile" onPress={()=>{try{refreshLibrary(archive.list());}catch{refreshLibrary(null);}}}/>
      <Text style={s.section}>Selfieler</Text>{archiveItems('face')}
      <Text style={s.section}>Kombinler</Text>{archiveItems('add')}
    </ScrollView>{tabs}
  </SafeAreaView>;
  if(page===9)return <SafeAreaView style={s.bg}><Header go={go} balance={session.balance}/>
    <Tools teamMode={teamMode} go={go} open={id=>{go(0);inspect(id);}} trial={trialStart}/>{tabs}</SafeAreaView>;
  const historyTabs=<View style={{flexDirection:'row',marginHorizontal:12,borderRadius:24,backgroundColor:'#221b2e'}}>
    {[[6,'Oluşturulanlar'],[2,'Favoriler'],[5,'İşlemler']].map(([i,name])=><Pressable key={i} onPress={()=>go(i)}
      style={{flex:1,borderRadius:24,paddingVertical:12,backgroundColor:page===i?'#503e69':'transparent'}}><Text adjustsFontSizeToFit numberOfLines={1} style={{textAlign:'center',color:'white',fontSize:13}}>{name}</Text></Pressable>)}
  </View>;
  if(page>=4&&page!==8)return <SafeAreaView style={s.bg}>
    {page!==4&&<><Header go={go} balance={session.balance}/>{historyTabs}</>}
    <Account teamMode={teamMode} key={page} page={page} session={session} send={send} go={go} Preview={Preview}/>
    {tabs}
  </SafeAreaView>;
  const favoriteDetail=page===2&&inspected!==null;
  const enterStudio=i=>{if(select(i))go(1);};
  if(page!==0&&page!==1&&page!==8&&!favoriteDetail)return <SafeAreaView style={s.bg}>
    <StatusBar barStyle="light-content"/>
    {page===2&&<><Header go={go} balance={session.balance}/>{historyTabs}</>}
    {page===-1?<Intro go={go} trial={trialStart} Player={Player} demos={demos}/>:page===2?
      <Library memory={favoriteScroll.current} demos={demos} videos={videos} persistent={saved.ok} favorites={favorites} toggle={toggle} go={go} open={inspect} enter={enterStudio}/>:
      <Profile teamMode={teamMode} clearLocal={clearLocal} persistent={saved.ok} balance={session.balance} count={favorites.length} trial={trialStart} go={go}/>}
    {page!==-1&&tabs}
  </SafeAreaView>;
  const jobBar=client&&jobNotice&&<Pressable accessibilityRole="button"
    accessibilityHint="Sunucu demosundaki iş ayrıntılarını açar" disabled={busy} onPress={()=>go(7)}
    style={[s.row,{minHeight:48,paddingHorizontal:16,paddingVertical:8,backgroundColor:'#291e40'}]}>
    <View style={{flex:1,gap:3}}>
      <Text style={s.kicker}>SUNUCU DEMOSU</Text>
      <Text accessibilityLiveRegion="polite" style={s.buttonText}>{jobNotice}</Text>
    </View>
    <Text style={s.kicker}>Aç ›</Text>
  </Pressable>;
  if(page===0||page===8||favoriteDetail)return <SafeAreaView style={s.bg}>
    <StatusBar barStyle="light-content"/>
    <View style={{flex:1}} pointerEvents={busy?'none':'auto'}>
      <Discover looks={looks} applyLooks={keep=>{if(select(detailId,keep))go(1);}} photoHint={templateHint(state,detailId)} lookCount={looks.length} matches={matchingTemplates(state)} fromFavorites={favoriteDetail} key={page} stream={page===8} go={go} balance={session.balance} team={client?team:[]} client={client} useTeam={useTeamTemplate} favorites={favorites} toggleFeed={toggle} picks={picks} openDetail={inspected!==null} saved={favorites.includes(detailId)} toggle={()=>toggle(detailId)}
        clipTest={clipTest} trial={trialStart} clear={()=>change({type:'video',id:detailId,uri:null})} videos={videos}
        id={detailId} select={inspect} video={videos[detailId]} choose={()=>pick('video',false,false,null,detailId)}
        enter={enterStudio} Player={Player}/>
    </View>
    {page===0&&<ResultNotice client={client} disabled={busy}/>}
    {page===0&&jobBar}
    {tabs}
  </SafeAreaView>;
  const studioClip=state.custom?(available&&client?client.media(state.custom.id,'mp4'):null):demos[template];
  const missing=[!face?'1 selfie':'',min>looks.length?(min-looks.length)+' kombin':''].filter(Boolean);
  return <SafeAreaView style={s.bg}>
    <StatusBar barStyle="light-content"/>
    {watching&&looks.length>1&&<Sheet title="Kombin sırası" close={()=>watch(false)}>
      <LookPreview looks={looks} seconds={seconds} edit={i=>{focusSlot(i);watch(false);}}/>
    </Sheet>}
    {mediaSlot&&<Sheet title="Medya Seç" close={()=>mediaMenu(null)}>
      <View style={s.row}>{[['Kamera',true,false],['Galeri',false,false],['Seç ve kırp',false,true]].map(([label,camera,crop])=>
        <Pressable accessibilityRole="button" key={label} style={{flex:1,backgroundColor:'#382e49',borderRadius:18,paddingVertical:24,alignItems:'center'}}
          onPress={()=>{const type=mediaSlot;mediaMenu(null);lock(true);setTimeout(()=>pick(type,camera,crop),400);}}>
          <Text style={s.name}>{camera?'◉':crop?'⌗':'▧'}</Text><Text style={s.copy}>{label}</Text>
        </Pressable>)}</View>
      <Text style={s.copy}>{mediaSlot==='face'?'Selfie':'Kombin'} · Fotoğrafların cihazında kalır.</Text>
      <Text style={s.name}>Medya arşivim</Text>
      {archiveItems(mediaSlot)}
    </Sheet>}
    <ScrollView ref={scroll} contentContainerStyle={[s.page,{gap:10,padding:12}]}>
      <View style={[s.row,{paddingRight:50}]}><Button label="‹  Keşfet" disabled={busy} onPress={()=>{show(false);go(0);}}/>
        <Button label="Temizle" disabled={busy} onPress={()=>Alert.alert('Seçimler temizlensin mi?','Selfie, kombinler ve Üretimlerim önizlemeleri oturumdan kaldırılır. Kayıtlı taslak, arşiv ve galeri korunur.',[
          {text:'Vazgeç',style:'cancel'},{text:'Temizle',style:'destructive',onPress:()=>{send({type:'forgetPhotos'});change({type:'reset'});}}])}/></View>
      <View pointerEvents={busy?'none':'auto'} style={s.stack}>
        <Text style={s.name}>{title}</Text>
        <Text style={s.copy}>{seconds} sn  ·  1 selfie  ·  {min===max?min:min+'–'+max} kombin</Text>
        {!available&&<Text style={s.warn}>Şablon doğrulanamadı. Bağlantıyı kontrol et veya katalogdan tekrar seç.</Text>}
        {preview&&ready(state)&&available?<View style={s.stack}>
          <Text style={s.brand}>03   SON KONTROL</Text>
          <PhotoCheck busy={busy} addPack={index=>confirmPack(Alert.alert,index,session.history?.length??0,send)} replacePhoto={i=>pick(i===0?'face':'add',false,true,i===0?null:i-1,template,true)}
            photos={[face,...looks]} amount={state.custom?.tokens??defaultPrice} balance={session.balance}
            open={()=>send({type:'open',amount:state.custom?.tokens})} server={!teamMode||state.custom?null:()=>go(7)}/>
          <Preview photos={[face,...looks]} seconds={seconds}/>
          <Text style={s.copy}>Yerel fotoğraf sırası · Sanal giydirme ve video dışa aktarma kapalı.</Text>
          <Button label="Düzenlemeye dön" onPress={()=>show(false)}/>
        </View>:<>
          <View style={s.row}>
            <Button label={'Taslaklarım · '+(drafts?.length??'—')} onPress={()=>{setDraft(readDraft());panel(true)}}/>
            {!state.custom&&(face||looks.length>0)&&<Button label="Yeni taslak kaydet" onPress={()=>saveDraft(null)}/>}
          </View>
          {currentDraft&&!state.custom&&(face||looks.length>0)&&<Button label={'Güncelle · '+(currentDraft.name||templates[currentDraft.template][0])} onPress={()=>saveDraft(currentDraft)}/>}
          {draftPanel&&<Sheet title="Taslaklarım" close={()=>{setEditing(null);panel(false)}}>
            {!drafts?<Text style={s.warn}>Arşiv okunamadı.</Text>:drafts.length===0?
              <Text style={s.copy}>Bir selfie veya kombin seçip “Yeni taslak kaydet” ile burada saklayabilirsin.</Text>:
              drafts.map(d=><View key={d.id} style={s.tile}>
                {!d.invalid?<View style={{flexDirection:'row',gap:14,alignItems:'center'}}>
                  <Image source={{uri:d.looks[0]??d.face}} style={{width:72,height:96,borderRadius:12}}/>
                  <View style={{flex:1,gap:5}}>
                    <Text style={s.name}>{d.name||templates[d.template][0]}</Text>
                    {d.name&&<Text style={s.copy}>{templates[d.template][0]}</Text>}
                    <Text style={s.copy}>{d.looks.length} kombin · {d.face?'Selfie var':'Selfie eksik'}</Text>
                    <Text style={s.copy}>{d.id?new Date(d.id).toLocaleString('tr-TR'):'Önceki kayıt'}</Text>
                  </View>
                </View>:<Text style={s.warn}>Taslak okunamadı</Text>}
                {editing?.id===d.id?<View style={s.stack}>
                  <TextInput accessibilityLabel="Taslak adı" maxLength={40} value={editing.name}
                    style={[s.copy,{borderWidth:1,borderColor:'#c6abff',padding:12,borderRadius:12}]}
                    onChangeText={name=>setEditing({id:d.id,name})}/>
                  <View style={s.row}>
                    <Button label="Vazgeç" onPress={()=>setEditing(null)}/>
                    <Button primary label="Adı kaydet" disabled={!editing.name.trim()} onPress={()=>{
                      try{archive.rename(d.id,editing.name);setEditing(null);setDraft(readDraft())}
                      catch{Alert.alert('Ad kaydedilemedi')}
                    }}/>
                  </View>
                </View>:<View style={s.row}>
                  {!d.invalid&&<Button label="Adını değiştir" onPress={()=>setEditing({id:d.id,name:d.name||templates[d.template][0]})}/>}
                  {!d.invalid&&<Button primary label="Taslağı aç" onPress={()=>resumeDraft(d.id)}/>}
                  <Button label="Sil" onPress={()=>Alert.alert('Taslak silinsin mi?','Arşivdeki fotoğraflar korunur.',[
                    {text:'Vazgeç',style:'cancel'},{text:'Sil',style:'destructive',onPress:()=>{
                      try{archive.forget(d.id);if(activeId===d.id)setActiveId(null);setDraft(readDraft())}catch{Alert.alert('Taslak silinemedi')}
                    }}])}/>
                </View>}
              </View>)}
          </Sheet>}
          {studioClip&&!clipTest&&!watching&&<>
            <Button label={showExample?'Örneği kapat':'Şablon örneğini izle'} onPress={()=>setExample(value=>!value)}/>
            {showExample&&<Player compact key={state.custom?.id??template} uri={studioClip}/>}
          </>}
          <Pressable accessibilityRole="button" accessibilityState={{expanded:switching}} onPress={()=>setSwitching(!switching)} style={{minHeight:44,justifyContent:'center'}}>
            <Text style={s.kicker}>{switching?'Listeyi kapat  −':'Şablonu değiştir  ＋'}</Text>
          </Pressable>
          {switching&&<TemplatePicker state={state} select={select}/>}
          {clipTest&&<>
          {video&&<Player key={video} uri={video}/>}
          <View style={s.row}><Button label={video?'Klibi değiştir':'Örnek video seç'} onPress={()=>pick('video')}/>
          {video&&<Button label="Kaldır" onPress={()=>change({type:'video',uri:null})}/>}</View>
          </>}
          <View style={s.row}>
            <Text style={s.name}>Fotoğrafların</Text>
            <Text style={s.kicker}>{looks.length}/{max} kombin</Text>
          </View>
          <ScrollView horizontal contentContainerStyle={{gap:9,paddingBottom:6}}>
            {[face,...looks,...Array(remaining).fill(null)].map((uri,n)=>{
              const i=n-1,selected=slot===i;
              const label=n===0?'Selfie':'Kombin '+n;
              const optional=n>min;
              return <Pressable key={n} accessibilityRole="button" accessibilityLabel={label+(uri?' düzenle':optional?' ekle, isteğe bağlı':' ekle')}
                accessibilityState={{selected}} disabled={busy}
                onPress={()=>{if(!uri)mediaMenu(n?'add':'face');else focusSlot(i);}}
                style={{width:100,minHeight:134,alignItems:'center',justifyContent:'center',borderRadius:16,overflow:'hidden',
                  backgroundColor:selected?'#33254b':'#21192e',borderWidth:1.5,borderColor:selected?'#c6abff':'#49385e'}}>
                {uri?<Image source={{uri}} style={{width:98,height:98}}/>:
                  <View style={{alignItems:'center',gap:6,paddingVertical:15}}>
                    <Text style={{fontSize:26,color:'#d8bcff'}}>＋</Text>
                    <Text style={{fontSize:11,color:'#c8bdd6'}}>{optional?'İsteğe bağlı':'Gerekli'}</Text>
                  </View>}
                <Text style={{color:'white',fontWeight:'700',fontSize:13,paddingVertical:8}}>{label}</Text>
              </Pressable>;
            })}
          </ScrollView>
          <Text style={s.copy}>{!face?'Yüzünün net göründüğü bir selfie seç.':looks.length<min?(min-looks.length)+' kombin daha ekle.':looks.length>1?'Hazır. Sıralamak için bir kombine dokun.':min===0&&!looks.length?'Selfie yeterli. İstersen kombin ekle.':'Önizlemeye hazır.'}</Text>
          {looks.length>1&&<Button label="Kombin sırasını izle · Ücretsiz" disabled={busy} onPress={()=>watch(true)}/>}
          {slot===-1&&<View style={s.tile}>
            <Text style={s.brand}>01   /   SELFIE</Text>
            {face?<Photo key={face} uri={face}/>:null}
            <View style={s.row}><Button label="Selfie çek" onPress={()=>pick('face',true)}/><Button label="Seç ve kırp" onPress={()=>pick('face',false,true)}/></View>
            {face&&<Button label="Selfieyi arşive kaydet" onPress={()=>keep('face',face)}/>}
            <Button label="Arşivden selfie seç" onPress={()=>mediaMenu('face')}/>
            <Guide face/>
          </View>}
          {client&&!state.custom&&looks.length>=min&&offers.length>0&&<View style={s.stack}>
            <Text style={s.brand}>SUNUCU DEMOSU · SON TEKLİF</Text>
            {offers.filter(q=>q.template===template&&q.count===looks.length).map(q=>
              <Text key={q.model} style={s.copy}>{q.model} · {q.reason==='cap'?'Maliyet sınırı aşıldı':q.reason?'Kombin gerekli':q.amount+' test jetonu'}</Text>)}
          </View>}

          {slot>=0&&<Guide/>}
          {looks.map((uri,i)=>slot===i&&<View key={i} style={s.tile}>
            <Photo key={uri} uri={uri}/>
            <Button label="Kombini arşive kaydet" onPress={()=>keep('add',uri)}/>
            <Button label="Galeriden yeniden seç ve kırp" onPress={()=>pick('add',false,true,i)}/>
            <Text style={s.kicker}>KOMBİN {i+1} / {looks.length}</Text>
            {looks.length>=3&&<>
              <Text style={s.copy}>Bu kombini hangi sıraya taşıyalım?</Text>
              <View style={s.row}>
                {looks.map((_,to)=><Pressable key={to} accessibilityRole="button"
                  accessibilityLabel={to===i?('Mevcut sıra '+(to+1)):((to+1)+'. sıraya taşı')}
                  accessibilityState={{selected:to===i,disabled:to===i}} disabled={to===i}
                  style={[s.position,to===i&&s.activePosition]}
                  onPress={()=>change({type:'move',index:i,to})}>
                  <Text style={{color:to===i?'#171022':'#fff',fontWeight:'700'}}>{to+1}</Text>
                </Pressable>)}
              </View>
            </>}
            <View style={s.row}>
              {looks.length===2&&<Button label={i?'Öne':'Arkaya'} onPress={()=>change({type:'move',index:i,to:1-i})}/>}
              <Button label="Sil" onPress={()=>change({type:'remove',index:i})}/>
            </View></View>)}
          {remaining>0&&slot===looks.length&&<View style={s.tile}>
            <Text style={s.brand}>02   /   KOMBİN {looks.length+1}</Text>
            <Text style={s.copy}>Her fotoğrafta tek kombin olsun.</Text>
            <View style={s.row}><Button label="Kombin çek" onPress={()=>pick('add',true)}/><Button label="Galeriden ekle" onPress={()=>pick('add')}/></View>
            <Button label="Arşivden kombin seç" onPress={()=>mediaMenu('add')}/>
            <Button label="Tek kombin seç ve kırp" onPress={()=>pick('add',false,true)}/>
          </View>}
          <Text style={s.copy}>Arşive kaydetmediğin seçimler bu oturumda kalır. Fotoğraflar sunucuya gönderilmez.</Text>
        </>}
      </View>
    </ScrollView>
    {!preview&&<ResultNotice client={client} disabled={busy}/>}
    {!preview&&jobBar}
    {!preview&&<View style={s.dock}><Button primary loading={busy} disabled={busy||!ready(state)||!available} label={saving?'Arşive kaydediliyor…':busy?'Medya açılıyor…':missing.length?missing.join(' + ')+' ekle':'Fotoğrafları kontrol et · Ücretsiz  ›'} onPress={()=>{show(true);scroll.current?.scrollTo({y:0});}}/></View>}
  </SafeAreaView>;
}
export default function App(){
  const [generation,restart]=useReducer(n=>n+1,0);
  return <SafeAreaProvider><Studio key={generation} restart={restart}/></SafeAreaProvider>;
}
const s=StyleSheet.create({
  resultTabs:{flexDirection:'row',borderRadius:20,padding:4,backgroundColor:'#251f31'},
  resultTab:{flex:1,minHeight:44,paddingHorizontal:6,borderRadius:16,justifyContent:'center'},
  warn:{color:"#f7d392",lineHeight:21},bg:{flex:1,backgroundColor:'#0d0a13'},page:{padding:18,gap:22},stack:{gap:13},
  position:{minWidth:44,minHeight:44,justifyContent:'center',alignItems:'center',borderRadius:14,backgroundColor:'#292238'},
  activePosition:{backgroundColor:'#c8adff'},
  row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:6},
  brand:{color:'#ccafff',fontSize:14,letterSpacing:2,fontWeight:'800'},title:theme.title,
  section:{color:'#f2eaff',fontSize:20,fontWeight:'700',marginTop:10},copy:theme.body,
  button:theme.secondary,
  primary:theme.primary,buttonText:{color:'white',textAlign:'center',fontWeight:'700'},
  rail:{gap:10},card:{width:146,minHeight:110,justifyContent:'space-between',backgroundColor:'#211a30',padding:14,borderRadius:20,borderWidth:1,borderColor:'#403255'},
  selected:{backgroundColor:'#48217e',borderColor:'#c194ff'},name:{color:'white',fontSize:17,fontWeight:'700'},
  kicker:{color:'#dbc2ff',fontSize:12,letterSpacing:1,fontWeight:'700'},tile:theme.card,
  compact:{alignSelf:'center',aspectRatio:9/16,backgroundColor:'black',borderRadius:20,overflow:'hidden'},
  photo:{width:'100%',height:182,backgroundColor:'#08070a',borderRadius:16},player:{width:'100%',aspectRatio:9/16,backgroundColor:'black',borderRadius:18},
  dock:{padding:14,borderTopWidth:1,borderColor:'#342842'}
});
