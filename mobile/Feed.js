import React,{useState} from 'react';
import {Modal,ScrollView,Pressable,View,Text,StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
const {templates}=require('./studio');
export default function Feed({ids,videos,demos,Player,close,detail}){
  const [height,resize]=useState(0);
  const [index,focus]=useState(0);
  return <Modal visible animationType="slide" onRequestClose={close}>
    <SafeAreaView style={s.base}>
      <View style={s.row}>
        <Text style={s.tag}>V    /    AKIŞ     {index+1} / {ids.length}</Text>
        <Pressable accessibilityRole="button" style={s.close} onPress={close}><Text style={s.light}>Kapat  ×</Text></Pressable>
      </View>
      <View style={s.base} onLayout={e=>resize(Math.round(e.nativeEvent.layout.height))}>
        {height>0&&<ScrollView pagingEnabled showsVerticalScrollIndicator={false} scrollEventThrottle={32}
          onScroll={e=>focus(Math.max(0,Math.min(ids.length-1,Math.round(e.nativeEvent.contentOffset.y/height))))}>
          {ids.map((id,i)=><View key={id} style={{height,paddingHorizontal:14,paddingBottom:12,gap:10}}>
            <View style={s.base}>{index===i&&<Player uri={videos[id]??demos[id]} feed/>}</View>
            <Text style={s.tag}>{videos[id]?'GALERİ':'İLLÜSTRASYON DEMO'}   /   {templates[id][3]} sn</Text>
            <Text style={s.name}>{templates[id][0]}</Text>
            <Pressable accessibilityRole="button" style={s.button} onPress={()=>detail(id)}>
              <Text style={s.label}>Şablonu incele   →</Text>
            </Pressable>
            {i<ids.length-1&&<Text style={s.hint}>Sonraki klip için yukarı kaydır ↑</Text>}
          </View>)}
        </ScrollView>}
      </View>
    </SafeAreaView>
  </Modal>;
}
const s=StyleSheet.create({
  base:{flex:1,backgroundColor:'#0d0a13'},row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:16},
  close:{paddingVertical:15},light:{color:'white',fontWeight:'700'},tag:{color:'#c6abff',fontWeight:'800',letterSpacing:1},
  name:{color:'white',fontSize:24,fontWeight:'800'},button:{backgroundColor:'#c6abff',padding:15,borderRadius:18},
  label:{fontWeight:'800',color:'#181227',textAlign:'center'},hint:{color:'#cec6dc',textAlign:'center',fontSize:12}
});
