# Project V

Selfie ve 1–5 kombinle kişiselleştirilmiş kısa video hedefleyen mobil ürün. Bu depo v2.9 web prototipinin devralma noktasıdır. Portre şablonunda kombin isteğe bağlıdır.

## Çalıştırma

Code → Download ZIP ile arşivi indirip açın. index.html dosyasını güncel Edge veya Chrome ile açın. Kurulum, üyelik, ödeme veya API anahtarı gerekmez. Yerel kayıtların tutulması tarayıcıya ve dosyanın açıldığı konuma bağlıdır.

1. Keşfet ekranında bir şablon seçin.
2. Stüdyoda kendi selfie ve kombin fotoğraflarınızı seçin. Başka birinin yüzünü kıyafet referansından kırpın.
3. Klip önizlemesini açıp 480p, 720p veya 1080p seçin. Sekmeyi açık tutarak sessiz klibi hazırlayın ve indirin. Tarayıcı desteğine göre WebM veya MP4 oluşur.
4. Yönetim → Yedekleme ve aktarım üzerinden verilerinizi taşıyın. JSON dosyaları şifrelenmez. Profil ve gardırop varsayılan olarak dışarıda kalır. Yedekleri depoya koymayın.

## Kapsam

- Dikey keşif, videolu referanslar, favoriler, kırpma, gardırop, yerel klip kaydı
- Deneme jetonları, başarısız işlem iadesi, fiyat ve maliyet senaryoları
- Manuel trend, hak kaydı, üretim sırası ve yedekleme
- Tüm kayıtlar cihazda. Yönetim alanı yerel demo amaçlı, kimlik doğrulaması yok.

Gerçek sanal giydirme, insan hareketi üretimi, canlı ödeme, merkezi hesaplar ve mağaza dağıtımı henüz yok. Video efektleri fotoğraf geçişlerinden oluşur. Jetonlar ve fiyatlar test amaçlıdır.

## Başka bir oturumda devam etme

Depoya erişimi olan bir geliştirme aracına şu talimatı verin.

> Önce README.md, DEVIR.md ve AGENTS.md dosyalarını oku. Git durumunu kontrol et. Son doğrulanmış sürümden devam et. Bütçe 0 TL. Gerçek kişisel veri kullanma. Sıradaki adım olarak iPhone üzerinde Expo Go ile ilk açılışı ve medya seçimini doğrula, canlı API çağrısı yapma.

Özel depo bağlantısı tek başına erişim sağlamaz. Erişimi olmayan bir ortamda kaynak ZIP paketini kullanın. Statik dağıtım için sadece index.html gerekir. Depo bir mağaza uygulaması veya canlı kullanıcı hizmeti değildir.

## Testler

Node.js 22 ve Edge bulunan Windows sisteminde proje kökünde `node test.cjs` çalıştırın. Gerekirse tarayıcı çalıştırılabilir dosyasını BROWSER_PATH ile belirtin. Edge ilk açılışta zaman aşımına uğrarsa `node test.cjs --app` ile tekrar deneyin. Test, geçici profilde yapay görseller kullanır. Başarı işareti CHECK PASS ve çıkış kodu 0'dır.

## V1.4 · Görev 024 · 28 Aralık 2026

Yönetim → İçerik üreticisi → Kampanya denemesi. V-DEMO için her numara tek ziyareti temsil eder. Tıklama, satış ve tam iadeyi aynı numarayla sırayla dene. Yeni ziyaret seçerek ikinci satış ekle. İki satış ve bir iade sonrası 100 TL ciro ve 15 TL komisyon görünür. Paket ve oran örnektir. Net kâr hesaplanmaz. Tekrarlar sayılmaz. Sekme kapanınca kayıtlar kaybolabilir ve yedeğe girmez. Gerçek bağlantı takibi, ödeme ve dış paylaşım kapalıdır.

## V1.5 · Keşfet araması · 28 Aralık 2026

Şablon adı, desteklenen kombin sayısı veya ikisini birlikte ara. Örneğin “flas”, “3 kombin” veya “spin 3 kombin”. Arama seçili filtre içinde çalışır. Sonuç yoksa Tümünü gör aramayı ve filtreyi sıfırlar. Arama metni proje yedeğine yazılmaz.

## V1.6 · Koleksiyonlar · 28 Aralık 2026

Keşfet ekranında önizlemenin altında kartları yana kaydır. Trendler ilk sekiz şablondan elle seçilen dört örneği gösterir. Canlı Instagram verisi kullanılmaz. Moda en az bir kombin isteyen, Portre ise kombinsiz çalışabilen şablonları gösterir. Arama ve filtreler kart sayılarını günceller. Alttaki şablon kartına dokunarak önizlemeye dön. Tümünü gör seçimi ve aramayı temizler.

## V1.7 · Klip arşivi · 28 Aralık 2026

