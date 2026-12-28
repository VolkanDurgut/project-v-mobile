# 041-A | Outfit Spin hareket deneyi · 28 Aralık 2026

**Karar önerisi** — İlk iki kombin için Kling 2.6 Standard Motion Control. Şimdilik yalnızca çevrimdışı plan. Canlı harcama 0 TL. Mobil uygulama 4.0.9 olarak kalır.

## Neden bu yöntem?

Kling 2.5 Turbo Pro Image to Video fotoğraf ve hareket tarifiyle serbest yorum üretir. Kling 2.6 Motion Control ayrıca hareket videosu alır. Aynı koreografiyi tekrar kullanmak için ikinci yöntemi önce dene. İki modelin de kimlik, kumaş deseni veya kamera yolunu tam olarak koruyacağı varsayılmıyor. MIU’nun hangi modeli kullandığı bilinmiyor.

Ekip izinli bir yetişkinle özgün hareket kaydını bir kere hazırlar. Son kullanıcı hazır şablonu seçer ve yalnız selfie ile kombin görsellerini verir. Instagram bağlantısı fikir kaydıdır. Başkasının videosunu veya sesini şablona ekleme. Mevcut illüstrasyonlar hareket doğrulama çekimi sayılmaz.

## Ekibin çekeceği tek plan

- Dikey 9:16, önerilen 1080 × 1920. Kamerayı sabitle. Işığı, odağı ve kadrajı koru. Tek kişi, baş ve ayakkabılar görünür, eller yüzü kapatmasın. Ses kullanma. Çekimden 9 saniyeyi 24 sabit kare/saniyeye hazırla.
- 0–2 sn önden duruş ve küçük adım. 2–4 sn kontrollü dönüşe başla. 4–5 sn geçiş, 4,5 sn’de omuz yan profilde. 5–7 sn öne dön. 7–9 sn son pozu koru. İlk testte tam arka dönüş ve yüzü örten saç hareketinden kaçın.
- İlk görünüm FASHN Product-to-Model ve yüz referansıyla hazırlanır. İkinci kombin için ilk tam boy görünümü Try-On Max’e sabit referans ver. Aynı kişi, kadraj ve arka planı iki karede de kontrol et. Gerekirse dur. Her kombin için tek görsel varsayımı, çok parçalı kıyafet doğruluğu henüz ölçülmedi.
- İki hareket çağrısında da character_orientation=video ve keep_original_sound=false hedefle. İlk klibe birinci fotoğraf ile kaynak 0–5 sn, ikinciye ikinci fotoğraf ile kaynak 4–9 sn ver. İkinci başlangıç pozu referansla uyuşmuyorsa yeni üretimden önce kadrajı değerlendir. Kamera denemesi ayrı bir iş olarak image yönüyle sınanabilir.

## Kurgu cetveli

Aralıklar başlangıç dahil, bitiş hariçtir. Çıktıları kesmeden önce 24 fps zaman tabanına getir. Kare sayısı uygun değilse otomatik onay verme.

| Kombin | Kaynak kare | Üretilen klipten kullan | Son video |
|---|---|---|---|
| 1 | 0–120 | 12–108 | 0–96 |
| 2 | 96–216 | 12–108 | 96–192 |

Bir saniyelik örtüşme iki uçtan pay bırakır. Planlanan birleşim kaynakta 4,5 sn, son videoda 4 sn. Sonuç 192 kare, 8 saniye. Kaynak zaman çizelgesinde boşluk veya tekrar yok. Üretim sırasında model zamanlamayı değiştirebilir. Bu plan montaj yapmaz.

## Kabul ve durdurma

İki sabit görünümü geçmeden video çağrısı yapma. Katılımcı ve ekip ayrı değerlendirsin. Her klibin başı, ortası, sonu ile son videonun 90–101 karelerini tek tek incele. Omuz yönü, ayak konumu, arka plan kayması, saç, el ve yüz değişimini kontrol et. Tam videoyu normal ve yarım hızda izle. Kimlik karışması veya fazladan uzuv doğrudan ret. Geçiş kayıyorsa önce örtüşme içinde aynı kaynak anına karşılık gelen kesmeyi iki klipte birlikte kaydır. Süreyi 192 karede tut. Otomatik tekrar üretimi kapalı tut.

PILOT-041-A.md içindeki beş ölçüt ve bütçe koşulları geçerli. Sonuçları dosya veya kimlik olmadan kaydet. Yöntem, deneme numarası, iki kare maliyeti, hareket maliyeti, ret sebebi, beş puan ve kabul kararı yeterli.

## USD tüketimi

Quality modunda 1K iki görsel için 6 kredi × 0,075 = 0,45 USD. Beşer saniyelik iki klip ücretlendirilir. Son videonun sekiz saniyesi üzerinden hesaplama yapma.

| Yöntem | Hareket | Tek iş toplamı | Üç iş |
|---|---:|---:|---:|
| 2.5 Turbo Pro serbest | 0,70 | 1,15 | 3,45 |
| 2.6 Standard referans | 0,70 | 1,15 | 3,45 |
| 2.6 Pro referans | 1,12 | 1,57 | 4,71 |
| Serbest + Standard aynı görsellerle | 1,40 | 1,85 | 5,55 |

Önerilen 1,50 USD/iş ve 4,50 USD toplam sınırlarını son iki satır aşıyor. Bu sınırlar harcama izni değildir. FASHN asgari ön ödemesi 7,50 USD. fal.ai asgari yüklemesini, sağlayıcı silme koşullarını, izinleri ve vergileri ayrıca doğrula. Başarısız tekrarlar, kur ve altyapı hariç. node motion-plan.cjs hesapları, node motion-plan-test.cjs cetveli sınar.

## Resmî kaynaklar

- [Kling 2.6 Standard](https://fal.ai/models/fal-ai/kling-video/v2.6/standard/motion-control/api)
- [Kling 2.6 Pro](https://fal.ai/models/fal-ai/kling-video/v2.6/pro/motion-control/api)
- [Kling 2.5 Turbo Pro](https://fal.ai/models/fal-ai/kling-video/v2.5-turbo/pro/image-to-video/api)
- [FASHN fiyatlandırması](https://help.fashn.ai/plans-and-pricing/api-pricing)
