# 044-A · Project V ürün kontrolü

31 Aralık 2026 · İncelenen sürüm bbe2038

**Karar** — Ekip eşliğinde ücretsiz demoya devam. Ücretli yayını ertele. İlk hedef, kullanıcının işlemden önce ne elde edeceğini doğru anlaması.

## 044-B · Önce mobil akışı sadeleştir

| Öncelik | Gözlem | Kabul ölçütü |
| --- | --- | --- |
| 1 | Showcase.js girişinde demo bilgisi üçüncü slaytta belirginleşiyor. App.js kişisel fotoğrafları slayt olarak gösteriyor. iOS paylaşımı hazır klibi kullanıyor. | İlk ekranda “Ücretsiz demo” görünsün. Sonuçta “Fotoğraflarınla önizleme” ve “Hazır örnek klibi paylaş” ayrışsın. Paylaşmadan önce klibin kullanıcı fotoğraflarını içermediği anlaşılsın. |
| 2 | App.js içinde fotoğraf kontrolü, işlem özeti, demo başlatma ve sıra onayı art arda geliyor. Hata ve iade testi de aynı akışta. | Fotoğraf kontrolünden sonra tek özette şablon, sıra, çıktı türü ve bakiye değişimi gösterilsin. Tek onay alınsın. Çift dokunma ikinci işlem açmasın. |
| 3 | Navigation, Showcase ve AccountScreen içinde ekip araçları, yerel sunucu, TL paketleri ve ayrı demo bakiyeleri var. | Standart kullanıcı yalnızca geçerli deneme bakiyesini görsün. Sunucu ve hata provası ekip modunda erişilebilir kalsın. Gerçek tahsilat izlenimi oluşmasın. |
| 4 | Discover.js detayında süre tekrarlanıyor. Kombinsiz portrede kıyafet tavsiyesi çıkabiliyor. İkiden fazla kombin için örnek görseller tekrarlanıyor. | Süre bir kez yazılsın. Portrede kombinin isteğe bağlı olduğu açık olsun. Aynı örnek farklı kombin gibi sunulmasın. |

## 044-C · Fiziksel cihazda kabul turu

Henüz uygulanmadı. iPhone ve Android için ayrı sonuç kaydet. Her bakiye senaryosuna temiz 100 deneme jetonuyla başla.

- Uçak modunda üç klip ve beş kapak şablonunu ayırt et. Kapak seçildiğinde oynatma veya MP4 paylaşma sözü verilmediğini kontrol et.
- Flaş Portreyi sıfır kombinle, Outfit Spin'i iki ve dört kombinle, Weekly Outfits'i beş kombinle dene. Sınır dışı seçimlerde açıklamayı kontrol et.
- Rezervasyondan sonra 60 jeton gör. İptalden sonra 100 jetona dön. Yeniden açınca ikinci iade oluşmasın.
- Başarılı işlemde çift dokun, uygulamayı kapatıp aç ve sonucu tekrar izle. Tek işlem ve 60 jeton kalmalı.
- İzin reddinden geri dön. Örnek klibi kişisel slaytla karşılaştır. Arşivden silme ve sıfırlama sonrası kayıtların geri gelmediğini doğrula.
- Ekip modunda bağlantıyı kesip geri getir. Tamamlanan işin bildirimi doğru sonucu açmalı. Eski işler yeniden bildirilmemeli.

## Ticari yayına engel olan eksikler

1. **Gerçek çıktı** — spin_check.py iki sağlayıcı için canlı limiti sıfır gösteriyor. İkinci giydirme simülasyonda. Ayrı harcama ve görsel kullanım onayından sonra tek pilotta bir selfie, iki kombin ve sekiz saniyelik çıktıyı değerlendir. Yüz, kıyafet, geçiş, süre ve tekrarlar dahil gerçek harcamayı kaydet. Demo jetonunu bu ölçümden önce satış fiyatına dönüştürme.
2. **Hesap ve veri ayrımı** — start-demo.cjs ortak mobile_demo hesabıyla yerel HTTP kullanıyor. mobile/sync.js simülasyon girdileri gönderiyor. Gerçek fotoğraf aktarımından önce kullanıcı doğrulama, hesaplar arası erişim testi, şifreli aktarım, izin, saklama ve silme akışları tamamlanmalı.
3. **Ödeme ve dağıtım** — Mağaza paketleri demo. Gerçek satın alma, sunucuda işlem doğrulama, tek seferlik bakiye artışı ve iade sınanmalı. mobile/app.config.js içinde iOS ve Android uygulama kimlikleri açıkça tanımlanmamış. Dağıtım yapılandırması ve cihaz derlemeleri doğrulanmalı.

## Doğrulama kapsamı

Sekiz mobil test betiği ile pilot-test.cjs ve sync-test.cjs geçti. spin_check.py çalıştırıldı. Harcama ölçülmedi. Fiziksel cihaz, web ve mağaza derlemesi bu kontrolün dışında kaldı.