Stüdyoda videoyu hazırla ve “Bu tarayıcıda arşive kaydet” düğmesine dokun. Arşiv sekmesinde oynat, indir, favorileri süz veya silmeyi onayla. Şablonu kullan düğmesi güncel şablonu açar. Arşivden kaynak selfie ve kombinler geri yüklenmez. Mevcut stüdyo seçimleri korunur.

Klipler görsel içerir. Aynı tarayıcı profilinden erişilebilir. Arşiv uygulamanın JSON yedeğinin dışında kalır ve gardıroptan ayrı silinir. Tarayıcı verileri temizlenirse kaybolabilir. İndirilen dosyalar ayrıca yönetilir.

## V1.8 · Depolama ve gizlilik · 28 Aralık 2026

Yönetim → Depolama ve gizlilik bölümünden kişisel medya boyutlarını incele. Çubuk arşiv klipleri, profil selfiesi ve kombin dosyalarının toplam içindeki paylarını gösterir. JPEG dosyalarının Base64 kodlaması çözülmüş boyutu ve kliplerin bayt sayısı kullanılır. Cihazın kalan kapasitesi, tarayıcı ek yükü, şablonlar ve indirilenler hesaba girmez. Fotoğrafları ve arşiv kliplerini ayrı ayrı yönet.

## V1.9 · Şablon girişleri · 28 Aralık 2026

Stüdyoda gerekli ve isteğe bağlı fotoğrafları kontrol et. Boş kombin kartları sıradaki fotoğrafı ekler. Dolu karta dokunarak düzenlemeye git. Kombinleri oklarla sırala. Keşfet ücretsiz sessiz klibi belirtir. Jeton denemesi Stüdyoda kalır.

## V2.0 · İki kombin denemesi

PowerShell ile proje klasöründe node pilot.cjs çalıştır. http://127.0.0.1:4187/ adresinde Outfit Spin seç. Bir selfie ve tam iki kombin ekle. Jetonla üretimi dene düğmesinden sırayı onayla. Sonuç menüsünde başarı, hata veya zaman aşımı seç. Sunucu yalnızca bu bilgisayarda çalışır. Kapatmak için Ctrl+C kullan. Bu adresin tarayıcı kayıtları dosya olarak açılan index.html kayıtlarından ayrıdır.

Dosyayı doğrudan açarsan deneme tarayıcı içinde çalışır. Sunuculu sürüm seçilen kombin sayısı kadar yapay renk örneğini tek istekte /preview adresine gönderir. Fotoğraflar gönderilmez. Başarı durumunda yerel fotoğraf klibi hazırlanır. Giydirme ve hareket üretimi yoktur. Kombinsiz portrede yalnızca cüzdan denemesi yapılır. İptal jeton kullanmaz. Hata ve zaman aşımı aynı işlemde tek iade oluşturur. Örnek maliyet hesabı her iadeli işe tam birim maliyet yazar.

## V2.1 · Kalite ve maliyet · 28 Aralık 2026

Yönetim → Kalite, maliyet ve bütçe bölümünde her denemeye veri türü içinde benzersiz işlem kodu ver. Aynı model ve sürüm adını aynı test koşullarında kullan. Toplam gerçek veya örnek gideri TL olarak yaz. Başarısız üretimleri de giderleriyle kaydet. Klip varsa isteğe bağlı yerel oynatıcıda incele. Puanlamayı elle yap. 1 kullanılamaz, 2 belirgin hata, 3 düzeltme gerekli, 4 küçük kusur, 5 gözle görülür kusur yok. Her iki kombinde yüz, renk, desen, kesim, anatomi ve klip genelinde hareket ile geçiş için ayrı ayrı en az 4 gerekir.

Her model ve veri türü için toplam gider kabul sayısına bölünür. Kabul yoksa maliyet gösterilmez ve inceleme önerilir. Silinen kayıtların giderleri de toplamdan çıkar. Değerlendirmeler yerel quality21 kaydında tutulur. İnceleme videosu ve puanlar JSON yedeğine dahil edilmez.

## V2.2 · İki kombin için fiyat karşılaştırması

Yönetim → Kalite, maliyet ve bütçe bölümünde iki kombin destekleyen bir şablon seç. Her modelin kayıtlı kabul maliyetini seçilen şablonun deneme bedeliyle karşılaştır. Kayıtlar model ve veri türüne göre gruplandığından aynı model etiketi altında farklı süre veya şablonları karıştırma. V2.3 ile seçim eşleşen kayıtları filtreler. Satış fiyatını değiştirmez.

Kabul başına gider tüm denemeleri içerir. Başabaş fiyatı giderin mağaza kesintisinden kalan orana bölünmesiyle bulunur. Hedef fiyat için bu orandan hedef marj da düşülür. Paket başına jeton eşiği küsuratlı fiyat üzerinden yukarı yuvarlanır. Gösterilen TL fiyatları ise ayrı olarak kuruşa yukarı yuvarlanır. Tüm paketleri kapsayan eşik en yüksek jeton gereksinimidir. Vergi, tanıtım ve girilmeyen giderler dahil değildir.

