# 041-B | Outfit Spin çekim ve değerlendirme planı

## Karar

Trend araştırmasını ekip yürütür. Kaynak bağlantısını, gözlem tarihini, ilk saniyedeki fikri ve geçiş türünü not edin. Adayları benzer yaştaki gönderilerde gözlenen izlenme artışı ve farklı hesaplarda görülme sıklığıyla karşılaştırın. Kaynak videoyu veya sesini üretim girdisi olarak almayın. Başka bir içerik üreticisinin kaydı kullanılacaksa ticari kullanım, yapay zekâ işleme ve kişi izinlerini belgeleyin. Aday seçimi otomatik yayın anlamına gelmez.

## Özgün deneme

Dikey 9:16, sabit kamera ve ışık, tek yetişkin gönüllü, sade fon. Dokuz saniye boyunca aynı işaret üzerinde akıcı dönüşler. İlk ve son yarım saniye kurgu payı. Dört kombinli çekimde 2,5, 4,5 ve 6,5. saniyelerde omuz kameraya dönerken kıyafet değişir. Üç kombinli çekimde geçişler yaklaşık 3,17 ve 5,83. saniyelerde, iki kombinli çekimde 4,5. saniyededir. Her kombin sayısı için hareketi bu zamanlara göre prova edin. Çekimi sessiz ve 24 kare/sn olarak hazırlayın.

PowerShell ile kurgu tablosunu görmek için

    node -e "console.table(require('./motion-plan.cjs').spinRecipe(4).shots)"

reference kaynak çekimden alınacak beş saniyelik pencereyi, trim üretilen klipte tutulacak kareleri, output son videodaki aralığı verir. Başlangıç dahil, bitiş hariç. Her pencere için aynı kişinin ilgili kombinli görseli gerekir. Çıktının 24 kare/sn zaman tabanına dönüştürülmesi gerekir. Şimdilik yalnız zaman planı hesaplanır.

## Kalite kararı

Önce ekip kendi çekimi üzerinde geçiş anlarını ücretsiz kontrol eder. İzin ve ayrı harcama onayı sonrası iki kombinle aynı giydirilmiş görselleri kullanarak serbest hareket ile referans hareketini karşılaştırın. Yüz, giysi ayrıntıları, el ve vücut anatomisi, geçiş sürekliliği ve arka planı ayrı ayrı 1–5 puanlayın. Kimlik kayması, eksik kombin veya belirgin anatomi hatasında yayını durdurun. Üç farklı izinli test kişisinde her başlık için en az 4 hedefleyin. Yeniden denemeler dahil maliyeti kabul edilen video sayısına bölün. Motion Control fiyatını ayrıca doğrulayın. Mevcut Standard ve Pro görüntüden video teklifleri bu yönteme aktarılmamalı.

## Kanıt sınırı

Apple 6754823148 mağaza kaydı iki etkinlikte bir selfie ve dört kombin tarif eder. Rakibin trend kaynağı, modeli ve iç işleyişi doğrulanmadı. Aşağıdakiler rakibin kullandığı servislerin kanıtı değildir.

- https://apps.apple.com/tr/app/shots-ai-ai-video-generator/id6754823148
- https://docs.fashn.ai/api-reference/product-to-model
- https://docs.fashn.ai/guides/tryon-parameters-guide
- https://fal.ai/models/fal-ai/kling-video/v3/standard/motion-control
