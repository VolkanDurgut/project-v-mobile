import React from 'react';
import {Image,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
const {templates}=require('./studio');
const tabs=['Keşfet','Stüdyo','Favoriler','Profil'];
function TabIcon({id,active}){
  const color=active?'#d4bbff':'#b8afc8';
  const stroke={borderColor:color,borderWidth:1.8};
  return <View accessible={false} style={{width:24,height:24,alignItems:'center',justifyContent:'center'}}>
    {id===0?<View style={[stroke,{width:21,height:21,borderRadius:11,alignItems:'center',justifyContent:'center'}]}>
      <View style={{width:6,height:12,borderRadius:3,backgroundColor:color,transform:[{rotate:'38deg'}]}}/>
    </View>:id===1?<View style={[stroke,{width:20,height:20,borderRadius:6,alignItems:'center',justifyContent:'center'}]}>
      <View style={{width:10,height:2,backgroundColor:color}}/>
      <View style={{position:'absolute',width:2,height:10,backgroundColor:color}}/>
    </View>:id===2?<Text style={{color,fontSize:23,lineHeight:24}}>{active?'♥':'♡'}</Text>:<>
      <View style={[stroke,{width:10,height:10,borderRadius:5}]}/>
      <View style={[stroke,{width:20,height:9,borderTopLeftRadius:10,borderTopRightRadius:10,borderBottomWidth:0,marginTop:2}]}/>
    </>}
  </View>;
}
export function Tabs({page,go,disabled}){
  return <View style={s.tabs}>{tabs.map((label,i)=>
    <Pressable key={label} accessibilityRole="tab" accessibilityLabel={label}
      accessibilityState={{selected:page===i}} disabled={disabled} onPress={()=>go(i)}
      style={[s.tab,page===i&&s.active]}>
      <TabIcon id={i} active={page===i}/>
      <Text style={[s.caption,page===i&&s.lilac]}>{label}</Text>
    </Pressable>)}</View>;
}
function Action({text,onPress}){
  return <Pressable accessibilityRole="button" onPress={onPress}
    style={({pressed})=>[s.button,{opacity:pressed?0.7:1}]}><Text style={s.action}>{text}</Text></Pressable>;
}
const featured=[
  [0,require('./clips/look0.jpg'),'#c6abff'],
  [2,require('./clips/weekly2.jpg'),'#d5ef82'],
  [3,require('./clips/luxury0.jpg'),'#f7d392']
];
export function Welcome({go,trial,open,Player,demos}){
  const [index,choose]=React.useState(0);
  const [play,setPlay]=React.useState(false);
  const [id,poster,tint]=featured[index];
  const [name,min,max,seconds]=templates[id];
  return <ScrollView contentContainerStyle={[s.page,{gap:14}]}>
    <View style={s.between}>
      <Text style={s.brand}>V    /    PROJECT V</Text>
      <Text style={s.caption}>DEMO</Text>
    </View>
    <Text style={s.title}>Bir selfie.{'\n'}<Text style={{color:tint}}>Senin tarzın.</Text></Text>
    <View style={s.showcase}>
      <View style={{flexDirection:'row',gap:12,alignItems:'center'}}>
        <View style={{width:'48%',aspectRatio:9/16,borderRadius:17,overflow:'hidden'}}>
          {play?<Player key={id} uri={demos[id]} feed/>:
            <Pressable accessibilityRole="button" accessibilityLabel={name+' örnek videosunu oynat'} style={{flex:1}} onPress={()=>setPlay(true)}>
              <Image source={poster} style={{width:'100%',height:'100%'}} resizeMode="contain"/>
              <Text style={s.play}>▶  İzle</Text>
            </Pressable>}
        </View>
        <View style={{flex:1,justifyContent:'center',gap:9}}>
          <Text style={[s.caption,{color:tint}]}>İLLÜSTRASYON</Text>
          <Text style={[s.name,{fontSize:22}]}>{name}</Text>
          <Text style={s.copy}>{seconds} sn · 1 selfie{'\n'}{min===max?min:min+'–'+max} kombin</Text>
          <Pressable accessibilityRole="button" style={[s.link,{alignItems:'flex-start'}]} onPress={()=>open(id)}>
            <Text style={[s.lilac,{color:tint}]}>Şablonu aç  →</Text>
          </Pressable>
        </View>
      </View>
      <View style={{flexDirection:'row',gap:8}}>
        {featured.map(([key,img,color],i)=><Pressable key={key} accessibilityRole="button"
          accessibilityLabel={templates[key][0]+' önizle'} accessibilityState={{selected:index===i}}
          onPress={()=>{choose(i);setPlay(true);}} style={[s.pick,index===i&&{borderColor:color}]}>
          <Image source={img} style={{height:38,width:25,borderRadius:5}}/>
          <Text style={[s.caption,{color}]}>0{i+1}</Text>
        </Pressable>)}
      </View>
    </View>
    <Action text="Şablonları keşfet   →" onPress={()=>go(0)}/>
    <Pressable accessibilityRole="button" style={s.link} onPress={trial}><Text style={s.name}>Fotoğrafsız dene</Text></Pressable>
    <Text style={s.copy}>Demo · Fotoğrafların cihazında kalır. Video üretimi kapalı.</Text>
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
    <Action text="Jeton mağazası · Demo" onPress={()=>go(4)}/>
    {[[6,'Üretimlerim'],[5,'İşlem geçmişi'],[1,'Stüdyoyu aç'],[7,'Yerel sunucu demosu']].map(([id,label])=><Pressable key={id} accessibilityRole="button" style={s.row} onPress={()=>go(id)}>
      <Text style={s.name}>{label}</Text><Text style={s.lilac}>→</Text>
    </Pressable>)}
    <Pressable accessibilityRole="button" style={s.row} onPress={()=>go(2)}><Text style={s.name}>Favoriler</Text><Text style={s.lilac}>{count}   →</Text></Pressable>
    <Text style={s.name}>Gizlilik ve oturum</Text>
    <Text style={s.copy}>Fotoğrafların sunucuya gönderilmez. Yeniden başlatınca bakiye, geçmiş ve önizlemeler sıfırlanır. {persistent?'Favoriler cihazında kalır.':'Favoriler şu an kaydedilemiyor.'}</Text>
    <Pressable accessibilityRole="button" style={s.link} onPress={trial}><Text style={s.lilac}>Fotoğrafsız dene   →</Text></Pressable>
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
  title:{fontSize:36,letterSpacing:-1,lineHeight:41,color:'#fff',fontWeight:'800'},copy:{fontSize:15,lineHeight:22,color:'#cec6dc'},
  button:{padding:18,backgroundColor:'#c6abff',borderRadius:18},action:{textAlign:'center',fontSize:16,fontWeight:'800',color:'#181227'},
  name:{color:'white',fontSize:18,fontWeight:'700'},lilac:{color:'#c6abff',fontWeight:'700'},
  link:{minHeight:44,alignItems:'center',justifyContent:'center'},heart:{width:48,height:48,alignItems:'center',justifyContent:'center',backgroundColor:'#302047',borderRadius:24},
  row:{flexDirection:'row',padding:18,alignItems:'center',justifyContent:'space-between',gap:10,backgroundColor:'#201a2d',borderRadius:20},
  panel:{backgroundColor:'#302047',borderRadius:24,padding:22,gap:12}
});