## V2.3 · Deneme koşulları ve harcama planı

Yönetim → Kalite, maliyet ve bütçe bölümünde şablonu ve desteklenen kombin sayısını (1–5) seç. Süre şablondan gelir. Her kombin için beş ve video için iki ölçüt puanlanır. Yeni kayıtları şablon numarası, adı, süresi ve kombin sayısı eşleştiğinde model ve veri türü bazında karşılaştır. Eski kayıtlar yalnızca geçmişte ve gider toplamında yer alır.

Komisyon oranı brüt satıştan alınır ve mağaza kesintisine eklenir. Başarısız denemeler dahil tüm kayıtlı giderler seçilen veri türü için toplam sınırdan düşülür. Silinen kayıtlar gider toplamından çıkar. Komisyon ve bütçe sayfa yenilenince sıfırlanır. Uyarı yalnızca planlama içindir. Harici ödemeler veya API giderleri üzerinde denetim sağlamaz.

## V2.4 · Sunucu bütçesi · 28 Aralık 2026

node pilot.cjs yalnızca ücretsiz demoyu açar. V2.3 tarayıcı ayarları sunucu limitlerini değiştirmez. Anahtarlı /preview yolunda daily ve perRequest varsayılan 0 kuruş, parallel varsayılan 1. Sunucudaki rates tablosunda bedeli olmayan model reddedilir. Model başına belirlenen üst tutar çağrıdan önce İstanbul gününe ayrılır. Bu tahmin sağlayıcı faturası değildir. V2.5 ile iki aşama tek iş olarak ayrılır. Aynı UUID yeniden kullanılamaz. Farklı UUID ile aynı içerik yeni iş sayılır.

Ortak pilot-budget.sqlite dosyasında işlem kimliği, gün, kuruş, etkinlik durumu, aşama sırası, model adı ve durum tutulur. Hatalı çağrının bedeli bütçede kalır. Süreç beklenmedik kapanırsa açık işlem eşzamanlılık sınırını tutar. Sağlayıcı sonucu incelenmeden yeniden başlatma veya iade yapılmamalı. Node 22.19 üzerinde node:sqlite deneysel uyarısı verir.

## V2.5 · İki kombin için ortak bütçe · 28 Aralık 2026

/preview tek UUID, face, product ve secondProduct bekler. Önceki tek ürün isteği ve istemciden base kabul edilmez. Ücretsiz demo yalnızca renk örneği döndürür. Anahtarlı pilotta sunucu product-to-model ve tryon-max için tanımlanan üst maliyetleri toplar. perRequest her aşamayı, perJob toplamı sınırlar. perJob verilmezse daily kullanılır. Varsayılan harcama sıfırdır. İlk çağrıdan önce tüm tutar tek SQLite işleminde ayrılır. İkinci aşamada ilk sonuç kullanılır. Hareket ve video servisleri bu tutara dahil değildir.

V2.6 ile iş sonlandırıldığında başlamamış aşamaların payı serbest bırakılır. Bu korumacı hesap sağlayıcı faturası değildir. Tarayıcı deneme jetonu iadesi rezervasyonu çözmez.

## V2.6 · Aşama bütçeleri · 28 Aralık 2026

node pilot.cjs --report günlük toplamları ve aşamaları yerel sunucu veritabanından salt okunur biçimde gösterir. Ücretsiz demo kayıt oluşturmaz. Eski işlerin yalnızca günlük toplamları vardır. reserved ayrılan, started başlatılan, completed tamamlanan, uncertain maliyeti belirsiz, released serbest bırakılan tutarı gösterir. retainedKurus günlük limitten düşülen tutardır. Sağlayıcı faturası veya jeton iadesi olarak yorumlanmamalıdır.

İş sonlandırılırken sadece reserved satırları serbest bırakılır. İşlem tekrarlanırsa ikinci kez düşüm yapılmaz. Ani süreç kapanışında açık kayıtlar incelemeye kadar korunur. İki kombinli sunucu akışı değişmedi. Beş aşama yalnızca bütçe testinde doğrulandı.

## V2.7 · Bir selfie, 1–5 kombin · 28 Aralık 2026

Stüdyoda şablonun izin verdiği sayıda kombin seç. Luxury Walk tek kombin, Outfit Spin 2–4, Weekly Outfits 5 kombin alır. Yeterli deneme jetonu varsa sıralamayı onayla. Ücretsiz demo renk örneklerini kullanır. Fotoğraflar tarayıcıda kalır. Çıktı yerel sessiz fotoğraf klibidir. Giydirme ve hareket üretimi kapalıdır.

