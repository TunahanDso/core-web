# YTÜ CORE yayın mimarisi

Vinext uygulamasında /[locale], /[locale]/[section] ve /[locale]/[section]/[entry] aynı sunucu görünümünü kullanır. PublicChrome ile çalışan önceki /projects, /teams, /join ve diğer sabit yollar korunur. Portal oturumları ve yönetici Access doğrulaması birbirinden ayrıdır.

1. lib/atlas/db.ts içindeki published(), catalog.json kayıtlarıyla başlayıp D1 üzerinde her kodun son yayın veya arşiv olayını uygular.
2. lib/atlas/render.mjs ilişkileri kodlarla çözer. Metni HTML bağlamına uygun kaçış karakterleriyle işler. Bulunamayan sayfada rota 404 üretir.
3. public/core/ui.js menü dışındaki tema, arama ve form davranışını ekler. Okuyucu görünür olunca read.mjs aynı kaynaktan PDF.js yükler.
4. Yönetim arayüzü /admin/atlas/data üzerinden sürüm ekler. Dosya yüklemeleri MEDIA alanında atlas/ altında tutulur. İlk beş sayı dağıtım paketinden sunulur.

Yeni site içeriği ile önceki proje CMS’si ayrı kaynaklardır. Portal üye verileri bu kataloğa otomatik aktarılmaz. İki tarafta da yayımlanacak bir değişiklik iki görünümde kontrol edilmelidir.
