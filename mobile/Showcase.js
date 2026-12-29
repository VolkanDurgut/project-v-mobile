import React,{useState} from 'react';
import {View,Pressable,Text,Image,ScrollView,StyleSheet,Modal,useWindowDimensions} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
const {templates}=require('./studio');
const pics=[require('./clips/look0.jpg'),require('./clips/look1.jpg'),require('./clips/weekly2.jpg'),require('./clips/luxury0.jpg'),require('./clips/portrait.jpg'),require('./clips/weekly3.jpg')];
const accent='#c6abff', ink='#0d0a13';
function Tap({children,onPress,style,label}){
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({pressed})=>[style,{opacity:pressed?0.65:1}]}>{children}</Pressable>;
}
function Mark(){return <Text style={{color:accent,fontStyle:'italic',fontWeight:'900',fontSize:24,letterSpacing:-1}}>Project V</Text>;}
function CTA({title,run}){return <Tap onPress={run} style={s.cta}><Text style={s.dark}>{title}</Text></Tap>;}
export function Intro({go,trial,Player,demos}){
  const [step,set]=useState(0);
  const [id,title,copy]=[[0,'Bir selfie. Senin tarzın.','Bir selfie seç, kombinlerini sırala.'],[2,'Bir hafta, beş görünüm','Favori kombinlerini tek bir akışta keşfet.'],[3,'Podyum senin','Hazır çizimlerle dene. Gerçek video üretimi kapalı.']][step];
  return <View style={{flex:1}}>
    <View style={{flex:1,backgroundColor:ink}}><Player key={id} uri={demos[id]} feed/></View>
    <Tap style={{position:'absolute',right:14,top:10,...s.pill}} onPress={()=>go(0)}><Text style={s.txt}>Atla</Text></Tap>
    <View style={{padding:18,gap:10}}>
      <View style={[s.row,{justifyContent:'center'}]}>{[0,1,2].map(i=><View key={i} style={{width:i===step?20:6,height:6,borderRadius:5,backgroundColor:i===step?accent:'#443a55'}}/>)}</View>
      <Text style={[s.h,{textAlign:'center',fontSize:22}]}>{title}</Text><Text style={s.sub}>{copy}</Text>
      <CTA title="Devam Et" run={()=>step===2?go(0):set(step+1)}/>
      <Tap onPress={trial}><Text style={s.sub}>Fotoğrafsız dene · Demo</Text></Tap>
    </View>
  </View>;
}
export function Dock({page,go,disabled}){
  return <View style={s.dock}>{[[0,'▧','Şablonlar'],[8,'▷','Akış'],[1,'＋','Oluştur'],[6,'▱','Geçmiş'],[9,'✧','Araçlar']].map(([id,icon,title])=>{
    const active=id===page||(id===6&&[2,5].includes(page));
    return <Pressable key={id} disabled={disabled} accessibilityRole="tab" accessibilityState={{selected:active}} onPress={()=>go(id)}
      style={[s.tab,active&&{backgroundColor:'#49385e'},id===1&&{backgroundColor:accent,marginTop:-13,borderWidth:3,borderColor:ink}]}>
      <Text style={{fontSize:21,color:id===1?ink:'white'}}>{icon}</Text><Text numberOfLines={1} adjustsFontSizeToFit style={{fontSize:11,color:id===1?ink:'white'}}>{title}</Text>
    </Pressable>;
  })}</View>;
}
export function Header({go,balance}){
  return <View style={[s.row,{justifyContent:'space-between',paddingHorizontal:12,minHeight:52}]}>
    <Tap label="Demo jetonları" onPress={()=>go(4)} style={[s.pill,{backgroundColor:accent}]}><Text style={s.dark}>✦ {balance}</Text></Tap>
    <Mark/>
    <View style={s.row}><Tap label="Favoriler" onPress={()=>go(2)}><Text style={s.h}>♡</Text></Tap>
    <Tap label="Profil ve ayarlar" onPress={()=>go(3)} style={s.pill}><Text style={s.txt}>⚙</Text></Tap></View>
  </View>;
}
export function Shelves({open,search,go,team,client,local,picks,trial}){
  const {width}=useWindowDimensions();
  const w=Math.min(235,width*.395);
  const top=[...new Set([...picks,0,2,3,1,6])];
  const [tag,set]=useState(0);
  const [expanded,expand]=useState(null);
  const groups=[['Haftanın Trendleri',top],['Reels',[6,0,1,2]],['GRWM',[5,2,1]],['Podyum',[3,7]],['Portre',[4]]];
  function card(id,wide=false){
    const [title,min,,seconds]=templates[id];
    return <Tap key={id} label={title} onPress={()=>open(id)} style={[s.card,{width:wide?width-24:w,height:wide?width*.94:w*1.58}]}>
      <Image source={pics[[0,1,2,3,4,5,1,3][id]]} style={[StyleSheet.absoluteFillObject,{width:'100%',height:'100%'}]} resizeMode="cover"/>
      <View style={s.caption}><Text style={s.txt}>{title}</Text><Text style={s.small}>{1+min}+ fotoğraf · {seconds} sn</Text></View>
    </Tap>;
  }
  return <ScrollView contentContainerStyle={{paddingBottom:32,gap:16}} showsVerticalScrollIndicator={false}>
    <Tap label="Haftanın stili" onPress={()=>open(2)} style={{height:Math.min(width*.52,265),flexDirection:'row',overflow:'hidden'}}>
      {[1,2,5].map(i=><Image key={i} source={pics[i]} style={{flex:1,height:'100%'}}/>)}
      <View style={[s.caption,{alignItems:'center'}]}><Text style={s.h}>Haftanın stili</Text><Text style={s.txt}>Beş görünüm · Keşfet ›</Text></View>
    </Tap>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.rail}>
      <Tap label="Şablon ara" style={s.pill} onPress={search}><Text style={s.h}>⌕</Text></Tap>
      {['TÜMÜ','ARAÇLAR','FOTOĞRAFLAR','FAVORİLER'].map((t,i)=><Tap key={t} style={[s.pill,i===0&&{backgroundColor:'#3e3054'}]} onPress={()=>i===0?set(0):i===2?set(4):go(i===1?9:2)}><Text style={s.txt}>{t}</Text></Tap>)}
    </ScrollView>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.rail}>
      {groups.map(([name,ids],i)=><Tap key={name} style={{alignItems:'center',gap:5}} onPress={()=>set(i)}>
        <Image source={pics[i]} style={{width:74,height:74,borderRadius:37,borderWidth:2,borderColor:i===tag?accent:'#393345'}}/>
        <Text style={s.small}>{i?name:'Trend'}</Text></Tap>)}
    </ScrollView>
    {!!team.length&&<><Text style={[s.h,{marginLeft:12}]}>Ekipten yeni</Text><ScrollView horizontal contentContainerStyle={s.rail}>{team.map(t=><Tap key={t.id} onPress={()=>local(t)} style={[s.card,{width:w,height:w*1.58}]}><Image source={client.media(t.id,'jpg')} style={[StyleSheet.absoluteFillObject,{width:'100%',height:'100%'}]}/><View style={s.caption}><Text style={s.txt}>{t.title}</Text></View></Tap>)}</ScrollView></>}
    {groups.map(([name,ids],i)=>tag&&tag!==i?null:<View key={name} style={{gap:10}}>
      <View style={[s.row,{justifyContent:'space-between',paddingHorizontal:12}]}><Text style={s.h}>{name}</Text><Tap onPress={()=>expand(expanded===i?null:i)}><Text style={s.small}>{expanded===i?'Küçült  ‹':'Tümünü gör  ›'}</Text></Tap></View>
       {expanded===i?<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:10}}>{ids.map(id=>card(id,ids.length===1))}</View>:
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.rail}>{ids.map(id=>card(id,ids.length===1))}</ScrollView>}
      {i===0&&<View style={{marginHorizontal:12,gap:12}}><Text style={s.h}>Outfit Spin</Text>{card(0,true)}<CTA title="Fotoğrafsız dene" run={trial}/></View>}
    </View>)}
  </ScrollView>;
}
export function Tools({go,open,trial}){
  return <ScrollView contentContainerStyle={{padding:12,gap:14}}>
    <Text style={s.h}>Araçlar</Text>
    {[[0,'Kombin geçişi',()=>open(0)],[4,'Flaş portre',()=>open(4)],[2,'Haftalık kombinler',()=>open(2)],[3,'Fotoğrafsız prova',trial],[5,'Yerel ekip kataloğu',()=>go(7)]].map(([id,name,run])=>
      <Tap key={name} style={[s.card,{height:205}]} onPress={run}><Image source={pics[id]} style={[StyleSheet.absoluteFillObject,{width:'100%',height:'100%'}]}/><View style={[s.caption,s.row,{justifyContent:'space-between'}]}><Text style={s.h}>{name}</Text><Text style={s.txt}>Dene ›</Text></View></Tap>)}
  </ScrollView>;
}
export function Sheet({title,close,children}){
  return <Modal transparent animationType="slide" onRequestClose={close}>
    <View style={{flex:1,justifyContent:'flex-end',backgroundColor:'#0009'}}>
      <Pressable accessibilityLabel="Kapat" onPress={close} style={[StyleSheet.absoluteFillObject,{width:'100%',height:'100%'}]}/>
      <SafeAreaView edges={['bottom']} style={{backgroundColor:'#201a2d',borderTopLeftRadius:28,borderTopRightRadius:28,padding:20,gap:18}}>
        <Text style={[s.h,{textAlign:'center'}]}>{title}</Text>{children}<Tap onPress={close}><Text style={s.sub}>Kapat</Text></Tap>
      </SafeAreaView>
    </View>
  </Modal>;
}
const s=StyleSheet.create({
 row:{flexDirection:'row',alignItems:'center',gap:10},rail:{paddingHorizontal:12,gap:10,alignItems:'center'},
 txt:{color:'white',fontSize:13,fontWeight:'700'},small:{color:'#e5ddf1',fontSize:12},sub:{color:'#d7c9ed',textAlign:'center',fontSize:14,lineHeight:21},
 h:{color:'white',fontWeight:'700',fontSize:19},dark:{color:ink,fontSize:15,fontWeight:'800'},
 pill:{minHeight:34,borderRadius:24,paddingHorizontal:11,justifyContent:'center',backgroundColor:'#251e32'},
 cta:{borderRadius:32,minHeight:50,backgroundColor:accent,alignItems:'center',justifyContent:'center'},
 dock:{flexDirection:'row',borderRadius:36,padding:4,marginHorizontal:9,marginBottom:5,marginTop:8,backgroundColor:'#251f31',borderWidth:1,borderColor:'#473c57'},
 tab:{flex:1,alignItems:'center',justifyContent:'center',minHeight:54,borderRadius:30},
 card:{borderRadius:13,overflow:'hidden',backgroundColor:'#241c33'},caption:{position:'absolute',bottom:0,left:0,right:0,padding:10,gap:4,backgroundColor:'#100b1cc9'}
});