/preview sıralı products dizisi veya eski iki ürün biçimini alır. Anahtarlı yolda ilk aşama product-to-model, sonraki her aşama tryon-max olarak bütçelenir. İlk sonuç sonraki giysiler için sabit referanstır. İlk hatada sonraki çağrılar durur. Başlamayan aşamaların rezervasyonu serbest bırakılır.

## V2.8 · Kombin ilerlemesi ve sonuç ekranı

Stüdyoda en az bir kombinle Jetonla üretimi dene seçeneğini aç. Hata ve otomatik iade seçeneğinde durulacak kombini belirle. Sırayı onayla ve simülasyonu başlat. İlerleme çubuğu yerel renk kontrolünü gösterir. Kartlardaki fotoğraflar seçilen kaynaklardır. Sağlayıcıdan canlı ilerleme alınmaz. İptalde jeton kullanılmaz. Hata veya zaman aşımı sonrası iade, deftere yazılınca gösterilir. Başarıda Fotoğraf klibini izle düğmesi yerel sessiz kurguyu baştan oynatır.

## V2.9 · Küçük ekran ve kesintiler

320 piksel genişlikte kombin kartları tek sütuna geçer. İşlem düğmeleri onay penceresinin altında görünür kalır. Deneme sürerken sayfa gizlendiğinde veya sayfadan çıkıldığında yerel simülasyon iptal edilir. Jeton kaydı başladıktan sonra iptal uygulanmaz. Bu davranış uzaktaki ücretli işleri durdurma garantisi vermez.

## V3.0 · Mobil istemci taslağı · 28 Aralık 2026

Web prototipi V2.9 olarak korunur. mobile klasörü ayrı Expo ve React Native istemcisidir. Sekiz şablon, kamera ve galeri seçim akışı, yerel video oynatıcı, sıralama, silme ve zamanlı fotoğraf önizlemesi için kaynak kodu içerir. Oturum seçimleri kalıcı veritabanına yazılmaz. İşletim sistemi geçici medya dosyaları tutabilir. AI üretimi, video dışa aktarma, kalıcı arşiv ve ödeme mobil istemciye taşınmadı.

Bağımlılıksız kural testi proje kökünden node mobile/studio-test.cjs ile çalışır. Kurulum tamamlandığında mobile klasöründeki start betiği geliştirme sunucusunu, bundle betiği JavaScript paketlemesini hedefler. Yerel Android ve iOS uygulama derlemeleri ayrıca doğrulanmalıdır.

## V3.1 · Mobil medya seçimi · 28 Aralık 2026

Kamera izni reddedilirse galeri kullanılabilir. İptal, geçersiz medya veya seçim sınırı aşımında önceki seçim korunur. Fotoğraf önizlemesi arka planda ilerlemez. Seçimler bellekte tutulur. Android kamera açıkken uygulamayı kapatırsa seçimlerin geri yüklenmesi henüz desteklenmiyor.

Proje kökünden node mobile/studio-test.cjs ve node mobile/media-test.cjs ile çevrimdışı testleri çalıştır. İkinci test kamera ve galeri yanıtlarını taklit eder. Fiziksel cihazda izin reddi, galeri iptali, beş kombin seçimi, video oynatma, ekran kilidi ve geri dönüşü ayrıca doğrula.

## V3.1 · Kurulum güncellemesi · 28 Aralık 2026

470 paket kuruldu. Sürümler mobile/package-lock.json dosyasına kaydedildi. Node 22.19 ve npm 10.9.3 ile şablon ve medya simülasyon testleri geçti. Android JavaScript dışa aktarımı tamamlandı. iOS için Metro metadata ve Hermes dosyası oluştu ancak otomatik inceleme komut sonucunu engelledi. Bunlar mağaza kurulum dosyaları değildir. Gerçek iPhone testi bekleniyor.

## Mobil 3.2.0 · Keşfet
Sekiz hareketli kapak arasından şablon seçip Stüdyoya geç. Her şablona galeriden ayrı örnek video eklenebilir. Klipler yalnızca oturumda tutulur. Temizle tüm şablonlardaki klipleri, selfie ve kombin seçimlerini sıfırlar. Hazır video kataloğu, AI üretimi ve ödeme yok.

## Mobil 3.3.0
Keşfet kataloğunu selfie veya 1–5 kombin için filtrele. Kart seçip galeriden eklediğin klibi tam ekranda izle. Filtre yalnızca kart listesini değiştirir.

[3.3 ürün, marka ve fizibilite raporu](PROJECT-V-3.3.html) dosyasını tarayıcıda açarak jeton senaryolarını çevrimdışı karşılaştırın.

