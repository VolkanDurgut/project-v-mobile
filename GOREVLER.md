# Project V | Buradan devam et

28 Aralık 2026 · Son uygulama sürümü 4.0.16 · 040-A ile 040-F arası demo tamamlandı. Sırada 035-QA ve 041-A hazırlığı var. Daha yeni commit varsa önce farkları oku. Sonraki geliştirici bitirdiği satırı işaretleyip kanıt ve sıradaki işi DEVIR.md sonuna yazsın.

## Yeni yapay zekâya ilk talimat

Project V mobil uygulamasını geliştir. Önce AGENTS.md, README.md, DEVIR.md son kayıtları ve bu dosyayı oku. Git durumunu ve son commitleri incele. İlk iş 035-QA ve 041-A için ücretsiz hazırlık. Onaysız harcama yapma. demo-worker.cjs dosyasını incele. job-service.cjs ve job-service-test.cjs üzerinden devam et. Çalışan kodu yeniden yazma. Ücretsiz, ağsız testlerle başla. Kullanıcıya Türkçe ve kısa cevap ver. Her teslimde değişiklikleri, geçen ve çalışmayan testleri, commit kimliğini ve sonraki görev kodunu bildir. GitHub push işlemini Volkan PowerShell ile yapıyor.

## Değişmeyecek sınırlar

- Yalnızca VolkanDurgut/project-v-mobile. UNEX GIDA ve UNEX-AI ayrı projeler.
- Yeni harcama 0 TL. Ayrı açık izin olmadan canlı API, kredi satın alma, abonelik, gerçek ödeme, dış dağıtım veya mağaza yayını yok. Ortamda anahtar bulunması yetki değildir.
- Kişisel fotoğraf, anahtar, ekran görüntüsü, gerçek müşteri verisi veya veritabanını Git’e ekleme. Testlerde sentetik girdiler kullan. Web prototipi index.html bağımsız açılmaya devam etsin.
- Kullanıcı örneği ücretsiz izler → şablon seçer → bir selfie ve uygun sayıda kombin ekler → sırayı ve maliyeti onaylar → sabit görünümü kontrol eder → hareketli video teslim alır. Son aşamalar hedeftir. Flaş Portre kombin olmadan çalışabilir. Diğer şablonlar 1–5 kombin arasında değişir.

## Kaynak haritası

| Kaynak | Durum |
|---|---|
| mobile/App.js, Discover.js | Expo uygulaması. Keşfet, oynatıcı, Stüdyo, son kontrol. iPhone’da 3.1 açıldı. 3.5 fiziksel test bekliyor. |
| mobile/studio.js, media.js | Sekiz şablonun sınırları, seçim sırası, isteğe bağlı kırpma, kısa kenar 720 px uyarısı. Yüz ve netlik analizi yok. |
| mobile/clips | Üç özgün illüstrasyon MP4. Diğer beşinde grafik kapak. Gerçek giydirme sonucu yok. |
| index.html, scenario.js | Web 2.9 deneme jetonları, iade, yerel arşiv ve maliyet deneyleri. Mobil cüzdan hazır değil. |
| pilot.cjs, pilot-test.cjs | server, generate, limits24 mevcut. Aşama, SQLite bütçesi, eşzamanlılık ve sağlayıcı taklitleri var. generate gerçek ağ yoluna sahip. Yeni simülasyonda ona varsayılan olarak bağlanma. |
| PROJECT-V-3.3.html | Marka, renk, tipografi, fizibilite ve fiyat hesaplayıcı. 3.3 tarihli varsayımlar. Güncel tarife veya onaylı jeton fiyatı sayma. |

## Öncelik 1 • 4.0 ücretsiz üretim altyapısı

