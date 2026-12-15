# Yeni sayı ve düzeltme yayını

1. PDF’deki sayfa sayısını, kapak yazısını, görsel izinlerini ve bağlantıları doğrulayın. /admin/atlas altında dergiler bölümünü seçin. Örneğin sayi-06 kodu ve 6 sayı numarası kullanın.
2. Kapak için WebP, PNG veya JPEG, yayın için PDF yükleyin. Her dosya en fazla 32.000.000 bayt olabilir. Yükleme sonunda ilgili alanın dolduğunu doğrulayın.
3. Sayfa sayısını, yayın tarihini, iki özeti ve içindekileri girin. Örnek biçim “3 Ekip,10 Araçlar,21 Atölye”. İngilizce alanında aynı sayfa numaralarını koruyun.
4. Taslak kaydedin. Yayınladıktan sonra /tr/dergiler ve /en/dergiler üzerinden kapağı, çevrim içi okumayı, indirmeyi ve son sayfayı sınayın. Sayfa bağlantısı için ?p=3#reader kullanın.
5. Düzeltmede aynı kod ve sayı numarasıyla yeni dosyayı yayınlayın. Geri almak için eski sürümü yeniden yayınlayın. Eski başlangıç PDF’leri statik bağlantılarında erişilebilir kalır.

İlk beş sayının sayfa sayıları sırasıyla 24, 26, 30, 28 ve 44’tür. scripts/prepare-press.mjs beşinci sayıyı iki parçadan oluşturur, SHA-256 değerini doğrular ve okuyucu dosyalarını hazırlar. Yeni panel yayınları bu adımı gerektirmez.