## Mobil 3.4 · Hazır illüstrasyonlar
Keşfet içinde Outfit Spin, Weekly Outfits ve Luxury Walk sessiz 360×640 H.264 demo içerir. Klipler bu proje için çizildi. Windows’ta Python, Pillow, NumPy ve OpenCV MSMF ile mobile/clips/render.py yeniden üretir. Galeri klibi önceliklidir. Hazır demoya dön ile kaldırılır. Expo Go ilk yüklemede Metro bağlantısı ister.

## Mobil 3.5 · Son kontrol
Selfie veya tek kombin için galeriden seç ve kırp. Dolu kartta yeniden seçerek değiştir. iOS kırpması kare. Toplu seçim kırpmasız. Kısa kenar 720 px altında öneri gösterilir. Son kontrol yerel fotoğraf sırasıdır.

## Yeni oturum
[Güncel görev listesi ve başlangıç komutları](GOREVLER.md) · Sıradaki adım 035-QA ve 041-A hazırlığı.

## 040-A · Yerel iş servisi
node job-service-test.cjs ile doğrula. createJobService() içinde create(account, {requestId, template, face, looks}) ve get(account, id) bulunur. Görsel referansları sim_ ile başlar. 040-B ile varsayılan saklama SQLite oldu. Hesap kimliği test girdisidir. Ağ, ödeme, rezervasyon ve mobil bağlantı yok.

## 040-B · Kalıcı yerel kuyruk
createJobService() çalışma dizininde project-v-jobs.sqlite açar. claim() en eski işi 60 saniyeliğine alır. finish(id,ticket,status) ile awaiting_approval veya failed seçilir. decide(account,id,status) onay bekleyen işi completed yapar. Sıradaki veya onay bekleyen iş cancelled olabilir. recover() açılışta otomatik çalışır. Açık serviste elle çağrılmalıdır. Zamanı dolan running işleri uncertain durumunda incelemeye ayırır. Otomatik tekrar ve sürekli çalışan arka plan süreci yoktur. Kapatırken close() çağır.

## 040-C · Simülasyon bütçesi
node job-budget-test.cjs ile doğrula. createJobService(file,now,policy) için tüm işçiler aynı sunucu politikasını kullanmalı. Varsayılan sentetik birimlerle gün 500, iş 60, aşama 20, paralel iş 1. Rezervasyon İstanbul gününe yazılır. claim() boşsa null, sınırda {blocked:reason} verir. busy ve daily_limit işini sırada bırakır. Her aşamada stage(id,ticket,n,'start') ve ardından 'complete' çağır. report(id) iç işçi raporudur. Süresi dolan işler için recover() çağır. Gerçek ücret ve jeton hareketi yok.

## 040-D · Deneme cüzdanı
node job-wallet-test.cjs ile doğrula. wallet(account) başlangıç, kullanılabilir, ayrılmış, harcanmış jetonlar ve geçmişi verir. Test hesabına 100 jeton tanımlıdır. claim() başarılı olunca 40 ayrılır. Onay beklerken tutulur. completed teslimi kesinleştirir. Hata, onay aşamasında iptal veya recover() ile zaman aşımı tek iade oluşturur. Yetersiz bakiye işi sağlayıcı rezervasyonu olmadan durdurur. Bunlar satış fiyatı değildir.

## 040-E · Çevrimdışı sağlayıcı
node demo-worker-test.cjs ile doğrula. demo-worker.cjs içindeki runNext(service, fakeFashn(), {signal, timeoutMs:5000}) sıradaki tek işi işler. Üretim yerine sentetik referanslar döner. failAt, rejectAt veya stallAt ile aşama seçilebilir. İlk çıktı sonraki tüm kombinlerin referansıdır. Onay için decide kullanılır. Zaman aşımı işin tamamına uygulanır. Başlamış belirsiz aşamanın maliyeti korunur.

## 4.0.0 · Çevrimdışı üretim demosu
Outfit Spin → Stüdyoda kullan → selfie ve iki kombin → Son kontrol ve önizleme → Üretim demosu. 100 jetonla başla. Önce hata veya iptal ile 100’e dönüşü, sonra onay ile 60 kalmasını doğrula. Çıktı yerel fotoğraf sırasıdır. Bakiye uygulama belleğindedir. Gerçek üretim ve ödeme yok.

node local-demo-test.cjs bilgisayarda 127.0.0.1 üzerinde geçici port açar ve kapatır. localDemo(db) oturumları test kodundan oluşturulur. İstek sınırı servis genelinde dakikada 60, iş gövdesi en fazla 2048 bayt. Telefon bu servise bağlı değildir. Mobil simülasyonu node mobile/demo-test.cjs ile sına.

## 041-A · Pilot hazırlığı
[Pilot karar dosyası](PILOT-041-A.md) ve node pilot-review.cjs ücretsiz senaryo hesabı sunar. Canlı deney kapalı.

