# Devir kaydı · 28 Aralık 2026

## Ürün kararı

Türkiye öncelikli, iOS ve Android hedefli Project V. Siyah ve mor görsel dil onaylandı. Kullanıcı örneği ücretsiz izler, selfie ve şablona uygun sayıda kombin seçer. Stüdyoda fotoğrafları kırpar ve sıralar. Deneme fiyatı gösterilir. Gerçek üretim açılırsa önce sabit görünüm onayı, ardından ücretli hareket üretimi ve hata iadesi hedefleniyor.

## Mevcut kaynaklar

- index.html uygulamanın tek çalışma dosyası. CSS ve JavaScript gömülü. Dış kaynak gerektirmez.
- scenario.js sentetik arayüz, cüzdan ve yedek testlerini içerir. test.cjs geçici Edge profilini yönetir.
- IndexedDB project-v-local-06 / data. v6 şablonları, wallet08 deneme defterini, margin09 fiyat ayarlarını, trends10 trendleri, wardrobe11 kişisel kayıtları tutar.
- Yedek biçimi 1, üst sınır 120 MB. Fiyat onayları geri yükleme sonrası yenilenir.
- pilot.cjs önceki bağımsız iki kombin sunucu denemesidir. API simülasyonu için node pilot-test.cjs kullanılır. V2.0 ile ana uygulamaya yalnızca yerel demo bağlandı. Gerçek servis doğrulanmadı.

## MIU incelemesi

30 kullanıcı ekran görüntüsünden gözlenenler aşağıdadır. Görseller ve marka materyalleri depoya alınmadı.

- Onboarding içinde tek selfie ve dört kombin örneği, farklı görünüm ve çift kişili sahneler bulunuyor. Her şablonun giriş sayısı aynı değil.
- Ana ekranda öne çıkan içerik, kategoriler, yatay koleksiyonlar ve kayıt simgeleri var. Şablonlar, akış, oluşturma, geçmiş ve araçlar ayrılmış.
- Bir üretim ekranında 480p, 720p ve 1080p ile selfie ve giyim girişleri, 30 jetonluk işlem görünüyor. Bu sayı bütün ürünlere genellenmemeli.
- Kıyafet referanslarında başka yüzlerin kadraj dışında kalması ve kişinin kendi tam boy fotoğrafının kabulü özellikle anlatılıyor. Kamera, galeri ve dosya seçenekleri var.
- Haftalık ve yıllık paketler ile indirim ekranı gözlendi. Model sağlayıcısı ve gerçek maliyet bu görüntülerden doğrulanamaz.

V1.3 değişiklikleri çekim rehberi ve üç çıktı çözünürlüğü. V1.2 akışı, mor marka dili ve ücretsiz kullanım korundu.

## Öncelikler

1. Görev 024 tamamlandı. Kampanya sahibinin izni olmadan paylaşım yapılmayacak.
2. İki kombinli yerel pilot. Gerçek iOS ve Android cihazlarda dosya seçme ve klip oynatma testi.
3. Görev 025. Bütçe izni sonrası iki kombinle FASHN Product to Model ve Try-On Max deneyi, sonra iki kare arası hareket testi. Model başarısı ve maliyeti ölçülmedi.
4. Görev 026. Mobil istemci, kimlik doğrulama, güvenli sunucu ve mağaza ödeme doğrulaması. Demo defteri gerçek para için kullanılmaz.

## Devam kuralı

Önce git status ve son commit kontrol edilir. Her anlamlı teslimde bu kayıt, test sonuçları ve sıradaki adım güncellenir. Gerçek kullanıcı fotoğrafları, API anahtarları ve kişisel yedekler Git dışındadır.
V1.3 doğrulaması 28.12.2026. Edge 390 × 844 penceresinde node test.cjs --app başarılı. Üç tuval boyutu ve 720p dosyanın yeniden oynatılması doğrulandı. node pilot-test.cjs başarılı. Gerçek telefon testi bekliyor.

## V1.4 · Görev 024 · 28 Aralık 2026

Yönetim → İçerik üreticisi → Kampanya denemesi. V-DEMO için her numara tek ziyareti temsil eder. Tıklama, satış ve tam iadeyi aynı numarayla sırayla dene. Yeni ziyaret seçerek ikinci satış ekle. İki satış ve bir iade sonrası 100 TL ciro ve 15 TL komisyon görünür. Paket ve oran örnektir. Net kâr hesaplanmaz. Tekrarlar sayılmaz. Sekme kapanınca kayıtlar kaybolabilir ve yedeğe girmez. Gerçek bağlantı takibi, ödeme ve dış paylaşım kapalıdır.
Doğrulama 28.12.2026. node pilot-test.cjs geçti. İki zaman aşımından sonra node test.cjs --app Edge 390 × 844 testinde CHECK PASS verdi. Kampanya sırası, tekrarlar, iade, yenileme ve mevcut klip akışı geçti. Gerçek telefon testi bekliyor. Sırada şablon araması var.

## V1.5 · Keşfet araması · 28 Aralık 2026

Şablon adı, desteklenen kombin sayısı veya ikisini birlikte ara. Örneğin “flas”, “3 kombin” veya “spin 3 kombin”. Arama seçili filtre içinde çalışır. Sonuç yoksa Tümünü gör aramayı ve filtreyi sıfırlar. Arama metni proje yedeğine yazılmaz.

node test.cjs --app Edge 390 × 844 üzerinde CHECK PASS verdi. Türkçe karakterler, kombin aralığı, favoriler, sıfırlama, video dışa aktarma ve geri yükleme geçti. node pilot-test.cjs geçti. Fiziksel telefon testi bekliyor. Sırada özgün koleksiyon kartları ve kullanıcı kontrollü geçmiş var.

## V1.6 · Koleksiyonlar · 28 Aralık 2026

Keşfet ekranında önizlemenin altında kartları yana kaydır. Trendler ilk sekiz şablondan elle seçilen dört örneği gösterir. Canlı Instagram verisi kullanılmaz. Moda en az bir kombin isteyen, Portre ise kombinsiz çalışabilen şablonları gösterir. Arama ve filtreler kart sayılarını günceller. Alttaki şablon kartına dokunarak önizlemeye dön. Tümünü gör seçimi ve aramayı temizler.

Edge 390 × 844 node test.cjs --app CHECK PASS. Yatay taşma, kategori seçimi, arama, filtre, önizleme, oynatma ve yedekleme sınandı. node pilot-test.cjs geçti. Fiziksel cihaz testi bekliyor. Sırada kullanıcı kontrollü üretim geçmişi var.

## V1.7 · Klip arşivi · 28 Aralık 2026

Stüdyoda videoyu hazırla ve “Bu tarayıcıda arşive kaydet” düğmesine dokun. Arşiv sekmesinde oynat, indir, favorileri süz veya silmeyi onayla. Şablonu kullan düğmesi güncel şablonu açar. Arşivden kaynak selfie ve kombinler geri yüklenmez. Mevcut stüdyo seçimleri korunur.

Klipler görsel içerir. Aynı tarayıcı profilinden erişilebilir. Arşiv uygulamanın JSON yedeğinin dışında kalır ve gardıroptan ayrı silinir. Tarayıcı verileri temizlenirse kaybolabilir. İndirilen dosyalar ayrıca yönetilir.

IndexedDB data / clips17. Edge 390 × 844 node test.cjs --app CHECK PASS. İsteğe bağlı kayıt, tekrar kontrolü, indirme bağlantısı, favori, yenileme sonrası oynatma, şablon seçimi, silme ve vazgeçme sınandı. node pilot-test.cjs geçti. Fiziksel cihaz ve diske indirme doğrulanmadı. Sırada yerel depolama kullanımı var.

## V1.8 · Depolama ve gizlilik · 28 Aralık 2026

Yönetim → Depolama ve gizlilik bölümünden kişisel medya boyutlarını incele. Çubuk arşiv klipleri, profil selfiesi ve kombin dosyalarının toplam içindeki paylarını gösterir. JPEG dosyalarının Base64 kodlaması çözülmüş boyutu ve kliplerin bayt sayısı kullanılır. Cihazın kalan kapasitesi, tarayıcı ek yükü, şablonlar ve indirilenler hesaba girmez. Fotoğrafları ve arşiv kliplerini ayrı ayrı yönet.

Edge 390 × 844 node test.cjs --app CHECK PASS. Test görselleri ve klip boyutu, silme sonrası ayrı toplamlar ve sıfırlama doğrulandı. node pilot-test.cjs geçti. Gerçek telefon testi bekliyor. V1.9 için MIU karşılaştırması planlandı.

## V1.9 · Şablon girişleri · 28 Aralık 2026

Stüdyoda gerekli ve isteğe bağlı fotoğrafları kontrol et. Boş kombin kartları sıradaki fotoğrafı ekler. Dolu karta dokunarak düzenlemeye git. Kombinleri oklarla sırala. Keşfet ücretsiz sessiz klibi belirtir. Jeton denemesi Stüdyoda kalır.

### 30 MIU ekranının karşılaştırması

Numaralar inceleme sayfalarındaki 0–29 sırasını izler. Görüntüler model, altyapı veya çıktı kalitesi kanıtı sağlamaz.

| Ekran | Gözlem | Project V kararı |
|---|---|---|
| 0–6 | İzinler, bir selfie ve dört kombin örneği, farklı sahneler | İlk açılışta izne gerek yok. Gereksinimi şablona göre göster. Çok kişili sahneleri ertele. |
| 7–10 | Haftalık ve yıllık teklifler, giriş | Satış kapalı. Kalite ve maliyet ölçülmeden paket sunma. |
| 11–13, 15–20 | Koleksiyonlar, örnek videolar ve görsel kartlar | Filtreler hazır. Özgün, izinli örneklerle gerçek sonuçları karşılaştırmak gerekiyor. |
| 14, 28–29 | Çözünürlük, fotoğraf alanları, örnek 30 jeton, çekim ve kaynak seçimi | V1.9 fotoğraf sırasını gösterir. Dosya seçimi tarayıcıya bağlı. Çözünürlük yerel dışa aktarımda seçilir. |
| 21–22 | Akış ve geçmiş | Yerel arşiv mevcut. Sosyal paylaşım yok. |
| 23–27 | Rötuş, efektler ve hareket araçları | Önce iki kombinde yüz, giysi ve hareket tutarlılığını doğrula. |

### Varsayımsal birim ekonomi

calcM varsayılanlarıyla 100 senaryoda şablon başına en düşük marjlı satır. 2.400 jetonluk örnek paket, 50 TL/USD, %15 mağaza kesintisi, %20 ek üretim payı, %40 katkı marjı hedefi. Eşik yukarı yuvarlanır. Gerçek tarife veya net kâr hesabı değildir. Vergi, pazarlama, kampanya komisyonu ve gerçek iade maliyetleri ayrıca modellenmeli.

| Şablon | Kombin | Deneme jetonu | Hedef için alt sınır | Örnek maliyet TL |
|---|---:|---:|---:|---:|
| Outfit Spin | 2 | 150 | 164 | 61,32 |
| Fashion Transition | 3 | 195 | 203 | 75,90 |
| Weekly Outfits | 5 | 325 | 294 | 110,10 |
| Luxury Walk | 1 | 125 | 125 | 46,74 |
| Flaş Portre | 0 | 75 | 125 | 46,74 |
| Get Ready With Me | 3 | 210 | 230 | 85,98 |
| Viral Dance | 1 | 150 | 179 | 66,90 |
| Runway Collection | 2 | 230 | 258 | 96,60 |

### Sonraki uygulama sırası

1. Stüdyo ile pilot arasında sentetik verili iki kombin simülasyonu kur. İş kimliğiyle tekrarları engelle. İptal, zaman aşımı ve tek iade testlerini ekle.
2. Fiziksel iOS ve Android cihazlarda galeri, kamera, dosya biçimi, kırpma, arka plana geçiş, indirme ve arşiv oynatmayı doğrula.
3. Bütçe ve görsel kullanım onayı sonrası sunucuda FASHN adaylarını aynı izinli girdilerle karşılaştır. Her iki sabit karede yüz, desen, renk, eller ve kadrajı kontrol et. Kullanıcı onayı olmadan fal.ai hareket denemesine geçme. Video boyunca yüz kayması, kıyafet değişimi ve geçiş bozulmalarını kaydet. Başarısız denemeler dahil toplam harcamayı kabul edilen klip sayısına böl. Sıfır kabulde denemeyi durdur.
4. Canlı satış öncesi sunucu taraflı hesap, saklama ve silme akışı, mağaza makbuzu doğrulaması ve işlem bazlı jeton defteri gerekli. Anahtarlar mobil uygulamaya girmez.

Edge 390 × 844 node test.cjs --app CHECK PASS. Sekiz şablonda giriş sayısı, isteğe bağlı portre, eksik kombin, seçili fotoğraflar ve mevcut klip akışı geçti. node pilot-test.cjs geçti. Gerçek telefon ve üretim kalitesi doğrulanmadı.

## V2.0 · İki kombin denemesi

PowerShell ile proje klasöründe node pilot.cjs çalıştır. http://127.0.0.1:4187/ adresinde Outfit Spin seç. Bir selfie ve tam iki kombin ekle. Jetonla üretimi dene düğmesinden sırayı onayla. Sonuç menüsünde başarı, hata veya zaman aşımı seç. Sunucu yalnızca bu bilgisayarda çalışır. Kapatmak için Ctrl+C kullan. Bu adresin tarayıcı kayıtları dosya olarak açılan index.html kayıtlarından ayrıdır.

Dosyayı doğrudan açarsan deneme tarayıcı içinde çalışır. Sunuculu sürüm seçilen kombin sayısı kadar yapay renk örneğini tek istekte /preview adresine gönderir. Fotoğraflar gönderilmez. Başarı durumunda yerel fotoğraf klibi hazırlanır. Giydirme ve hareket üretimi yoktur. Kombinsiz portrede yalnızca cüzdan denemesi yapılır. İptal jeton kullanmaz. Hata ve zaman aşımı aynı işlemde tek iade oluşturur. Örnek maliyet hesabı her iadeli işe tam birim maliyet yazar.
28.12.2026 · node pilot-test.cjs, node test.cjs --app ve node test.cjs --pilot geçti. Bazı Edge açılışları zaman aşımına uğradı. Yerel HTTP testinde 6 istek, onay, iptal, zaman aşımı, tek iade, çift işlem engeli ve klip dışa aktarımı doğrulandı. Gerçek cihaz ve AI kalitesi test edilmedi. Sırada iki kombin için kalite değerlendirmesi var.

## V2.1 · Kalite ve maliyet · 28 Aralık 2026

Yönetim → Kalite, maliyet ve bütçe bölümünde her denemeye veri türü içinde benzersiz işlem kodu ver. Aynı model ve sürüm adını aynı test koşullarında kullan. Toplam gerçek veya örnek gideri TL olarak yaz. Başarısız üretimleri de giderleriyle kaydet. Klip varsa isteğe bağlı yerel oynatıcıda incele. Puanlamayı elle yap. 1 kullanılamaz, 2 belirgin hata, 3 düzeltme gerekli, 4 küçük kusur, 5 gözle görülür kusur yok. Her iki kombinde yüz, renk, desen, kesim, anatomi ve klip genelinde hareket ile geçiş için ayrı ayrı en az 4 gerekir.

Her model ve veri türü için toplam gider kabul sayısına bölünür. Kabul yoksa maliyet gösterilmez ve inceleme önerilir. Silinen kayıtların giderleri de toplamdan çıkar. Değerlendirmeler yerel quality21 kaydında tutulur. İnceleme videosu ve puanlar JSON yedeğine dahil edilmez.

node pilot-test.cjs, node test.cjs --pilot ve node test.cjs --app geçti. Üretim hatası, kalite reddi, kabul, yinelenen kod, ayrı veri türü ve silme sınandı. Gerçek model ve cihaz testi bekliyor. Sırada kalite maliyetini fiyat simülasyonuyla karşılaştırma var.

## V2.2 · İki kombin için fiyat karşılaştırması

Yönetim → Kalite, maliyet ve bütçe bölümünde iki kombin destekleyen bir şablon seç. Her modelin kayıtlı kabul maliyetini seçilen şablonun deneme bedeliyle karşılaştır. Kayıtlar model ve veri türüne göre gruplandığından aynı model etiketi altında farklı süre veya şablonları karıştırma. V2.3 ile seçim eşleşen kayıtları filtreler. Satış fiyatını değiştirmez.

Kabul başına gider tüm denemeleri içerir. Başabaş fiyatı giderin mağaza kesintisinden kalan orana bölünmesiyle bulunur. Hedef fiyat için bu orandan hedef marj da düşülür. Paket başına jeton eşiği küsuratlı fiyat üzerinden yukarı yuvarlanır. Gösterilen TL fiyatları ise ayrı olarak kuruşa yukarı yuvarlanır. Tüm paketleri kapsayan eşik en yüksek jeton gereksinimidir. Vergi, tanıtım ve girilmeyen giderler dahil değildir.
28.12.2026 · node pilot-test.cjs, node test.cjs --pilot ve node test.cjs --app geçti. 30 TL maliyet, %15 kesinti ve %40 hedef için 35,30 TL başabaş, 66,67 TL hedef ve 81 jeton doğrulandı. Beş paket, zarar, eksik veri ve imkânsız hedef sınandı. Sırada şablon ve süre bazında gruplama var.

