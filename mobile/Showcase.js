const theme=require('./theme');
import React,{useState} from 'react';
import {View,Pressable,Text,Image,ScrollView,StyleSheet,Modal,useWindowDimensions} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
const {templates}=require('./studio');
const pics=require('./covers');
const {accent,ink}=theme;
function Tap({children,onPress,style,label,selected}){
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={selected===undefined?undefined:{selected}} onPress={onPress} style={({pressed})=>[style,{opacity:pressed?0.65:1}]}>{children}</Pressable>;
}
function Mark(){
  return <View accessible accessibilityLabel="Project V" style={{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:5,marginHorizontal:5}}>
    <Image source={require('./brand/small.png')} style={{width:24,height:24}}/>
    <Text numberOfLines={1} adjustsFontSizeToFit style={{flexShrink:1,color:'#eee4ff',fontWeight:'800',fontSize:16,letterSpacing:1.4}}>PROJECT V</Text>
  </View>;
}
function CTA({title,run}){return <Tap onPress={run} style={s.cta}><Text style={s.dark}>{title}</Text></Tap>;}
const examples=[0,2,3];
export function Intro({go,trial,Player,demos}){
  const {height,width}=useWindowDimensions();
  const [id,select]=useState(0);
  const [loaded,setLoaded]=useState(false);
  React.useEffect(()=>{
    if(loaded)return;
    const timeout=setTimeout(()=>setLoaded(true),3500);
    return ()=>clearTimeout(timeout);
  },[id,loaded]);
  const compact=height<720;
  const [title,,,seconds]=templates[id];
  return <ScrollView contentContainerStyle={{flexGrow:1,backgroundColor:ink}}>
    <View style={{width:'100%',maxWidth:520,alignSelf:'center',flexGrow:1,paddingHorizontal:16,paddingVertical:8,gap:compact?8:12}}>
      <View style={[s.row,{alignSelf:'center',width:Math.min(width-32,340),minHeight:40}]}>
        <Mark/>
        <Text style={[theme.eyebrow,{letterSpacing:0.6}]}>ÜCRETSİZ DEMO</Text>
      </View>
      <View style={{flexBasis:200,flexGrow:1,maxHeight:590,overflow:'hidden',borderRadius:24,backgroundColor:'#191326'}}>
        <Player key={id} uri={demos[id]} feed onFirstFrameRender={()=>setLoaded(true)} onUnavailable={()=>setLoaded(true)}/>
        {!loaded&&<Image pointerEvents="none" source={pics[id]} resizeMode="contain"
          style={[StyleSheet.absoluteFillObject,{width:'100%',height:'100%',backgroundColor:'#191326'}]}/>}
      </View>
      <View style={[s.row,{gap:6}]}>
        <View style={{flex:1}}>
          <Text style={s.txt}>{title}</Text>
          <Text style={s.small}>Örnek klip · {seconds} sn</Text>
        </View>
        {examples.map(next=><Tap key={next} label={templates[next][0]+' örneğini izle'} selected={id===next}
          onPress={()=>{if(next!==id){setLoaded(false);select(next);}}}
          style={{width:44,height:50,alignItems:'center',justifyContent:'center',borderRadius:13,
            borderWidth:2,borderColor:id===next?accent:'transparent',backgroundColor:'#241c33'}}>
          <Image source={pics[next]} resizeMode="contain" style={{width:34,height:40,borderRadius:5}}/>
        </Tap>)}
      </View>
      <Text style={[theme.title,{textAlign:'center',fontSize:compact?22:26,lineHeight:32}]}>Bir selfie. Senin tarzın.</Text>
      <Text style={s.sub}>Bir şablon seç, kombinlerini sırala ve önizle. Bu demoda kişisel video üretilmez.</Text>
      <CTA title="Şablonları keşfet  →" run={()=>go(0)}/>
      <Tap label="Outfit Spin’i fotoğrafsız dene" onPress={()=>{go(0);trial();}}
        style={{minHeight:44,justifyContent:'center',alignItems:'center'}}>
        <Text style={[s.txt,{color:accent,fontSize:15}]}>Outfit Spin’i fotoğrafsız dene</Text>
      </Tap>
    </View>
  </ScrollView>;
}
function TabIcon({id,color}){
  const stroke={borderColor:color,borderWidth:1.8}
  const bar={position:'absolute',width:17,height:2,borderRadius:1,backgroundColor:color}
  if(id===0)return <View style={{width:20,height:20,flexDirection:'row',flexWrap:'wrap',gap:3}}>
    {[0,1,2,3].map(i=><View key={i} style={[stroke,{width:8,height:8,borderRadius:2}]}/>)}
  </View>
  if(id===8)return <View style={[s.icon,stroke,{borderRadius:7}]}>
    <View style={{marginLeft:2,borderLeftWidth:8,borderTopWidth:5,borderBottomWidth:5,borderColor:'transparent',borderLeftColor:color}}/>
  </View>
  if(id===6)return <View style={[s.icon,stroke,{borderRadius:11}]}>
    <View style={{width:6,height:7,marginTop:-4,marginLeft:4,borderLeftWidth:2,borderBottomWidth:2,borderColor:color}}/>
  </View>
  if(id===9)return <View style={[s.icon,{gap:6}]}>
    {[2,10].map(left=><View key={left} style={{width:20,height:2,backgroundColor:color}}>
      <View style={{position:'absolute',left,top:-2,width:6,height:6,borderRadius:3,backgroundColor:color}}/>
    </View>)}
  </View>
  return <View style={s.icon}><View style={bar}/><View style={[bar,{transform:[{rotate:'90deg'}]}]}/></View>
}
export function Dock({page,go,disabled}){
  return <View style={s.dock}>{[[0,'Şablonlar'],[8,'Akış'],[1,'Oluştur'],[6,'Geçmiş'],[9,'Araçlar']].map(([id,title])=>{
    const active=id===page||(id===6&&[2,5].includes(page));
    const color=id===1?ink:active?accent:'#c5bbd5'
    return <Pressable key={id} disabled={disabled} accessibilityRole="tab" accessibilityLabel={title} accessibilityState={{selected:active,disabled:!!disabled}} onPress={()=>go(id)}
      style={({pressed})=>[s.tab,active&&{backgroundColor:'#37294d'},id===1&&{backgroundColor:accent},pressed&&{opacity:.72}]}>
      <TabIcon id={id} color={color}/>
      <Text numberOfLines={1} adjustsFontSizeToFit style={{fontWeight:active||id===1?'800':'600',fontSize:11,color}}>{title}</Text>
    </Pressable>;
  })}</View>;
}
export function Header({go,balance}){
  return <View style={[s.row,{justifyContent:'space-between',paddingHorizontal:12,minHeight:52}]}>
    <Tap label="Demo jetonları" onPress={()=>go(4)} style={[s.pill,{backgroundColor:accent}]}><Text style={s.dark}>✦ {balance}</Text></Tap>
    <Mark/>
    <View style={s.row}><Tap label="Favoriler" style={s.round} onPress={()=>go(2)}><Text style={s.h}>♡</Text></Tap>
    <Tap label="Profil ve ayarlar" onPress={()=>go(3)} style={s.round}><Text style={[s.h,{color:accent}]}>⚙︎</Text></Tap></View>
  </View>;
}
export function Shelves({matches=[],memory={},open,search,go,team,client,local,picks,trial,tag,set,favorites,toggle,demos,videos={}}){
  const {width}=useWindowDimensions();
  const w=Math.min(235,Math.floor((width-34)/2));
  const readyOnly=tag==="ready"&&matches.length>0;
  if(tag==="ready"&&!readyOnly)tag=null;
  const top=[...new Set([...picks,0,2,3,1,6])];

  const [expanded,setExpanded]=useState(memory.expanded??null);
  function expand(value){memory.expanded=value;setExpanded(value)}
  const remember=require('./scrollMemory');
  const groups=[['Haftanın Trendleri',top],['Reels',[6,0,1,2]],['GRWM',[5,2,1]],['Podyum',[3,7]],['Portre',[4]]];
  function card(id,wide=false){
    const [title,min,max,seconds]=templates[id];
    const saved=favorites.includes(id);
    const kind=require('./catalog').previewLabel(id,demos,videos);
    const size=wide?width-24:w;
    const inputs=min===0?'Selfie · Kombin isteğe bağlı':(min===max?min:min+'–'+max)+' kombin';
    return <View key={id} style={{width:size}}>
      <Tap label={title+' · '+inputs+' · '+seconds+' saniye · '+kind} onPress={()=>open(id)}>
        <View style={wide?s.feature:null}>
          <View style={[s.card,{width:wide?Math.min(size*.46,210):size,aspectRatio:358/539,backgroundColor:({0:'#c6a4f8',2:'#dcf296',3:'#ebd29e'})[id]??'#21192e'}]}>
            <Image source={pics[id]} style={{width:'100%',height:'100%'}} resizeMode="contain"/>
            <View style={s.duration}><Text style={s.txt}>{(videos[id]||demos[id])?'▶  ':''}{seconds} sn</Text></View>
          </View>
          <View style={wide?{flex:1,paddingVertical:48,paddingRight:12}:null}>
            <Text style={wide?s.h:[s.txt,{marginTop:10,fontSize:16,lineHeight:21,letterSpacing:-.35}]}>{title}</Text>
            <Text style={[s.small,{marginTop:4,color:'#b8adc9'}]}>{inputs}</Text>
            <Text style={[s.small,{marginTop:4,fontWeight:'700',color:accent}]}>{kind}</Text>
            {wide&&<Text style={[s.txt,{marginTop:16}]}>İncele  ›</Text>}
          </View>
        </View>
      </Tap>
      <Tap label={title+(saved?' favorilerden çıkar':' favorilere ekle')} selected={saved} onPress={()=>toggle(id)}
        style={[s.round,{position:'absolute',right:5,top:5,backgroundColor:'#140d20cc'}]}>
        <Text style={{fontSize:22,color:saved?accent:'white'}}>{saved?'♥':'♡'}</Text>
      </Tap>
    </View>;
  }
  return <ScrollView {...remember(memory,'shelves')} contentContainerStyle={{paddingBottom:32,gap:20}} showsVerticalScrollIndicator={false}>
    {!readyOnly&&<Tap label="Haftanın stili · Weekly Outfits" onPress={()=>open(2)}
      style={[s.card,{marginHorizontal:12,flexDirection:'row',minHeight:Math.min(width*.55,270),backgroundColor:'#281c40',borderWidth:1,borderColor:'#51406a',borderRadius:24}]}>
      <View style={{flex:1,padding:16,justifyContent:'center',gap:10}}>
        <Text style={{fontSize:11,fontWeight:'800',letterSpacing:1.6,color:accent}}>V  /  SEÇKİ</Text>
        <Text style={{fontSize:width<370?22:29,letterSpacing:-1,fontWeight:'800',color:'white'}}>Haftanın stili</Text>
        <Text style={s.small}>5 kombin · 15 sn</Text>
        <View style={[s.pill,{alignSelf:'flex-start',backgroundColor:accent}]}><Text style={s.dark}>İncele  →</Text></View>
      </View>
      <View style={{width:'48%',overflow:'hidden'}}>
        {[require('./clips/weekly3.jpg'),pics[2]].map((source,n)=><Image key={n} source={source} style={{position:'absolute',width:'62%',height:'85%',top:n?'12%':'4%',left:n?'31%':'4%',borderRadius:14,transform:[{rotate:n?'9deg':'-10deg'}]}}/>)}
      </View>
    </Tap>}
    <Text style={[s.small,{marginHorizontal:14,color:'#bfb3ce'}]}>Örnek videolar çizimlerle hazırlanmıştır.</Text>
    <ScrollView {...remember(memory,'tools',true)} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.rail}>
      <Tap label="Şablon ara"  style={[s.pill,{minWidth:44,alignItems:'center'}]} onPress={search}><Text style={s.h}>⌕</Text></Tap>
      {matches.length>0&&<Tap selected={readyOnly} style={[s.pill,readyOnly&&{backgroundColor:accent}]}
        onPress={()=>set(readyOnly?null:'ready')}>
        <Text style={[s.txt,readyOnly&&{color:'#171022'}]}>Bana uygun · {matches.length}</Text>
      </Tap>}
      {['Tümü','Araçlar','Portre','Favoriler'].map((t,i)=>{
        const active=i===0?tag===null:i===2&&tag===4;
        return <Tap key={t} selected={active} style={[s.pill,active&&{backgroundColor:accent}]}
          onPress={()=>i===0?set(null):i===2?set(4):go(i===1?9:2)}>
          <Text style={[s.txt,active&&{color:ink}]}>{t}</Text>
        </Tap>;
      })}
    </ScrollView>
    <ScrollView {...remember(memory,'categories',true)} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.rail}>
      {groups.map(([name,ids],i)=><Tap key={name} selected={tag===i} style={{alignItems:'center',gap:5}} onPress={()=>set(tag===i?null:i)}>
        <View style={{width:74,height:74,borderRadius:37,overflow:'hidden',borderWidth:2,borderColor:i===tag?accent:'#393345'}}>
          <Image source={pics[[0,6,5,3,4][i]]} style={s.topImage}/>
        </View>
        <Text style={[s.small,tag===i&&{color:accent,fontWeight:'800'}]}>{i?name:'Trend'}</Text></Tap>)}
    </ScrollView>
    {readyOnly&&<View style={{gap:12}}>
      <Text style={[s.h,{marginHorizontal:12}]}>Fotoğraf sayına uygun şablonlar</Text>
      <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:10}}>
        {matches.map(id=>card(id,matches.length===1))}
      </View>
    </View>}
    {tag===null&&!!team.length&&<><Text style={[s.h,{marginLeft:12}]}>Ekipten yeni</Text><ScrollView {...remember(memory,'team',true)} horizontal contentContainerStyle={s.rail}>{team.map(t=><Tap key={t.id} onPress={()=>local(t)} style={[s.card,{width:w,height:w*1.58}]}><Image source={client.media(t.id,'jpg')} style={[StyleSheet.absoluteFillObject,{width:'100%',height:'100%'}]}/><View style={s.caption}><Text style={s.txt}>{t.title}</Text><Text style={s.small}>Ekip videosu</Text></View></Tap>)}</ScrollView></>}
    {groups.map(([name,ids],i)=>tag!==null&&tag!==i?null:<View key={name} style={{gap:10}}>
      <View style={[s.row,{justifyContent:'space-between',paddingHorizontal:12}]}><Text style={s.h}>{name}</Text><Tap style={{minHeight:44,justifyContent:'center'}} onPress={()=>expand(expanded===i?null:i)}><Text style={s.small}>{expanded===i?'Küçült  ‹':'Tümünü gör  ›'}</Text></Tap></View>
       {expanded===i?<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:10}}>{ids.map(id=>card(id,ids.length===1))}</View>:
      <ScrollView {...remember(memory,'group'+i,true)} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.rail}>{ids.map(id=>card(id,ids.length===1))}</ScrollView>}
      {i===0&&<View style={{marginHorizontal:12,gap:12}}><CTA title="Outfit Spin · Fotoğrafsız dene" run={trial}/></View>}
    </View>)}
  </ScrollView>;
}
function templateInfo(id){
  const [,min,max,seconds]=templates[id]
  const looks=min===0?'Kombin isteğe bağlı':(min===max?min:min+'–'+max)+' kombin'
  return looks+' · '+seconds+' sn'
}
export function Tools({teamMode=false,go,open,trial}){
  return <ScrollView contentContainerStyle={{padding:12,gap:14}}>
    <Text style={s.h}>Araçlar</Text>
    {[[0,'Kombin geçişi',templateInfo(0),()=>open(0)],
      [4,'Flaş portre',templateInfo(4),()=>open(4)],
      [2,'Haftalık kombinler',templateInfo(2),()=>open(2)],
      [3,'Fotoğrafsız prova','Hazır çizimlerle dene',trial],
      [5,'Yerel ekip kataloğu','Ekip sunucusuna bağlan',()=>go(7)]].filter(([id])=>teamMode||id!==5).map(([id,name,info,run])=>
      <Tap key={name} label={name+' · '+info} style={s.feature} onPress={run}>
        <Image source={pics[id]} resizeMode="contain" style={{width:'36%',maxWidth:130,aspectRatio:358/539}}/>
        <View style={{flex:1,gap:8,paddingVertical:14,paddingRight:12}}>
          <Text style={s.h}>{name}</Text>
          <Text style={s.small}>{info}</Text>
          <Text style={[s.txt,{color:accent}]}>{id===5?'Kataloğu aç':id===3?'Provayı başlat':'Şablonu incele'}  ›</Text>
        </View>
      </Tap>)}
  </ScrollView>;
}
export function Sheet({title,close,children}){
  return <Modal transparent animationType="slide" onRequestClose={close}>
    <View style={{flex:1,justifyContent:'flex-end',backgroundColor:'#0009'}}>
      <Pressable accessibilityLabel="Kapat" onPress={close} style={[StyleSheet.absoluteFillObject,{width:'100%',height:'100%'}]}/>
      <SafeAreaView edges={['bottom']} style={{maxHeight:'92%',backgroundColor:'#201a2d',borderTopLeftRadius:28,borderTopRightRadius:28,padding:20,gap:18}}>
        <Text style={[s.h,{textAlign:'center'}]}>{title}</Text><ScrollView contentContainerStyle={{gap:16}}>{children}</ScrollView><Tap style={{minHeight:44,justifyContent:'center'}} onPress={close}><Text style={s.sub}>Kapat</Text></Tap>
      </SafeAreaView>
    </View>
  </Modal>;
}
const s=StyleSheet.create({
 row:{flexDirection:'row',alignItems:'center',gap:10},rail:{paddingHorizontal:12,gap:10,alignItems:'flex-start'},
 txt:{color:'white',fontSize:13,fontWeight:'700'},small:{color:'#e5ddf1',fontSize:13,lineHeight:18},sub:{color:'#d7c9ed',textAlign:'center',fontSize:14,lineHeight:21},
 h:{color:'white',fontWeight:'800',fontSize:20,letterSpacing:-.45,flexShrink:1},dark:theme.label,
 round:{width:44,height:44,borderRadius:22,justifyContent:'center',alignItems:'center',backgroundColor:'#251e32'},
 feature:{flexDirection:"row",alignItems:"center",gap:14,borderRadius:19,overflow:"hidden",backgroundColor:"#241c33"},
 topImage:{position:'absolute',top:0,left:0,width:'100%',aspectRatio:358/539},
 duration:{position:'absolute',bottom:8,left:8,paddingHorizontal:9,paddingVertical:5,backgroundColor:'#140d20d9',borderRadius:16},
 pill:{minHeight:44,borderRadius:24,paddingHorizontal:11,justifyContent:'center',backgroundColor:'#251e32'},
 cta:theme.primary,
 icon:{width:21,height:21,alignItems:'center',justifyContent:'center'},
 dock:{flexDirection:'row',borderRadius:25,padding:4,marginHorizontal:6,marginBottom:5,marginTop:8,backgroundColor:'#1d1729',borderWidth:1,borderColor:'#473c57'},
 tab:{flex:1,alignItems:'center',justifyContent:'center',minHeight:56,borderRadius:20,gap:5},
 card:{borderRadius:19,overflow:'hidden',backgroundColor:'#241c33'},caption:{position:'absolute',bottom:0,left:0,right:0,padding:10,gap:4,backgroundColor:'#100b1cc9'}
});
