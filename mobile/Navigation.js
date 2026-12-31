const theme=require('./theme');
import React from 'react';
import {Image,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
const {templates}=require('./studio');
function Action({text,onPress}){
  return <Pressable accessibilityRole="button" onPress={onPress}
    style={({pressed})=>[s.button,{opacity:pressed?0.7:1}]}><Text style={s.action}>{text}</Text></Pressable>;
}
const covers=require('./covers');
const featured=[0,2,3].map(id=>[id,covers[id]]);
export function Heart({saved,toggle,name}){
  return <Pressable accessibilityRole="button" accessibilityState={{selected:saved}}
    accessibilityLabel={name+(saved?' favorilerden çıkar':' favorilere ekle')} style={s.heart} onPress={toggle}>
    <Text style={[s.icon,s.lilac]}>{saved?'♥':'♡'}</Text>
  </Pressable>;
}
export function Library({memory,demos,videos,persistent,favorites,toggle,open,go,enter}){
  return <ScrollView key={favorites.length?'saved':'empty'} {...require('./scrollMemory')(memory,favorites.length?'saved':'empty')} contentContainerStyle={s.page}>
    <Text style={s.brand}>V    /    KOLEKSİYON</Text><Text style={s.title}>Favoriler</Text>
    <Text style={s.copy}>{favorites.length?(persistent?'Favorilerin bu cihazda saklanır.':'Yalnızca bu oturumda kullanılabilir.'):'Beğendiğin şablonları kalbe dokunarak buraya kaydet.'}</Text>
    {!favorites.length&&<View style={s.showcase}>
      <Text style={s.brand}>İLK FAVORİNİ SEÇ</Text>
      {featured.map(([id,img])=><View key={id} style={[s.between,{paddingRight:0}]}>
        <Pressable accessibilityRole="button" onPress={()=>open(id)} style={{flex:1,flexDirection:'row',alignItems:'center',gap:12}}>
          <Image source={img} style={{width:48,height:78,borderRadius:9}}/>
          <View style={{flex:1,gap:4}}>
            <Text style={s.name}>{templates[id][0]}</Text>
            <Text style={s.caption}>{templates[id][3]} sn · Önizle  →</Text>
          </View>
        </Pressable>
        <Heart saved={false} name={templates[id][0]} toggle={()=>toggle(id)}/>
      </View>)}
    </View>}
    {favorites.map(id=>{
      const [name,min,max,time]=templates[id];
      return <View key={id} style={{gap:6}}><View style={s.row}>
        <Image source={covers[id]} style={{width:54,height:81,borderRadius:10}}/>
        <Pressable accessibilityRole="button" style={{flex:1,gap:6}} onPress={()=>open(id)}>
          <Text style={s.name}>{name}</Text>
          <Text style={s.copy}>{time} sn · {min===max?min:min+'–'+max} kombin</Text>
          <Text style={s.lilac}>{require('./catalog').previewLabel(id,demos,videos)}  →</Text>
        </Pressable>
        <Heart name={name} saved toggle={()=>toggle(id)}/>
      </View>
      <Action text="Stüdyoda kullan" onPress={()=>enter(id)}/>
      </View>;
    })}
    <Action text="Şablonları keşfet" onPress={()=>go(0)}/>
  </ScrollView>;
}
export function Profile({teamMode=false,clearLocal,persistent,balance,count,go,trial}){
  return <ScrollView contentContainerStyle={[s.page,{gap:12,padding:16}]}>
    <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
      <Image source={require('./brand/small.png')} style={{width:46,height:46,borderRadius:15}}/>
      <View style={{flex:1}}><Text style={theme.eyebrow}>MİSAFİR</Text><Text style={s.title}>Profil</Text></View>
    </View>
    <View style={theme.wallet}>
      <Text style={theme.eyebrow}>STÜDYO  /  ÜCRETSİZ DEMO</Text>
      <Text style={[s.title,{fontVariant:['tabular-nums']}]}>{balance} jeton</Text>
      <Text style={s.copy}>Fotoğrafsız demo ayrı bakiye kullanır.</Text>
      <Action text="Deneme jetonu ekle  →" onPress={()=>go(4)}/>
    </View>
    <Text style={theme.eyebrow}>STÜDYOM</Text>
    {[[6,'Üretimlerim'],[5,'İşlem geçmişi'],[1,'Stüdyoyu aç'],...(teamMode?[[7,'Yerel sunucu demosu']]:[])].map(([id,label])=><Pressable key={id} accessibilityRole="button" style={s.row} onPress={()=>go(id)}>
      <Text style={s.name}>{label}</Text><Text style={s.lilac}>→</Text>
    </Pressable>)}
    <Pressable accessibilityRole="button" style={s.row} onPress={()=>go(2)}><Text style={s.name}>Favoriler</Text><Text style={s.lilac}>{count}   →</Text></Pressable>
    <Pressable accessibilityRole="button" style={s.row} onPress={()=>go(10)}><Text style={s.name}>Medya arşivim</Text><Text style={s.lilac}>→</Text></Pressable>
    <Text style={s.name}>Gizlilik ve oturum</Text>
    <Text style={s.copy}>Fotoğrafların sunucuya gönderilmez. Deneme bakiyen ve geçmişin cihazda saklanır. Yalnız arşive eklediğin fotoğrafların kopyaları sonraki oturumlarda kullanılabilir. {persistent?'Favoriler cihazında kalır.':'Favoriler şu an kaydedilemiyor.'}</Text>
    <Pressable accessibilityRole="button" style={s.link} onPress={trial}><Text style={s.lilac}>Fotoğrafsız dene   →</Text></Pressable>
    <Pressable accessibilityRole="button" style={s.link} onPress={clearLocal}><Text style={{color:'#ffafbc'}}>Cihazdaki demo verilerini sil</Text></Pressable>
    <Text style={s.caption}>PROJECT V   /   4.0.19</Text>
  </ScrollView>;
}
const s=StyleSheet.create({
  tabs:{flexDirection:'row',padding:6,borderTopWidth:1,borderColor:'#342842'},
  tab:{flex:1,alignItems:'center',paddingVertical:7,borderRadius:16,gap:2},
  active:{backgroundColor:'#302047'},icon:{fontSize:23,color:'#cec6dc'},caption:{fontSize:12,color:'#cec6dc',fontWeight:'600'},
  page:{padding:22,gap:18,flexGrow:1},brand:{fontSize:13,letterSpacing:2,color:'#c6abff',fontWeight:'800'},
  between:{paddingRight:48,flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap'},
  showcase:{padding:12,borderRadius:26,backgroundColor:'#211a30',gap:12,borderWidth:1,borderColor:'#3e3056'},
  play:{position:'absolute',bottom:10,alignSelf:'center',paddingHorizontal:14,paddingVertical:8,
    color:'white',backgroundColor:'#130e20e6',fontWeight:'700',borderRadius:20},
  pick:{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,
    paddingVertical:5,borderRadius:14,borderWidth:1.5,borderColor:'#393047',backgroundColor:'#15101f'},
  title:theme.title,copy:theme.body,
  button:theme.primary,action:theme.label,
  name:{color:'white',fontSize:18,fontWeight:'700'},lilac:{color:'#c6abff',fontWeight:'700'},
  link:{minHeight:44,alignItems:'center',justifyContent:'center'},heart:{width:48,height:48,alignItems:'center',justifyContent:'center',backgroundColor:'#302047',borderRadius:24},
  row:{flexDirection:'row',padding:18,alignItems:'center',justifyContent:'space-between',gap:10,backgroundColor:'#201a2d',borderRadius:20},

});
