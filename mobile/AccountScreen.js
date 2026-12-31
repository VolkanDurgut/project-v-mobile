const theme=require('./theme');
import EmptyState from './EmptyState';
import React,{useState} from 'react';
import {Alert,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
const {packs,confirmPack}=require('./account');
const {price}=require('./demo');
export default function Account({teamMode=false,page,session,send,go,Preview}){
  const [index,select]=useState(0);
  const [opened,open]=useState(null);
  const {balance,history=[],productions=[]}=session;
  const [baseline,setBaseline]=useState({count:history.length});
  const pack=packs[index];
  const added=history.length===baseline.count+1&&history[0]?.label==='Demo paketi'
    &&history[0].delta===pack.tokens&&history[0].balance===balance;
  function add(){
    confirmPack(Alert.alert,index,history.length,send)
  }
  return <ScrollView contentContainerStyle={s.page}>
    <Pressable accessibilityRole="button" onPress={()=>go(3)} style={s.back}><Text style={s.accent}>‹   Profil</Text></Pressable>
    <Text style={s.title}>{['Jeton mağazası','İşlem geçmişi','Üretimlerim'][page-4]}</Text>
    {page!==4&&<Text style={s.accent}>DEMO    /    {balance} jeton</Text>}
    {page===4&&<>
      <View style={theme.wallet}>
        <Text style={theme.eyebrow}>ÜCRETSİZ DEMO</Text>
        <Text style={s.name}>Bakiyen · {balance} jeton</Text>
        <Text style={s.body}>Ödeme alınmaz. TL tutarları örnektir. Jetonlar bu cihazda saklanır.</Text>
      </View>
      <Text style={theme.eyebrow}>PAKET SEÇ</Text>
      {packs.map(({tokens,tl},i)=><Pressable accessibilityRole="radio" accessibilityState={{checked:index===i}}
        key={tokens} onPress={()=>{setBaseline({count:history.length});select(i)}} style={({pressed})=>[s.card,index===i&&s.selected,pressed&&{opacity:.8}]}>
        <View style={[s.row,{alignItems:'center',flexWrap:'wrap'}]}>
          <View style={{flexDirection:'row',alignItems:'center',gap:9}}>
            <View style={[s.radio,index===i&&{borderColor:theme.accent}]}>{index===i&&<View style={s.dot}/>}</View>
            <Text style={s.name}>{tokens} jeton</Text>
          </View>
          <Text style={s.accent}>{tokens/price} deneme</Text>
        </View>
        <Text style={s.example}>Örnek fiyat · {tl} TL · Deneme başına {(tl*price/tokens).toFixed(2).replace('.',',')} TL</Text>
      </Pressable>)}
      <Text accessibilityLiveRegion="polite" style={s.total}>{added
        ? pack.tokens+' jeton eklendi · Bakiyen '+balance+' jeton'
        : 'Eklendiğinde bakiye · '+(balance+pack.tokens)+' jeton'}</Text>
      <Pressable accessibilityRole="button" style={s.action} onPress={add}><Text style={s.dark}>{pack.tokens} jetonu ücretsiz ekle</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={()=>go(5)} style={s.back}><Text style={s.accent}>İşlem geçmişini aç   →</Text></Pressable>
    </>}
    {page===5&&<>
      <Text style={s.body}>Bu cihaz · En yeni işlem üstte. Jetonlar başlarken ayrılır. Teslimde tekrar düşülmez.</Text>
      {!history.length&&<EmptyState title="Henüz işlem yok">Kullandığın deneme jetonlarını ve iadeleri burada görebilirsin.</EmptyState>}
      {history.map(({label,title,delta,balance},i)=><View key={history.length-i} style={s.card}>
        <View style={s.row}><Text style={s.name}>{label}</Text><Text style={s.accent}>{delta>0?'+':''}{delta}</Text></View>
        <Text style={s.body}>{title?title+' · ':''}Kalan {balance} jeton</Text>
      </View>)}
      <Text style={s.body}>Başlangıç bakiyesi · 100 jeton</Text>
    </>}
    {page===6&&<>
      {teamMode&&<Pressable accessibilityRole="button" onPress={()=>go(7)} style={s.back}><Text style={s.accent}>Sunucu videolarımı aç →</Text></Pressable>}
      <Text style={s.body}>Son 10 denemenin bilgileri cihazda kalır. Fotoğraf sırası yalnızca aynı oturumda izlenebilir.</Text>
      {!productions.length&&<EmptyState title="Henüz üretimin yok">Stüdyoda ilk denemeni tamamla. Onayladığın fotoğraf sırası burada görünür.</EmptyState>}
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
  title:theme.title,accent:{fontSize:15,fontWeight:'700',color:'#c6abff'},
  body:theme.body,name:{color:'white',fontSize:18,fontWeight:'700',flexShrink:1},
  card:theme.card,
  radio:{width:20,height:20,borderRadius:10,borderWidth:2,borderColor:'#968ba9',alignItems:'center',justifyContent:'center'},
  dot:{width:10,height:10,borderRadius:5,backgroundColor:theme.accent},
  example:{fontSize:13,lineHeight:19,color:'#d3c9e3'},
  total:{textAlign:'center',color:'white',fontSize:16,fontWeight:'700',fontVariant:['tabular-nums']},
  selected:{backgroundColor:'#392260',borderColor:'#c6abff'},row:{flexDirection:'row',justifyContent:'space-between',gap:10},
  action:theme.primary,dark:theme.label
});