## V2.3 · Deneme koşulları ve harcama planı

Yönetim → Kalite, maliyet ve bütçe bölümünde şablonu ve desteklenen kombin sayısını (1–5) seç. Süre şablondan gelir. Her kombin için beş ve video için iki ölçüt puanlanır. Yeni kayıtları şablon numarası, adı, süresi ve kombin sayısı eşleştiğinde model ve veri türü bazında karşılaştır. Eski kayıtlar yalnızca geçmişte ve gider toplamında yer alır.

Komisyon oranı brüt satıştan alınır ve mağaza kesintisine eklenir. Başarısız denemeler dahil tüm kayıtlı giderler seçilen veri türü için toplam sınırdan düşülür. Silinen kayıtlar gider toplamından çıkar. Komisyon ve bütçe sayfa yenilenince sıfırlanır. Uyarı yalnızca planlama içindir. Harici ödemeler veya API giderleri üzerinde denetim sağlamaz.
28.12.2026 · node pilot-test.cjs, node test.cjs --pilot ve node test.cjs --app geçti. Sıfır bütçe, aşım, %15 ek komisyon, toplam kesinti, üç ve beş kombin kontrolleri geçti. Sırada sunucu tarafında bütçe sınırını sentetik işlemlerle doğrulama var.

## V2.4 · Sunucu bütçesi · 28 Aralık 2026

node pilot.cjs yalnızca ücretsiz demoyu açar. V2.3 tarayıcı ayarları sunucu limitlerini değiştirmez. Anahtarlı /preview yolunda daily ve perRequest varsayılan 0 kuruş, parallel varsayılan 1. Sunucudaki rates tablosunda bedeli olmayan model reddedilir. Model başına belirlenen üst tutar çağrıdan önce İstanbul gününe ayrılır. Bu tahmin sağlayıcı faturası değildir. V2.5 ile iki aşama tek iş olarak ayrılır. Aynı UUID yeniden kullanılamaz. Farklı UUID ile aynı içerik yeni iş sayılır.

Ortak pilot-budget.sqlite dosyasında işlem kimliği, gün, kuruş, etkinlik durumu, aşama sırası, model adı ve durum tutulur. Hatalı çağrının bedeli bütçede kalır. Süreç beklenmedik kapanırsa açık işlem eşzamanlılık sınırını tutar. Sağlayıcı sonucu incelenmeden yeniden başlatma veya iade yapılmamalı. Node 22.19 üzerinde node:sqlite deneysel uyarısı verir.

node pilot-test.cjs (budget-test.cjs dahil), node test.cjs --pilot ve node test.cjs --app geçti. İki bağlantı, yeniden açılış, İstanbul gün değişimi, bütçe aşımı, mükerrer istek ve sağlayıcı hatası sentetik olarak doğrulandı. Canlı servis kullanılmadı. Sırada iki aşamanın maliyetini ilk istekten önce birlikte ayırma var.

## V2.5 · İki kombin için ortak bütçe · 28 Aralık 2026

/preview tek UUID, face, product ve secondProduct bekler. Önceki tek ürün isteği ve istemciden base kabul edilmez. Ücretsiz demo yalnızca renk örneği döndürür. Anahtarlı pilotta sunucu product-to-model ve tryon-max için tanımlanan üst maliyetleri toplar. perRequest her aşamayı, perJob toplamı sınırlar. perJob verilmezse daily kullanılır. Varsayılan harcama sıfırdır. İlk çağrıdan önce tüm tutar tek SQLite işleminde ayrılır. İkinci aşamada ilk sonuç kullanılır. Hareket ve video servisleri bu tutara dahil değildir.

V2.6 ile iş sonlandırıldığında başlamamış aşamaların payı serbest bırakılır. Bu korumacı hesap sağlayıcı faturası değildir. Tarayıcı deneme jetonu iadesi rezervasyonu çözmez.
node pilot-test.cjs, node test.cjs --pilot ve node test.cjs geçti. --app zaman aşımına uğradı. 201 kuruşluk test işinde 150 kuruş günlük bütçe, eksik fiyat ve aşama veya iş sınırı aşımı sıfır sağlayıcı çağrısıyla reddedildi. Sırada kullanılmayan ikinci aşama rezervasyonu var.

## V2.6 · Aşama bütçeleri · 28 Aralık 2026

node pilot.cjs --report günlük toplamları ve aşamaları yerel sunucu veritabanından salt okunur biçimde gösterir. Ücretsiz demo kayıt oluşturmaz. Eski işlerin yalnızca günlük toplamları vardır. reserved ayrılan, started başlatılan, completed tamamlanan, uncertain maliyeti belirsiz, released serbest bırakılan tutarı gösterir. retainedKurus günlük limitten düşülen tutardır. Sağlayıcı faturası veya jeton iadesi olarak yorumlanmamalıdır.

İş sonlandırılırken sadece reserved satırları serbest bırakılır. İşlem tekrarlanırsa ikinci kez düşüm yapılmaz. Ani süreç kapanışında açık kayıtlar incelemeye kadar korunur. İki kombinli sunucu akışı değişmedi. Beş aşama yalnızca bütçe testinde doğrulandı.

node pilot-test.cjs, node test.cjs --pilot, node test.cjs ve geçici SQLite rapor testi geçti. Sırada 1–5 kombinli sentetik pilot var.

## V2.7 · Bir selfie, 1–5 kombin · 28 Aralık 2026

Stüdyoda şablonun izin verdiği sayıda kombin seç. Luxury Walk tek kombin, Outfit Spin 2–4, Weekly Outfits 5 kombin alır. Yeterli deneme jetonu varsa sıralamayı onayla. Ücretsiz demo renk örneklerini kullanır. Fotoğraflar tarayıcıda kalır. Çıktı yerel sessiz fotoğraf klibidir. Giydirme ve hareket üretimi kapalıdır.

/preview sıralı products dizisi veya eski iki ürün biçimini alır. Anahtarlı yolda ilk aşama product-to-model, sonraki her aşama tryon-max olarak bütçelenir. İlk sonuç sonraki giysiler için sabit referanstır. İlk hatada sonraki çağrılar durur. Başlamayan aşamaların rezervasyonu serbest bırakılır.

node pilot-test.cjs, node test.cjs --pilot ve node test.cjs geçti. Sahte sağlayıcı ile 1–5 sıra, sabit referans ve üçüncü aşamada durma sınandı. Sırada aşama bazlı sonuç ve hata ekranı var.

## V2.8 · Kombin ilerlemesi ve sonuç ekranı

Stüdyoda en az bir kombinle Jetonla üretimi dene seçeneğini aç. Hata ve otomatik iade seçeneğinde durulacak kombini belirle. Sırayı onayla ve simülasyonu başlat. İlerleme çubuğu yerel renk kontrolünü gösterir. Kartlardaki fotoğraflar seçilen kaynaklardır. Sağlayıcıdan canlı ilerleme alınmaz. İptalde jeton kullanılmaz. Hata veya zaman aşımı sonrası iade, deftere yazılınca gösterilir. Başarıda Fotoğraf klibini izle düğmesi yerel sessiz kurguyu baştan oynatır.

node pilot-test.cjs, node test.cjs --pilot ve node test.cjs geçti. İptal, zaman aşımı, seçilen aşamada hata, iade, oynatma, arşiv ve yedekleme doğrulandı. Fiziksel cihaz ve canlı AI testi yapılmadı. Sırada beş kombinli dar ekran testi var.

## V2.9 · Küçük ekran ve kesintiler

320 piksel genişlikte kombin kartları tek sütuna geçer. İşlem düğmeleri onay penceresinin altında görünür kalır. Deneme sürerken sayfa gizlendiğinde veya sayfadan çıkıldığında yerel simülasyon iptal edilir. Jeton kaydı başladıktan sonra iptal uygulanmaz. Bu davranış uzaktaki ücretli işleri durdurma garantisi vermez.

28.12.2026 · node test.cjs --compact --app ile 320×568, 360×640 ve 375×667 sanal alanlarda beşinci kombin ve düğme erişimi geçti. En dar ekranda sentetik pagehide, 325 jeton iadesi ve altı kareli önizleme doğrulandı. node test.cjs --pilot, node pilot-test.cjs ve sözdizimi kontrolleri geçti. İki ek tarayıcı çalıştırması olası telemetri sebebiyle otomatik incelemede reddedildi.

Mobil geçiş incelemesi: Depoda henüz iOS veya Android projesi yok. IndexedDB kayıtları tarayıcıya bağlı. Cihaz geçişinde yedek uyumluluğunu kontrol et. Arşiv klipleri yedek dışında. Canvas captureStream ve MediaRecorder için cihazda kodlama, indirme, uygulama arka planı ve kesinti testi gerekli. Yerel pilot adresi bilgisayarın geri döngü adresidir. Gerçek telefonda güvenli bir test bağlantısı gerekecek. Cüzdan ve bütçe mekanizmaları gerçek ödeme için kullanılmamalı. Sıradaki hedef V3.0 mobil iskeleti.

## V3.0 · Mobil istemci taslağı · 28 Aralık 2026

Web prototipi V2.9 olarak korunur. mobile klasörü ayrı Expo ve React Native istemcisidir. Sekiz şablon, kamera ve galeri seçim akışı, yerel video oynatıcı, sıralama, silme ve zamanlı fotoğraf önizlemesi için kaynak kodu içerir. Oturum seçimleri kalıcı veritabanına yazılmaz. İşletim sistemi geçici medya dosyaları tutabilir. AI üretimi, video dışa aktarma, kalıcı arşiv ve ödeme mobil istemciye taşınmadı.

Bağımlılıksız kural testi proje kökünden node mobile/studio-test.cjs ile çalışır. Kurulum tamamlandığında mobile klasöründeki start betiği geliştirme sunucusunu, bundle betiği JavaScript paketlemesini hedefler. Yerel Android ve iOS uygulama derlemeleri ayrıca doğrulanmalıdır.

Expo 58.1.5 ile boş şablonun sürüm bilgileri esas alındı. Otomatik inceleme, Visual Studio telemetrisi riskiyle npm install işlemini reddetti. Kilit dosyası oluşmadı. Paketleme ve cihaz testleri yapılmadı. Android SDK tespit edilmedi. Yerel JSX sözdizimi, sekiz şablonun web ile uyumu ve durum testleri geçti. İzin sonrası kamera izin reddi, galeri iptali, beş kombin ve arka planda video duraklatma gerçek cihazda sınanmalı.

## V3.1 · Mobil medya seçimi · 28 Aralık 2026

Kamera izni reddedilirse galeri kullanılabilir. İptal, geçersiz medya veya seçim sınırı aşımında önceki seçim korunur. Fotoğraf önizlemesi arka planda ilerlemez. Seçimler bellekte tutulur. Android kamera açıkken uygulamayı kapatırsa seçimlerin geri yüklenmesi henüz desteklenmiyor.

Proje kökünden node mobile/studio-test.cjs ve node mobile/media-test.cjs ile çevrimdışı testleri çalıştır. İkinci test kamera ve galeri yanıtlarını taklit eder. Fiziksel cihazda izin reddi, galeri iptali, beş kombin seçimi, video oynatma, ekran kilidi ve geri dönüşü ayrıca doğrula.

Otomatik inceleme, telemetriyi azaltan ayarlara rağmen Visual Studio telemetri trafiği nedeniyle npm kurulumunu durdurdu. Açık kullanıcı izni bekleniyor. Bağımlılıklar, kilit dosyası ve mobil paketler hazır değil. Her iki çevrimdışı test ve JSX sözdizimi geçti.

## V3.1 · Kurulum güncellemesi · 28 Aralık 2026

470 paket kuruldu. Sürümler mobile/package-lock.json dosyasına kaydedildi. Node 22.19 ve npm 10.9.3 ile şablon ve medya simülasyon testleri geçti. Android JavaScript dışa aktarımı tamamlandı. iOS için Metro metadata ve Hermes dosyası oluştu ancak otomatik inceleme komut sonucunu engelledi. Bunlar mağaza kurulum dosyaları değildir. Gerçek iPhone testi bekleniyor.

## 3.2.0 · 28 Aralık 2026
3.1 Stüdyo açılışı iPhone ekran görüntüsüyle doğrulandı. 3.2 Keşfet ilk ekran oldu. Şablon başına oturumluk örnek klip, hareketli kapak ve Stüdyoya geçiş eklendi. mobile/studio-test.cjs, mobile/media-test.cjs ve pilot-test.cjs geçti. Metro iOS manifest ve paket HTTP 200. Yeni sürümde iPhone galeri, klip değiştirme ve geri dönüş testi bekliyor. Web değişmedi, tarayıcı testi tekrarlanmadı. Harcama yok.

## 3.3.0 · 28 Aralık 2026
İki sütunlu katalog, kombin filtresi ve yerel klip için tam ekran düğmesi eklendi. Mobil testler, pilot ve iOS Metro paket kontrolü geçti. DevTools yedek sürümü kullanıldı. iPhone oynatma testi bekliyor. Web değişmedi, tarayıcı testi tekrarlanmadı.

## 3.3 planlama · 28 Aralık 2026
PROJECT-V-3.3.html içinde marka önerileri, yol haritası ve maliyet modeli var. Bütçe onayı veya canlı entegrasyon yok. Öncelik cihaz testi ve izinli örnek katalog.

## 3.4 · 28 Aralık 2026
Üç illüstrasyon demosu ve kaynak kodu eklendi. Fiziksel moda çekimi ve AI çıktısı yok. 24 fps kare sayıları 192/360/144 doğrulandı. Mobil testler ve pilot geçti. Metro iOS paketi ve üç MP4 HTTP 200, içerikler birebir eşleşti. DevTools yedek sürümde. Web değişmedi, tarayıcı testi çalıştırılmadı. iPhone otomatik oynatma, tam ekran ve klip değiştirme testi bekliyor.

## 3.5 · 28 Aralık 2026
Yerel seçicide isteğe bağlı kırpma, sıra koruyan değiştirme ve boyut uyarısı. Otomatik yüz ve netlik analizi yok. Mobil testler ve pilot geçti. Metro iOS 3.5.0 HTTP 200. DevTools yedek sürümde. Web değişmedi, tarayıcı testi tekrarlanmadı. iPhone kırpma, iptal ve çözünürlük testi bekliyor.

## 3.5 sonrası devir · 28 Aralık 2026
62d8745 GitHub main ile eşleşti. GOREVLER.md üzerinden 040-A ile başla. 4.0 henüz uygulanmadı. Mobil stüdyo, medya simülasyonu ve pilot testleri yeniden geçti. Web tarayıcı testi ve fiziksel cihaz testi bu devirde yapılmadı. Bütçe 0 TL.

## 040-A tamamlandı · 28 Aralık 2026
job-service.cjs ve job-service-test.cjs eklendi. Sekiz şablon, aynı isteğin tekrarı, içerik çakışması, sahiplik ve sıra testleri geçti. Mobil stüdyo, medya ve pilot testleri geçti. Web tarayıcı testi tekrarlanmadı. Mobil 3.5 değişmedi. Sırada 040-B var. SQLite ile iş ve tekrar kaydını birlikte kalıcılaştır, yeniden açma ve iki işçi testleri ekle. Test hesabı gerçek kimlik doğrulaması sağlamaz. 0 TL.

## 040-B tamamlandı · 28 Aralık 2026
SQLite kuyruk, hesap ve istek benzersizliği, iki işçi, yeniden açma, sıra, onay, iptal, hata ve belirsiz işlem testleri geçti. Mobil stüdyo, medya ve pilot geçti. Web testi tekrarlanmadı. Node SQLite deneysel uyarısı var. 60 saniye yalnız simülasyon varsayımı. 040-C için pilot.cjs limits24 ile bütçe ve iş kimliğini eşleştir. Belirsiz aşamayı ücretsiz varsayma. Canlı harcama kapalı.

## 040-C tamamlandı · 28 Aralık 2026
limits24 ve iş servisi aynı SQLite işlemini paylaşır. İki işçi tek bütçeyi aşamadı. 30 birimde kesintide 20 belirsiz tutuldu, 10 serbest kaldı. İstanbul gece yarısı testi geçti. job-budget-test, job-service-test, pilot-test ve iki mobil test geçti. Web tarayıcı testi çalıştırılmadı. Sırada 040-D var. Deneme jetonlarını sağlayıcı giderlerinden ayrı tut. Yeni harcama 0 TL.

## 040-D tamamlandı · 28 Aralık 2026
SQLite demo_tokens defteri giderlerden ayrıldı. Belirsiz işlemde kullanıcıya iade edilirken başlayan sağlayıcı aşaması giderde korunur. Önceki sürümden rezervasyonsuz kalan aktif işler ücretsiz sonuçlanır. Cüzdan, kuyruk, bütçe, pilot ve iki mobil test geçti. Web tarayıcı testi tekrarlanmadı. 040-E sahte sağlayıcı sırada. Mobil bağlantı ve gerçek ödeme yok. Harcama 0 TL.

