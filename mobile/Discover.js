import {Shelves,Header,Sheet} from './Showcase';
import {Poster} from './Visuals';
import Feed from './Feed';
import {Heart} from './Navigation';
import React,{useEffect,useRef} from 'react';
import {Image,TextInput,Keyboard,Animated,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
const {templates}=require('./studio');
const {guides,search,feedItems,startAt}=require('./discovery');
const {price}=require('./demo');
export const demos={
  0:require('./clips/outfit.mp4'),
  2:require('./clips/weekly.mp4'),
  3:require('./clips/luxury.mp4')
};
const colors=['#c6abff','#ffae96','#d5ef82','#f7d392','#ffacd3','#99dbff','#89ebca','#c1bfff'];
function Cover({id}){
  const phase=useRef(new Animated.Value(0)).current;
  useEffect(()=>{
    const loop=Animated.loop(Animated.timing(phase,{toValue:1,duration:templates[id][3]*1000,useNativeDriver:true}));
    loop.start();
    return ()=>loop.stop();
  },[id,phase]);
  return <View style={[s.cover,{backgroundColor:colors[id]}]} accessible={false}>
    <Animated.View pointerEvents="none" style={{position:'absolute',right:-18,top:-44,width:260,height:260,
      transform:[{rotate:phase.interpolate({inputRange:[0,1],outputRange:['0deg','360deg']})}]}}>
      {Array.from({length:10},(_,i)=><View key={i} style={[s.ring,{width:62+id*9,transform:[{rotate:i*12+'deg'}]}]}/>)}
    </Animated.View>
    <Image source={require('./covers')[id]} resizeMode="contain"
      style={{height:'100%',aspectRatio:358/539,alignSelf:'center',borderRadius:15}}/>
  </View>;
}
export function KeepLooks({id,looks,apply,close}){
  const [keep,setKeep]=React.useState([]);
  const [name,min,max]=templates[id];
  return <Sheet title={name} close={close}>
    <Text style={s.info}>Tutmak istediğin kombinleri seç. Sıralama korunur. Onayladığında diğerleri stüdyodan çıkar.</Text>
    <Text style={s.heading}>{keep.length} seçildi · {min===max?min:min+'–'+max} kombin</Text>
    <View style={s.line}>
      {looks.map((uri,i)=>{
        const checked=keep.includes(i);
        const disabled=!checked&&keep.length>=max;
        return <Pressable key={i} accessibilityRole="checkbox" accessibilityLabel={'Kombin '+(i+1)}
          accessibilityState={{checked,disabled}} disabled={disabled}
          style={{padding:5,borderRadius:14,borderWidth:2,borderColor:checked?'#c6abff':'#51406a',opacity:disabled ? 0.45 : 1}}
          onPress={()=>setKeep(prev=>prev.includes(i)?prev.filter(n=>n!==i):prev.length<max?[...prev,i]:prev)}>
          <Image source={{uri}} style={{width:80,height:106,borderRadius:10}} resizeMode="contain"/>
          <Text style={[s.info,{textAlign:'center'}]}>{checked?'✓ ':''}{i+1}</Text>
        </Pressable>;
      })}
    </View>
    <Pressable accessibilityRole="button" disabled={keep.length<min}
      style={[s.cta,{backgroundColor:'#c6abff',opacity:keep.length<min ? 0.45 : 1}]} onPress={()=>apply(keep)}>
      <Text style={s.label}>Seçimi uygula ve stüdyoya geç</Text>
    </Pressable>
  </Sheet>;
}
export default function Discover({looks,applyLooks,photoHint,lookCount=0,matches,fromFavorites,go,balance,stream,favorites,toggleFeed,team,client,useTeam,picks,clipTest,openDetail,saved,toggle,trial,videos,id,clear,select,video,choose,enter,Player}){
  const [tag,setTag]=React.useState(null);
  const [local,setLocal]=React.useState(null);
  const [count,filter]=React.useState(null);
  const [visible,setVisible]=React.useState(true);
  const bottom=useRef(380);
  const source=video??demos[id];
  const [filters,expand]=React.useState(false);
  const [query,setQuery]=React.useState('');
  const [category,setCategory]=React.useState('');
  const [detail,setDetail]=React.useState(openDetail);
  const [feed,setFeed]=React.useState(stream);
  const [browse,setBrowse]=React.useState(false);
  const [picking,setPicking]=React.useState(false);
  const [help,setHelp]=React.useState(false);
  const [all,showAll]=React.useState(false);
  const results=require('./catalog').browseCatalog(search(count,category,query),picks,demos,videos,all||clipTest);

  function inspect(i){
    Keyboard.dismiss();
    select(i);setDetail(true);setVisible(true);
  }
  const memory=useRef({}).current;
  const [name,min,max,time]=templates[id];
  const excess=lookCount>max;
  const extra=team.filter(t=>!category&&(count===null||count>=t.min&&count<=t.max)&&t.title.toLocaleLowerCase('tr').includes(query.trim().toLocaleLowerCase('tr')));
  useEffect(()=>{
    if(local&&!require('./team').available(team,local))setLocal(null);
  },[team,local]);
  if(local&&client)return <ScrollView contentContainerStyle={s.page}>
    <Pressable style={s.link} onPress={()=>setLocal(null)}><Text style={s.brand}>{feed?'‹  Akışa dön':'‹  Şablonlar'}</Text></Pressable>
    <Text style={s.name}>{local.title}</Text>
    <Player uri={client.media(local.id,'mp4')} compact/>
    <Text style={s.info}>Yerel ekip örneği · {local.seconds} sn · {local.min}–{local.max} kombin</Text>
    <Text style={s.info}>{local.tokens} deneme jetonu · Yalnızca fotoğraf sırası önizlemesi</Text>
    <Pressable accessibilityRole="button" style={[s.cta,{backgroundColor:'#c6abff'}]} onPress={()=>useTeam(local)}>
      <Text style={s.label}>Stüdyoda kullan →</Text>
    </Pressable>
  </ScrollView>;
  const playable=feedItems(results,videos,demos,client?extra:[]);
  if(feed&&!detail&&playable.length)return <Feed favorites={favorites} toggle={toggleFeed} items={startAt(playable,feed)} client={client} Player={Player} close={()=>stream?go(0):setFeed(false)}
    useItem={item=>item.team?useTeam(item.team):enter(item.id)}
    detail={item=>{setFeed(item.key);if(item.team)setLocal(item.team);else inspect(item.id);}}/>;
  if(!browse&&!detail)return <><Header go={go} balance={balance}/>
    <Shelves matches={matches} memory={memory} tag={tag} set={setTag} favorites={favorites} toggle={toggleFeed} demos={demos} videos={videos} open={inspect} search={()=>{setBrowse(true);expand(true);showAll(true);}} go={go} team={team} client={client} local={setLocal} picks={picks} trial={trial}/>
  </>;
  return <View style={{flex:1}}><ScrollView keyboardShouldPersistTaps="handled" key={detail?'detail':'results'}
    {...(detail?{scrollEventThrottle:100,onScroll:e=>setVisible(e.nativeEvent.contentOffset.y<bottom.current)}:require('./scrollMemory')(memory,'results'))} contentContainerStyle={s.page}>
    {detail?<Pressable style={[s.link,{alignSelf:'flex-start'}]} onPress={()=>{select(null);setDetail(false);}} accessibilityRole="button"><Text style={s.heading}>{fromFavorites?'‹  Favorilere dön':feed?'‹  Akışa dön':'‹  Şablonlar'}</Text></Pressable>:<>
    <Pressable style={s.link} onPress={()=>setBrowse(false)}><Text style={s.heading}>‹  Şablonlar</Text></Pressable>
    <View style={s.line}>
      <Text style={s.title}>Keşfet</Text>
      {playable.length>0&&<Pressable accessibilityRole="button" style={[s.chip,{backgroundColor:'#c6abff'}]} onPress={()=>{Keyboard.dismiss();setFeed(true);}}>
        <Text style={s.label}>▶  Akışı izle · {playable.length}</Text>
      </Pressable>}
    </View>
    <View style={s.line}>
      <Text style={s.info}>{results.length+extra.length} şablon{category?' · '+category:''}{count!==null?' · '+count+' kombin':''}</Text>
      <Pressable accessibilityRole="button" accessibilityState={{expanded:filters}} style={s.chip} onPress={()=>{Keyboard.dismiss();expand(!filters);}}>
        <Text style={s.heading}>{filters?'Kapat':query||category||count!==null?'Filtreler •':'Ara ve filtrele'}</Text>
      </Pressable>
    </View>
    {!clipTest&&<Pressable accessibilityRole="switch" accessibilityState={{checked:!all}} style={[s.chip,{alignSelf:'flex-start',backgroundColor:all?'#251e32':'#c6abff'}]} onPress={()=>showAll(!all)}>
      <Text style={[s.heading,{color:all?'white':'#0d0a13'}]}>{all?'○':'✓'}  Yalnız videolu şablonlar</Text>
    </Pressable>}
    {filters&&<>
    <TextInput style={[s.info,s.input]} value={query} onChangeText={setQuery} maxLength={60} autoCorrect={false}
      accessibilityLabel="Şablon ara" placeholder="Şablon, stil veya hareket ara" placeholderTextColor="#b9aecb" clearButtonMode="while-editing"/>
    <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>
      {['',...new Set(guides.map(g=>g[0]))].map(tag=><Pressable key={tag} accessibilityRole="button"
        accessibilityState={{selected:category===tag}} style={[s.chip,category===tag&&{backgroundColor:'#c6abff'}]} onPress={()=>setCategory(tag)}>
        <Text style={[s.label,category!==tag&&{color:'white'}]}>{tag||'Hepsi'}</Text>
      </Pressable>)}
    </ScrollView>
    <Text style={s.heading}>Kombin sayısına göre ara</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>
      {[null,0,1,2,3,4,5].map(n=><Pressable key={String(n)} accessibilityRole="button"
        accessibilityState={{selected:count===n}} onPress={()=>filter(n)}
        style={[s.chip,count===n&&{backgroundColor:'#c6abff'}]}>
        <Text style={[s.label,count!==n&&{color:'white'}]}>{n===null?'Tümü':n===0?'Selfie':n}</Text>
      </Pressable>)}
    </ScrollView>
    <Pressable accessibilityRole="button" style={s.link} onPress={()=>{setQuery('');setCategory('');filter(null);showAll(true);}}>
      <Text style={s.info}>Filtreleri temizle</Text>
    </Pressable>
    </>}
    {!results.length&&!extra.length&&<Pressable accessibilityRole="button" onPress={()=>{setQuery('');setCategory('');filter(null);showAll(true);}} style={s.link}>
      <Text style={s.info}>Eşleşme yok. Filtreleri temizle  ↺</Text>
    </Pressable>}
    </>}
    {detail&&<>
    {source?<View style={[s.stage,{backgroundColor:colors[id]+'18'}]} onLayout={({nativeEvent:{layout}})=>{bottom.current=layout.y+layout.height;}}>
      <Player compact cinema visible={visible&&!help&&!picking} key={id+'-'+source} uri={source}/>
    </View>:<Cover key={id} id={id}/>}
    <View style={s.line}>
      <View style={{flex:1,gap:5}}>
        <Text style={[s.brand,{color:colors[id]}]}>{guides[id][0]}</Text>
        <Text style={s.name}>{name}</Text>
      </View>
      <Heart name={name} saved={saved} toggle={toggle}/>
    </View>
    <View style={[s.line,{justifyContent:'flex-start'}]}>
      {['1 selfie',min===max?min+' kombin':min+'–'+max+' kombin',time+' sn'].map(t=>
        <Text key={t} style={{fontSize:13,color:'#e8dfff',backgroundColor:'#292037',paddingVertical:8,paddingHorizontal:12,borderRadius:18}}>{t}</Text>)}
    </View>
    {picking&&<KeepLooks id={id} looks={looks} apply={applyLooks} close={()=>setPicking(false)}/>}
    {help&&<Sheet title="Talimatlar" close={()=>setHelp(false)}>
      <ScrollView horizontal contentContainerStyle={{gap:8}}>
        {Array.from({length:min+1},(_,i)=><View key={i} style={{width:86,gap:5}}>
          <Image source={i===0?require('./clips/portrait.jpg'):[require('./clips/look0.jpg'),require('./clips/look1.jpg'),require('./clips/weekly2.jpg'),require('./clips/weekly3.jpg'),require('./clips/luxury0.jpg')][i-1]} style={{width:86,height:112,borderRadius:12}}/>
          <Text style={s.info}>{i?'Kombin '+i:'Selfie'}</Text></View>)}
      </ScrollView>
      <Text style={s.info}>✓  Yüzünün net göründüğü bir selfie seç.</Text>
      {min===0&&max>0&&<Text style={s.info}>✓  Tek selfie yeterli. Kombin eklemek isteğe bağlı.</Text>}
      {min>0&&<Text style={s.info}>✓  Her fotoğrafta tek kombin olsun. Başka kişilerin yüzlerini kırp.</Text>}
      <Text style={s.info}>✓  Fotoğraflar cihazında kalır. Bu deneme kişisel video üretmez.</Text>
      <Pressable style={[s.cta,{backgroundColor:'#c6abff'}]} onPress={()=>{setHelp(false);enter(id);}}><Text style={s.label}>Stüdyoda aç</Text></Pressable>
    </Sheet>}
    <Text style={s.info}>{video?'Galeriden seçildi':source?'Örnek klip · Hazır çizimlerle hazırlanmıştır.':'Konsept kapağı · Bu şablonun demo videosu henüz yok.'}</Text>
    <View style={{backgroundColor:'#201a2d',borderColor:'#403255',borderWidth:1,borderRadius:20,padding:16,gap:8}}>
      <Text style={s.brand}>KURGU ÖNERİSİ</Text>
      <Text style={s.info}>{guides[id][1]}</Text>
    </View>
    {clipTest&&<>
    <Pressable accessibilityRole="button" onPress={choose} style={s.link}>
      <Text style={s.info}>{video?'Örnek videoyu değiştir':'+  Galeriden örnek video seç'}</Text>
    </Pressable>
    {video&&<Pressable accessibilityRole="button" style={s.link} onPress={clear}>
      <Text style={s.info}>{demos[id]?'Hazır demoya dön':'Klibi kaldır'}</Text>
    </Pressable>}
    </>}
    </>}
    {!detail&&<>
    {extra.length>0&&<Text style={s.brand}>EKİPTEN YENİ ŞABLONLAR</Text>}
    {extra.length>0&&<ScrollView horizontal contentContainerStyle={{gap:12}}>
      {extra.map(t=><Pressable key={t.id} accessibilityRole="button" style={[s.card,{width:175}]} onPress={()=>setLocal(t)}>
        <Image style={{width:150,height:215,borderRadius:14}} source={client.media(t.id,'jpg')}/>
        <Text style={s.heading}>{t.title}</Text>
        <Text style={s.info}>{t.seconds} sn · {t.tokens} deneme jetonu</Text>
      </Pressable>)}
    </ScrollView>}

    <View style={s.grid}>
      {results.map(i=>{
        const [title,low,high,duration]=templates[i];
        const playable=!!(videos[i]||demos[i]);
        const watch=()=>{Keyboard.dismiss();setFeed('clip-'+i);};
        return <View key={title} style={[s.card,{padding:6,gap:6,borderColor:openDetail&&id===i?colors[i]:'#302a3c'}]}>
          <View>
            <Pressable accessibilityRole="button" accessibilityLabel={title+(playable?' oynat':' detayları')}
              onPress={playable?watch:()=>inspect(i)}>
              <Poster id={i} seconds={duration}/>
              {playable&&<Text style={s.play}>▶</Text>}
            </Pressable>
            <View style={{position:'absolute',top:6,right:6}}>
              <Heart name={title} saved={favorites.includes(i)} toggle={()=>toggleFeed(i)}/>
            </View>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={title+' detayları'} onPress={()=>inspect(i)}
            style={{padding:5,gap:5,flex:1}}>
            <Text style={[s.brand,{color:colors[i]}]}>{picks.includes(i)?'✦ Ekip seçimi':guides[i][0]}</Text>
            <Text style={s.heading}>{title}  ›</Text>
            <Text style={s.info}>{low===high?low:low+'–'+high} kombin · {duration} sn</Text>
            <Text style={s.info}>{require('./catalog').previewLabel(i,demos,videos)}</Text>
            <Text style={s.brand}>{price} deneme jetonu</Text>
          </Pressable>
        </View>;
      })}
    </View>

    </>}
    {!detail&&<>
    <Pressable accessibilityRole="button" style={s.link} onPress={trial}>
      <Text style={s.info}>Fotoğrafsız dene  →  Outfit Spin</Text>
    </Pressable>

    </>}
  </ScrollView>
  {detail&&<View style={{paddingHorizontal:16,paddingVertical:10,borderTopWidth:1,borderColor:'#30283e'}}>
    {photoHint&&<Text style={[s.info,{textAlign:'center',marginBottom:8,color:excess?'#f7d392':'#cec6dc'}]}>
      {excess?photoHint+' · Seçimlerin korunur':photoHint}
    </Text>}
    {excess?<Pressable accessibilityRole="button" style={[s.cta,{backgroundColor:'#c6abff',borderRadius:28}]} onPress={()=>setPicking(true)}>
      <Text style={s.label}>Kombinleri seç</Text>
    </Pressable>:<Pressable accessibilityRole="button" style={[s.cta,{backgroundColor:'#c6abff',borderRadius:28}]} onPress={()=>setHelp(true)}>
      <Text style={s.label}>Demoyu dene  ·  {price} jeton</Text>
    </Pressable>}
  </View>}
  </View>;
}
const s=StyleSheet.create({
  line:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',gap:6},
  input:{backgroundColor:"#201a2d",borderRadius:16,padding:14,fontSize:16},page:{padding:18,gap:12,paddingBottom:38},brand:{color:'#c6abff',fontWeight:'800',letterSpacing:1,fontSize:12},
  title:{color:'white',fontSize:32,letterSpacing:-1,fontWeight:'800'},name:{color:'white',fontSize:29,letterSpacing:-0.8,fontWeight:'700'},
  cover:{height:380,borderRadius:26,overflow:'hidden',padding:16,justifyContent:'space-between',alignItems:'flex-start'},
  ring:{borderRadius:120,borderWidth:3,borderColor:'#211634',height:250,position:'absolute',top:5,left:65},
  tag:{fontWeight:'800',fontSize:11,letterSpacing:1,backgroundColor:'#191227',color:'white',padding:9,borderRadius:12},
  number:{fontSize:72,fontWeight:'900',letterSpacing:-4,color:'#191227'},
  info:{color:'#cec6dc',lineHeight:20},cta:{borderRadius:18,padding:17},label:{color:'#181227',textAlign:'center',fontWeight:'800',fontSize:16},
  link:{minHeight:44,alignItems:'center',justifyContent:'center'},heading:{fontSize:18,color:'white',fontWeight:'700'},
  chip:{minWidth:44,minHeight:44,justifyContent:'center',paddingHorizontal:12,borderRadius:22,backgroundColor:'#282035'},
  stage:{borderRadius:24,overflow:'hidden',paddingVertical:8},
  play:{position:'absolute',bottom:8,left:8,color:'#fff',backgroundColor:'#181227dd',paddingHorizontal:10,paddingVertical:6,borderRadius:18},
  grid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:12},
  strip:{flexDirection:'row',justifyContent:'space-between',padding:10,borderRadius:12},
  card:{width:'48%',minHeight:182,padding:10,gap:8,borderWidth:1.5,borderRadius:20,backgroundColor:'#201a2d',justifyContent:'space-between'}
});