- [x] **040-A • İlk teslim.** pilot.cjs içindeki reserve, transition ve finish davranışlarını incele. Yeni job-service.cjs ve job-service-test.cjs içinde ağsız iş oluşturma ve sorgulama geliştir. Girdi olarak test hesabı, istek kimliği, şablon kimliği, sentetik selfie ve sıralı kombin referansları kullan. Sınırlar mobile/studio.js ile aynı olsun. İlk örnek Outfit Spin ve iki kombin. Aynı hesap ve istek kimliği aynı işi döndürsün. Değişen içerikle tekrar reddedilsin. Başka hesap işi okuyamasın. Geçersiz sayıda iş veya rezervasyon oluşmasın. Testte ağ erişimini hata yap. İlk teslim yalnız bu kapsamı ve testleri içersin.
- [x] **040-B • Kalıcı kuyruk.** A sonrası. SQLite üzerinde sırada → çalışıyor → görünüm onayı → tamamlandı, hata veya iptal. Tek işçiyle başla. Aynı işi iki işçi alamamalı. Yeniden başlatma ve yarım iş kurtarma testleri ekle. Durumu belirsiz ücretli işi körlemesine yineleme.
- [x] **040-C • Bütçe.** B sonrası. limits24 ile ortak muhasebe kur. Kullanıcı jetonları ve sağlayıcı giderleri ayrı defterler olsun. Fiyatı sunucu hesaplasın. Gerçek harcama sınırı sıfır kalsın. Sentetik maliyetle günlük limit, İstanbul gece yarısı ve eşzamanlı istekleri sına. Başlamayan aşama payını serbest bırak.
- [x] **040-D • Deneme cüzdanı.** C sonrası. Rezervasyon, teslimde kesinleştirme, hatada tek iade. Aynı hata iki kez gelse de ikinci iade oluşmasın. Sahte bakiye 100, örnek rezervasyon 40 iken başarıda 60, hatada 100 bekle. Gerçek satış fiyatı belirleme.
- [x] **040-E • FASHN hazırlığı.** B–D sonrası. Sahte sağlayıcıyı açıkça enjekte et. İlk görünümde Product-to-Model, diğerlerinde aynı sabit referansla Try-On Max akışını taklit et. Üçüncü aşama hata verince dördüncü başlamasın. Süre aşımı, iptal ve ret ayrı sınansın. Ağ ve kişisel medya kullanma.
- [x] **040-F • Yerel servis ve mobil demo.** E sonrası. Sunucuda doğrulanan oturum, iş sahipliği, girdi boyutu, istek sınırı ve hassas veri içermeyen hata kayıtları ekle. Önce bilgisayarda yerel test yap. Mobilde ağsız sahte bağdaştırıcıyla ücret özeti, ilerleme, iptal, iade ve sonuç ekranlarını göster. Demo etiketi görünür olsun. Telefonun localhost adresi bilgisayar değildir. Pilot sunucusunu izinsiz dış ağa açma.

## Paralel cihaz ve içerik kontrolü

- [ ] **035-QA • Volkan / iPhone.** Expo Go’da hazır klip, tam ekran, galeriden değiştirme ve geri dönüşü sına. Weekly Outfits ile beş fotoğraf seç, üçüncüyü yeniden kırp, iptal edince sıra korunsun. 720 px altı uyarı ve sıfırlamayı kontrol et. Android’i ayrıca kaydet.
- [ ] **035-K • Katalog.** İzinli gerçek çekimlerle üç örneği dene. Kalan beş şablona özgün klip hazırla. Instagram trendlerinden fikir çıkar, video veya müzik kopyalama. Pinterest’ten kaydedilen izinli görseller galeriden seçiliyor. Doğrudan bağlantı içe aktarma yok.

## Sonraki aşamalar • Karar noktaları