## 040-E tamamlandı · 28 Aralık 2026
Sahte sağlayıcı, sabit referans, üçüncü aşamada durma, ret, zaman aşımı, aktif iptal ve iade sınandı. Yedi Node test dosyası geçti. Gerçek medya, ağ çağrısı veya harcama yok. Web tarayıcı testi ve fiziksel cihaz testi tekrarlanmadı. Çıktı referansları sadece dönüş değerinde. 040-F yerel servis ve mobil demo sırada. İptal sinyalini iş sahibine bağla. Gerçek sağlayıcıyı açma.

## 040-F · 28 Aralık 2026
Mobil 4.0.0 çevrimdışı demo ve ayrı yerel servis tamamlandı. Hesap doğrulaması yalnız test oturumları içindir. Dokuz Node test dosyası geçti. iOS Metro paketi HTTP 200, DemoScreen doğrulandı. Fiziksel cihaz ve web tarayıcı testi yapılmadı. Sırada 035-QA, izinli içerik ve 041-A hazırlığı var. Canlı API, kişisel medya aktarımı ve harcama kapalı.

## 041-A hazırlığı · 28 Aralık 2026
PILOT-041-A.md ve çevrimdışı pilot-review.cjs hazır. node pilot-review-test.cjs geçti. Mobil ve web kodu değişmedi. Cihaz testleri, fal.ai minimum yükleme ve veri silme doğrulaması, katılımcı izinleri ve harcama onayı bekleniyor. 041-B kapalı.

## 4.0.1 · 035-QA hazırlığı
Üç mobil test ve iOS paket kontrolü geçti. Üç örnek JPEG sunucudan doğrulandı. Demo ilerlemesi arka planda durur. Fiziksel cihaz, gerçek galeri ve Android testleri bekliyor. 041-B kapalı.

## 4.0.2 · 035-QA hazırlığı
Karşılama, alt menü, oturumluk favoriler ve misafir profili eklendi. Üç mobil test ve iOS Metro paketi doğrulandı. iPhone’da sekmeler arası seçim koruması, büyük yazı ve profil bakiye kontrolü bekliyor. Android ve web tarayıcı testi yapılmadı. 041-B kapalı.

## 4.0.3 · 035-QA hazırlığı
Üç mobil test ve iOS Metro paketi geçti. Favori dosyası taklit nesneyle sınandı. Expo’nun kurulu expo-file-system modülü Metro üzerinden çözüldü. iPhone’da yeniden başlatma sonrası favorileri, mağazayı ve Üretimlerim ekranını kontrol et. Android ve web tarayıcı testi yapılmadı. 041-B kapalı.

## 4.0.4 · 035-QA hazırlığı
Arama, kategori, detay ve tek oynatıcılı dikey akış eklendi. Üç mobil test dosyası ve iOS Metro paketi geçti. DevTools yedek sürümde. Fiziksel iPhone ve Android üzerinde kaydırma, favoriden detaya geçiş, Stüdyo seçimleri ve klip duraklatma kontrol edilmeli. Web testi yapılmadı. 041-B kapalı.

## 4.0.5 · 035-QA hazırlığı
Karşılama, sekiz kart, iki rehber ve aşamalı demo ilerlemesi yenilendi. Üç mobil test dosyası, iOS Metro paketi ve üç JPEG doğrulandı. DevTools yedek sürümde. iPhone ve Android cihazlarda arka plandan dönüş, rehberler ve görsel yerleşim test edilmeli. Web testi tekrarlanmadı. 041-B kapalı.

## 4.0.6 · Kalite
Detay ve taslak ayrıldı. Kuyruk bakiyesi SQL ile hesaplanıyor. 10 Node testi ve iki Metro paketi geçti. KALITE-4.0.6.md cihaz adımları bekliyor. 041-B kapalı.

## 4.0.7 · Yerel servis kurtarma
SQLite test profili, her aşamada sentetik kare kaydı, sahibine özel liste ve 30 dakika onay sınırı eklendi. 11 Node test dosyası geçti. Önceki sürümdeki süresiz onaylar ilk açılışta sona erer. Gerçek kimlik, mobil sunucu bağlantısı ve kalıcı gerçek medya yok. Mobil sürüm 4.0.6. Web tarayıcı ve cihaz testi yapılmadı. 041-B kapalı.

## 4.0.8 · Yerel eşitleme
Profil ve Stüdyo için isteğe bağlı sunucu ekranı, /sync, start-demo.cjs ve istemci testi eklendi. 12 Node test dosyası ile iOS/Android Metro paketleri geçti. DevTools yedek sürümde. Yerel servis sadece loopback üzerinde sınandı. Fiziksel cihaz, Wi-Fi bağlantısı ve web tarayıcı testi bekliyor. Gerçek medya ve 041-B kapalı.

## 4.0.9 · Katalog ayrımı
MIU ekran notlarında kullanıcıdan örnek klip istendiği görülmedi. Ekip seçim yöntemi bilinmiyor. Project V galeri klibi denemesi varsayılan kapalı. Ekip için EKIP-KATALOG.html eklendi. Üç mobil test, iOS ve Android Metro paketleri, ekip aracı hesapları geçti. Tarayıcı görünümü ve fiziksel telefon doğrulanmadı. Canlı pilot kapalı.

## 041-A hareket araştırması
HAREKET-041-A.md hazır. motion-plan-test ve pilot-review-test geçti. Standard hareket aktarımı önerildi. Gerçek görüntü üretilmedi. 4.0.9 değişmedi. 041-B ve harcama kapalı.

## 041-A · Referans inceleme
reference_review.py ekip aracı hazır. Üç örnek, dört Python testi, gizli Tkinter örnek yükleme ve kare çifti testi ile motion-plan-test.cjs geçti. Gerçek insan çekimi henüz sınanmadı. Mobil 4.0.9 değişmedi. Canlı harcama kapalı.

## Ekip · Aday sıralaması
Ekip paneline açıklamalı puanlama, zorunlu koşullar ve sentetik örnekler eklendi. catalog-test, pilot-test ve reference_review_test geçti. Panel etkileşimleri simüle edildi. Gerçek tarayıcı testi yapılmadı. Mobil 4.0.9 değişmedi. Canlı işlem kapalı.

## Yerel trend takibi · 28 Aralık 2026
EKIP-KATALOG.html bağlantı, ölçüm geçmişi, hız karşılaştırması, onay ve yerel kuyruk kazandı. catalog-test.cjs ve pilot-test.cjs geçti. Depolama ve arayüz taklit nesnelerle sınandı. Gerçek tarayıcıda yeniden açma kontrolü bekliyor. Mobil 4.0.9 ve harcama sınırı değişmedi.

## 4.0.10 · Yerel ekip seçkisi
Panel JSON çıktısı → yerel /sync → Keşfet sıralaması. Katalog, eşitleme, yerel servis, pilot, mobil testler ve iOS/Android Metro paketleri geçti. DevTools yedek sürümde. Fiziksel cihaz ve tarayıcıda dosya indirme testi bekliyor. Otomatik yayın veya canlı ödeme yok.

## 4.0.11 · 28 Aralık 2026

Ekip aracı ve yerel medya kataloğu eklendi. Kullanıcı şablon yüklemez. Gerçek üretim veya ödeme açılmadı. node team-media-test.cjs geçici kliple taslak, yayın, oturum, kısmi video, kapak, sınırlar, ücret, iade ve kaldırmayı doğruladı. Katalog, eşitleme, yerel demo, cüzdan, pilot ve mobil testleri geçti. Metro iOS ve Android paketleri HTTP 200 döndü. Tkinter pencere kurulumu sınandı. Tarayıcı testi tekrarlanmadı. Sıradaki 035-QA fiziksel iPhone denemesi için README adımlarını uygulayın. Ardından 041-A hazırlığına geçin.

## 4.0.12 · 28 Aralık 2026

Ekip videosunda sessiz otomatik oynatma, hata halinde yeniden deneme ve aktif oynatmayı arka plandan dönüşte sürdürme eklendi. npm test (mobile), pilot-test ve team-media-test geçti. 1, 37, 100 jeton için iptal, hata, tekrar iade ve onay kontrol edildi. Web testi önceki otomatik inceleme engeli nedeniyle tekrarlanmadı. 035-QA açık. iPhone’da oynarken ve elle duraklatılmışken uygulamadan çıkıp dön. Bağlantı hatasında yeniden denemeyi, 37 jetonluk taslakta 100 → 63 → 100 iptal akışını ve yayından kaldırma sonrası yenilemeyi doğrula.

## 4.0.13 · 28 Aralık 2026

Son kontrolde cihazda boyut okuma, 720 px altı ve 2:1 üzeri kadraj uyarısı, tekrarlanan URI, okunamayan dosyada stüdyo işlem düğmelerini engelleme ve çevrimdışı jeton özeti eklendi. İçerik kontrolü manuel. FASHN ve fal.ai çağrısı yok. Mobil studio, media, demo, JSX ve pilot testleri geçti. Web testi önceki inceleme engeli nedeniyle tekrarlanmadı. 035-QA iPhone’da düşük çözünürlük, tekrar seçim ve bakiye kontrolünü dene. Ardından 041-A için sağlayıcı maliyet simülasyonunu incele.

## 4.0.14 · 28 Aralık 2026

node economics.cjs çevrimdışı ekip raporu eklendi. Örnek varsayımlarda sekiz hazır şablonun hepsi en az bir kombin sayısında sınır veya marj kontrolünden kalıyor. economics-test, pilot-review-test ve pilot-test geçti. Web testi önceki inceleme engeli nedeniyle tekrarlanmadı. Canlı çağrı yapılmadı. Sırada sağlayıcı ve model bazında gerçek birimlerin doğrulanması, ardından sunucu tarafında iş başlatmadan önce maliyet denetimi var. 035-QA iPhone testi açık.

## 4.0.15 · 28 Aralık 2026

pricing.cjs paket ve model senaryoları eklendi. pricing-test, pilot-test ve economics-test geçti. Varsayılan pilot sağlayıcısı rezervasyondan önce 403 live_budget_zero verir. Deneme sağlayıcılarına ait testler korundu. Web testi önceki inceleme engeli nedeniyle tekrarlanmadı. 035-QA açık. Sonraki iş gerçek mağaza net gelirini, döviz kurunu ve seçilen klip planını güvenilir sunucu verisiyle eşleştirmek. Doğrulanmış gelir ve harcama izni olmadan canlı bütçe sıfır kalacak.

## 4.0.16 · 28 Aralık 2026

Yerel demo teklifleri, Standard ve Pro seçimi, değişken rezervasyon ve iade eklendi. Eski iş kayıtları 40 jetonla okunur. sync, local-demo, job-service, job-wallet, job-budget, pilot, pricing, catalog-sync ve JSX kontrolleri geçti. Tarayıcı testi önceki inceleme engeli nedeniyle tekrarlanmadı. iPhone 035-QA açık. Güncel finansal veri, gerçek satış ve canlı üretim kapalı. Sırada fiziksel cihazda teklif, iptal ve bağlantı kaybı testi var.

## 4.0.17 · 28 Aralık 2026

Keşfet akışında filtrelenmiş ekip klipleri önce gösterilir. Stüdyoda kullan doğrudan mevcut seçim korumasına gider. Akıştaki tutar çevrimdışı deneme içindir. Sunucu fiyatları 4.0.16 üzerinden alınır. Önizleme simülasyonunda aktif kombin vurgulanır. studio, demo, media, sync, team-media, pilot ve JSX kontrolleri geçti. Web testi önceki inceleme engeli nedeniyle tekrarlanmadı. 035-QA açık. iPhone’da Keşfet → Akışı izle → ikinci klibe kaydır → Stüdyoda kullan ile doğru şablonu, seçimlerin korunduğunu ve geçişte jeton düşmediğini doğrula. Yerel ekip klibi ve küçük ekran yerleşimini ayrıca kontrol et.

## 4.0.18 · 28 Aralık 2026

Keşfet akış düğmesi aramanın üstüne taşındı. Stüdyoda selfie ve kombinler tek satırda. Seçili görselin düzenleme alanı açılıyor. Pinterest görseli önce galeriye kaydedilir. studio, media, demo, sync, pilot, JSX geçti. iOS Metro paketi HTTP 200. 035-QA fiziksel iPhone testi açık. Beş kombinle dar ekran, seçim, sıra, silme ve bakiye kontrolü yap. Web testi önceki inceleme engeli nedeniyle tekrarlanmadı.

## 4.0.19 · 29 Aralık 2026

Beş iPhone görüntüsü incelendi. Keşfet filtreleri ve Stüdyo şablon listesi açılır hale geldi. Dikey oynatıcı 9:16, Profil tek vurgulu eylem kullanıyor. Selfie kutusu doğrudan galeriye gider. studio, media, demo, pilot ve JSX geçti. Çalışan Metro iOS paketinde yeni ekran kodları HTTP 200 ile doğrulandı. Sunucu manifesti 4.0.18 gösterdi. Sürüm için Expo yeniden başlatılmalı. Web testi önceki inceleme engeli nedeniyle tekrarlanmadı. 035-QA açık. Yeni görünümü cihazda kontrol et. Özellikle Keşfet, video detayı ve beş kombinli Stüdyo.

## 041-B · 29 Aralık 2026

OUTFIT-SPIN.md ve spinRecipe(2–4) eklendi. motion-plan-test ve pilot-test geçti. Web testi önceki inceleme engeli nedeniyle tekrarlanmadı. Mobil sürüm 4.0.19. Sıradaki iş izinli 9 saniyelik referans çekiminde kesim noktalarının kontrolü. Üretim, canlı limit ve yayın kapalı.

## 041-C · Trendden özgün çekim planına
Ekip EKIP-KATALOG.html içinde aynı süre aralığındaki izlenme artışını karşılaştırır. Farklı hesaplarda tekrar eden fikri seçer. Kaynak görüntü, ses veya kullanıcı adı plana girmez. Elle sınıflandırma sonrası node trend-brief.cjs donus 2 avlu veya node trend-brief.cjs baslik 1 atolye çalıştırılır. Sahne seçenekleri avlu ve atolye. Dönüş 2–4 kombin destekler. cuts saniye, diğer aralıklar 24 fps kare, bitiş hariç. Çekimle poz eşleşmesini elle kontrol et. Otomatik tarama, üretim veya yayın yok.
trend-brief-test, motion-plan-test ve pilot-test geçti. Web testi önceki inceleme engeli nedeniyle tekrarlanmadı. Sırada izinli çekimde 4. saniyedeki pozun kontrolü var. Bütçe 0 TL.

## 041-D · Kaynak karelerini karşılaştırma
python -B reference_review.py → Örnekle dene → 2, 3 veya 4 kombin seç. İlk satırlar planlanan kurgu ve kaynak saniyelerini, devamı tüm çekimdeki ani değişim adaylarını gösterir. Başlangıcı değiştirince Aralığı kontrol et düğmesine bas. 2 kombinde başlangıç 0 ise kurgu 4 sn, kaynak 4,5 sn ve 24 fps kareleri 107–108. Değişken fps yaklaşık sonuç verir. Poz kontrolü elle yapılır.
5 Python testi, gizli Tk örnek klip kontrolü (2 ve 4), motion-plan ve pilot geçti. Web testi önceki inceleme engeli nedeniyle tekrarlanmadı. Gerçek izinli çekim bekliyor. Sırada 041-E ekip planı ve önizleme birleştirmesi. Canlı limit 0.

## 041-E · Ekip taslağı
python -B reference_review.py → Örnekle dene → sahne ve model seç → Taslağı ve fiyatı incele. Metin önizlemesi, kaynak ve kurgu aralıkları, offers.cjs jeton hedefi ve pricing.cjs tahmini birlikte gösterilir. Örnek, analiz uyarısı veya sınır aşımında onay kapalı. Onay yalnız panelde bir oturum göstergesidir, seçim değişince sıfırlanır. Kayıt, üretim ve yayın yok.
6 Python testi, gizli Tk örnek önizleme ve onay kilidi, pilot ve trend-brief geçti. Web testi önceki inceleme engeli nedeniyle tekrarlanmadı. Gerçek çekim ve kullanıcı onayı denenmedi. 041-F için aynı çekimde model karşılaştırma planı hazırlanacak. Canlı limit 0.

## 041-F · Teslim başına maliyet
node benchmark.cjs ve node benchmark-test.cjs. İki kombin, 6 FASHN kredisi ve 2 × 5 sn Kling 2.6 Motion Control. HAREKET-041-A.md kaynaklarındaki 0,075 USD/kredi ve Standard 0,07 veya Pro 0,112 USD/sn varsayımı. Demo fiyatı değişmedi. Quality 3/3 kabulde %20 payla Standard 64, Pro 87 jeton. Pro pilot onayı kapalı. Gerçek ölçüm yok.
benchmark.cjs paired([{id:1,standard,pro}, ...]) için aynı izinli girdiler, en fazla üç farklı id (1–3). Her modelde cost binde USD, seconds toplam süre, critical kimlik hatası, scores yüz, kıyafet, anatomi, hareket ve geçiş için 1–5. Başarısızsa [] veya yalnız üç görsel puanı. Tekrarları maliyet ve süreye ekle. Her model tek başına değerlendirildiği için ortak görselleri iki kez faturalama. İki modeli birlikte üç kez çalıştırmak ortak görsellerle bile 6,81 USD, 4,50 USD pilot sınırını aşar. Onay ve ayrı bütçe olmadan çağrı yapma.
Python, benchmark, motion-plan ve pilot testleri geçti. Web ve cihaz testi yapılmadı. Sıradaki adım izinli 9 sn çekim ve çevrimdışı kalite doğrulaması. Canlı limit 0.