## 4.0.1 · Fotoğrafsız dene
Keşfet üzerindeki Outfit Spin demosu uygulamanın kendi illüstrasyon klibinden alınan üç görseli kullanır. Her açılışta 100 ayrı deneme jetonuyla başlar. Onaydan sonra hazır klip gösterilir. Stüdyo bakiyesi korunur.

## 4.0.2 · Karşılama ve sekmeler
Keşfet’te şablon adının yanındaki kalp favoriye ekler. Favorilerden önizlemeye dön. Profilde Stüdyo deneme bakiyesi ve favori sayısı görünür. Favoriler oturumluk. Fotoğrafsız deneme ayrı bakiye kullanır.

## 4.0.3 · Profil ve demo mağazası
Profil üzerinden ücretsiz paket ekle, işlem geçmişini ve son 10 onaylı Stüdyo fotoğraf sırasını incele. Fiyatlar örnek, ödeme yok. Stüdyoda Temizle önizlemeleri de kaldırır. Yalnız favori şablon kimlikleri Expo dosya sistemine yazılır. Geçmiş, bakiye ve fotoğraf referansları oturumluktur.

## 4.0.4 · Keşfet
Ad, kategori ve kurgu önerileri içinde ara. Kombin sayısı ve kategori birlikte filtrelenir. Akışı izle yalnızca eşleşen hazır veya galeri kliplerinde görünür. Karttan veya akıştan şablon detayına girip Stüdyoda kullan seçeneğine dokun.

## 4.0.5 · Görsel rehberler
Keşfet kartları projedeki illüstrasyonlardan örnekler gösterir. Stüdyoda selfie ve kombin rehberleri açılır. Demo çubuğu her aşamanın simülasyon süresini gösterir.

## 4.0.6 · Kalite denetimi
[Denetim ve cihaz adımları](KALITE-4.0.6.md). Keşfet’te önizleme yapmak artık Stüdyo taslağını değiştirmez.

## 4.0.7 · Yerel servis kurtarma

Mobil istemci 4.0.6 olarak kalır. node recovery-test.cjs ile sınanır. GET /profile ve GET /jobs yerel test oturumuna ait profili ve son 50 işi döndürür. Oturum anahtarı kalıcı değildir. Aynı test hesabı yeni oturumla önceki bakiyeye erişir.

Her aşamada complete çağrısı sentetik sonuç referansı ister. İşçinin 60 saniyelik süresi dolunca tüm aşamalar kayıtlıysa işlem onaya geçer. Eksikse uncertain olarak korunur ve deneme jetonları iade edilir. Yeniden üretim otomatik başlamaz. Onay için 30 dakika tanınır. Süre bitiminde expired durumuna geçilir ve varsa rezervasyon bir kez iade edilir. Servis kapalıyken işlem sonraki açılışta yapılır. Önceki sürümden kalan süresiz onaylar ilk açılışta sona erer. Yalnız simülasyon verisidir.

## 4.0.8 · İsteğe bağlı yerel eşitleme

node sync-test.cjs yalnız bilgisayarda geçici bir test yapar. node start-demo.cjs varsayılan olarak yalnız 127.0.0.1 üzerinde dinler. Güvendiğin özel bir ağda telefonu denemek için proje kökünde node start-demo.cjs 192.168.1.124 çalıştır. IP değişmişse kendi Wi-Fi IPv4 adresini kullan. TCP 4188 kullanılır, güvenlik duvarı otomatik değiştirilmez. Paylaşılan ağda çalıştırma. HTTP şifrelenmez. Ekrandaki kodu sadece telefonunda Profil → Yerel sunucu demosu alanına gir. Başkasına gönderme. Ctrl+C ile durdur veya 30 dakika sonra otomatik kapanır.

Stüdyo seçimini tamamladıktan sonra Son kontrol → Sunucu demosuna geç. Gerçek fotoğraf veya URI gönderilmez. Sunucu yalnız sentetik referanslar, şablon ve istek kimliği alır. Kayıp yanıtta aynı isteği yinele. Uygulamayı yeniden açtıysan önce geçmişi kontrol et. Onayda 40 deneme jetonu kesinleşir. Çevrimdışı deneme paketleri sunucuya aktarılmaz. Bağlantıyı kesmek işi iptal etmez. Yeni oturum aynı bilgisayardaki mobile_demo test hesabına erişir. Bu kullanıcı kimlik doğrulaması değildir.

## 4.0.9 · Ekip seçkisi
Güncel akışta kullanıcı hazır klibi seçer, kendi videosunu yüklemez. Normal Keşfet önce üç illüstrasyon klibini sunar. Beş kapak isteğe bağlıdır. Galeri klip denemesi yalnız geliştirmede EXPO_PUBLIC_CLIP_TEST=1 ile açılır. EKIP-KATALOG.html yerel aday karşılaştırması içindir. Aday ve fiyat girişleri geçicidir, satış veya yayın yapmaz.

