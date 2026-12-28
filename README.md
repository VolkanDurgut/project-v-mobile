# Project V

Selfie ve 1–5 kombinle kişiselleştirilmiş kısa video hedefleyen mobil ürün. Bu depo v1.3 web prototipinin devralma noktasıdır. Portre şablonunda kombin isteğe bağlıdır.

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

> Önce README.md, DEVIR.md ve AGENTS.md dosyalarını oku. Git durumunu kontrol et. Son doğrulanmış sürümden devam et. Bütçe 0 TL. Gerçek kişisel veri kullanma. Bir sonraki görev 024 için yerel kampanya simülasyonunu geliştir ve test et.

Özel depo bağlantısı tek başına erişim sağlamaz. Erişimi olmayan bir ortamda kaynak ZIP paketini kullanın. Statik dağıtım için sadece index.html gerekir. Depo bir mağaza uygulaması veya canlı kullanıcı hizmeti değildir.

## Testler

Node.js 22 ve Edge bulunan Windows sisteminde proje kökünde `node test.cjs` çalıştırın. Gerekirse tarayıcı çalıştırılabilir dosyasını BROWSER_PATH ile belirtin. Edge ilk açılışta zaman aşımına uğrarsa `node test.cjs --app` ile tekrar deneyin. Test, geçici profilde yapay görseller kullanır. Başarı işareti CHECK PASS ve çıkış kodu 0'dır.