## 041-G · Tek video denemesi için kısa kayıt
Yeni fiyat simülasyonlarına ara ver. Outfit Spin, bir selfie, iki kombin, izinli 9 sn çekim, Standard, 8 sn çıktı. Önce kaynakta 4,5 sn geçişini kontrol et. Canlı limit 0. Ayrı harcama onayından sonra tek deneme yap, otomatik tekrarlama. Sağlayıcı kullanım dökümünden yalnız bu işe ait bedelleri al. Ön ödeme tutarını veya uygulama jetonunu maliyet sayma.

| Deneme | Görseller USD | Klip A USD | Klip B USD | Diğer USD | Toplam USD | Paylaşılır mı, neden? |
|---|---|---|---|---|---|---|
| 01 | — | — | — | — | — | Henüz çalıştırılmadı |

İlk sonuçta yüz, iki kombin ve geçişi değerlendir. Başarısızsa harcamayı kaydet ve hatayı incele. Kişisel içerikleri ve fatura bilgilerini depoya ekleme.

## 041-G · Yerel kurgu
Windows PowerShell içinde python -B spin_edit.py --demo --out "$env:TEMP\spin.mp4" ile iki farklı çizim klibini birleştir. Gerçek klipler için --demo yerine iki yerel dosya yolu ver. Aynı çözünürlükte dikey 9:16 sabit kare hızlı kliplerin ilk beşer saniyesi kullanılır. Her birinden 0,5–4,5 sn alınır. Windows Media Foundation H.264, Node ve OpenCV gerekir. Var olan dosya korunur. Sessiz 192 kare, 24 fps, kesim 4 sn. Yalnızca kurgu testi, yapay zekâ veya poz eşleme yok.
spin_edit_test.py, motion-plan-test ve pilot-test geçti. Web ve cihaz testi yapılmadı. Sırada izinli çekim. Bütçe 0 TL.

## 041-G · Yerel görsel hazırlığı
python -B spin_inputs.py ile bir selfie ve iki kombin seç. JPEG, PNG ve WebP desteklenir. HEIC için JPEG kopyası gerekir. Yön düzeltme, en uzun kenar 2048 px, EXIF temizleme ve aynı hazırlanmış görsel kontrolü bellekte yapılır. Yüz ve kıyafet içeriği elle kontrol edilir. Disk çıktısı, mobil bağlantı veya API yok.
spin_inputs_test.py sentetik görseller ve gizli panelle geçti. spin_edit_test.py ve pilot-test.cjs geçti. Web ve iPhone testi yapılmadı. Bütçe 0 TL.

## 041-G · Giydirme provası
python -B spin_inputs.py → üç ayrı görsel seç → Giydirme adımlarını kontrol et. Yerel Node süreci pilot.cjs task ile Balanced 1k isteğini hazırlar. Product to Model selfie ve birinci kombinle 9:16 görsel planlar. Try-On Max ikinci kombin için henüz üretilmeyen ilk görseli bekler. Yer tutucu yalnız provada kullanılır. Fotoğraf çıktısı, ağ çağrısı, anahtar veya harcama yok. Quality maliyet senaryosu ayrıdır.
spin_inputs_test.py ve pilot-test.cjs geçti. Fiziksel cihaz, web ve canlı model denenmedi. Bütçe 0 TL.

## 041-G · Kling hareket hazırlığı
python -B spin_motion.py --demo --out "$env:TEMP\spin-ref" ile yeni klasöre iki sessiz H.264 referans ve yer tutuculu plan.json yazılır. İzinli sabit fps çekim için --demo yerine --source "dosya.mp4" --start 0 kullan. Windows, OpenCV ve Node gerekir. Görüntüleri proje dışında tut. Pencereler 0–5 ve 4–9 sn. Gerçek üretim öncesi baş ve vücut görünürlüğünü kontrol et. https://fal.ai/models/fal-ai/kling-video/v2.6/standard/motion-control/api
spin_motion_test.py her kodlamayı ayrı ve 95/96 karelerinin kesimini birlikte sınadı. İki H.264 geçişinde renk farkı birikebilir. motion-plan-test ve pilot-test geçti. Web, cihaz ve canlı API denenmedi. Harcama 0 TL.

## 041-H · Tek düğmeyle çevrimdışı prova
python -B spin_inputs.py → üç farklı görsel → Demo video oluştur. Yerel istek kontrolü ardından weekly.mp4 çizim klibi 1,5 sn başlangıçla iki hareket referansına ayrılır. Kurgu sonucu %TEMP% içinde benzersiz ProjectV-demo-*.mp4 adıyla kalır ve varsayılan oynatıcıya iletilir. Fotoğraflar videoya girmez. Canlı sağlayıcı, mobil bağlantı, jeton kesintisi yok.
Altı Python testi ve pilot-test.cjs geçti. Gizli Tk panelinde gerçek MP4 oluşturuldu, oynatıcı çağrısı taklit edildi. Önceki inceleme engeli nedeniyle web testi tekrarlanmadı. iPhone testi bekliyor.

## 041-I · iOS demo klibini paylaşma
Metro yapılandırması değişti. Sunucuyu yeniden başlat. Fotoğrafsız dene → Demoyu başlat → Onayla → Örnek videoyu kaydet veya paylaş. iOS menüsünden kaydetmeyi ve vazgeçmeyi dene. Yalnız paketli Outfit Spin, Weekly Outfits ve Luxury Walk örnek MP4 klipleri paylaşılır. Fotoğraf sırası cihazda kalır. Paylaşımın iptali yeni jeton hareketi oluşturmaz. Üretim sırasında hata simülasyonu ayrılan bakiyeyi iade eder.
iOS dışa aktarma, studio, media, demo, shareClip ve pilot testleri geçti. Paylaşım menüsü taklit edildi. Fiziksel iPhone kontrolü bekliyor. Önceki inceleme engeli nedeniyle web testi tekrarlanmadı. Canlı üretim kapalı.

## 041-I.1 · Paylaşım dosya adı
32302d4 için iPhone ekranında demo sonucu, 4,8 MB paylaşım menüsü ve Save Video görüldü. Galeri kaydı doğrulanmadı. ExponentAsset adının yerine artık yalnız paketli üç örnek için Project-V-<şablon>-Demo.mp4 önbellek kopyası paylaşılır. Yeni ad ve Fotoğraflar kaydı fiziksel cihazda bekliyor. Mobil npm test, pilot ve iOS dışa aktarma geçti. Web testi tekrarlanmadı. Canlı limit 0.

## 041-J · İki kombin için çevrimdışı kuyruk provası
node --no-warnings spin-queue-test.cjs ile dene. spin-queue.cjs yalnız tamamlanmış, aynı hesaba ait iki kombinli Outfit Spin demo kayıtlarının sentetik karelerini kullanır. Test fonksiyonu fal kuyruğunu taklit eder. .invalid adresler gerçek medya değildir. İki ayrı klip referansı ve kesim planı döner. Gerçek MP4 indirilmez, mobil teslim veya canlı ödeme yok. Demo completed yalnız görsel onayıdır. Canlıya geçerken ödeme son video teslimine bağlanmalı, iş kimliği kalıcı tutulmalı ve belirsiz sonuç yeniden gönderilmeden sorgulanmalıdır.
Kuyruk, demo-worker ve pilot testleri geçti. Web ve fiziksel cihaz tekrarlanmadı. https://docs.fal.ai/model-apis/model-endpoints/queue

## 041-K · Kalıcı hareket kuyruğu (sunucu provası)
node --no-warnings motion-store-test.cjs ve node --no-warnings spin-queue-test.cjs. Onay bekleyen iki kombinli Standard prova için motion.start, ardından rehearse. SQLite her POST öncesi yer ayırır. Kayıtlı kimlikle sorguya devam edilir. Kimlik belirsizse yeniden gönderilmez. Kesin hatada veya 30 dakika dolunca ilk kontrolde iade. İki klipten sonra yalnız sunucunun motion.deliver ile verdiği sentetik teslim kaydı deneme jetonlarını kesinleştirir. Gerçek dosya teslim kanıtı yok. Mobil demo eski onay akışında. Canlı bağlantı, anahtarlar ve ödeme kapalı.
Yeniden başlatma, kuyruk, cüzdan, iş servisi, bütçe, demo-worker, pilot ve sync testleri geçti. Web ve cihaz testi yapılmadı. Sonraki adım teslim kaydını doğrulanmış yerel MP4 çıktısına bağlamak.

## 041-L · Yerel MP4 teslimi
node --no-warnings motion-store-test.cjs geçici klasörde spin_edit.py --demo çıktısını kullanır. Python, OpenCV ve Windows H.264 gerekir. Eski motion.deliver kaldırıldı. Güvenilir sunucu çalışanı iki klipten sonra motion.stageVideo(account,id,buffer) ile en fazla 32 MiB, tam 9:16, 360×640–2160×3840, 24 fps, 192 kare demo MP4 kaydeder. SQLite içinde dosya ve SHA-256 tutulur. motion.collect(account,id) sahiplik ve bütünlüğü doğrular, ilk başarılı yerel okumada bir kez deneme jetonu keser. Tekrar okumak ücretsiz. Bu yerel sunucu teslimidir, telefona ulaşma kanıtı yok. Canlı kişisel medya için kullanılmamalı. Sonraki iş mobil teslim ve alındı kontrolü.
Kesik, yanlış süreli ve saklandıktan sonra bozulmuş dosya, başka hesap, yeniden başlatma ve tek tahsilat testleri geçti. Kuyruk, cüzdan, iş, bütçe, demo-worker, pilot ve sync geçti. Web ve iPhone testi yapılmadı. Canlı limit 0.

## 041-M · Mobil demo teslimi
Güvenilir özel ağda node --no-warnings start-demo.cjs <Wi-Fi IPv4> ile başlat. Geçici kod paylaşılmaz. Expo Go → Profil → Yerel sunucu demosu → Bağlan. Stüdyo → Outfit Spin → iki kombin → Sunucu demosuna geç → Standard → Örnek videoyu hazırla → Örnek videoyu izle → İzledim. Profil → Üretimlerim → Sunucu videolarımı aç ile tekrar izle.
Yalnız bu akışta sunucu hazır outfit.mp4 dosyasını doğrular. HEAD ve aralıklı GET tahsilat yapmaz. İlk kareden sonra mobil onay düğmesi açılır. Sunucu aynı oturumda başarılı GET ve açık onay arar. Tam izleme veya galeri kaydı kanıtlanmaz. Oturum HTTP, yerel demo hesabı ortaktır. Gerçek fotoğraf aktarımı ve sağlayıcı çağrısı yok.
sync, local-demo, motion-store, pilot, mobil testler ve iOS dışa aktarma geçti. Fiziksel iPhone ve web testi yapılmadı. Canlı limit 0.
## 041-N · iPhone sunucu demosunda paylaşım
041-M cihaz kaydında oynatma ve tamamlanan iş görüldü. Tamamlanmış Standard Outfit Spin (2 kombin) açıldığında iOS paylaşımı paketteki outfit.mp4 kopyasını kullanır. Oturum adresi ve fotoğraf paylaşılmaz, ek tahsilat yok. Kişisel çıktılara bu yöntem uygulanmamalı.
Sync, local-demo, pilot, mobil testler ve iOS export geçti. Cihazda Üretimlerim üzerinden tekrar açıp Videoyu Kaydet ve değişmeyen bakiyeyi doğrula. Canlı limit 0.

## 041-O · İlk giydirme sonucuyla ikinci istek provası
python -B spin_inputs.py → selfie ve iki kombin → İlk sonuç görseliyle ikinci adımı dene. İlk kombinle tam boy 9:16 kareyi elle seç. Seçim yalnız o kontrol için RAM’de kullanılır. Görselin gerçekten ilk kombini gösterdiği otomatik doğrulanmaz. tryon-max girdisi hazırlanır, gönderilmez. Demo klibi değişmez. Python arayüz ve pilot testleri geçti. Sonraki adım iki sonucu hareket referanslarıyla eşlemek. Canlı limit 0.

## 041-P · Hareket eşleme
python -B spin_inputs.py → İki sonucu hareketle eşleştir. İki ayrı 9:16 tam boy sonuç seç. Evet ile izinli çekimin ilk 9 saniyesi, Hayır ile çizim örneği kullanılır. Sıra elle doğrulanır. Geçici hareket klipleri temizlenir. Önizleme hareket aktarmaz. 6 Python testi, pilot ve hareket planı geçti. Web ve iPhone testi yapılmadı. Sonraki adım iki hareket çıktısını yerel kurguya almak. Canlı limit 0.

## 041-Q · Masaüstünde son kurgu
python -B spin_inputs.py → İki hareket klibini birleştir → iki farklı dikey klip (aynı çözünürlük, en az 5 sn) → yeni MP4 adı → 95 ve 96. karelerde pozu elle kontrol et → MP4 kaydet. Örnek için mobile/clips/luxury.mp4 ve weekly.mp4 kullanılabilir. İptalde geçici kurgu silinir. Çıktı sessiz, 24 fps, 192 kare. 9 Python testi ve pilot geçti. Web ve iPhone denenmedi. Yapay zekâ çağrısı yok.

## 041-R · Masaüstü stüdyo akışı
python -B spin_inputs.py ile aç. İlk sonuç ikinci istek provası başarılı olunca RAM’de tutulur. Hareket eşleme yalnız ikinci kareyi ister. Giriş değişimi, sıralama veya Temizle ilk sonucu ve aşamayı sıfırlar. Sıra doğru → Kurguyu aç ile iki hazır hareket klibi elle seçilir. Bağımsız kurgu da açık. Otomatik giydirme ve hareket üretimi kapalı. 9 Python testi ve pilot geçti. Web ve iPhone denenmedi. Harcama 0.

## 041-S · 29 Aralık 2026 · İlk ücretli deneme öncesi
node --no-warnings spin-budget.cjs çevrimdışı tahmin verir. FASHN API On-Demand Pricing Balanced 1K 4 kredi, fal.ai Kling 2.6 Standard Motion Control 10 sn. Tek geçiş 1 USD. Yükleme alt sınırlarını hesapta doğrula. Demo pricing.cjs hareket tahmini farklı, canlı satışa bağlama. Canlı limit 0. Mobil HTTP demo fotoğraf taşımaz. İlk ücretli adım için ayrıca bütçe ve izin gerekir. Önce ilk tam boy sonucu incele, onaysız ikinci aşamaya geçme. spin-budget, pilot ve pricing geçti.

## 041-T · Tek kombin ön kontrolü
python -B spin_inputs.py → Selfie ve Kombin 1 → İlk kareyi kontrol et. Yalnız iki JPEG yerel Node sürecine geçer. Product-to-Model için num_images=1, Balanced 1K, 9:16 doğrulanır. Fotoğraf kalitesi değerlendirilmez. Canlı gönderim kilitli. Python giriş, pilot, pricing ve bütçe testleri geçti. Web ve cihaz denenmedi.

## 041-U · Tek kare izni
Canlı limit kodda 0. Tek kare üretim izni düğmesi anahtar istemez. Etkinleştirme için ayrıca kullanıcı izni gerekir. Hazırlanan akışta onaydan sonra maskeli anahtar yerel boruyla aktarılır. ~/.project-v/first-041-u.lock ilk gönderim öncesi alınır. Zaman aşımında otomatik tekrar yok. Kilit yalnız bu kullanıcı profilindeki denemeyi korur, sağlayıcı tarafında harcama üst sınırı değildir. Sonuç RAM’de. Altı Python giriş testi, spin-once, pilot ve pricing geçti. Canlı servis, web ve telefon sınanmadı.

## 041-V · Manuel kare onayı
Masaüstünde ilk sonucu dosyadan seç veya ileride izinli FASHN çıktısını incele. Selfie, ilgili kombin ve sonuç yan yana gösterilir. Üç kontrol işaretlenmeden onay açılamaz. Kapatma ve ret eşlemeyi durdurur. Yalnız Kombin 2 değişince ilk onay korunur. İkinci sonuç eşlemeden hemen önce ayrıca incelenir. Bağımsız hazır klip kurgusu korunur. 12 Python testi, pilot ve tek gönderim testleri geçti. Otomatik yüz analizi, canlı çağrı, web veya telefon testi yok. Limit 0.

## 041-W · İki hareket isteği ve sıralı kurgu
Sıra onayından sonra MotionBatch iki Kling 2.6 Standard girdisini bellekte .invalid adresleriyle eşler. Ağ ve ücretli gönderim yok. İki yerel çıktı elle seçilir. Kimliklere göre sıralanır, eksik ve tekrarlı teslim reddedilir. Ters teslim ve kurgu testi geçti. Gerçek yükleme, kalıcı sağlayıcı iş kimliği bağlantısı ve otomatik indirme henüz yok. 8 Python testi, motion-store, spin-queue ve pilot geçti. 100 FASHN kredisi 7,50 USD. 4 kredi ve iki 5 sn klip için tek deneme tahmini 1 USD. Web ve telefon sınanmadı.