[Outfit Spin çekim ve maliyet planı](HAREKET-041-A.md) · node motion-plan.cjs

## 041-A · Ekip için yerel referans analizi

PowerShell’de proje kökünde python -B reference_review.py komutunu çalıştır. Örnekle dene veya kullanım hakkın olan yerel MP4, MOV, M4V çekimini seç. En fazla 120 saniye. Python, Tkinter, OpenCV, NumPy ve Pillow gerekir. Fiyat senaryoları Node.js ile motion-plan.cjs üzerinden okunur.

Kare farkı yüksekse aday işaretlenir. Adaya tıklayıp iki kareyi karşılaştır. Geçiş tespiti kesin değildir. Değişken kare hızlı videolarda süre ve arama yaklaşık sonuç verir. Başlangıç saniyesi 9 saniyelik çekim içinde iki örtüşen 5 saniyelik pencereyi planlar. Dosya kesilmez, yüklenmez veya kaydedilmez. Fiyatlar dosya süresinden bağımsız, iki kombinli pilot tahminidir.

Komut satırı örneği: python -B reference_review.py mobile/clips/weekly.mp4
Test: python -B reference_review_test.py

## Ekip · Aday önceliği
EKIP-KATALOG.html dosyasını açıp Üç örnekle dene seçeneğini kullan. Hız 30, teknik uygunluk 40, teslim katkısı 30 puan. Saatlik hedef 1000, katkı hedefi %30 varsayımdır ve panelde değiştirilebilir. İzin, dört kontrol ve pozitif katkı olmadan aday bekler. Veriler elle girilir. Sekme kapanınca silinir. Test için node catalog-test.cjs çalıştır.

## Ekip · Yerel trend takibi

Start-Process ".\EKIP-KATALOG.html" ile aç. Ölçüm saatini ve iki izlenme sayısı arasındaki süreyi gir. İlk saat son ölçümden geçen süre çıkarılarak bulunur. Üçüncü ölçümü karttan ekleyince Hızlananlar görünümü kullanılabilir. 24 saatlik hız son iki ölçümün farkından ölçeklenir. İzin ve teknik kontroller tamamlanıp katkı pozitif olunca ekip onayı verilebilir. Düzenleme veya yeni ölçüm onayı kaldırır. Kuyruk içerik yayımlamaz.

Önceki geçici kayıt açıklaması yerini tarayıcıdaki localStorage kaydına bıraktı. Aynı dosya yolu ve tarayıcı profili kullanılmalı. Yedek veya ortak sunucu yok. Klip, örnek aday ve bağlantı sorgu parametreleri kaydedilmez. Tek sekme kullan. Panelden dış platformlara otomatik istek yapılmaz.

## 4.0.10 · Ekip seçkisini Keşfet’te gösterme

1. EKIP-KATALOG.html içinde kendi adayını oluştur veya Kontrolleri güncelle ile aç. Mobil şablonu ve uyumlu kombin sayısını seç. İzni ve testleri yalnız doğruladıysan işaretle. Pozitif katkılı hazır adayı onayla. Örnekler dışarı aktarılmaz.
2. Mobil seçki sırasını kontrol et. Seçkiyi indir ile alınan project-v-catalog.json dosyasını start-demo.cjs ile aynı dizine koy. Bu dosya yalnız sürüm ve sıralı şablon numaraları içerir. Git kapsamı dışındadır.
3. 4.0.8 bölümündeki özel ağ kurulumunu kullan. Profil → Yerel sunucu demosu → Bağlan veya Sunucudan yenile. Keşfet’te ekip seçimleri önce gelir. Seçilen şablonun klibi yoksa kapak gösterilir.
4. Her değişiklik veya onay iptalinden sonra yeniden indir, dosyanın üzerine yaz ve yenile. Boş seçki veya dosya yokluğu varsayılan kataloğu getirir. Geçersiz dosyada son geçerli seçki korunur. Bağlantıyı kesmek seçkiyi sıfırlar.

Bu işlem yeni medya veya fiyat yayımlamaz. node catalog-test.cjs ve node catalog-sync-test.cjs ile kontrol edilir.

## 4.0.11 · Ekip şablonları

Proje kökünde python -B team_studio.py çalıştırın. Tkinter, OpenCV ve Pillow gerekir. Kullanım hakkınız olan, hassas veri içermeyen MP4 ve kapak seçin. Süre videodan okunur. Kombin sınırlarını ve deneme jetonunu girin. İzin ve test kontrollerinden sonra taslağı oluşturun. Listeden seçip yerel yayına alın. Aynı düğme yayından kaldırır. MP4 olduğu gibi kopyalanır. Dosyalar team-media klasöründe kalır ve Git dışında tutulur.

