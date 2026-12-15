# D1 ve R2

lib/atlas/db.ts içindeki setup dizisi şemanın kaynağıdır. İlk doğrulanmış panel erişimi veya geçerli başvuru tabloları IF NOT EXISTS ile ekler. Yayın sayfası yalnızca okur. Mevcut portal tablolarına yazılmaz.

| Tablo | Anahtar | İçerik |
|---|---|---|
| atlas_versions | seq | slug, phase, payload JSON, actor, created |
| atlas_mail | id | data JSON, created |
| atlas_limit | k | n, expires |

atlas_history dizini slug, phase ve seq sütunlarını kapsar. MAX(seq) yalnız published ve archived satırlarından seçilir. Taslak mevcut yayını etkilemez. Arşivden geri almak için eski sürümü yeniden yayınlayın.

İlişkiler boşlukla ayrılmış kodlardır. Veri tabanı yabancı anahtarı yoktur. Bir kodu kaldırmadan önce referansları inceleyin. Dosyalar MEDIA içinde atlas/UUID.uzantı yolundadır. Sürüm geçmişinin işaret ettiği nesneleri koruyun. Yedekler hem D1 verisini hem R2 nesnelerini içermelidir.