## 041-X · Çevrimdışı fal aktarım testi
python -B -m unittest spin_transfer_test. FalTransfer.advance_to_edit test istemcisiyle dört girdiyi iki işe bağlar, beklerken None döner, tamamlanan dosyaları geçici klasöre alıp kurguyu çalıştırır. Klasör ömrünü çağıran yönetir. Bozuk indirme aynı oturumda yeniden üretim yapmaz. Python iş kimlikleri yalnız bellekte. Gerçek SDK, kalıcı kayıt ve masaüstü bağlantısı henüz yok. Canlı limit 0. Aktarım, eşleme, pilot, motion-store ve spin-queue geçti. Web ve cihaz denenmedi.

## 041-Y · fal HTTP ve yerel iş kaydı
spin_http.py requests üzerinden yükleme, kuyruk, durum ve sonuç adreslerini bağlar. Canlı limit 0. Onaylı eşlemeler yerel kurguya devam eder. Etkinleştirme için ayrı bütçe ve izin gerekir. ~/.project-v/fal-pilot.sqlite yalnız eşleme özeti, sıra ve uzak kimlik tutar. Aynı dosya baytları ve sırayla yeniden seçim gerekir. Eksik kimlik veya başka eşleme yeni ücretli işi engeller. Otomatik açılışta devam yok. Bağlantılar https://docs.fal.ai/ ve https://fal.ai/models/fal-ai/kling-video/v2.6/standard/motion-control/api üzerinden canlı pilot öncesi yeniden doğrulanmalı. 17 Python testi ve pilot geçti. HTTP yanıtları taklit edildi, gerçek ağ, cihaz ve web denenmedi.

## 041-Z · 29 Aralık 2026 · Pilot denetimi
FASHN ve fal limitleri 0. Önceki gerçek 041-X kimliği 60e1451. 23 kök Node test dosyası, 19 Python testi ve mobil npm test geçti. Tarayıcı, telefon ve ücretli API denenmedi.
FASHN tek karede kimlik alındıktan sonra bağlantı koparsa aynı hazırlanmış görsel baytlarıyla tekrar giriş yalnız GET yapar. Kimlik alınmadıysa durur. Tamamlanan ilk kare yalnız bellekte, kapanınca otomatik kurtarılamaz. fal eşleme uyuşmazlığı yüklemeden önce durur.
Canlı satışa kapalı. İlk denemeden önce ilk sonucu açık seçimle yerel kaydetme ve tekrar açma ekle. Sonra yalnız ilk kare için ayrıca izin ve hesap fiyat doğrulaması gerekir. İkinci giydirme dosyadan seçiliyor, gerçek ikinci istek yok. fal sağlayıcı ve tüm mobil kişiselleştirme zinciri sahada doğrulanmadı. Demo fiyatı satışta kullanılmaz.

## 042-A · İlk kareyi kaydet ve yeniden aç
python -B spin_inputs.py → selfie ve ilk kombini seç → İlk sonucu aç ve incele → üç kontrolü onayla → Onaylı ilk kareyi kaydet. Proje dışına yeni JPEG seç. İlk kare otomatik kaydedilmez. Oturum kapanmadan kaydet. Tekrar açınca selfie ve ilk kombini yeniden seç, kaydedilen JPEG’i aç ve yeniden onayla. Mevcut dosyanın üzerine yazılmaz. 20 Python testi, pilot ve spin-once geçti. Gerçek API, web ve iPhone denenmedi. Limitler 0. 042-B için ayrı harcama onayı bekleniyor.

## 042-B1 · İlk görsel için ücretsiz ön kontrol
python -B spin_inputs.py → Selfie ve Kombin 1 → İlk kareyi kontrol et · Tek kombin. Hazırlanmış JPEG boyutları, kadraj ve selfie ışığı gösterilir. Bozuk, eksik, tek renkli veya aynı pikselli çift durdurulur. Uyarılar öneridir. Yüz ve kıyafet kullanıcı tarafından kontrol edilir. Canlı izin öncesinde vazgeçme testi dahil 21 Python testi ve Node pilot ile spin-once geçti. Web ve telefon denenmedi. Limit 0. Gerçek ilk üretim için bütçe ve ayrı izin bekleniyor.

## 042-B2 · Mobil akış ve iPhone başlangıcı
Depo kökünde node iphone.cjs --check ile Wi-Fi IPv4 kontrolü, node iphone.cjs ile Expo Go LAN 8082. Her başlatmada adres yeniden seçilir. Güvenilir ağda aynı Wi-Fi üzerinden yeni QR okutulur. Akışta dokunma ile oynatma, yerleşik klip favorileri, stüdyoda zorunlu ve isteğe bağlı kombin sayısı. Mobil testler, pilot, Wi-Fi testi ve iOS export geçti. Fiziksel cihaz ve web denenmedi. Harcama yok.

## 042-B3 · Expo oturumunu tekrar kullan
node iphone.cjs Wi-Fi üzerinde 8082–8085 aralığında Metro kök dizinini ve iOS paket adresini kontrol eder. Eşleşen en yüksek portun QR kodunu gösterir. Yeni sunucu gerekiyorsa Expo kendi adresini gösterir. Açık süreçleri kapatmaz. İki aktif oturumda 8083 QR kodu OpenCV ile doğrulandı. iphone-test ve pilot geçti. Telefonda yeni kod denenmedi.

## 042-B4 · Mobil video keşfi
Ana ekranda üç çizim klibi dokunarak oynatılır. Şablonu aç seçilen detaya gider. Keşfet kartında İzle akışı seçilen klipten başlatır. Stüdyo sıradaki fotoğrafı, işlem özeti bakiye ve kalacak jetonu gösterir. Mobil testler, pilot ve iOS export geçti. Fiziksel cihaz ve web denenmedi. Gerçek üretim kapalı.

## 042-B5 · iPhone ekran düzeltmeleri
Giriş kapağı 9:16 alana sığar. Outfit Spin çiziminde yatay sıkıştırma kaldırıldı, saat yönünde kombin geçişi eklendi. 192 kare ve 8 sn korundu. Favoriler boşsa üç örnekten seçim yapılabilir. Kamera düğmeleri Selfie çek ve Kombin çek oldu. Mobil, sync, pilot ve iOS export geçti. Klipten 7 kare kontrol edildi. Yeni sürüm fiziksel cihazda ve webde denenmedi. Gerçek üretim kapalı.

## 042-B6 · Mobil keşif ve stüdyo
Dahili katalogda oynatılabilir kapak akışı, başlık detayı, kalp favorileri açar veya değiştirir. Video detayında tam ekran düğmesi oynatıcı üzerinde. Selfie ve kombin kontrolleri ayrı bölümlerde. Mobil testler, pilot ve iOS export geçti. Web ve fiziksel cihaz denenmedi. Gerçek üretim kapalı.

## 042-B7 · Ekip çekim planları
python -B team_studio.py → Çekim planları · Otomatik kurgu. Avlu Dönüşü 2×5 sn, Üç Durak 3×4 sn, Işık Yürüyüşü 1×7 sn veya uzun, izinli dikey 9:16 sabit hız çekim. Her klibin ilk yarım saniyesi atlanır, sırasıyla 4, 3 veya 6 sn alınır. Sessiz 540×960 24 fps demo ve kapak geçicidir. Kontroller sonrası taslak oluştur. Yayın ayrıca seçilir. Yalnız çizimlerle kurgu, plan seçimi, iptal, team-media ve pilot testleri geçti. Gerçek çekim ve cihaz testi bekliyor. Harcama yok.

## 042-B8 · Kurgu ritmi ve hareket metinleri
python -B team_studio.py → Video ritminden hareket metni hazırla → Örnekle dene. 120 sn sınırı. Ani değişimler ve yaklaşık bir saniyelik renk kaymaları kesim adayıdır. Ortanca plan süresi üç öneriden birini seçer. Hareketler önceden yazılmıştır, kişi hareketi tanınmaz. Metinler görselden video denemesi içindir. Kaynak yüklenmez, üretim veya yayın yapılmaz. 9 Python testi, team-media ve pilot geçti. Gerçek çekimle ve telefonda doğrulanmadı.

## 042-B9 · Yerel hareket tahmini
python -B team_studio.py → Video ritminden hareket metni hazırla → İzinli video seç. OpenCV HOG ve optik akış ile tek kişi için yürüyüş, dönüş veya poz değişimi tahmini. Belirsiz durumda ritim önerisi korunur. Yalnız toplam sürenin yarısından fazlasını kaplayan bir hareket öneriyi değiştirir. Ekip seçimi elle değiştirebilir. 12 Python testi, team-media ve pilot geçti. Hareketler sentetik vektörlerle sınandı. Çizim örneği belirsiz. Gerçek insan çekimiyle doğruluk, web ve telefon denenmedi. Ağ çağrısı veya harcama yok.

## 042-B10 · Bölüm bazında ekip kontrolü
python -B team_studio.py → Video ritminden hareket metni hazırla → Örnekle dene veya İzinli video seç → Hareketleri incele. Her bölümde %15, %50 ve %85 konumlarından kareler gösterilir. Seçim ve geri alma yalnız Plana uygula ile geçerli olur. Öneri tekrar hesaplanır. Planı kopyala ekip kararlarını da içerir. Kareler kaydedilmez. Kararlar oturuma özeldir. 15 Python testi ve pilot geçti. Gerçek insan çekimi, web ve telefon denenmedi. Canlı harcama yok.

## 042-B11 · Instagram adayları
python -B team_studio.py → Instagram · Trend adayları. Gönderi bağlantısı, fikir adı, izlenme ve beğeni elle girilir. Takip parametreleri saklanmaz. Aynı kod ölçümü günceller. Kısa liste ve son ölçüm ~/.project-v/trends.sqlite içinde kalır. Deneme puanı erişim ve beğeni oranına dayanır, hız ölçmez. Otomatik veri çekme, yayın veya ödeme yok. 18 Python testi, team-media ve pilot geçti. Web ve cihaz denenmedi.

### 042-B12 · Trend ölçümleri
Trend adaylarında aynı bağlantıyı yeni sayılarla kaydet. Ölçüm geçmişi UTC gösterir. Aynı saniyedeki kayıt düzeltilir. Eski adayların son kaydı başlangıç ölçümü olur. En hızlı yükselenler, son ölçüm ile en az bir saat önceki en yakın ölçüm arasındaki saatlik izlenme farkına göre sıralar. Aday silinince geçmişi de silinir. Otomatik veri çekme ve ücretli çağrı yok.
20 Python testi, team-media-test.cjs ve pilot-test.cjs geçti.

### 042-B13 · Trendden üretim planına
Trend adayları → üretim için işaretli satır → Üretim planı hazırla → İzinli video seç veya Örnekle dene. Yalnız fikir adı aktarılır. Kopyalanan plan örnek provayı yerel çekimden ayırır. Plan oturuma özeldir. Instagram indirmesi, yayın, ücretli işlem yok. 8 Python testi, pilot ve team-media geçti. Web ve cihaz denenmedi.

### 042-B14 · Yerel üretim taslakları
Ekip Stüdyosu → Video ritminden hareket metni hazırla → Örnekle dene veya İzinli video seç → Taslağı kaydet. Taslak aç ile .vplan dosyasını seç. Fikir adı, kesimler, hareketler, ekip kararları ve seçilen plan korunur. Metin güncel plan tanımından oluşturulur. Kayıt elle yapılır. Video ve dosya yolu saklanmaz. Yeniden kare incelemek için aynı kaynak SHA-256 ile eşleştirilir. 21 Python testi, pilot ve team-media geçti. Web ve iPhone denenmedi. Canlı işlem yok.

### 042-B15 · Yerel üretim paketi
Video ritminden hareket metni hazırla → Taslak aç veya Örnekle dene → Üretim paketi. Eksikleri kontrol et ve .vpack.json kaydet. Paket 1 selfie, sabit kombin sayısı, planın standart hareket komutları, ayrı ekip kararları, kırpma aralıkları ve 24 fps kurgu karelerini içerir (bitiş hariç). Fiyat boş, yayın kapalı. Dosya katalog kaydı oluşturmaz. 22 Python testi, pilot ve team-media geçti. Web ve iPhone denenmedi.

### 042-B16 · Paketten kurguya
Çekim planları · Otomatik kurgu → Üretim paketi aç → .vpack.json → İzinli çekimleri sırayla seç. Yerel planla eşleşen paket adını ve zamanlamayı kullanır. Plan düğmesine basmak manuel moda döner. MP4 ve kapak geçici olarak forma aktarılır. İzin, test, fiyat ve katalog kaydı ekipte kalır. 24 Python testi (örnek kliplerle arayüz ve kurgu dahil), pilot ve team-media geçti. Web ve iPhone denenmedi. Canlı işlem yok.

### 042-B17 · Mobil ekip önizlemesi
Profil → Yerel sunucu demosu → Bağlan → Sunucudan yenile → İzle → Stüdyoda kullan. Yalnızca yerel yayındaki şablonlar görünür. Sunucuya fotoğraf gönderilmez. Başlık, süre, kombin sınırı ve deneme jetonu panelden gelir. Paket → kurgu → geçici katalog → yerel HTTP video aralığı ve mobil stüdyo durumu testi geçti. Pilot, mobil testler ve JSX ayrıştırması geçti. Gerçek iPhone oynatımı ve web denenmedi.

### 042-B18 · İkinci kombin ve canlı üretim eksikleri
spin-once.cjs secondOnce yalnızca çevrimdışı test bağlantısıyla çalışır. Onaylı ilk sonuç ve Kombin 2 ile tryon-max isteği hazırlar. Ayrı .second kaydı sayesinde kayıtlı iş kimliğiyle devam eder. İlk kare, ikinci kare ve hareket için canlı harcama sıfır. spin_inputs.py hâlâ ikinci sonucu dosyadan bekler. Sırada onaylı ilk kareden ikinci kareye masaüstü bağlantısı, sonuç kontrolü ve kayıt var. Gerçek sağlayıcı maliyeti ve kalite ölçülmedi. Mobil sunucu demosu kişiselleştirme yapmaz. 21 Python testi, spin-once, spin-queue, motion-store ve pilot geçti. Web ve iPhone denenmedi.

### 042-B19 · Masaüstü ikinci kare provası
python -B spin_inputs.py → selfie ve iki kombin → İlk sonucu aç ve incele → İkinci kareyi dene · Çevrimdışı. secondOnce geçici prova kaydı ve sahte yanıtla istek eşlemesini kontrol eder. Üretim yok. Hazır ikinci 9:16 sonucu inceleyip onayla. JPEG olarak proje dışında kaydet veya doğrudan hareketle eşleştir. Giriş değişirse ikinci onay temizlenir. 21 Python testi, spin-once ve pilot geçti. Web, iPhone ve canlı sağlayıcı denenmedi.

### 042-B20 · İlk kare kontrolü
FASHN product-to-model, balanced 1k, tek çıktı, yüz referansı dahil tahmini 3 kredi (0,225 USD). https://docs.fashn.ai/api-reference/product-to-model ve https://help.fashn.ai/plans-and-pricing/api-pricing . Gerçek bakiye ve tüketim ölçülmedi. Canlı limit 0. Bozuk, tek renk, girişle özdeş, animasyonlu veya oranı uygun olmayan ilk sonuç onaya geçmez. Teknik ret ücret iadesi anlamına gelmez. Sağlayıcı geçmişini kontrol et. 22 Python testi, spin-once ve pilot geçti. Web, telefon ve canlı üretim denenmedi. Sonraki adım açık bütçe ve görsel gönderim onayından sonra tek sonuçta yüz, kıyafet, poz ve gerçek kredi farkının kontrolü.

### 042-B21 · Mobil arayüz ve genel kontrol
30 referans görüntüsü, ZIP dosya adı sırasıyla 1–30. Arşiv depoya alınmadı. Renkler #0d0a13 zemin, #251f31 yüzey, #c6abff vurgu. Sistem yazı tipi.
- 1–7 Tanıtım ve izinler. Üç klipli giriş, atlama, fotoğrafsız demo. Bildirim ve takip isteği eklenmedi.
- 8–11 Teklif, üyelik ve giriş. Demo paket seçimi mevcut. Abonelik, geri yükleme, sosyal giriş ve süreli kampanya yok.
- 12–14, 16–21, 25 Katalog. Üst menü, kategori baloncukları, vitrin, yatay koleksiyonlar, ekip kataloğu, arama. Trend sırası editoryal. Sekiz şablon, üç klip, altı görsel. Özel çekim eksik.
- 15, 29–30 Oluşturma. Önizleme, talimatlar, selfie ve kıyafet alanları, kamera, arşiv, kırpma. Çözünürlük seçimi, dosya arşivi ve gerçek üretim yok.
- 22–23 Akış ve geçmiş. Yerel klipler, favoriler, işlemler ve oturum önizlemeleri. Sosyal gönderi ve bulut geçmişi yok.
- 24, 26–28 Araçlar. Mevcut demolar ve yerel katalog bağlandı. Harici üretken düzenleme modelleri yok.
Testler: iOS Expo export, mobil testler, sekiz şablon ve beş sekme için simüle edilmiş yönlendirme, pilot ve team-media geçti. Fiziksel cihaz, web ve gerçek servisler doğrulanmadı. Bütçe sıfır.
Öncelik: küçük iPhone ekranında medya seçimi, geri dönüş, klip duraklatma ve geçmiş testi. Ardından sekiz özgün dikey kapak ve her şablona uygun örnek klip. Ücretli pilot için ayrı izin bekleniyor.

