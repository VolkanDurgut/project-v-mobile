import React,{useEffect,useRef} from 'react';
import {Animated,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
const {templates}=require('./studio');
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
export default function Discover({id,select,video,choose,enter,Player}){
  const [name,min,max,time]=templates[id];
  return <ScrollView contentContainerStyle={s.page}>
    <Text style={s.brand}>V   /   PROJECT V</Text>
    <Text style={s.title}>Keşfet</Text>
    {video?<Player key={video} uri={video}/>:<Cover key={id} id={id}/>}
    <Text style={s.name}>{name}</Text>
    <Text style={s.info}>{time} sn   ·   1 selfie   ·   {min===max?min:min+'–'+max} kombin</Text>
    <Pressable accessibilityRole="button" style={[s.cta,{backgroundColor:colors[id]}]} onPress={enter}>
      <Text style={s.label}>Stüdyoda kullan   →</Text>
    </Pressable>
    <Pressable accessibilityRole="button" onPress={choose} style={s.link}>
      <Text style={s.info}>{video?'Örnek videoyu değiştir':'+  Galeriden örnek video seç'}</Text>
    </Pressable>
    <Text style={s.heading}>Tüm şablonlar</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:10}}>
      {templates.map(([title,,,duration],i)=><Pressable key={title} accessibilityRole="button"
        accessibilityState={{selected:id===i}} onPress={()=>select(i)}
        style={[s.card,{borderColor:id===i?colors[i]:'#302a3c'}]}>
        <Text style={[s.brand,{color:colors[i]}]}>0{i+1}   /   {duration} sn</Text>
        <Text style={s.heading}>{title}</Text>
      </Pressable>)}
    </ScrollView>
    <Text style={s.info}>Örnek videolar yalnızca bu oturumda, seçtiğin şablonda görünür.</Text>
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
  card:{width:154,minHeight:122,padding:14,borderWidth:1.5,borderRadius:20,backgroundColor:'#201a2d',justifyContent:'space-between'}
});
