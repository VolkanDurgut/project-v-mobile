import React,{useState} from 'react';
import {Image,Modal,ScrollView,Pressable,View,Text,StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import {Heart} from './Navigation';

const covers=require('./covers')
function FeedClip({item,client,Player}){
  const [waiting,wait]=useState(true)
  const uri=React.useMemo(()=>item.team?client.media(item.id,'mp4'):item.source,
    [client,item.id,item.source,item.team])
  return <>
    <Player uri={uri} feed
      onFirstFrameRender={()=>wait(false)} onUnavailable={()=>wait(false)}/>
    {waiting&&<View pointerEvents="none" style={[StyleSheet.absoluteFillObject,{backgroundColor:'#100d19',justifyContent:'center',alignItems:'center'}]}>
      <Cover item={item} client={client}/>
      <Text style={[s.light,s.pill]}>Klip yükleniyor…</Text>
    </View>}
  </>
}
function Cover({item,client}){
  const source=item.team?client.media(item.id,'jpg'):typeof item.source==='number'?covers[item.id]:null
  return source?<Image source={source} resizeMode="contain" style={[StyleSheet.absoluteFillObject,{width:'100%',height:'100%'}]}/>:null
}

export default function Feed({favorites,toggle,items,client,Player,close,detail,useItem}){
  const [height,resize]=useState(0);
  const [index,focus]=useState(0);
  const [clean,setClean]=useState(false);
  return <Modal visible animationType="slide" onRequestClose={close}>
    <SafeAreaView style={s.base}>
      <View style={[s.row,{gap:6}]}>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[s.tag,{flex:1}]}>V  /  {index+1} / {items.length}</Text>
        <Pressable accessibilityRole="button" accessibilityState={{expanded:!clean}}
          style={s.mode} onPress={()=>setClean(!clean)}>
          <Text style={s.tag}>{clean?'Bilgileri aç':'Sade izle'}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={s.close} onPress={close}><Text style={s.light}>Kapat  ×</Text></Pressable>
      </View>
      <View style={s.base} onLayout={e=>resize(Math.round(e.nativeEvent.layout.height))}>
        {height>0&&<ScrollView pagingEnabled showsVerticalScrollIndicator={false} scrollEventThrottle={32}
          onScroll={e=>focus(Math.max(0,Math.min(items.length-1,Math.round(e.nativeEvent.contentOffset.y/height))))}>
          {items.map((item,i)=><View key={item.key} style={{height}}>
            <View style={{flex:1,backgroundColor:'black'}}>
              {index===i?<FeedClip item={item} client={client} Player={Player}/>:
                Math.abs(index-i)===1&&<Cover item={item} client={client}/>}
              {!clean&&<View pointerEvents="box-none" style={[s.row,{position:'absolute',top:10,left:0,right:0}]}>
                <Text pointerEvents="none" style={[s.tag,s.pill]}>{item.kind} · {item.seconds} sn</Text>
                {!item.team&&<Heart name={item.title} saved={favorites.includes(item.id)} toggle={()=>toggle(item.id)}/>}
              </View>}
            </View>
            {!clean&&<View style={s.details}>
              <View style={[s.row,{paddingHorizontal:0,gap:8}]}>
                <Text numberOfLines={1} adjustsFontSizeToFit style={[s.name,{flex:1}]}>{item.title}</Text>
                <Text style={s.hint}>{item.tokens} deneme jetonu</Text>
              </View>
              <Text style={[s.hint,{textAlign:'left'}]}>1 selfie · {item.min===item.max?item.min:item.min+'–'+item.max} kombin · Demo{index<items.length-1?'   ↑ Kaydır':''}</Text>
              <View style={{flexDirection:'row',gap:10}}>
                <Pressable accessibilityRole="button" style={[s.button,{backgroundColor:'#32283f'}]} onPress={()=>detail(item)}>
                  <Text style={s.light}>Detay</Text>
                </Pressable>
                <Pressable accessibilityRole="button" style={[s.button,{flex:1}]} onPress={()=>useItem(item)}>
                  <Text style={s.label}>Stüdyoda kullan  →</Text>
                </Pressable>
              </View>
            </View>}
          </View>)}
        </ScrollView>}
      </View>
    </SafeAreaView>
  </Modal>;
}
const s=StyleSheet.create({
  mode:{minHeight:44,justifyContent:'center',paddingHorizontal:12,borderRadius:22,backgroundColor:'#281c40'},
  details:{padding:16,gap:10,backgroundColor:'#191326',borderTopWidth:1,borderColor:'#403255'},
  base:{flex:1,backgroundColor:'#0d0a13'},row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:16},
  pill:{backgroundColor:'#100d19dd',padding:10,borderRadius:15},close:{minHeight:44,justifyContent:'center',paddingLeft:6},light:{color:'white',fontWeight:'700'},tag:{color:'#c6abff',fontWeight:'800',letterSpacing:1},
  name:{color:'white',fontSize:24,fontWeight:'800'},button:{backgroundColor:'#c6abff',padding:15,borderRadius:25},
  label:{fontWeight:'800',color:'#181227',textAlign:'center'},hint:{color:'#cec6dc',textAlign:'center',fontSize:12}
});