### 042-B22 · İlk sonuç ve ekip kataloğu
İlk kare işlem kimliği, doğrulanan ve onaylanan görsel diske yazılana kadar saklanır. Aynı girdilerle tekrar deneme yalnız durum sorgusudur. Kurtarma sağlayıcıdaki erişim süresine bağlıdır. Canlı limit 0. Temizle ekip şablonunu korur. Bağlı katalog Şablonlar, Akış ve Stüdyo ekranlarında 15 saniyede bir ve ön plana dönüşte yenilenir. Ekip demosu başlangıç ve onayda yeniden kontrol edilir. Bağlantı hatası veya değişiklikte işlem durur, varsa rezervasyon iade edilir. 11 Python testi, spin-once, pilot, team-media, studio ve demo geçti. Android ve iOS Expo export başarılı. Fiziksel cihaz, web ve canlı sağlayıcı doğrulanmadı.

### 042-B23 · Cihazda demo geçmişi
Stüdyo demo bakiyesi, işlem geçmişi ve son 10 üretimin adı, süresi ve kombin sayısı iki dönüşümlü yerel dosyada tutulur. Fotoğraf ve URI kaydedilmez. Çalışma veya onay aşamasındaki rezervasyon yeniden açılışta tek kez iade edilir. Fotoğrafsız prova ve yerel sunucu ayrı kalır. Profil → Cihazdaki demo verilerini sil, favoriler dahil yerel demo verilerini sıfırlar. Bu kayıt gerçek ödeme için yetkili kaynak değildir. ledger, studio, demo, media, shareClip, pilot, team-media ve Android/iOS Expo export başarılı. Web ve gerçek cihaz denenmedi.

### 042-B24 · Mobil vitrin
Klip/kapak ayrımı, karttan favori seçimi, kategoriye dönüş, Trend filtresi, alt menü, sabit detay düğmesi, kaydırılabilir talimat paneli ve selfie/kombin alanları. node mobile/showcase-test.cjs üç simüle genişlikte kategori, menü ve favori eylemlerini kontrol eder. Görsel cihaz testi değildir. Mobil ve pilot testleri, iOS ve Android Expo export başarılı. team-media eşzamanlı paketlemede ECONNRESET verdi, tek başına tekrar geçti. Web ve fiziksel cihaz denenmedi. Canlı hizmet açılmadı.

### 042-B25 · Özgün moda kapakları
Sekiz şablonun konsept görselleri mobile/covers.js üzerinden eşlenir. 358 × 539 JPEG kapaklar vitrin, arama, favoriler, araçlar ve demo mağazasında kullanılır. Üç demo videosu illüstrasyondur. Kapaklar kullanıcı sonucu değildir. iOS ve Android export içinde 8/8 JPEG içerik karşılaştırması geçti. Showcase, studio, media, demo, ledger, shareClip ve pilot testleri geçti. Fiziksel cihaz ve web denenmedi. FASHN ve fal.ai kapalı.

## 042-B26 · 29 Aralık 2026 · Medya arşivim

Stüdyoda kullanıcı onayıyla selfie veya kombin kopyası uygulama belgelerine eklenir. Profil ve medya seçiminden tekrar kullanılabilir. Toplam 24 görsel, dosya başına 16 MiB. Aynı kategoride aynı içerik ikinci kez kaydedilmez. Silme bağlı seçimi ve ilgili oturum önizlemesini kaldırır. Stüdyo temizliği arşivi korur, demo sıfırlama arşivi de siler. Galeriye yazılmaz. Canlı limit 0.

Mobil testler, pilot ve ekip medya testleri geçti. Expo çevrimdışı iOS ve Android dışa aktarımı başarılı. Dosya sistemi testi simülasyondur. Web testi çalıştırılamadı. iPhone kontrolü için bir selfie ve kombin kaydet, uygulamayı kapatıp aç, Profil üzerinden kullan, bir kopyayı sil ve galeriyi kontrol et. Sonraki plan 042-B27 logo ve açılış ekranı.

## 042-B27 · 29 Aralık 2026 · Project V marka kimliği

mobile/brand içinde SVG, PNG sürümleri ve kullanım rehberi var. Uygulama simgesi ve Android uyarlanabilir simgesi yapılandırıldı. Tanıtımda ilk video karesine kadar logo gösterilir, hata veya 3,5 saniye sonunda kalkar. Üst çubukta V ve marka adı birlikte kullanılır. expo-splash-screen kurulu olmadığı için işletim sistemi açılış ekranı ayrıca yapılandırılmadı.

Mobil, showcase, pilot ve ekip medya testleri ve iki platformda çevrimdışı Expo export geçti. Web ve fiziksel cihaz testi yapılmadı. Sonraki kontrol bağımsız derlemede simge ve yerel açılış ekranı. Canlı limit 0.

## 042-B28 · 29 Aralık 2026 · Mobil arayüz

Ortak tema ve boş durum bileşeni eklendi. Profil, geçmiş, Stüdyo ve vitrin düğmeleri uyumlu hale getirildi. Arşive kayıt ve medya açma ayrı mesajlarla gösteriliyor. Alt sekmelere erişilebilir adlar eklendi.

Mobil testler, pilot, ekip medya, showcase ve altı dosyada JSX kontrolü geçti. Otomatik inceleme Visual Studio telemetri isteği nedeniyle Expo export işlemini engelledi. Web, yeni paket ve gerçek cihaz doğrulaması açık. Canlı limit 0.

## 042-B29 · 29 Aralık 2026 · Ürün kontrolü ve akışa dönüş

Discover artık akıştan açılan detayda izlenen klibin anahtarını saklar. Akışa dön aynı klibi ilk sırada açar. Klip kaldırılmışsa mevcut listenin başı kullanılır. Katalogdan açılan detayın geri yolu değişmez. Test gerçek Discover olaylarını taklit edilmiş mobil kontrollerle çalıştırır. Saniye konumu korunmaz.

Karşılaştırma bu dosyadaki 30 MIU ekranı incelemesine dayanır. Güncel rakip sürümü, sağlayıcıları ve kalite ölçümleri doğrulanmadı.

| Öncelik | Bulgu | Kabul ölçütü |
|---|---|---|
| Yayın engeli | App.js onay sonrası fotoğraf sırası ve varsa hazır klip gösteriyor. Kişiselleştirilmiş video kanıtı yok. | Bütçe ve izin sonrasında Outfit Spin ile tek selfie ve iki kombin kullanarak 8 sn MP4 teslimini, yüzü, kıyafeti ve gerçek maliyeti kontrol et. |
| Yayın engeli | MIU ekranlarında paketler ve giriş var. Mobil demo bakiyesi yerel. | Satıştan önce sunucuda satın alma doğrulaması, tek kayıt, iade, geri yükleme ve kullanıcıya özel erişimi test et. |
| Yüksek | Sekiz kapak var. Discover içinde Outfit Spin, Weekly Outfits ve Luxury Walk için klip var. | Kartta klip ve görsel önizlemeyi ayır. Kalan beş şablona yalnızca ekip onaylı örnek ekle. |
| Yüksek | Fotoğraf arşivi cihazda. | Gerçek telefonda izin reddi, yeniden açma, silme ve sıfırlamayı kontrol et. Canlı aktarım öncesi saklama ve silme kurallarını doğrula. |
| Sonra | Geçmiş ve Profil üzerinden aynı kayıtlara ulaşılıyor. | Tek veri kaynağını koru. Kullanıcı testi olmadan kısayolları kaldırma. Rötuş ve efektleri ertele. |

Showcase, studio, ledger, pilot, spin-once, spin-queue ve motion-store geçti. Web testi, Expo paketleme ve fiziksel cihaz doğrulaması açık. Canlı limit 0.

## 042-B30 · Katalog önizlemeleri

Vitrin, arama ve favorilerde örnek video, galeri videosu ve görsel önizleme ayrıldı. Aramada yalnız videolu şablonlar anahtarı ekip tercih sırasını korur ve videosuz seçimleri eler. Filtre temizlenince tümü görünür. Tekrarlanan Outfit Spin kartı kaldırıldı. Üç örnek klip ve beş görsel var. Showcase, studio, JSX ve pilot kontrolleri geçti. Telefon, web ve Expo paketi doğrulanmadı. Canlı limit 0. İlk üretim hedefi bütçe ve izin sonrasında Outfit Spin, bir selfie ve iki kombin.

## 042-B31 · Outfit Spin çevrimdışı teslim provası

node --no-warnings spin-rehearsal-test.cjs komutu 11 girdi testini ve spin-once kontrollerini çalıştırır. Ardından sentetik kimliklerle iki sahte FASHN karesini hareket kuyruğuna eşler. fal.ai yerine yerel yanıtlar kullanır. Weekly örneğinden kesilen iki referans, sağlayıcı çıktısı yerine kurguya girer. Geçici 8 sn sessiz MP4 doğrulanır ve prova sonunda silinir. Başka kullanıcı teslim alamaz. İki okumada yalnız bir kez 40 demo jetonu düşer.

Prova, pilot ve kuyruk testleri geçti. Web ve cihaz testi yapılmadı. Canlı limit 0. Gerçek FASHN ikinci kare ve fal.ai aktarımı çevrimdışı aşamada. Yüz, giysi, hareket tutarlılığı ve gerçek maliyet ölçülmedi. Bütçe ve görsel aktarım onayı olmadan canlı işlem yok.

## 042-B32 · İlk deneme ön kontrolü

python -B spin_check.py iki canlı limitin sıfır olduğunu denetler. spin_inputs.py içinde Giydirme adımlarını kontrol et üç hazırlanmış JPEG için çözünürlük, kadraj, tek renk ve tekrar kontrolü yapar. Yüz ve giysi uygunluğu insan incelemesi gerektirir.

python -B spin_check.py --olcum yalnızca sonradan girilen tüketimi hesaplar. FASHN kredi sayısı × ödenen USD/kredi + fal.ai kullanım USD. Tekrarlar dahil, bakiye yüklemesi hariç. Ağ bağlantısı ve gerçek harcama ölçümü yapılmadı. İkinci kare simülasyonu ve kilitli fal.ai taşıyıcısı canlı doğrulama bekliyor. 21 Python testi ve pilot geçti. Web ve cihaz testi yapılmadı.

## 042-B33 · Ekip stüdyosunda doğrudan kurgu

Trend adayını üretim için işaretle ve Üretim planı hazırla seçeneğini aç veya doğrudan ritim aracına gir. İzinli çekimi analiz et, planı seç ve Kurguya geç düğmesiyle paketi bellekte doğrula. Paket dosyasıyla çalışma seçeneği de korunur. Çekimleri sırayla seç. İptalde plan açık kalır. Başarılı kurgu plan pencerelerini kapatır, geçici MP4 ve kapağı stüdyo formuna aktarır. Kalıcı taslak isteniyorsa önceden kaydet. Hak ve test kutuları sıfırlanır. Otomatik yayın veya ücretli işlem yok.

Mevcut üç plan kullanılır. Analizden yeni bir koreografi oluşturulmaz. 12 ekip testi, doğrudan kurgu testi, pilot ve team-media geçti. Dosya seçimi simüle edildi, yerel kurgu çalıştırıldı. Web ve iPhone testi yapılmadı.

## 042-B34 · Özel kurgu planı

Ekip stüdyosu → Çekim planları · Otomatik kurgu → Özel plan oluştur veya aç. 1–5 kombin için ayrı hareket metni ve tam saniye girilir. Toplam en fazla 60 sn. Kapak sıfırdan başlayan 24 fps çıktı karesidir. Geçişler ardışık sahne sınırlarıdır. Her çekim için bir saniye ek pay gerekir. Hareket metni çekim talimatıdır. Yeni dosyaya kaydet ile yerel .vcut.json oluşturulur. Bu dosya Git dışında tutulur. Otomatik yayın veya ücretli çağrı yok.

11 Python testi, pilot ve ekip medya testleri geçti. 2+3 sn yerel kurgu 120 kare verdi. Kapak 48. karede ikinci çekimin ilk kullanılan görüntüsüyle eşleşti. Web ve fiziksel telefon testi yapılmadı.

## 042-B35 · Videodan özel taslak

Ekip stüdyosu → Video ritminden hareket metni hazırla → izinli yerel video veya örnek klip → isteğe bağlı hareket incelemesi → Videodan özel taslak. Hazır üç plandan bağımsızdır. Özel plan düzenleyicisinde öneriyi değiştir, Metinleri kopyala ile sahne yönergelerini incele, istersen .vcut.json olarak kaydet. Kurgu için ayrı izinli çekimler gerekir.

Geçişler tam saniyeye yuvarlanır. Aynı zamana gelenler birleşir. En kısa komşu çiftler en fazla beş bölüm kalana kadar birleştirilir. 60 saniyeyi aşan kaynaklar orantılı kısalır. Baskın hareket sürenin yarısını geçmezse belirsiz gösterilir. Kombin sayısı sahne önerisidir. Kıyafet tanıma veya canlı model çağrısı yoktur. İlk sahnenin ortası kapak önerisidir.

23 Python testi, pilot ve ekip medya kontrolleri geçti. Panoya yazma simüle edildi. Web ve fiziksel telefon test edilmedi. Bütçe 0.

## 042-B36 · Belirsiz hareketleri ekip tamamlar

Özel kurguda otomatik sabit poz kaldırıldı. Hareket seç menüsü veya serbest metin kullanılır. Belirsiz satırlar kaydedilebilir. Eski taslaklar dahil kopyalama, uygulama ve kesim öncesi eksik satırlar bildirilir. Hareket tanıma modeli değişmedi. Sosyal medya kapanışını elle ayır. 23 Python testi, pilot ve ekip medya testleri geçti. Web ve cihaz doğrulanmadı. Canlı harcama 0.

## 042-B37 · Merkezde hareket yönü

Belirsiz sahnelerde art arda en az iki uyumlu ölçüm varsa kaynak zamanı ve yön gösterilir. Kesimler atlanır. Bu bir poz tespiti değildir. Kopyalama ve uygulama için ekip hareketi yazmalı veya seçmeli. Örnekte 5 sahneden 2 yön ipucu çıktı. Düzeltme sonrası 13 hedefli Python testi ve pilot geçti. Ekip medya testinde aralıklı ECONNRESET araştırılmalı. Web ve telefon denenmedi. Harcama 0.

## 042-B38 · Yerel medya bağlantısı

Medya testinde Python işlemleri artık Node sunucusunu bloke etmiyor. Yalnız GET /sync için ECONNRESET veya UND_ERR_SOCKET alınırsa mevcut 6 saniye içinde bir kez yeniden dene. POST ve HTTP hataları tekrarlanmaz. team-media-test üç kez geçti. sync-test, catalog-sync-test ve pilot-test geçti. Web ve fiziksel cihaz denenmedi. iOS hata kodu eşleşmesi henüz doğrulanmadı. MediaPipe etkin Python ortamında yok, depoda .task modeli yok. Sonraki adım isteğe bağlı çevrimdışı poz takibi. Canlı harcama 0.

## 042-B39 · İsteğe bağlı eklem analizi

Etkin Python ortamında MediaPipe ve güvenilir yerel Pose Landmarker .task modeli varsa PROJECT_V_POSE_MODEL tam dosya yolunu alır. team_studio.py açıp yeni analiz başlat. Model seçilmezse OpenCV devam eder. Durum üst bilgi satırındadır. Örneklenen karelerden çıkarılan ölçümler kaydedilmez. İki el, omuz ve boyut değişimi tahminleri özel taslağa aktarılır. Yakınlaştırma, perspektif ve kısmi kadraj için ekip kontrolü gerekli.
31 Python testi, pilot ve ekip medya kontrolleri geçti. Gerçek model kurulu değil. Eklem testleri sentetik. Sonraki adım izinli klipte gerçek model doğrulaması. Web ve cihaz testi yapılmadı. Harcama 0.

## 042-B40 · Model ile yeni analiz

Windows'ta ekip-pose.cmd komşu project-v-pose-b40 sanal ortamını kullanır (MediaPipe 0.10.35, Google pose_landmarker_lite float16 v1). Kurulum ve model Git dışında. Standart team_studio.py değişmedi. Yeni video analizinde kısa eklem ipuçları soru işaretiyle gösterilir, onay yerine geçmez. Eski taslak korunur. 18,1 sn yerel deneme 106/115 kullanılabilir örnek, 3/23 kısa omuz tahmini, 0/5 baskın hareket. Bu doğruluk ölçümü değildir. Clearcut bağlantı girişimi başarısız oldu, ağsız çalışma garantisi yok. Hassas içerikten önce telemetriyi incele. Standart 31 test ve pilot, son düzenleme sonrası 17 hedefli test geçti. Web ve cihaz denenmedi. Ücretli API kapalı.

## 042-B41 · Kısa hareket ve kapanış kontrolü

