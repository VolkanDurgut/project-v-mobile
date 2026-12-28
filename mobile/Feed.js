import React,{useState} from 'react';
import {Modal,ScrollView,Pressable,View,Text,StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

export default function Feed({items,client,Player,close,detail,useItem}){
  const [height,resize]=useState(0);
  const [index,focus]=useState(0);
  return <Modal visible animationType="slide" onRequestClose={close}>
    <SafeAreaView style={s.base}>
      <View style={s.row}>
        <Text style={s.tag}>V    /    AKIŞ     {index+1} / {items.length}</Text>
        <Pressable accessibilityRole="button" style={s.close} onPress={close}><Text style={s.light}>Kapat  ×</Text></Pressable>
      </View>
      <View style={s.base} onLayout={e=>resize(Math.round(e.nativeEvent.layout.height))}>
        {height>0&&<ScrollView pagingEnabled showsVerticalScrollIndicator={false} scrollEventThrottle={32}
          onScroll={e=>focus(Math.max(0,Math.min(items.length-1,Math.round(e.nativeEvent.contentOffset.y/height))))}>
          {items.map((item,i)=><View key={item.key} style={{height,paddingHorizontal:14,paddingBottom:12,gap:10}}>
            <View style={[s.base,{borderRadius:22,overflow:'hidden',backgroundColor:'black'}]}>
              {index===i&&<Player uri={item.team?client.media(item.id,'mp4'):item.source} feed/>}
            </View>
            <View style={[s.row,{paddingHorizontal:0,flexWrap:'wrap'}]}>
              <Text style={s.tag}>{item.kind} · {item.seconds} sn</Text>
              <Text style={s.light}>{item.tokens} deneme jetonu</Text>
            </View>
            <Text numberOfLines={1} style={s.name}>{item.title}</Text>
            <Text style={s.hint}>1 selfie · {item.min===item.max?item.min:item.min+'–'+item.max} kombin · Çevrimdışı demo</Text>
            <View style={{flexDirection:'row',gap:10}}>
              <Pressable accessibilityRole="button" style={[s.button,{backgroundColor:'#282035'}]} onPress={()=>detail(item)}>
                <Text style={s.light}>Detay</Text>
              </Pressable>
              <Pressable accessibilityRole="button" style={[s.button,{flex:1}]} onPress={()=>useItem(item)}>
                <Text style={s.label}>Stüdyoda kullan  →</Text>
              </Pressable>
            </View>
            {i<items.length-1&&<Text style={s.hint}>Sonraki klip için yukarı kaydır ↑</Text>}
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
