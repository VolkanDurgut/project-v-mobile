import React,{useState,useEffect,useRef} from 'react';
import {ScrollView,View,Text,TextInput,StyleSheet,AppState} from 'react-native';
const {connect}=require('./sync');
const {templates,ready}=require('./studio');
const labels={queued:'Sırada',running:'İşleniyor',awaiting_approval:'Onay bekliyor',completed:'Tamamlandı',failed:'Başarısız',cancelled:'İptal edildi',expired:'Onay süresi doldu',uncertain:'İnceleme gerekiyor'};
const active=j=>['queued','running','awaiting_approval'].includes(j.status);
export default function SyncScreen({setTeam,setPicks,client,setClient,draft,Button,go}){
  const [code,type]=useState(''),[data,update]=useState(null),[error,warn]=useState(''),[busy,lock]=useState(false);
  const gate=useRef(false);
  async function load(action){
    if(gate.current)return;
    gate.current=true;lock(true);
    try{
      const api=client||connect(code);
      if(action)await action(api);
      const next=await api.sync();
      if(!Array.isArray(next.jobs)||!next.wallet)throw Error('DATA');
      try{
        const ids=require('./catalog').parseCatalog(next.catalog).ids;
        setPicks(ids);
        next.catalogSize=ids.length;
      }catch{next.catalogSize=null;}
      const items=require('./team').teamList(next.team)
      setTeam(items)
      next.teamCount=items.length
      update(next);warn('');
      if(!client){setClient(api);type('');}
    }catch(e){
      warn(({CODE:'Bağlantı kodunu kontrol et.',401:'Oturum geçersiz. Yeni kodla bağlan.',429:'İstek sınırına ulaşıldı. Bir dakika bekle.',409:'İşin durumu değişti. Yenile.'})[e.message]||'Bağlantı kesildi. Son durum doğrulanamadı. Yenile veya aynı isteği tekrar dene.');
    }finally{lock(false);gate.current=false;}
  }
  useEffect(()=>{
    if(!client)return;
    if(!data&&!error)load();
    const sub=AppState.addEventListener('change',s=>{if(s==='active')load();});
    const timer=setInterval(()=>{if(!error&&AppState.currentState==='active')load();},data?.jobs.some(active)?3000:15000);
    return ()=>{clearInterval(timer);sub.remove();};
  },[client,data,error]);
  const pending=client?.pending();
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.page}>
    <Text style={s.tag}>V    /    YEREL TEST</Text>
    <Text style={s.title}>Sunucu demosu</Text>
    <Text style={s.copy}>Bu bakiye çevrimdışı demodan ayrıdır. Yalnızca şablon numarası ve kombin sayısına göre örnek kayıtlar gönderilir. Fotoğrafların cihazda kalır.</Text>
    {!client&&<>
      <Text style={s.copy}>Yalnızca güvendiğin özel ağda kullan. HTTP bağlantısı şifrelenmez. Bilgisayardaki geçici kodu gir ve kimseyle paylaşma.</Text>
      <TextInput style={s.input} accessibilityLabel="Geçici bağlantı kodu" placeholder="IP:port:oturum kodu" placeholderTextColor="#ccc" autoCapitalize="none" secureTextEntry autoCorrect={false} value={code} onChangeText={type}/>
      <Button primary disabled={busy||!code.trim()} label="Bağlan" onPress={()=>load()}/>
    </>}
    {!!error&&<Text style={s.warn}>{error}</Text>}
    {client&&<>
      <Button label="Sunucudan yenile" disabled={busy} onPress={()=>load()}/>
      {data&&<>
        <View style={s.panel}>
          <Text style={s.copy}>{data.catalogSize===null?'Seçki okunamadı. Son geçerli görünüm korundu.':'Keşfet · '+data.catalogSize+' ekip seçimi'}</Text>
          <Text style={s.copy}>Yerel ekip şablonları · {data.teamCount}</Text>
          <Text style={s.title}>{data.wallet.available} jeton</Text>
          <Text style={s.copy}>{data.wallet.held} ayrıldı · {data.wallet.spent} kullanıldı</Text>
          {draft.custom&&!pending?<Text style={s.copy}>Ekip şablonunu Stüdyo içindeki çevrimdışı demoda dene.</Text>:pending?<Button primary label="Aynı isteği tekrar dene" disabled={busy} onPress={()=>load(api=>api.submit())}/>:
          ready(draft)?<Button primary label={templates[draft.template][0]+' · 40 test jetonu ayır'} disabled={busy||!!error||data.wallet.available<40||data.jobs.some(active)}
            onPress={()=>load(api=>api.submit(draft.template,draft.looks.length))}/>:<Button label="Stüdyoda seçim yap" onPress={()=>go(1)}/>}
        </View>
        <Text style={s.tag}>SON İŞLER</Text>
        {!data.jobs.length&&<Text style={s.copy}>Henüz iş yok.</Text>}
        {data.jobs.map(j=><View key={j.id} style={s.panel}>
          <Text style={s.name}>{templates[j.template][0]}</Text>
          <Text style={s.copy}>{labels[j.status]} · {j.frames.length}/{Math.max(1,j.looks.length)} örnek kare</Text>
          {j.status==='awaiting_approval'&&<>
            <Text style={s.copy}>Onay sonu {new Date(j.approvalUntil).toLocaleTimeString()} · Yalnızca simülasyon</Text>
            <Button primary disabled={busy||!!error} label="Teslimi onayla · 40 jeton" onPress={()=>load(api=>api.decide(j.id,'approve'))}/>
          </>}
          {active(j)&&<Button disabled={busy||!!error} label="İptal et" onPress={()=>load(api=>api.decide(j.id,'cancel'))}/>}
        </View>)}
        <Text style={s.tag}>SON 20 HAREKET</Text>
        {data.wallet.history.slice(-20).reverse().map(e=><Text key={e.job+e.kind} style={s.copy}>{new Date(e.created).toLocaleString()} · {({hold:'Ayrıldı',charge:'Teslim',refund:'İade'})[e.kind]} · {e.amount}</Text>)}
      </>}
      <Button disabled={busy} label="Bağlantıyı kes" onPress={()=>{setClient(null);setPicks([]);setTeam([]);update(null);warn('');}}/>
    </>}
    <Button label="Profile dön" onPress={()=>go(3)}/>
  </ScrollView>;
}
const s=StyleSheet.create({
  page:{padding:20,gap:16},tag:{fontWeight:'800',letterSpacing:1,color:'#c6abff'},
  title:{fontSize:28,fontWeight:'800',color:'white'},name:{fontSize:18,fontWeight:'700',color:'white'},
  panel:{padding:16,borderRadius:20,backgroundColor:'#201a2d',gap:12},
  input:{padding:16,borderRadius:16,backgroundColor:'#292236',color:'white'},
  copy:{color:'#cec6dc',lineHeight:21},warn:{color:'#f7d392'}
});
