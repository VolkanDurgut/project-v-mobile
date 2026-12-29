import React,{useState} from 'react';
import {Image,Alert,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
const {packs}=require('./account');
const {price}=require('./demo');
export default function Account({page,session,send,go,Preview}){
  const [index,select]=useState(0);
  const [opened,open]=useState(null);
  const {balance,history=[],productions=[]}=session;
  const pack=packs[index];
  function add(){
    Alert.alert('Ücretsiz demo',pack.tokens+' deneme jetonu eklensin mi? Kartından para çekilmez.',[
      {text:'Vazgeç',style:'cancel'},{text:'Ekle',onPress:()=>send({type:'pack',index,version:history.length})}
    ]);
  }
  return <ScrollView contentContainerStyle={s.page}>
    {page===4&&<View style={{flexDirection:'row',height:210,borderRadius:22,overflow:'hidden'}}>
      {[require('./clips/look1.jpg'),require('./clips/weekly2.jpg'),require('./clips/luxury0.jpg')].map(src=><Image key={src} source={src} style={{flex:1,height:'100%'}}/>)}
      <View style={{position:'absolute',bottom:0,width:'100%',padding:14,backgroundColor:'#100c1bd9'}}>
        <Text style={s.name}>Project V  ✦  Demo</Text>
        <Text style={s.body}>Şablonları ücretsiz dene</Text>
      </View>
    </View>}
    <Pressable accessibilityRole="button" onPress={()=>go(3)} style={s.back}><Text style={s.accent}>‹   Profil</Text></Pressable>
    <Text style={s.title}>{['Jeton mağazası','İşlem geçmişi','Üretimlerim'][page-4]}</Text>
    <Text style={s.accent}>DEMO    /    {balance} jeton</Text>
    {page===4&&<>
      <Text style={s.body}>Fiyatlar örnektir. Ödeme alınmaz. Deneme jetonları bu cihazda saklanır.</Text>
      {packs.map(({tokens,tl},i)=><Pressable accessibilityRole="button" accessibilityState={{selected:index===i}}
        key={tokens} onPress={()=>select(i)} style={[s.card,index===i&&s.selected]}>
        <View style={s.row}><Text style={s.name}>{tokens} jeton</Text><Text style={s.name}>{tl} TL</Text></View>
        <Text style={s.body}>{tokens/price} deneme · İşlem başına {(tl*price/tokens).toFixed(2).replace('.',',')} TL</Text>
      </Pressable>)}
      <Pressable accessibilityRole="button" style={s.action} onPress={add}><Text style={s.dark}>{pack.tokens} jetonu ücretsiz dene</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={()=>go(5)} style={s.back}><Text style={s.accent}>İşlem geçmişini aç   →</Text></Pressable>
    </>}
    {page===5&&<>
      <Text style={s.body}>Bu cihaz · En yeni işlem üstte. Jetonlar başlarken ayrılır. Teslimde tekrar düşülmez.</Text>
      {history.map(({label,title,delta,balance},i)=><View key={history.length-i} style={s.card}>
        <View style={s.row}><Text style={s.name}>{label}</Text><Text style={s.accent}>{delta>0?'+':''}{delta}</Text></View>
        <Text style={s.body}>{title?title+' · ':''}Kalan {balance} jeton</Text>
      </View>)}
      <Text style={s.body}>Başlangıç bakiyesi · 100 jeton</Text>
    </>}
    {page===6&&<>
      <Pressable accessibilityRole="button" onPress={()=>go(7)} style={s.back}><Text style={s.accent}>Sunucu videolarımı aç →</Text></Pressable>
      <Text style={s.body}>Son 10 denemenin bilgileri cihazda kalır. Fotoğraf sırası yalnızca aynı oturumda izlenebilir.</Text>
      {!productions.length&&<View style={{gap:14}}>
        <View style={{flexDirection:'row',gap:8}}>{[0,1,2].map(i=><View key={i} style={{flex:1,aspectRatio:0.68,borderRadius:16,backgroundColor:'#211a30'}}/>)}</View>
        <Text style={[s.name,{textAlign:'center'}]}>Oluşturma geçmişin boş</Text>
        <Text style={[s.body,{textAlign:'center'}]}>Onayladığın fotoğraf sıraları burada görünür.</Text>
      </View>}
      {productions.map(({title,photos,seconds,count},i)=><View key={i} style={s.card}>
        <Pressable accessibilityRole="button" disabled={!photos} onPress={()=>open(opened===i?null:i)}>
          <Text style={s.name}>{title} · {seconds} sn</Text>
          <Text style={s.accent}>{photos?photos.length-1:count} kombin · {!photos?'Önizleme sona erdi':opened===i?'Kapat':'Sırayı izle  →'}</Text>
        </Pressable>
        {photos&&opened===i&&<Preview photos={photos} seconds={seconds}/>}
      </View>)}
      <Pressable accessibilityRole="button" style={s.action} onPress={()=>go(1)}><Text style={s.dark}>Stüdyoyu aç</Text></Pressable>
      {productions.length>0&&<Pressable accessibilityRole="button" style={s.back} onPress={()=>Alert.alert('Üretim geçmişi silinsin mi?','Galeri ve jeton geçmişi korunur.',[{text:'Vazgeç'},{text:'Temizle',style:'destructive',onPress:()=>{open(null);send({type:'clearPhotos'});}}])}><Text style={s.accent}>Üretim geçmişini sil</Text></Pressable>}
    </>}
  </ScrollView>;
}
const s=StyleSheet.create({
  page:{padding:20,gap:15},back:{minHeight:44,justifyContent:'center'},
  title:{fontSize:32,fontWeight:'800',color:'white'},accent:{fontSize:15,fontWeight:'700',color:'#c6abff'},
  body:{color:'#cec6dc',lineHeight:22},name:{color:'white',fontSize:18,fontWeight:'700',flexShrink:1},
  card:{padding:17,gap:10,borderRadius:20,borderWidth:1,backgroundColor:'#201a2d',borderColor:'#403255'},
  selected:{backgroundColor:'#392260',borderColor:'#c6abff'},row:{flexDirection:'row',justifyContent:'space-between',gap:10},
  action:{padding:17,borderRadius:18,backgroundColor:'#c6abff'},dark:{fontWeight:'800',color:'#181227',textAlign:'center',fontSize:16}
});
