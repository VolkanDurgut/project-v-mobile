import React,{useState,useEffect,useRef} from 'react';
import {ScrollView,View,Text,TextInput,StyleSheet,AppState} from 'react-native';
const {connect}=require('./sync');
const {templates,ready}=require('./studio');
const labels={motion:'Örnek video teslim bekliyor',queued:'Sırada',running:'İşleniyor',awaiting_approval:'Onay bekliyor',completed:'Tamamlandı',failed:'Başarısız',cancelled:'İptal edildi',expired:'Onay süresi doldu',uncertain:'İnceleme gerekiyor'};
const active=j=>['queued','running','motion','awaiting_approval'].includes(j.status);
export default function SyncScreen({useTeam,OutfitDemoActions,Player,setOffers,setTeam,setPicks,client,setClient,draft,Button,go}){
  const [code,type]=useState(''),[data,update]=useState(null),[error,warn]=useState(''),[busy,lock]=useState(false);
  const [playing,play]=useState(null),[seen,mark]=useState(null);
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
      next.team=items
      play(prev=>prev?.teamId&&!items.some(t=>t.id===prev.teamId)?null:prev)
      update(next);warn('');
      if(!client){setClient(api);type('');}
    }catch(e){
      play(prev=>prev?.teamId?null:prev);
      warn(({CODE:'Bağlantı kodunu kontrol et.',401:'Oturum geçersiz. Yeni kodla bağlan.',422:'Teklif geçersiz. Sunucudan yenile.',429:'İstek sınırına ulaşıldı. Bir dakika bekle.',409:'İşin durumu değişti. Yenile.'})[e.message]||'Bağlantı kesildi. Son durum doğrulanamadı. Sunucudan yenile.');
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
  const ongoing=data?.jobs.filter(active)??[];
  const jobCard=j=><View key={j.id} style={s.panel}>
          <Text style={s.name}>{templates[j.template][0]}{j.model?' · '+j.model+' · '+j.amount+' jeton':null}</Text>
          <Text style={s.copy}>{labels[j.status]} · {j.frames.length}/{Math.max(1,j.looks.length)} örnek kare</Text>
          {j.hasVideo&&<>
            <Text style={s.copy}>Hazır çizim klibi · Kişisel fotoğraf içermez.</Text>
            {playing?.id===j.id?<Player compact uri={playing.source} onFirstFrameRender={()=>mark(j.id)}/>:
              <Button label="Örnek videoyu izle" onPress={()=>{mark(null);play({id:j.id,source:client.video(j.id)});}}/>}
            {j.status==='completed'&&playing?.id===j.id&&j.template===0&&j.model==='Standard'&&j.looks.length===2&&
              <OutfitDemoActions/>}
            {j.status==='motion'&&<Button primary disabled={busy||!!error||seen!==j.id||playing?.id!==j.id}
              label={'İzledim · Teslimi onayla · '+j.amount+' test jetonu'} onPress={()=>load(api=>api.decide(j.id,'receipt'))}/>}
          </>}
          {j.status==='awaiting_approval'&&<>
            <Text style={s.copy}>Onay sonu {new Date(j.approvalUntil).toLocaleTimeString()} · Yalnızca simülasyon</Text>
            {j.template===0&&j.looks.length===2&&j.model==='Standard'?
              <Button primary disabled={busy||!!error} label="Örnek videoyu hazırla" onPress={()=>load(api=>api.decide(j.id,'prepare'))}/>:
            <Button primary disabled={busy||!!error} label={'Teslimi onayla · '+(j.amount??40)+' jeton'} onPress={()=>load(api=>api.decide(j.id,'approve'))}/>}
          </>}
          {active(j)&&<Button disabled={busy||!!error} label="İptal et" onPress={()=>load(api=>api.decide(j.id,'cancel'))}/>}
        </View>;
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.page}>
    <Text style={s.tag}>V    /    YEREL TEST</Text>
    <Text style={s.title}>Sunucu demosu</Text>
    <Text style={s.copy}>Bu bakiye çevrimdışı demodan ayrıdır. Yalnızca şablon numarası ve kombin sayısına göre örnek kayıtlar gönderilir. Fotoğrafların cihazda kalır.</Text>
    {!client&&<>
      <Text style={s.copy}>Yalnızca güvendiğin özel ağda kullan. HTTP bağlantısı şifrelenmez. Bilgisayardaki geçici kodu gir ve kimseyle paylaşma.</Text>
      <Text style={s.copy}>Yarım kalan işin varsa aynı demo sunucusunun geçerli koduyla yeniden bağlan. Kod telefona kaydedilmez.</Text>
      <TextInput style={s.input} accessibilityLabel="Geçici bağlantı kodu" placeholder="IP:port:oturum kodu" placeholderTextColor="#ccc" autoCapitalize="none" secureTextEntry autoCorrect={false} value={code} onChangeText={type}/>
      <Button primary disabled={busy||!code.trim()} label="Bağlan" onPress={()=>load()}/>
    </>}
    {!!error&&<Text style={s.warn}>{error}</Text>}
    {client&&<>
      <Button label="Sunucudan yenile" disabled={busy} onPress={()=>load()}/>
      {ongoing.length>0&&<>
        <Text style={s.tag}>DEVAM EDEN İŞLER · {ongoing.length}</Text>
        <Text style={error?s.warn:s.copy}>{error?'Son bilinen durum · İşlemleri yenilemeden onaylayamazsın.':'Mevcut işler sunucudan alındı. Takip için ek jeton ayrılmaz.'}</Text>
        {ongoing.map(jobCard)}
      </>}
      {data&&<>
        <View style={s.panel}>
          <Text style={s.name}>Ekip şablonları · {data.team.length}</Text>
          {!data.team.length&&<Text style={s.copy}>Ekip panelinde bir taslağı yerel yayına al ve sunucudan yenile.</Text>}
          {data.team.map(item=><View key={item.id} style={{gap:8}}>
            <Text style={s.name}>{item.title}</Text>
            <Text style={s.copy}>{item.seconds} sn · 1 selfie · {item.min===item.max?item.min:item.min+'–'+item.max} kombin · {item.tokens} deneme jetonu</Text>
            {playing?.teamId===item.id?<View style={{gap:8}}>
              <Player compact uri={playing.source}/>
              <Text style={s.copy}>Hazır ekip klibi. Stüdyoda fotoğraf sırasını deneyebilirsin. Fotoğrafların cihazda kalır.</Text>
              <Button primary disabled={busy||!!error} label="Stüdyoda kullan" onPress={()=>useTeam(item)}/>
              <Button label="Önizlemeyi kapat" onPress={()=>play(null)}/>
            </View>:<Button disabled={busy||!!error} label={'İzle · '+item.title}
              onPress={()=>{mark(null);play({teamId:item.id,source:client.media(item.id,'mp4')});}}/>}
          </View>)}
        </View>
        <View style={s.panel}>
          <Text style={s.copy}>{data.catalogSize===null?'Seçki okunamadı. Son geçerli görünüm korundu.':'Keşfet · '+data.catalogSize+' ekip seçimi'}</Text>

          {!!error&&<Text style={s.warn}>Son bilinen bakiye · Güncel tutar doğrulanmadı.</Text>}
          <Text style={s.title}>{data.wallet.available} jeton</Text>
          <Text style={s.copy}>{data.wallet.held} ayrıldı · {data.wallet.spent} kullanıldı</Text>
          {draft.custom&&!pending?<Text style={s.copy}>Ekip şablonunu Stüdyo içindeki çevrimdışı demoda dene.</Text>:pending?<View style={s.panel}>
            <Text style={s.copy}>{error?'Gönderim sonucu belirsiz. Önce sunucudan yenile.':'Son istek sunucuda görünmüyor. Aynı istek numarasıyla tekrar deneyebilirsin.'}</Text>
            <Button primary label="Aynı isteği tekrar dene" disabled={busy||!!error} onPress={()=>load(api=>api.submit())}/>
          </View>:
          ready(draft)?<View style={s.panel}>
            <Text style={s.name}>{templates[draft.template][0]} · {draft.looks.length} kombin</Text>
            <Text style={s.copy}>Sunucu teklifi · Test jetonları · Her iki seçenek de simülasyondur.</Text>
            {!data.offers?.length&&<Text style={s.warn}>Teklif yok. Yerel sunucuyu güncelle.</Text>}
            {data.offers?.filter(q=>q.template===draft.template&&q.count===draft.looks.length).map(q=>{
              const low=data.wallet.available<q.amount;
              const name=q.model==='Pro'?'Premium · Pro':'Ekonomik · Standard';
              return <View key={q.model}>
                <Button primary disabled={busy||!!error||!!q.reason||low||data.jobs.some(active)}
                  label={name+(q.reason?'':' · '+q.amount+' jeton ayır')}
                  onPress={()=>load(api=>api.submit(draft.template,draft.looks.length,q))}/>
                <Text style={s.copy}>{q.reason==='portrait'?'Kombinsiz üretim desteklenmiyor.':q.reason?'Maliyet sınırı aşıldı.':low?(q.amount-data.wallet.available)+' jeton eksik.':'Kalan bakiye '+(data.wallet.available-q.amount)+' jeton'}</Text>
              </View>;
            })}
          </View>:<Button label="Stüdyoda seçim yap" onPress={()=>go(1)}/>}
        </View>
        <Text style={s.tag}>GEÇMİŞ · SUNUCU</Text>
        {data.jobs.length===ongoing.length&&<Text style={s.copy}>Henüz geçmiş kayıt yok.</Text>}
        {data.jobs.filter(j=>!active(j)).map(jobCard)}
        <Text style={s.tag}>SON 20 HAREKET</Text>
        {data.wallet.history.slice(-20).reverse().map(e=><Text key={e.job+e.kind} style={s.copy}>{new Date(e.created).toLocaleString()} · {({hold:'Ayrıldı',charge:'Teslim',refund:'İade'})[e.kind]} · {e.amount}</Text>)}
      </>}
      <Button disabled={busy} label="Bağlantıyı kes" onPress={()=>{play(null);mark(null);setClient(null);setOffers([]);setPicks([]);setTeam([]);update(null);warn('');}}/>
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
