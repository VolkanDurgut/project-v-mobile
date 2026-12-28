import {Heart} from './Navigation';
import React,{useEffect,useRef} from 'react';
import {Animated,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
const {templates,catalog}=require('./studio');
const demos={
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
    <Text style={s.tag}>HAREKETLİ KAPAK</Text>
    <Text style={s.number}>0{id+1}</Text>
  </View>;
}
export default function Discover({saved,toggle,trial,videos,id,clear,select,video,choose,enter,Player}){
  const [count,filter]=React.useState(null);
  const [visible,setVisible]=React.useState(true);
  const bottom=useRef(380);
  const source=video??demos[id];
  const results=catalog(count);
  const page=useRef(null);
  const [name,min,max,time]=templates[id];
  return <ScrollView ref={page} scrollEventThrottle={100}
    onScroll={e=>setVisible(e.nativeEvent.contentOffset.y<bottom.current)} contentContainerStyle={s.page}>
    <Text style={s.brand}>V   /   PROJECT V</Text>
    <Text style={s.title}>Keşfet</Text>
    <Pressable accessibilityRole="button" style={[s.cta,{backgroundColor:'#c6abff'}]} onPress={trial}>
      <Text style={s.label}>Fotoğrafsız dene  →  Outfit Spin</Text>
    </Pressable>
    {source?<View onLayout={({nativeEvent:{layout}})=>{bottom.current=layout.y+268;}}>
      <Player compact visible={visible} key={id+'-'+source} uri={source}/>
      <Text style={[s.info,{textAlign:'center',marginTop:8}]}>{video?'Galeriden seçildi':'İllüstrasyon demo · Yapay zekâ çıktısı değildir'}</Text>
    </View>:<Cover key={id} id={id}/>}
    <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
      <Text style={[s.name,{flex:1}]}>{name}</Text>
      <Heart name={name} saved={saved} toggle={toggle}/>
    </View>
    <Text style={s.info}>{time} sn   ·   1 selfie   ·   {min===max?min:min+'–'+max} kombin</Text>
    <Pressable accessibilityRole="button" style={[s.cta,{backgroundColor:colors[id]}]} onPress={enter}>
      <Text style={s.label}>Stüdyoda kullan   →</Text>
    </Pressable>
    <Pressable accessibilityRole="button" onPress={choose} style={s.link}>
      <Text style={s.info}>{video?'Örnek videoyu değiştir':'+  Galeriden örnek video seç'}</Text>
    </Pressable>
    {video&&<Pressable accessibilityRole="button" style={s.link} onPress={clear}>
      <Text style={s.info}>{demos[id]?'Hazır demoya dön':'Klibi kaldır'}</Text>
    </Pressable>}
    <Text style={s.heading}>Kombin sayısına göre ara</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>
      {[null,0,1,2,3,4,5].map(n=><Pressable key={String(n)} accessibilityRole="button"
        accessibilityState={{selected:count===n}} onPress={()=>filter(n)}
        style={[s.chip,count===n&&{backgroundColor:'#c6abff'}]}>
        <Text style={[s.label,count!==n&&{color:'white'}]}>{n===null?'Tümü':n===0?'Selfie':n}</Text>
      </Pressable>)}
    </ScrollView>
    <Text style={s.info}>{results.length} şablon  ·  Önizlemek için seç</Text>
    <View style={s.grid}>
      {results.map(i=>{
        const [title,low,high,duration]=templates[i];
        return <Pressable key={title} accessibilityRole="button" accessibilityState={{selected:id===i}}
          onPress={()=>{select(i);page.current?.scrollTo({y:0});}}
          style={[s.card,{borderColor:id===i?colors[i]:'#302a3c'}]}>
          <View style={[s.strip,{backgroundColor:colors[i]}]}>
            <Text style={s.label}>0{i+1}</Text><Text style={s.label}>{duration} sn</Text>
          </View>
          <Text style={s.heading}>{title}</Text>
          <Text style={s.info}>{low===high?low:low+'–'+high} kombin</Text>
          <Text style={{color:colors[i],fontWeight:'700'}}>{videos[i]?'▶  Galeri':demos[i]?'▶  Hazır demo':'Hareketli kapak'}</Text>
        </Pressable>;
      })}
    </View>
    <Text style={s.info}>Galeriden seçtiğin videolar yalnızca bu oturumda, seçtiğin şablonda görünür.</Text>
  </ScrollView>;
}
const s=StyleSheet.create({
  page:{padding:18,gap:12,paddingBottom:38},brand:{color:'#c6abff',fontWeight:'800',letterSpacing:2,fontSize:12},
  title:{color:'white',fontSize:36,fontWeight:'800'},name:{color:'white',fontSize:27,fontWeight:'700'},
  cover:{height:218,borderRadius:26,overflow:'hidden',padding:16,justifyContent:'space-between',alignItems:'flex-start'},
  ring:{borderRadius:120,borderWidth:3,borderColor:'#211634',height:250,position:'absolute',top:5,left:65},
  tag:{fontWeight:'800',fontSize:11,letterSpacing:1,backgroundColor:'#191227',color:'white',padding:9,borderRadius:12},
  number:{fontSize:72,fontWeight:'900',letterSpacing:-4,color:'#191227'},
  info:{color:'#cec6dc',lineHeight:20},cta:{borderRadius:18,padding:17},label:{color:'#181227',textAlign:'center',fontWeight:'800',fontSize:16},
  link:{minHeight:44,alignItems:'center',justifyContent:'center'},heading:{fontSize:18,color:'white',fontWeight:'700'},
  chip:{minWidth:44,minHeight:44,justifyContent:'center',paddingHorizontal:12,borderRadius:22,backgroundColor:'#282035'},
  grid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:12},
  strip:{flexDirection:'row',justifyContent:'space-between',padding:10,borderRadius:12},
  card:{width:'48%',minHeight:182,padding:10,gap:8,borderWidth:1.5,borderRadius:20,backgroundColor:'#201a2d',justifyContent:'space-between'}
});
