import React,{useState,useEffect,useRef} from 'react';
import {Animated,Easing,Image,Pressable,StyleSheet,Text,View} from 'react-native';
const lilac=require('./clips/look0.jpg'),red=require('./clips/look1.jpg'),portrait=require('./clips/portrait.jpg');
const green=require('./clips/weekly2.jpg'),gold=require('./clips/weekly3.jpg'),walk=require('./clips/luxury0.jpg');
const covers=[[lilac],[red,green],[lilac,green,gold],[walk],[portrait],[green,red],[red],[gold,lilac]];
export function Poster({id,seconds}){
  return <View style={s.poster}>
    {covers[id].map((src,i)=><Image key={i} source={src} style={{flex:1,height:'100%'}} resizeMode="cover"/>)}
    <Text style={s.time}>{seconds} sn</Text>
  </View>;
}
export function Guide({face=false}){
  const [open,set]=useState(false);
  const tips=face?['Pencereye dön, arkandan gelen sert ışıktan kaçın.','Kamerayı göz hizasına al. Yüzün tek başına ve net görünsün.','Filtre ve güneş gözlüğü kullanma. Kare kırpmada alın ve çeneyi koru.']:
  ['Her görselde tek kombin kullan. Kolajları ayrı karelere böl.','Doku, renk ve ayakkabılar görünür olsun. Uzun kıyafetlerde kırpmadan seç.','İzinli Pinterest görsellerini önce galerine kaydet. Diğer kişilerin yüzlerini çıkar.'];
  return <View style={s.guide}>
    <Pressable accessibilityRole="button" accessibilityState={{expanded:open}} onPress={()=>set(!open)} style={s.line}>
      <Image source={face?portrait:green} style={{width:44,height:52,borderRadius:10}}/>
      <Text style={s.label}>{face?'Selfie çekim rehberi':'Kombin hazırlama rehberi'}</Text>
      <Text style={s.plus}>{open?'−':'+'}</Text>
    </Pressable>
    {open&&tips.map((tip,i)=><Text key={i} style={s.tip}>{i+1}.  {tip}</Text>)}
  </View>;
}
export function Progress({active,step,total,quick,send}){
  const value=useRef(new Animated.Value(0)).current;
  const elapsed=useRef(0);
  const duration=quick?3200:1600;
  useEffect(()=>{
    elapsed.current=0;
    value.setValue(step/total);
  },[step,total,value]);
  useEffect(()=>{
    if(!active)return;
    const start=Date.now();
    const animation=Animated.timing(value,{toValue:(step+1)/total,duration:Math.max(0,duration-elapsed.current),easing:Easing.linear,useNativeDriver:false});
    animation.start(({finished})=>{if(finished)send({type:'tick',step});});
    return ()=>{animation.stop();elapsed.current+=Math.max(0,Date.now()-start);};
  },[step,total,active,send,duration,value]);
  return <View accessibilityRole="progressbar" accessibilityValue={{min:0,max:total,now:step}} style={s.track}>
    <Animated.View style={{height:8,width:value.interpolate({inputRange:[0,1],outputRange:['0%','100%']}),backgroundColor:'#c6abff',borderRadius:4}}/>
  </View>;
}
const s=StyleSheet.create({
  track:{height:8,backgroundColor:'#403255',borderRadius:4},
  poster:{width:"100%",aspectRatio:0.7,flexDirection:'row',borderRadius:14,overflow:'hidden',backgroundColor:'#302047'},
  time:{position:'absolute',bottom:8,right:8,backgroundColor:'#181227',paddingHorizontal:9,paddingVertical:4,borderRadius:10,color:'white',fontWeight:'700',fontSize:12},
  guide:{backgroundColor:'#201a2d',borderRadius:18,padding:12,gap:10},
  line:{flexDirection:'row',alignItems:'center',gap:12},label:{flex:1,fontSize:16,fontWeight:'700',color:'white'},
  plus:{fontSize:24,color:'#c6abff'},tip:{lineHeight:21,color:'#cec6dc'}
});
