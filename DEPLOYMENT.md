# Yayına alma ve geri dönüş

Ana dal main. Derleme için Node 22.18+ ve npm kullanın. DB ve MEDIA bağlarını, Cloudflare Access yapılandırmasını ve mevcut servis bağlarını ortamda kontrol edin. Erişim sırlarını depoya yazmayın.

```sh
npm ci
npm run schema:generate
npm run validate:contracts
npm run test:unit
npm run typecheck
npm run build
npm run deploy -- --dry-run
```

npm run build öncesinde npm otomatik olarak prebuild çalıştırır. Doğrudan vite build çağrısı okuyucu hazırlığını atlar. Chrome testi /usr/bin/google-chrome bulunan ortamda çalışır. Çıktılar test-results/atlas altındadır.

Yayın öncesinde önceki Worker sürümünü kaydedin. D1 dışa aktarımını ve MEDIA kopyasını yetkili, özel depoda saklayın. Yeni tablolar eklenir, var olan veriler dönüştürülmez. Bağlı dağıtım otomasyonunu kontrol edin. Otomatik yayın yoksa yetkili ortamda doğrulanan paket için npm run deploy çalıştırın.

Alan adında /tr, /en, /tr/projeler/arazi ve /tr/dergiler/sayi-05 adreslerini kontrol edin. /core/5.pdf indirmesini, portal girişini ve yetkisiz /admin/atlas/data erişiminin engellendiğini doğrulayın. Yönetici denemesini ön izleme veritabanında yapın.

Sorunda önceki Worker sürümüne dönün. D1 tablolarını veya nesneleri silmeyin. Hatalı yayını tek başına düzeltmek için eski içerik sürümünü tekrar yayınlayın.

Bağımlılıklar değiştiğinde `npm install --package-lock-only` ile kilit dosyasını güncelleyin ve commit edin; CI ve Cloudflare temiz `npm ci` kullanır. `/core/release.json` üretimdeki kaynak commit kimliğini gösterir. Live E2E, beklenen commit yayına geçmeden başarılı sayılmaz; ayrıca katalog, PDF dosyaları ve okuyucu test edilir.