- [ ] **041-A • Ücretli deney öncesi dur.** Güncel fiyat, ön ödeme, veri saklama ve silme koşulları, rıza, iş başı ve toplam harcama tavanı yazılı netleşsin. Yeni açık izin alınmadan gerçek selfie veya API çağrısı yok.
- [ ] **041-B • Onay sonrası küçük pilot.** Üç yetişkin, kişi başı iki kombin. Önce sabit kareleri değerlendir. Yüz, desen, anatomi, geçiş ve paylaşma isteğini 1–5 puanla. Kritik yüz hatasında dur. Onaylı karelerden fal.ai ile iki kısa klip ve sekiz saniyelik 9:16 MP4 dene. Tüm deneme giderini kabul edilen iş sayısına böl. Sıfır kabulde pilotu durdur.
- [ ] **042 • Ödeme.** Tekrar maliyeti, mağaza kesintisi ve iadeyi hesaba kat. Şablon başına fiyat öner. Mağaza test ortamında doğrulanmış makbuz, tek bakiye artışı, geri ödeme ve hesap silmeyi sına. Canlı satış ayrı karar.
- [ ] **043 • Kapalı beta.** İzinli katalog, cihaz testleri, gizlilik metinleri ve günlük sınırlar hazır olmalı. Tanıtım için Sude Nur İpek ile anlaşma henüz doğrulanmadı. İzleme → stüdyo → teslim → tekrar kullanım ölç. Otomatik trend keşfini yetkili veri erişimi ve insan onayıyla planla.

## Windows PowerShell 5.1 başlangıcı

~~~powershell
Set-Location "C:\workspace\project-v-mobile"
git status -sb
git log -3 --oneline
node --version
node mobile/studio-test.cjs
node mobile/media-test.cjs
node pilot-test.cjs
node job-budget-test.cjs
node job-wallet-test.cjs
node demo-worker-test.cjs
node local-demo-test.cjs
node mobile/demo-test.cjs
if (Test-Path .\job-service-test.cjs) { node job-service-test.cjs }
git diff --check
~~~

Node 22.19.0 ile mevcut dokuz test dosyası 28 Aralık 2026 tarihinde geçti. SQLite deneysel uyarısı görüldü. Web regresyonu için AGENTS.md kapsamındaki node test.cjs geçici tarayıcı açar. Önceki otomatik inceleme engelini aşma. Çalıştırılamıyorsa raporla. Yeni bilgisayarda mobil bağımlılıklar gerekirse mobile içinde kilit dosyasından npm.cmd ci kullan. Kuruluysa yeniden kurma. Expo zaten açıksa ikinci sunucu başlatma. Gerekirse mobile içinde .\node_modules\.bin\expo.cmd start --go --lan --port 8082 kullan. Yeni QR’ı esas al.

- [x] 041-A hazırlık hesabı ve test ölçütleri PILOT-041-A.md içinde. node pilot-review-test.cjs ile kontrol et. 041-A onay adımı açık kalır.

- [x] 4.0.7 yerel servis kurtarma ve bekleyen onay iadesi. node recovery-test.cjs ile kontrol et. Gerçek hesap entegrasyonu ve mobil senkronizasyon açık kalıyor.

- [x] 4.0.8 isteğe bağlı yerel demo istemcisi ve node sync-test.cjs tamamlandı. 035-QA için gerçek cihazda bağlantı ve kesinti testi bekleniyor.

- [x] 041-A hareket araştırması ve node motion-plan-test.cjs. Sırada izinli dokuz saniyelik ekip çekimi ve ölçüm. Canlı işlem ayrı izin gerektirir.

- [x] Ekip için çevrimdışı video inceleme. python -B reference_review.py ile çalışır. Sırada izinli 9 saniyelik özgün çekimin elle incelenmesi var.

- [x] Ekip paneli aday önceliklendirmesi. node catalog-test.cjs. Hedefleri gerçek gözlemlerle değerlendir. Otomatik sosyal medya erişimi yok.

- [x] Yerel trend takibi, saatlik hız farkı ve ekip onay kuyruğu. Gerçek tarayıcıda kaydet ve yeniden aç denemesi bekliyor. Yetkili sosyal platform veri girişi henüz otomatik değil.

- [x] 4.0.10 mevcut sekiz şablon için yerel seçki aktarımı. Yeni medya dağıtımı ve cihaz testi bekliyor.

- [x] 4.0.11 Ekip şablonu, yerel yayın ve çevrimdışı jeton testi
- [ ] 035-QA iPhone’da kapak, oynatma, kombin sınırı, iptal iadesi ve yayından kaldırma sonrası yenilemeyi doğrula.
