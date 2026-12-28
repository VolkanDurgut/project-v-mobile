import React from 'react';
import {Image,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
const {templates}=require('./studio');
const tabs=[['Keşfet','✦'],['Stüdyo','◫'],['Favoriler','♡'],['Profil','◎']];
export function Tabs({page,go,disabled}){
  return <View style={s.tabs}>{tabs.map(([label,icon],i)=>
    <Pressable key={label} accessibilityRole="tab" accessibilityLabel={label}
      accessibilityState={{selected:page===i}} disabled={disabled} onPress={()=>go(i)}
      style={[s.tab,page===i&&s.active]}>
      <Text style={[s.icon,page===i&&s.lilac]}>{icon}</Text>
      <Text style={[s.caption,page===i&&s.lilac]}>{label}</Text>
    </Pressable>)}</View>;
}
function Action({text,onPress}){
  return <Pressable accessibilityRole="button" onPress={onPress}
    style={({pressed})=>[s.button,{opacity:pressed?0.7:1}]}><Text style={s.action}>{text}</Text></Pressable>;
}
export function Welcome({go,trial}){
  return <ScrollView contentContainerStyle={s.page}>
    <Text style={s.brand}>V    /    PROJECT V</Text>
    <View style={s.art}>
      <Image style={[s.print,{transform:[{rotate:'-12deg'}]}]} source={require('./clips/weekly2.jpg')}/>
      <Image style={[s.print,{marginLeft:-38,marginTop:24,transform:[{rotate:'12deg'}]}]} source={require('./clips/look1.jpg')}/>
      <Image style={[s.print,{position:'absolute',transform:[{rotate:'-2deg'}]}]} source={require('./clips/luxury0.jpg')}/>
    </View>
    <Text style={s.title}>Bir selfie.{'\n'}Senin tarzın.</Text>
    <Text style={s.copy}>Sekiz şablonu keşfet. Kombinlerini sırala ve önizle. İstersen önce hazır çizimlerle dene.</Text>
    <Action text="Şablonları keşfet   →" onPress={()=>go(0)}/>
    <Pressable accessibilityRole="button" style={s.link} onPress={trial}><Text style={s.name}>Fotoğrafsız dene</Text></Pressable>
    <Text style={s.copy}>Demo sürümü · Fotoğraflar cihazında kalır. Gerçek video üretimi kapalı.</Text>
  </ScrollView>;
}
export function Heart({saved,toggle,name}){
  return <Pressable accessibilityRole="button" accessibilityState={{selected:saved}}
    accessibilityLabel={name+(saved?' favorilerden çıkar':' favorilere ekle')} style={s.heart} onPress={toggle}>
    <Text style={[s.icon,s.lilac]}>{saved?'♥':'♡'}</Text>
  </Pressable>;
}
export function Library({persistent,favorites,toggle,open,go}){
  return <ScrollView contentContainerStyle={s.page}>
    <Text style={s.brand}>V    /    KOLEKSİYON</Text><Text style={s.title}>Favoriler</Text>
    <Text style={s.copy}>{favorites.length?(persistent?'Favorilerin bu cihazda saklanır.':'Yalnızca bu oturumda kullanılabilir.'):'Keşfet’te şablon adının yanındaki kalbe dokunarak buraya ekle.'}</Text>
    {favorites.map(id=>{
      const [name,min,max,time]=templates[id];
      return <View key={id} style={s.row}>
        <Pressable accessibilityRole="button" style={{flex:1,gap:6}} onPress={()=>open(id)}>
          <Text style={s.name}>{name}</Text>
          <Text style={s.copy}>{time} sn · {min===max?min:min+'–'+max} kombin</Text>
          <Text style={s.lilac}>Önizle  →</Text>
        </Pressable>
        <Heart name={name} saved toggle={()=>toggle(id)}/>
      </View>;
    })}
    <Action text="Şablonları keşfet" onPress={()=>go(0)}/>
  </ScrollView>;
}
export function Profile({persistent,balance,count,go,trial}){
  return <ScrollView contentContainerStyle={s.page}>
    <Text style={s.brand}>V    /    MİSAFİR</Text><Text style={s.title}>Profil</Text>
    <View style={s.panel}>
      <Text style={s.brand}>STÜDYO BAKİYESİ</Text>
      <Text style={s.title}>{balance} jeton</Text>
      <Text style={s.copy}>Deneme jetonları ücretsizdir. Fotoğrafsız demo ayrı bakiye kullanır.</Text>
    </View>
    <Action text="Yerel sunucu demosu" onPress={()=>go(7)}/>
    <Action text="Jeton mağazası · Demo" onPress={()=>go(4)}/>
    {['İşlem geçmişi','Üretimlerim'].map((label,i)=><Pressable key={label} accessibilityRole="button" style={s.row} onPress={()=>go(5+i)}>
      <Text style={s.name}>{label}</Text><Text style={s.lilac}>→</Text>
    </Pressable>)}
    <Action text="Stüdyoyu aç" onPress={()=>go(1)}/>
    <Pressable accessibilityRole="button" style={s.row} onPress={()=>go(2)}><Text style={s.name}>Favoriler</Text><Text style={s.lilac}>{count}   →</Text></Pressable>
    <Text style={s.name}>Gizlilik ve oturum</Text>
    <Text style={s.copy}>Fotoğrafların sunucuya gönderilmez. Yeniden başlatınca bakiye, geçmiş ve önizlemeler sıfırlanır. {persistent?'Favoriler cihazında kalır.':'Favoriler şu an kaydedilemiyor.'}</Text>
    <Pressable accessibilityRole="button" style={s.link} onPress={trial}><Text style={s.lilac}>Fotoğrafsız dene   →</Text></Pressable>
    <Text style={s.caption}>PROJECT V   /   4.0.15</Text>
  </ScrollView>;
}
const s=StyleSheet.create({
  tabs:{flexDirection:'row',padding:6,borderTopWidth:1,borderColor:'#342842'},
  tab:{flex:1,alignItems:'center',paddingVertical:7,borderRadius:16,gap:2},
  active:{backgroundColor:'#302047'},icon:{fontSize:23,color:'#cec6dc'},caption:{fontSize:12,color:'#cec6dc',fontWeight:'600'},
  page:{padding:22,gap:18,flexGrow:1},brand:{fontSize:13,letterSpacing:2,color:'#c6abff',fontWeight:'800'},
  art:{height:288,flexDirection:'row',justifyContent:'center',alignItems:'center',overflow:'hidden',backgroundColor:'#241739',borderRadius:32},
  print:{width:130,height:231,borderRadius:18,borderWidth:2,borderColor:'#fff'},
  title:{fontSize:36,lineHeight:41,color:'#fff',fontWeight:'800'},copy:{fontSize:15,lineHeight:22,color:'#cec6dc'},
  button:{padding:18,backgroundColor:'#c6abff',borderRadius:18},action:{textAlign:'center',fontSize:16,fontWeight:'800',color:'#181227'},
  name:{color:'white',fontSize:18,fontWeight:'700'},lilac:{color:'#c6abff',fontWeight:'700'},
  link:{minHeight:44,alignItems:'center',justifyContent:'center'},heart:{width:48,height:48,alignItems:'center',justifyContent:'center',backgroundColor:'#302047',borderRadius:24},
  row:{flexDirection:'row',padding:18,alignItems:'center',justifyContent:'space-between',gap:10,backgroundColor:'#201a2d',borderRadius:20},
  panel:{backgroundColor:'#302047',borderRadius:24,padding:22,gap:12}
});
