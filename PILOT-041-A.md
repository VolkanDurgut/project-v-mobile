# 041-A · Outfit Spin pilot kararı | 28 Aralık 2026

**Durum: Kapalı. Gerçek harcama sınırı 0 TL.** Bu belge ve hesaplayıcı satın alma yetkisi vermez. Mobil sürüm 4.0.0 olarak kalır.

## Önce ücretsiz cihaz testi

- [ ] iPhone’da iki kombin ve selfie ile önizle. Birinci denemede iptal, ikinci denemede hata, üçüncüde teslim seç. Kullanılabilir jeton sırasıyla 100, 100 ve 60 olmalı.
- [ ] Kırpma iptali ve uygulamayı arka plana alma sonrasında sırayı kontrol et. Yeni oturumdaki demo bakiyesinin sıfırlandığını doğrula.
- [ ] Android’de aynı testi tekrarla. Sonuçları fotoğraf eklemeden sürüm, cihaz modeli ve geçti/kaldı şeklinde kaydet.

## Tüketim tahmini

Üç yetişkin, kişi başına bir selfie, iki izinli kombin. 1K, her aşamada tek çıktı. İlk kare Product-to-Model ve yüz referansı, ikinci kare Try-On Max ve ilk sabit görünüm. Geçen her çift için iki ayrı beş saniyelik Kling 2.5 Turbo Pro klibi. Her klipten uyumlu dört saniye seçilerek sekiz saniye dikey kurgu hedeflenir. Kesintisiz hareket henüz kanıtlanmadı.

| Mod | Kişi başı görsel kredisi | Üç çift | Altı klip | Toplam USD |
|---|---:|---:|---:|---:|
| Balanced | 1 + 2 + 1 | 0,90 | 2,10 | 3,00 |
| Quality | 2 + 2 + 2 | 1,35 | 2,10 | 3,45 |

Tek mod seç. Öneri ilk pilotta Quality. Üç kişide 0,45 USD fark var. İki modu birden çalıştırma. Sadece geçen çiftleri hareketlendir. Bir çift elenirse 0,70 USD video gideri oluşmaz. İlk deneme, tekrar yok. Sunucu, kur, vergi ve ödeme giderleri hariç.

FASHN 100 kredi için en az 7,50 USD peşin ister. Quality senaryosunda 18 kredi kullanılır. fal.ai peşin bakiye ister, asgari yükleme doğrulanmadı. Mevcut bakiyeler bilinmiyor. Karttan çıkacak toplamı iki sağlayıcının ödeme ekranından vergi dahil kontrol et. Otomatik yükleme kapalı kalsın. ChatGPT ve demo jetonları bu bakiyeleri karşılamaz.

## Önerilen değerlendirme

Onaylanmamış tüketim tavanı iş başına 1,50 USD, üç iş toplamı 4,50 USD. Bunlar ödeme limiti veya çalışan sunucu engeli değildir. Her çağrı öncesi kalan tutarı kontrol et. Belirsiz çağrıyı tüketilmiş say, yeniden göndermeden dur. Yeni yazılı izin olmadan tavan sıfırdır.

1. Yüz benzerliği, kıyafet rengi/deseni ve anatomiyi ayrı ayrı 1–5 puanla. 1 kullanılamaz, 3 belirgin hata, 4 küçük kusur, 5 hedefe uygun. İki kareden düşük olan puanı al. Her ölçüt en az 4 olmalı. Kimlik karışırsa pilotu hemen durdur.
2. Uygun çiftlerde geçiş sürekliliği ve kişinin paylaşma isteğini ekle. Beş ölçütün tümü en az 4 ise kabul et. Üçte iki kabul yalnızca sonraki değerlendirmeye geçiştir. Ticari kalite kanıtı değildir.
3. Tüm giderleri kabul sayısına böl. Sıfır kabulde maliyeti hesaplanamaz olarak göster ve dur. İlk grup bitmeden de kritik hata veya bütçe aşımında dur.

PowerShell üzerinde node pilot-review.cjs iki senaryoyu gösterir. node pilot-review-test.cjs karar kontrollerini sınar. Aşağıdaki sentetik örnek yalnızca değerlendirme içindir. cost alanı USD’nin binde biridir. 1150 değeri 1,15 USD demektir. Başarısız denemelerin giderlerini de ekle. Görsel üretilemediyse scores boş, sabit aşamada elendiyse üç, sonuçta beş sayı kullan.

~~~powershell
node -e "const {evaluate}=require('./pilot-review.cjs'); const ok={cost:1150,critical:false,scores:[4,5,4,4,5]}; console.log(evaluate([ok,ok,{cost:450,critical:false,scores:[3,4,4]}]))"
~~~

## Veri ve onay kontrolü

- [ ] Katılımcının yetişkin olduğunu, görsel haklarını ve sağlayıcılara aktarım için bilgilendirilmiş onayını doğrula. Kullanım amacı, silme talebi, aktarım ülkeleri ve alt işleyenleri incele. Tanıtımda kullanım ayrı izin gerektirsin.
- [ ] FASHN için base64 giriş ve return_base64 çıktısını değerlendir. Çıktının 60 dakika erişilebilir olması tüm işlem kayıtlarının silindiği anlamına gelmez. Loglara medya, adres veya anahtar yazma.
- [ ] fal.ai istek kayıtlarında varsayılan 90 gün yerine X-Fal-Store-IO: 0 kullanmayı doğrula. CDN dosyaları ayrı yönetilir. Yaşam süresi ve açık silme işlemlerini giriş ve çıkış için kişisel olmayan örnekle doğrula. Kling dahil alt sağlayıcı saklama koşulları netleşmeden kişisel fotoğraf gönderme.
- [ ] Hesap bakiyeleri, vergi dahil ödeme, iş başı ve toplam tüketim, silme süreleri ve sağlayıcılar için yazılı onay al. Onay kaydına kimlik veya kişisel içerik ekleme. 041-B henüz başlamadı.

## Resmî kaynaklar

- [FASHN fiyatları](https://help.fashn.ai/plans-and-pricing/api-pricing)
- [FASHN veri işleme](https://docs.fashn.ai/api-overview/data-retention-privacy)
- [Kling tarife](https://fal.ai/models/fal-ai/kling-video/v2.5-turbo/pro/image-to-video/api)
- [fal.ai saklama ve silme](https://fal.ai/docs/documentation/model-apis/media-expiration)
- [fal.ai ödeme koşulları](https://fal.ai/legal/terms-of-service)
