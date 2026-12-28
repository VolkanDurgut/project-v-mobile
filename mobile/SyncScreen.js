import React,{useState,useEffect,useRef} from 'react';
import {ScrollView,View,Text,TextInput,StyleSheet,AppState} from 'react-native';
const {connect}=require('./sync');
const {templates,ready}=require('./studio');
const labels={queued:'Sýrada',running:'Ýþleniyor',awaiting_approval:'Onay bekliyor',completed:'Tamamlandý',failed:'Baþarýsýz',cancelled:'Ýptal edildi',expired:'Onay süresi doldu',uncertain:'Ýnceleme gerekiyor'};
const active=j=>['queued','running','awaiting_approval'].includes(j.status);
export default function SyncScreen({setOffers,setTeam,setPicks,client,setClient,draft,Button,go}){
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
      setOffers(Array.isArray(next.offers)?next.offers:[])
      next.teamCount=items.length
      update(next);warn('');
      if(!client){setClient(api);type('');}
    }catch(e){
      warn(({CODE:'Baðlantý kodunu kontrol et.',401:'Oturum geçersiz. Yeni kodla baðlan.',422:'Teklif geçersiz. Sunucudan yenile.',429:'Ýstek sýnýrýna ulaþýldý. Bir dakika bekle.',409:'Ýþin durumu deðiþti. Yenile.'})[e.message]||'Baðlantý kesildi. Son durum doðrulanamadý. Yenile veya ayný isteði tekrar dene.');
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
    <Text style={s.copy}>Bu bakiye çevrimdýþý demodan ayrýdýr. Yalnýzca þablon numarasý ve kombin sayýsýna göre örnek kayýtlar gönderilir. Fotoðraflarýn cihazda kalýr.</Text>
    {!client&&<>
      <Text style={s.copy}>Yalnýzca güvendiðin özel aðda kullan. HTTP baðlantýsý þifrelenmez. Bilgisayardaki geçici kodu gir ve kimseyle paylaþma.</Text>
      <TextInput style={s.input} accessibilityLabel="Geçici baðlantý kodu" placeholder="IP:port:oturum kodu" placeholderTextColor="#ccc" autoCapitalize="none" secureTextEntry autoCorrect={false} value={code} onChangeText={type}/>
      <Button primary disabled={busy||!code.trim()} label="Baðlan" onPress={()=>load()}/>
    </>}
    {!!error&&<Text style={s.warn}>{error}</Text>}
    {client&&<>
      <Button label="Sunucudan yenile" disabled={busy} onPress={()=>load()}/>
      {data&&<>
        <View style={s.panel}>
          <Text style={s.copy}>{data.catalogSize===null?'Seçki okunamadý. Son geçerli görünüm korundu.':'Keþfet · '+data.catalogSize+' ekip seçimi'}</Text>
          <Text style={s.copy}>Yerel ekip þablonlarý · {data.teamCount}</Text>
          <Text style={s.title}>{data.wallet.available} jeton</Text>
          <Text style={s.copy}>{data.wallet.held} ayrýldý · {data.wallet.spent} kullanýldý</Text>
          {draft.custom&&!pending?<Text style={s.copy}>Ekip þablonunu Stüdyo içindeki çevrimdýþý demoda dene.</Text>:pending?<Button primary label="Ayný isteði tekrar dene" disabled={busy} onPress={()=>load(api=>api.submit())}/>:
          ready(draft)?<View style={s.panel}>
            <Text style={s.name}>{templates[draft.template][0]} · {draft.looks.length} kombin</Text>
            <Text style={s.copy}>Sunucu teklifi · Test jetonlarý · Her iki seçenek de simülasyondur.</Text>
            {!data.offers?.length&&<Text style={s.warn}>Teklif yok. Yerel sunucuyu güncelle.</Text>}
            {data.offers?.filter(q=>q.template===draft.template&&q.count===draft.looks.length).map(q=>{
              const low=data.wallet.available<q.amount;
              const name=q.model==='Pro'?'Premium · Pro':'Ekonomik · Standard';
              return <View key={q.model}>
                <Button primary disabled={busy||!!error||!!q.reason||low||data.jobs.some(active)}
                  label={name+(q.reason?'':' · '+q.amount+' jeton ayýr')}
                  onPress={()=>load(api=>api.submit(draft.template,draft.looks.length,q))}/>
                <Text style={s.copy}>{q.reason==='portrait'?'Kombinsiz üretim desteklenmiyor.':q.reason?'Maliyet sýnýrý aþýldý.':low?(q.amount-data.wallet.available)+' jeton eksik.':'Kalan bakiye '+(data.wallet.available-q.amount)+' jeton'}</Text>
              </View>;
            })}
          </View>:<Button label="Stüdyoda seçim yap" onPress={()=>go(1)}/>}
        </View>
        <Text style={s.tag}>SON ÝÞLER</Text>
        {!data.jobs.length&&<Text style={s.copy}>Henüz iþ yok.</Text>}
        {data.jobs.map(j=><View key={j.id} style={s.panel}>
          <Text style={s.name}>{templates[j.template][0]}{j.model?' · '+j.model+' · '+j.amount+' jeton':null}</Text>
          <Text style={s.copy}>{labels[j.status]} · {j.frames.length}/{Math.max(1,j.looks.length)} örnek kare</Text>
          {j.status==='awaiting_approval'&&<>
            <Text style={s.copy}>Onay sonu {new Date(j.approvalUntil).toLocaleTimeString()} · Yalnýzca simülasyon</Text>
            <Button primary disabled={busy||!!error} label={'Teslimi onayla · '+(j.amount??40)+' jeton'} onPress={()=>load(api=>api.decide(j.id,'approve'))}/>
          </>}
          {active(j)&&<Button disabled={busy||!!error} label="Ýptal et" onPress={()=>load(api=>api.decide(j.id,'cancel'))}/>}
        </View>)}
        <Text style={s.tag}>SON 20 HAREKET</Text>
        {data.wallet.history.slice(-20).reverse().map(e=><Text key={e.job+e.kind} style={s.copy}>{new Date(e.created).toLocaleString()} · {({hold:'Ayrýldý',charge:'Teslim',refund:'Ýade'})[e.kind]} · {e.amount}</Text>)}
      </>}
      <Button disabled={busy} label="Baðlantýyý kes" onPress={()=>{setClient(null);setOffers([]);setPicks([]);setTeam([]);update(null);warn('');}}/>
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
