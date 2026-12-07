// Google kimlikleri. Boş bırakılan servis siteye hiç eklenmez.
// Vercel'de aynı isimli ortam değişkeni (VITE_...) tanımlanırsa o değer kullanılır.
export const siteIds = {
    // Sitenin asıl (kanonik) adresi. Google'a her sayfanın tek doğru adresi olarak bu bildirilir.
    // Sonunda / olmadan yazın. www'lu/www'suz seçimi Vercel'deki ana alan adıyla aynı olmalı.
    siteUrl: (process.env.VITE_SITE_URL || 'https://ceylanme.com').trim().replace(/\/+$/, ''),
    // Google Analytics 4 ölçüm kimliği, örn: G-ABC123XYZ9
    gaMeasurementId: process.env.VITE_GA_MEASUREMENT_ID || 'G-9GLGHX7Z8Y',
    // Google Tag Manager kapsayıcı kimliği, örn: GTM-ABC1234
    gtmId: process.env.VITE_GTM_ID || 'GTM-KK8PSNHQ',
    // Google AdSense yayıncı kimliği, örn: ca-pub-1234567890123456
    adsenseClient: process.env.VITE_ADSENSE_CLIENT || 'ca-pub-7572348727339891',
    // Google Search Console HTML etiketi içindeki content değeri
    searchConsoleVerification: process.env.VITE_GSC_VERIFICATION || '3PISAiGDUe1GszswjYg2meZPx7aGkPfVo0TwUfo34yo',
};