Yeni analizde dört ardışık ölçümde tek bilek hareketi belirsiz ipucu olabilir. Kamera ölçek değişimi şüphesinde adım tahmini bastırılır. Karanlık son bölüm uyarısı otomatik kesmez. İpuçları oturumluk. MediaPipe bağlantı denemesi nedeniyle yöntem seçimi eklendi. Hayır standart OpenCV kullanır. Telemetri kapatıldığı doğrulanmadı. 18,1 sn klip standart modda kapanış uyarısı verdi. Bilek ve yakınlaştırma sentetik test edildi. 35 Python ve pilot geçti. Web ve cihaz denenmedi. Canlı harcama yok.

## 042-B42 · Özel taslakta zaman çizelgesi

Hareketleri incele ekranında çizgiden bölüm seç. İlk, orta ve son kareyi kontrol et. Bu bölümde bitir seçili bölümü dahil eder. Plana uygula ve Videodan özel taslak ile devam et. Hareket metinleri özel kurgu ekranında düzenlenir. .vplan keep değerini saklar, eski kayıtta tüm bölümler kullanılır. Kaynak ve hazır planlar değişmez. Standart analizde örnek 18,10 sn kaynağın 21. bölümü 13,32 sn sonunda bitti, özel taslak 13 sn oldu. 36 Python testi ve pilot geçti. Web ve telefon denenmedi. Harcama 0.

## 042-B43 · Özel taslak süresi ve geçiş kontrolü

Hazır plan ve özel taslak süreleri ayrıldı. Bir saniyeden kısa kırpılmış seçimde tüm videoya dönme, yuvarlama veya iptal seçenekleri var. Tüm videoyu kullan hareket kararlarını korur. Geçişi karşılaştır sonraki bölümün ilk karesini gösterir. Özel düzenleyici doğrudan açılır, çekim planı onaydan sonra görünür. .vcut.json yalnız çıktı planıdır. Kaynak aralığı için .vplan veya yeniden analiz gerekir. 36 Python testi ve pilot geçti. Web ve telefon denenmedi. Ücretli API kapalı.

## 042-B44 · Renk geçişleri ve kapanış önerisi

Yeni analizde merkez renk değişimleri arka plan ve kısa dalgalanmalarla karşılaştırılır. Turkuaz işaretler kıyafet değişimi kanıtı değildir. Tam saniye birleştirmede bu kesimlere öncelik verilir. Puanlar .vplan içinde saklanır. Son 6 sn içindeki kalıcı kararma bir kesimle örtüşürse özel taslak orada biter. Tüm videoyu kullan ile geri alınır. Standart test 18,10 → 13,32 sn, 4+3+2+2+2 sn, hareketler belirsiz. 39 Python testi ve pilot geçti. Web, telefon ve yeni MediaPipe koşusu yapılmadı. Ücretli API kapalı.

## 042-B45 · Özel kurgu kartları

Yeni analizden veya kaynak doğrulamasından sonra her kombin için ilk önerinin orta karesi bellekte gösterilir. Kurgu aralıkları ve hareket sayacı anlık güncellenir. Başka .vcut.json açıldığında görüntüler kaldırılır. .vplan açıldığında önce Hareketleri incele ile kaynağı doğrula. Referanslar plan dosyasına yazılmaz. Standart denemede 13 sn için 5 kare okundu. 40 Python testi ve pilot geçti. Web ve fiziksel cihaz denenmedi. Harcama 0.

## 042-B46 · Ad, kapak ve plan kontrolü

Özel taslakta verilen ad korunur. Ad yoksa kombin sayısı ve hareketten üretilir. Kapak önerisi kaynak önizlemelerinde parlaklık, kontrast ve keskinliğe göre seçilen sahnenin çıktı ortasıdır. Uygun görsel yoksa en uzun sahne kullanılır. Süre değiştiğinde Kapak öner ile yeniden hesaplanır. Kayıtlı kapak kendiliğinden değişmez. Hareket ve süre hataları satır numarasıyla gösterilir. Standart klip denemesi 13 sn, 48. kare. 41 Python testi ve pilot geçti. Web ve cihaz denenmedi. Harcama 0.

## 042-B47 · Genel denetim ve iade bildirimi

Karar — Yerel demo test edilebilir. Ücretli yayın için hazır değil. 32f18d9 üzerinde 32 adet *-test.cjs geçti. Değişiklik sonrası ledger, showcase, team-media ve sync tekrar geçti. Python keşfi 73 test geçti. Cihaz ve tarayıcı senaryoları bu denetimde çalıştırılmadı.

- Mobil ekip şablonunun doğrulaması başarısızsa iptal kaydı yazılmadan iade başarısı bildirilmemeli. App.js ve team.js artık kayıt sonucuna bakıyor. ledger-test iki depolama yuvası da doluyken hata, yeniden deneme ve yeniden başlatmada tek iadeyi sınar.
- 042-B48 önceliği — team-media.cjs ve mobile/team.js üzerinden önizleme, başlık, süre, kombin sınırı ve demo jetonu doğrulanıyor. Özel hareketler ve sahne zamanları bu sözleşmede yok. Sunucuda sürümlü planı şablon kimliğine bağla. Mobilde yalnız kimlik ve sürüm gönder. Plan değişirse eski teklifi jeton ayırmadan reddet. Kabul testi — aynı başlık ve fiyatla farklı hareket planları karışmamalı, 5 sahnenin sırası ve süreleri çevrimdışı kuyruğa taşınmalı.
- Canlı üretim — mobile/sync.js örnek girdiler kullanıyor. spin_check canlı limitleri 0, ikinci giydirme simülasyon. Gerçek kimlik ve kıyafet tutarlılığı, süre, ret ve yeniden denemeli maliyet ölçülmedi. Açık bütçe onayı olmadan açma.
- Yayın — yerel HTTP oturumu ve cihazdaki demo paketi gerçek hesap veya ödeme doğrulaması sağlamıyor. Hesap bazlı erişim, güvenli aktarım, medya silme, mağaza makbuzlarının tekil sunucu doğrulaması, gerçek cihazda kesinti ve kurtarma testi açık. MediaPipe telemetri kontrolü sürüyor.

## 042-B48 · Sürümlü ekip planı ve yerel kuyruk provası

Ekip panelinde kurgudan oluşturulan yeni taslakta sahne metinleri, süreler ve kapak saklanır. Elle yeni MP4 seçmek plan bağını kaldırır. Önceki plansız kayıtlar mevcut demo akışını kullanır. Sunucu planı ve katalog bilgisini sürümlendirir. Telefon /team/rehearse isteğinde yalnız id ve revision gönderir. Sunucu anlık bellek kuyruğunda sahne sırasını ve 24 fps aralıklarını hazırlar, telefona hareket metni veya dosya yolu dönmez. Telefon her adımda plan süresini gösterir. Demo oynatma hızı değişmedi. Kalıcı üretim işi veya ücretli çağrı yok.

team-media-test 5 sahne 360 kare, aynı ad ve fiyatta hareket değişimi, eski seçimde kesinti engeli, onayda iade ve bozuk süreyi sınadı. Pilot, local-demo, sync, mobil demo, ledger, showcase ve 14 Python testi geçti. Tarayıcı ve gerçek cihaz denenmedi. Sonraki adım 5 ayrı çekimden gerçek yerel kurgu ve prova sonucunu karşılaştırmak.

## 042-B49 · Beş klipli katalog provası

node --no-warnings team-media-test.cjs beş ayrı geçici numaralı test klibini 4+3+2+2+4 sn olarak kurgular. Yerel mobil katalog üzerinden tekrar alınan MP4 dosyasının 360 karesi, 540×960 boyutu, 24 fps hızı ve üçüncü klibin ilk karesinden alınan 168 numaralı JPG kapak doğrulandı. Dört kombinle başlatma hazırlığı eksik, beşle hazır. Başarıda 100→60, hatada 100→60→100, tekrarlı onay ve hata etkisiz. Geçici dosyalar temizlenir. Pilot, mobil demo, ledger ve 9 Python testi geçti. Gerçek cihaz oynatma, web ve yapay zekâ kalitesi test edilmedi. Harcama 0.

## 042-B50 · Yerel teslim ve kesinti provası

node --no-warnings team-media-test.cjs geçici katalog ve gerçek iki disk dosyası kullanır. Beş klip, örnek selfie ve kombin adresleri, mobil seçim, plan kuyruğu ve demo kayıt zinciri sınandı. İşlem ve onay sırasında iki ayrı yeniden açılış simülasyonunda birer 40 jeton iadesi, teslim sonrası 60 bakiye ve tek üretim özeti doğrulandı. Jeton dosyalarında fotoğraf yolları yok. Yazma başarısızsa iade başarı mesajı gösterilmez. Yedi Node test dosyası geçti. Fiziksel cihaz, tarayıcı ve canlı üretim denenmedi. 043 öncesi gerçek cihazda kapatıp açma, izinli girdiler ve açık bütçe onayı bekleniyor. Canlı limitler kapalı kalacak.

## 043-A · iPhone bağlantısı ve paket kontrolü

node iphone.cjs ile Expo başlat. Açık oturumda node iphone.cjs --verify ile QR göster ve iOS paketini kontrol et. --check eklenirse QR basılmaz. Bilgisayarda 4.0.19 için 4253992 bayt alındı. iphone-test, ledger-test, pilot-test geçti. Web ve iPhone kullanıcı akışı doğrulanmadı. Fiziksel testte ana stüdyo bakiyesini kaydet. Outfit Spin için 1 selfie ve 2 kombinle onay ekranında Expo Go tamamen kapatılıp aynı QR ile açılınca tek kesinti iadesi ve ilk bakiye beklenir. Fotoğrafsız deneme ayrı bakiyedir. Ücretli üretim kapalı.

## 043-B · 30.12.2026 tarife kontrolü

node --no-warnings spin-budget.cjs. Kaynak bağlantıları kodda. Balanced 1K yüz referanslı ilk çıktı 3 kredi, ikinci 1 kredi. Kling 2.6 Standard Motion Control 2 × 5 sn. Tek deneme tahmini 1 USD. Asgari yükleme 7,50 + 1 USD. Tek ücretli klip tekrarı toplamı 1,35 USD yapar, fal.ai bakiyesi 0,05 USD eksik kalır. Ödeme ekranı ve tüketim doğrulanmadı. Demo 40 jeton satış fiyatı değildir. Bütçe, fiyat ve pilot testleri geçti. İki canlı limit 0. 043-A fiziksel cihaz sonucu bekleniyor. 043-C için ödeme ve görsel gönderimine ayrı onay gerekiyor.

## 043-C · 30 Aralık 2026 · Yerel fotoğraf kontrolü

spin_inputs.py ilk kare ve iki kombin kontrolünde kısa kenarı en az 720 px olan görsellerin merkezinde ayrıntı azsa netlik kontrolü önerir. Seçimi engellemez. Düz kumaşta da uyarabilir. Sentetik JPEG ile test edildi. 15 Python testi, pilot-test ve spin-once-test geçti. Web ve cihaz testi yapılmadı. Canlı limitler 0.

## 043-D · Mobil stüdyoda doğrudan sıralama

3–5 kombin için hedef sıra düğmeleri, iki kombin için tek taşıma düğmesi. 2–5 kombin için 54 kaynak ve hedef çifti test edildi. Studio, showcase, pilot ve JSX kontrolü geçti. Web ve fiziksel cihaz denenmedi. Canlı işlem yok.

## 043-E · Ücretsiz kombin sırası önizlemesi

Stüdyoda 2–5 kombinle selfie gerekmeden yerel slayt gösterisi açılır. Şablon süresi eşit bölünür. Küçük görsele dokununca durur, seçilen kombine dönülebilir. Jeton ve API kullanılmaz. look-preview, studio, showcase, pilot ve JSX kontrolleri geçti. Fiziksel cihaz ve web denenmedi.

## 043-F · Son kontrolde fotoğraf değiştirme

Stüdyo düğmesi ücretsiz kontrolü belirtir. Uyarılı satırdan selfie veya kombin galeriden seçilip kırpılır. Sıra korunur, değişen seçim yeniden kontrol edilir. Medya, stüdyo, önizleme, pilot ve JSX kontrolleri geçti. Web ve fiziksel cihaz denenmedi. Canlı API ve ödeme yok.

## 043-G · Favorilerden Stüdyo’ya geçiş

Kayıtlı şablondaki Stüdyoda kullan düğmesi mevcut kombin sınırı kontrolünü kullanır. Favorilerden açılan detay aynı sekmeye döner. Liste kaydırma konumu saklanmaz. Showcase, studio, pilot ve JSX kontrolü geçti. Web ve cihaz denenmedi. Canlı işlem yok.

## 043-H · Detaydan liste konumuna dönüş

Favoriler, Keşfet rafları ve arama sonuçları detaydan dönüşte kaydırma konumunu bellekte tutar. Keşfet raflarında yatay konum ve genişletilmiş grup korunur. Keşfet sekmesinden ayrılınca bu ekranın belleği sıfırlanır. Showcase, pilot ve JSX kontrolleri geçti. Fiziksel cihaz ve web denenmedi. Canlı işlem yok.

## 043-I · Genel kontrol ve demo jetonları

Mobil npm test komutu artık showcase ve look-preview dahil 8 test dosyasını kapsar. Demo başlangıcında jeton ayrıldığı açıklandı. Son onay ikinci ücret izlenimi vermiyor. Muhasebe değişmedi.

26 mobil JS dosyası ayrıştırıldı. Test komutu dosya listesiyle eşleşti. Toplu Node ve Python kontrolleri telemetri riski nedeniyle engellendi, geçiş sonucu yok. Web ve cihaz doğrulanmadı. spin_check canlı limitleri 0 gösterdi.

Öncelik sırası
1. Ücretsiz cihaz provası. Seçim, sıralama, iade, yeniden açma ve tek kesintiyi doğrula.
2. Bütçe ve onay sonrasında izinli selfie ile iki gerçek kombin, iki hareket ve 8 sn çıktı kalitesini ölç. İkinci giydirme simülasyonda.
3. Satış öncesinde gerçek satın alma doğrulaması ve sunucu bakiyesini mobil akışa bağla. Demo fiyatını canlı fiyat olarak kullanma.

## 043-J · Son kontrolde ücretsiz demo paketi

Fotoğraf kontrolü geçtiğinde bakiye eksikse yeterli en küçük demo paketi sunulur. Mağaza ile aynı onay ve işlem geçmişi kontrolü kullanılır. Demo ayrı başlatılır. Demo, medya, ledger, showcase, pilot ve JSX kontrolleri geçti. Cihaz ve web denenmedi. Gerçek ödeme ve API kapalı.

## 043-K · Tek yerel stüdyo taslağı

Yerleşik şablonlarda onayla kaydet. Selfie ve kombinler medya arşivinde, sıra ve şablon ayrı kayıtta. Yeni kayıt için önce eski taslağı sil. Taslağı silmek fotoğrafları silmez. Kullanılan arşiv fotoğrafını silmek taslağı kaldırır. Otomatik kayıt ve özel ekip şablonu desteği yok. Arşiv simülasyonu, stüdyo, pilot ve JSX geçti. Cihaz ve web denenmedi. Canlı işlem yok.

## 043-L · Taslaklarım

Stüdyoda yerleşik şablonlarla birden çok yerel kayıt. İlk kombin veya selfie kapaktır. Eski kayıt korunur. Yeni kayıt ayrı oluşturulur. Taslak silme arşivi etkilemez. Arşiv fotoğrafını silmek ona bağlı taslakları kaldırır. 24 fotoğraf arşiv sınırı sürüyor. Arşiv, stüdyo, showcase, pilot ve JSX kontrolleri geçti. Web ve cihaz denenmedi. Canlı işlem yok.

## 043-M · Taslak adları ve güncelleme

Taslaklarım içinde ad değiştirilebilir (1–40 karakter). Açılan veya yeni kaydedilen taslağı onayla güncelle ya da yeni kayıt oluştur. Güncelleme eski arşiv fotoğraflarını silmez. Yarım yazmada önceki kayıt yedekten okunur. Arşiv simülasyonu, stüdyo, pilot ve JSX kontrolleri geçti. Web ve cihaz denenmedi. Canlı işlem yok.

## 043-N · Video akışı

Yerleşik ve ekip kliplerinde komşu kapakları ve ilk kareye kadar yükleme görünümünü ekledik. Galeri klibinde yalnız yükleme yazısı var. Mor çubuk oynatıcı süresini izler. Akış duraklatma durumunu korur. Showcase, pilot ve JSX kontrolleri geçti. Web ve fiziksel cihaz denenmedi. Ücretli işlem yok.

## 043-O · Kapak kadrajı ve Araçlar

Sekiz konsept kapak 358 × 539. Keşfet kartları ve Araçlar kapak oranını korur. Araçlar şablon süresi ve kombin bilgisini katalogdan okur. Üç yerel örnek 360 × 640, 24 fps, süreler 6/8/15 sn. Showcase bileşen simülasyonu ve pilot geçti. Web ve fiziksel cihaz denenmedi. Klip içerikleri değişmedi.

## 043-P · Yerel MP4 içinden kapak seçimi

