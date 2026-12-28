# Devir kaydı · 28 Aralık 2026

## Ürün kararı

Türkiye öncelikli, iOS ve Android hedefli Project V. Siyah ve mor görsel dil onaylandı. Kullanıcı örneği ücretsiz izler, selfie ve şablona uygun sayıda kombin seçer. Stüdyoda fotoğrafları kırpar ve sıralar. Deneme fiyatı gösterilir. Gerçek üretim açılırsa önce sabit görünüm onayı, ardından ücretli hareket üretimi ve hata iadesi hedefleniyor.

## Mevcut kaynaklar

- index.html uygulamanın tek çalışma dosyası. CSS ve JavaScript gömülü. Dış kaynak gerektirmez.
- scenario.js sentetik arayüz, cüzdan ve yedek testlerini içerir. test.cjs geçici Edge profilini yönetir.
- IndexedDB project-v-local-06 / data. v6 şablonları, wallet08 deneme defterini, margin09 fiyat ayarlarını, trends10 trendleri, wardrobe11 kişisel kayıtları tutar.
- Yedek biçimi 1, üst sınır 120 MB. Fiyat onayları geri yükleme sonrası yenilenir.
- pilot.cjs önceki bağımsız iki kombin sunucu denemesidir. API simülasyonu için node pilot-test.cjs kullanılır. Ana uygulamaya bağlı değildir. Gerçek servis doğrulanmadı.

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
2. MIU akış karşılaştırması. Gerçek iOS ve Android cihazlarda dosya seçme ve klip oynatma testi.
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