Yalnız güvenilir özel ağda node start-demo.cjs BILGISAYAR_IPV4 komutunda son alanı güncel Wi-Fi adresinizle değiştirin. HTTP şifresizdir. 4188 portundaki 30 dakikalık oturum kodunu paylaşmayın. Telefonda Profil → Yerel sunucu demosu üzerinden bağlanıp Sunucudan yenile seçeneğini kullanın. Keşfet ekranını kontrol edin. Her yayın değişikliğinde yenileyin. Özel fiyat yalnız çevrimdışı simülasyonda geçerlidir.

## 4.0.14 · Ekip maliyet simülasyonu

Proje kökünde node economics.cjs çalıştırın. Sekiz hazır şablon ve yerel yayındaki ekip şablonları için tüm kombin sayılarını hesaplar. Güncel fiyat teklifi değildir. Örnek senaryoda FASHN için 2 temel kredi ve kombin başına 2 kredi, fal.ai için toplam sürede başlayan her 5 saniyeye bir blok varsayılır. Tek videoya göre hesaplanır. Ayrı kliplerde sağlayıcı her klibi ayrı yuvarlayabilir.

defaults içinde credit, block, netToken ve cap değerleri binde bir USD cinsindedir. Tabloda tutarlar USD olarak gösterilir. reserve maliyete eklenen yüzde, target net gelir üzerinden hedef katkı yüzdesidir. Net jeton geliri kesintiler sonrası varsayımdır. Katkı sabit giderlerden önceki farktır. Hedef jeton yukarı yuvarlanır. Maliyet sınırı aşılmışsa jeton artırmak tek başına yeterli olmaz. Herhangi bir kombin sayısı başarısızsa tüm şablon DUR olarak işaretlenir. Bu araç canlı sunucuya bağlı değildir, demo fiyatını ve yayını değiştirmez.

PowerShell 5.1 ile alternatif senaryo

    node economics.cjs 50

## 4.0.15 · Paket ve video maliyeti

PowerShell içinde node pricing.cjs 50 çalıştırın. 50 örnek TL/USD kurudur, güncel kur girilebilir. Eski economics.cjs ayrı bir varsayım setidir. Bu rapor satış fiyatını değiştirmez.

28 Aralık 2026 için incelenen tarifeler ve varsayımlar

- https://help.fashn.ai/plans-and-pricing/api-pricing — Balanced 1K ilk Product-to-Model 1 kredi + yüz referansı 2 kredi, sonraki Try-On Max başına 1 kredi. Kredi 0,075 USD. Sıfır kombin için model seçilmedi.
- https://fal.ai/models/fal-ai/kling-video/v2.5-turbo/standard/image-to-video ve https://fal.ai/models/fal-ai/kling-video/v2.5-turbo/pro/image-to-video/api — 5 saniye Standard 0,21 ve Pro 0,35 USD. Hesap yalnız 5 saniyelik bağımsız klipler kullanır. Tek akışta toplam süre, ayrı üretimde eşit bölünen her sahne 5 saniyeye yukarı yuvarlanır. Tek akışın tüm kıyafetleri doğru gösterebildiği doğrulanmadı.
- https://developer.apple.com/app-store/small-business-program/ ve https://support.google.com/googleplay/android-developer/answer/112622 — %15 ve %30 hassasiyet senaryolarıdır. Hesaba geçerli koşullar ayrıca doğrulanmalı.

Paket başına kesinti sonrası jeton geliri 0,001 USD hassasiyetinde aşağı yuvarlanır. Hedef jeton en düşük getirili pakete, ayrı kliplere, %20 maliyet payına ve %25 katkı hedefine göre yukarı yuvarlanır. 1,50 USD maliyet sınırı ayrıca uygulanır. Vergi, kur farkı, iadeler, depolama ve diğer giderler ayrıca ölçülmelidir. Pilot sunucunun varsayılan gerçek sağlayıcı yolu sıfır bütçe nedeniyle kapalıdır. Bu rapor canlı üretim yetkisi vermez.

## 4.0.16 · Yerel sunucu teklifleri

Yerel demo sunucusunu yeni sürümle yeniden başlatın. Profil üzerinden bağlanıp yenileyin. Stüdyo içinde Outfit Spin için iki kombin seçin. Standard 40, Pro 56 test jetonu görünür. Üç kombinde Standard 56 olur, Pro sınırı aşar. Dört kombinde iki seçenek de kapalıdır. Son kontrolde Sunucu demosuna geç seçeneğini kullanın. Çevrimdışı demo ve ekip şablonlarının fiyatları ayrıdır.

Sunucu 50 TL/USD örnek kur, %30 kesinti, en düşük paket getirisi, ayrı klipler ve 1,50 USD sınırıyla hesaplar. Bunlar sabit test varsayımlarıdır. Sunucu model ve bedeli doğrular, iş başlarken bakiyeyi kontrol edip jeton ayırır. Sadece sentetik referanslar işlenir. Eski mobil istemciler teklif göndermediğinden güncellenmelidir.