Ekip Stüdyosu seçili videodan 9:16 merkez kadrajlı kapak önizler. Kaydırıcı ve önceki/sonraki düğmeleriyle kare seçilir. Kapak taslak kaydına kadar bellekte kalır. İzin ve geçiş onayları sıfırlanır. Üç demo klibinde ilk, orta ve son kareler, geçersiz indeks, izin ve geçici taslak kaydı test edildi. Pilot geçti. Masaüstü arayüzü, web ve cihaz denenmedi. Yayın veya ücretli işlem yok.

## 043-Q · Otomatik kapak adayları

Videodan kapak seç ekranında en fazla 35 kare yerel olarak örneklenir. Merkez netliği, ışık, zaman aralığı ve görsel farka göre en çok 5 seçenek sunulur. Seçim ekipte. Yüz ve kıyafet tanıma yok. Üç klipte beşer aday, sabit kare, bulanıklık, ışık, iptal, okuma hatası ve pilot kontrolleri geçti. Masaüstü arayüzü ve web denenmedi. Yayın ve ücretli işlem yok.

## 043-R · Kapaklarda isteğe bağlı poz puanı

ekip-pose.cmd üzerinden yerel modelle 9:16 kırpımın burun ve omuz hizası, ayak bileği ve uçlarının görünürlüğü ek puan getirir. Belirsiz veya çok kişili kareler standart puanı korur. 14 test ve pilot geçti. Sekiz konsept kapaktan üçü ek puan aldı. Outfit Spin beş aday verdi. MediaPipe Clearcut bağlantısı başarısız oldu. Arayüz ve web denenmedi. Ücretli işlem yok.

## 043-S · Outfit Spin görsel kontrolü

Sekiz saniyelik kurguyu kaydetmeden önce geçiş (95/96), başlangıç (0/96), orta (48/144) ve son (95/191) kareleri yan yana incele. Seçili selfie ve kombinler varsa yalnızca karşılaştırma için gösterilir. Görsel değerlendirmeyi ekip yapar. Dört spin_edit_test testi ve pilot geçti. Örnek dosyalarla Tk kontrolleri, iptal ve kayıt denendi. Gerçek yapay zekâ üretimi, web ve telefon denenmedi. Ücretli işlem yok.

## 043-T · Geçişte kayma uyarısı

Outfit Spin 95 ve 96. karelerde ortak görüntü ayrıntılarının hareketini kenarlar ve merkez için ayrı ölçer. Yatayda genişliğin veya dikeyde yüksekliğin %5 ve üzerinde kayma varsa baskın yön ve oran gösterilir. Yetersiz eşleşme belirsizdir. Kişi ya da kamera hareketini kesin ayırmaz, kaydı engellemez. Beş kurgu testi ve pilot geçti. Gerçek üretim, web ve fiziksel telefon denenmedi. Ücretli işlem yok.

## 043-U · 192 karede görsel uyarılar

Outfit Spin son kontrolünde 90 × 160 örnekler bellekte taranır. En az 12 kare duran görüntüler, siyaha yakın kareler ve tek karelik güçlü görüntü sıçramaları zaman aralığıyla listelenir. Satıra dokununca iki küçük önizleme açılır. Kasıtlı efektler de uyarı verebilir, kayıt engellenmez. Yedi kurgu testi ve pilot geçti. Gerçek üretim, web ve fiziksel telefon denenmedi. Ücretli işlem yok.

## 043-V · Demo sonucunda ayrı önizlemeler

Kişisel fotoğraf sırası önce açılır. Hazır klip varsa ayrı sekmede oynar. Paylaşım yalnızca iOS örnek klibine bağlıdır. Fotoğrafsız denemede doğrudan örnek açılır. Önizleme, paylaşım, demo, pilot ve JSX kontrolleri geçti. Web ve fiziksel cihaz denenmedi. Ücretli işlem yok.

## 043-W · Yerel sunucuda yanıt kaybı

Mobil istemci yenilemede aynı requestId ile işi bulursa bekleyen gönderimi temizler. Bağlantı hatasında eski bakiye etiketlenir, tekrar gönderme ve teslim onayı yenilemeye kadar kapanır. Bekleyen istek yalnızca istemci belleğinde tutulur. Yerel HTTP testinde tek iş, 40 jeton ayırma ve iptal sonrası 100 bakiye doğrulandı. Sync, pilot ve JSX geçti. Web ve cihaz denenmedi. Gerçek ödeme ve üretim yok.

## 043-X · Yeniden bağlanınca mevcut işleri takip

Yerel sunucu demosunda geçerli kodla aynı hesaba yeniden bağlanılır. Kod diske yazılmaz. /sync en fazla 50 kayıt içinde çalışan ve onay bekleyen işlere, ardından kuyruktakilere öncelik verir. Mobilde devam eden işler üstte gösterilir. Sunucuya ulaşmayan istek geri getirilemez. Yeni istemci ve kod, değişmeyen bakiye, SQLite yeniden başlatma, 51 yeni kayıt, hesap ayrımı, pilot ve JSX testleri geçti. Web ve fiziksel cihaz denenmedi. Canlı üretim yok.

## 043-Y · Ana arayüzde sunucu iş durumu

Keşfet ve Stüdyo düzenleme ekranlarında bağlı yerel demo sunucusunun mevcut 15 sn yenilemesi iş özetini besler. Onay ve teslim önceliklidir. Bağlantı hatasında uyarı gösterilir. Ayrıntılar için çubuğa dokunulur. Sync, pilot, showcase ve JSX kontrolleri geçti. Fiziksel cihaz ve web denenmedi. Canlı üretim veya ödeme yok.

## 043-Z · Uygulama içi demo sonuçları

Bağlantı sırasında aktif olduğu görülen iş tamamlanınca Keşfet, Stüdyo düzenleme veya sunucu ekranında sonuç bildirimi çıkar. Örnek MP4 veya işlem özeti tek dokunuşla açılır. Geçmiş işler tekrar bildirilmez. Bildirimler oturuma özeldir. Push bildirimi yok. Yerel HTTP, pilot, bileşen simülasyonu ve JSX geçti. Web ve cihaz denenmedi. Canlı üretim ve ödeme yok.

## 044-A · Ürün kontrolü

044-URUN-KONTROLU.md içinde demo ve ticari yayın ayrımı, öncelikler ve cihaz senaryoları kayıtlı. Sıradaki ücretsiz adım 044-B ile kişisel önizlemeyi hazır klipten ayırmak ve ekip araçlarını sadeleştirmek. Canlı üretim ve ödeme kapalı.

## 044-B · Tek onaylı demo

Standart demoda fotoğraf sırasını özette kontrol et. Başlatınca önizleme kendiliğinden açılır. Paylaşım yalnız hazır örnek klip içindir. Profil ve araçlardaki ekip sunucusu, elle son onay ve hata provası için geliştirme ortamında $env:EXPO_PUBLIC_TEAM_MODE="1" ayarlayıp Metro'yu yeniden başlat. Standart moda dönmek için değişkeni kaldırıp yeniden başlat. Bu seçenek arayüzü düzenler, erişim yetkisi vermez.

Sekiz mobil test dosyası, pilot ve sync geçti. Web ve fiziksel cihaz denenmedi. 044-C cihaz turunda standart modda iptali ilerleme sırasında dene. Canlı API ve ödeme kapalı.

## 044-C · iPhone demo paketi kaydı

240 deneme jetonu eklenirken hata görüldü. Expo 58 ile yerel JSON yazımı artık writeSync kullanıyor. Üretimlerim sunucu bağlantısı ekip moduna alındı. Sekiz mobil test dosyası, JSX kontrolü ve pilot geçti. Web denenmedi. Cihazda yeniden açınca önce geçmişi kontrol et. Önceki yazma sonradan tamamlanmış olabilir. 100 bakiye ile tek 240 paketinden sonra 340 ve tek yeni kayıt beklenir. Yeniden açınca aynı kalmalı. Düzeltme sonrası cihaz doğrulaması bekleniyor.

## 044-D · Stüdyo seçim akışı

Şablon örneği isteğe bağlı açılır. Selfie ve kombin panelleri ayrı gösterilir. Eksik zorunlu kombin otomatik seçilir. İsteğe bağlı kombin için boş karta dokunulur. Eksik taslakta sıradaki zorunlu seçim açılır. Sekiz mobil test dosyası, App.js JSX ve pilot geçti. Web ve fiziksel cihaz doğrulanmadı. 044-C bakiye kontrolü hâlâ cihazda bekliyor. Ücretli işlem yok.

## 044-E · Şablon ve klip uyumu

Outfit Spin, Weekly Outfits ve Luxury Walk ortak kapak listesinde klip çizimlerini kullanıyor. Haftanın stili iki Weekly Outfits görseliyle açılıyor. Beş konsept kapağı korundu. Sekiz mobil test dosyası, üç simüle genişlikte vitrin eşleşmesi, JSX ve pilot geçti. Web ve fiziksel cihaz denenmedi. iPhone'da kart ile klibi karşılaştır, 044-C bakiyesini ve 044-D seçim sırasını doğrula. Canlı API ve ödeme kapalı.

## 044-F · Vitrin ve alt menü

Haftanın stili, iki sütuna sığan kartlar, başlıklar ve çizgi simgeli beş sekme güncellendi. Sekiz mobil test dosyası ve pilot geçti. Vitrin simülasyonu 320, 390 ve 430 genişliklerini kullanıyor. Gerçek ekran yerleşimi doğrulanmadı. Web testi önceki telemetri reddi nedeniyle tekrarlanmadı. iPhone'da uzun başlıkları, yatay kaydırmayı, aktif sekmeyi ve önceki bakiye düzeltmesini kontrol et. Yeni bağımlılık veya harcama yok.

## 044-G · Profil ve demo mağazası

Profilde bakiye ve jeton ekleme aynı kartta. Paket seçimi onay öncesi yeni bakiyeyi gösterir. TL fiyatları örnektir. Sekiz mobil test dosyası ve pilot geçti. Simülasyonda 100 jetonla 140, 220, 340 önizlemeleri ve ekip bağlantısının görünürlüğü doğrulandı. Cihazda kayıt ve yeniden açma kontrolü bekliyor. Web testi önceki telemetri engeli nedeniyle tekrarlanmadı. Ödeme yok.

## 044-H · Akışta sade izleme

Sade izle akıştaki bilgi panelini ve rozetleri gizler. Bilgileri aç ile seçili klip korunur. Duraklatınca Baştan oynat görünür. Detayda kurgu önerisi ayrı kartta. Sekiz mobil test dosyası ve pilot geçti. Simülasyonda ikinci klipten detaya geçiş ve sıfıra dönüş doğrulandı. iPhone üzerinde oynatma henüz denenmedi. Web testi önceki telemetri engeli nedeniyle tekrarlanmadı. Harcama yok.

## 044-I · Tek ekranlı karşılama

Üç örnek klip küçük kapaklarla seçilir. Şablonlar doğrudan açılır. Fotoğrafsız deneme her zaman Outfit Spin ile başlar ve çıkışta keşfe döner. Ücretsiz demo ve kişisel video üretilmediği baştan belirtilir. 320, 390, 430 genişliklerinde seçim ve yönlendirme simülasyonu, sekiz mobil test dosyası ve pilot geçti. iPhone yerleşimi ve 044-C bakiye kalıcılığı cihazda bekliyor. Web testi önceki telemetri engeli nedeniyle tekrarlanmadı. Ücretli işlem yok.

## 044-J · Akış ve kayıt kontrolü

Standart demo sonucunu kaydederken yazma hatası alınırsa aynı rezervasyonla yeniden kayıt veya iptal seçilebilir. Sekiz şablonun 20 geçerli kombin sayısında yapay girdilerle seçim, rezervasyon, yazma hatası, tekrar, çift onay ve yeniden açma simüle edildi. Tek sonuç, 60 kalan jeton ve fotoğrafsız geçmiş doğrulandı. Sekiz mobil test dosyası, pilot ve sync geçti. Canlı limitler sıfır. Web testi önceki telemetri engeli nedeniyle tekrarlanmadı.

Ücretsiz öncelikler

1. iPhone'da önce mevcut bakiye ve geçmişi kontrol et. 240 deneme jetonu ekleyip yeniden aç. Artış tam 240 olmalı. Ardından bir demoda 40 düşmeli. İptalde bakiye başlangıca dönmeli.
2. Küçük ekranda karşılama, uzun şablon başlığı, akıştan detaya dönüş ve portrede selfie ile devamı kontrol et.
3. Kalıcı arşiv ile oturumluk önizlemeyi ayır. Cihazı yeniden açınca arşivdeki izinli test görseli kalmalı, işlem geçmişi yalnız özet göstermeli. Kişisel kayıtları sıfırlama.
4. Bu kontrollerden sonra izinli girdilerle çevrimdışı Outfit Spin provası. Gerçek kalite ve maliyet henüz ölçülmedi.

## 044-K · iPhone mağaza kontrolü

iPhone kaydında 300 + 240 = 540, Expo yeniden açılınca mağazada 540 korundu. Ekleme sonrası 780 tahmininin yerine son işlem ve güncel bakiye gösterilir. Paket yeniden seçilince tahmin geri gelir. Yeni mesaj simülasyonda test edildi. Cihazda stüdyo denemesi ve iptal iadesi henüz doğrulanmadı.

## 044-L · Stüdyo iptali

İptal düğmesi kaydırma alanının dışında, ayrılan 40 jetonu gösterir. Simülasyonda 540 → 500 → çift iptal sonrası 540 → ikinci deneme tesliminde 500. Yeniden açılış ve geç iptal kontrol edildi. Mobil, pilot ve web testleri geçti. iPhone üzerinde stüdyo denemesi bekliyor.

## 044-M · Fotoğraf sırasını inceleme

Demo sonucu ve Üretimlerim önizlemesinde önceki ve sonraki fotoğrafa geçiş otomatik oynatmayı durdurur. Devam et ile sürer. Tek fotoğrafta sayaç çalışmaz. Jeton işlemi yok. Mobil simülasyon ve pilot geçti. Web ilk çalışmada zaman aşımına uğradı, tekrarda geçti. iPhone kontrolü bekliyor.

## 044-N · Şablon değiştirmeden önce fotoğraf gereksinimleri

Sekiz yerleşik şablonun kartlarında eksik selfie, eklenecek veya çıkarılacak kombin sayısı ya da hazır durumu görünür. Mevcut seçimler korunur. 96 durum, mobil testler ve pilot geçti. Web testi ilk zaman aşımından sonra geçti. iPhone görünümü henüz doğrulanmadı.

## 044-O · Stüdyoda uygun şablonlar

Şablonu değiştir listesinde selfie ve kombin sayısına göre sekiz yerleşik şablonu filtrele. Selfie yoksa tüm kartlar görünür. Liste kapanıp açılınca filtre sıfırlanır. Mobil simülasyonda 0–5 kombin ve kart kimlikleri doğrulandı. Pilot ve web geçti. iPhone görünümü bekliyor.

## 044-P · Keşfet’te Bana uygun

Stüdyo ve Keşfet aynı yerleşik şablon seçim kuralını kullanır. Selfie yokken filtre gizlenir. Detay ve favoriler üç genişlikte simülasyonda geçti. Mobil ve pilot geçti. Web iki zaman aşımı sonrası geçici 90 sn sınırıyla geçti. iPhone görünümü doğrulanmadı.

## 044-Q · Şablon detayında fotoğraf kontrolü

Yerleşik şablon detayında eksik ve fazla kombin sayısı veya hazır durumu görünür. Fazla kombin varsa Stüdyoda düzenle mevcut seçimi değiştirmeden stüdyoya döner. Mobil ve pilot geçti. Web ilk zaman aşımından sonra geçici 90 sn sınırıyla geçti. iPhone kontrolü bekliyor.

## 044-R · Şablon değişiminde kombin seçimi

Yerleşik şablon detayında fazla kombin varsa tutulacak fotoğraflar seçilir. Onayda selfie ve kaynak sırası korunur, kaydedilmiş taslak değişmez. Mobil simülasyon ve pilot geçti. Web testi 40 ve 90 sn sınırlarında zaman aşımına uğradı, Chrome denemesi sonuç vermedi. iPhone kontrolü bekliyor.

## 044-S · Web testi başlangıç zaman aşımı

Edge bazen ilk sayfa kaydından önce takıldı. Alt neden kesinleşmedi. Yerel dosya testinde 15 sn kayıt gelmezse yeni geçici profille tek tekrar yapılır. İlk kayıttan itibaren senaryo sınırı 40 sn. Satırlar birleştirilir, ilk sonuç korunur. İki ardışık web testi geçti (tekrarla 20,1 sn ve doğrudan 24,1 sn). Pilot geçti. Parçalı hata çıktısı simülasyonda tekrarsız başarısız kaldı.

## 044-T · Stüdyoda şablon değiştirirken kombin seçimi

Şablonu değiştir listesindeki yerleşik şablonlarda fazla kombin varsa Keşfet ile aynı seçim penceresi açılır. Onay selfie ve sırayı korur, kayıtlı taslağın üzerine yazmaz. İptal mevcut seçimi korur. Mobil simülasyon ve pilot geçti. Web ikinci tarayıcı oturumunda 21,8 sn içinde geçti. iPhone kontrolü bekliyor.
