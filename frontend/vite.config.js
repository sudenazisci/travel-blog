import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { siteIds } from './site-ids.config.js'

const GA_RE = /^G-[A-Z0-9]+$/;
const ADS_RE = /^ca-pub-\d{10,20}$/;

// Google Analytics, AdSense ve Search Console etiketlerini, kimlik tanımlıysa
// statik HTML'e ekler (Google botları JavaScript çalıştırmadan da görsün diye).
// Hepsi Google Consent Mode v2 ile "reddedildi" varsayımıyla başlar; çerez
// bandında izin verilene kadar analiz/reklam çerezi yazılmaz.
const googleTags = () => {
  const ga = GA_RE.test(siteIds.gaMeasurementId) ? siteIds.gaMeasurementId : '';
  const ads = ADS_RE.test(siteIds.adsenseClient) ? siteIds.adsenseClient : '';
  const gtm = /^GTM-[A-Z0-9]+$/.test(siteIds.gtmId) ? siteIds.gtmId : '';
  const gsc = /^[\w-]{10,100}$/.test(siteIds.searchConsoleVerification) ? siteIds.searchConsoleVerification : '';

  const consentScript = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', {
  ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  analytics_storage: 'denied', functionality_storage: 'granted', security_storage: 'granted',
  wait_for_update: 500
});
gtag('set', 'ads_data_redaction', true);
try {
  var p = JSON.parse(localStorage.getItem('cookie_consent_preferences') || 'null');
  if (p) {
    var m = p.marketing ? 'granted' : 'denied';
    gtag('consent', 'update', {
      analytics_storage: p.analytics ? 'granted' : 'denied',
      ad_storage: m, ad_user_data: m, ad_personalization: m
    });
  }
} catch (e) {}
`;

  return {
    name: 'google-tags',
    transformIndexHtml() {
      const tags = [];
      if (gsc) tags.push({ tag: 'meta', attrs: { name: 'google-site-verification', content: gsc }, injectTo: 'head-prepend' });
      if (ads) tags.push({ tag: 'meta', attrs: { name: 'google-adsense-account', content: ads }, injectTo: 'head-prepend' });
      if (!ga && !ads && !gtm) return tags;

      tags.push({ tag: 'script', children: consentScript, injectTo: 'head' });
      if (gtm) {
        // Resmi Google Tag Manager kodu (İzin Modu varsayılanlarından sonra yüklenir)
        tags.push({ tag: 'script', injectTo: 'head', children: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${gtm}');` });
        tags.push({ tag: 'noscript', injectTo: 'body-prepend', children: `<iframe src="https://www.googletagmanager.com/ns.html?id=${gtm}" height="0" width="0" style="display:none;visibility:hidden"></iframe>` });
      }
      if (ga) {
        // Yönetici tarayıcıları ve takip istemeyen cihazlar sayılmaz.
        tags.push({ tag: 'script', injectTo: 'head', children: `
(function(){
  var skip = false;
  try { skip = !!localStorage.getItem('token') || localStorage.getItem('ceylanme_no_track') === '1' || /^\\/(admin|yonetim)/i.test(location.pathname); } catch (e) {}
  if (skip) return;
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=${ga}';
  document.head.appendChild(s);
  gtag('js', new Date());
  gtag('config', '${ga}');
})();
` });
      }
      if (ads) {
        tags.push({ tag: 'script', attrs: { async: true, src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ads}`, crossorigin: 'anonymous' }, injectTo: 'head' });
      }
      return tags;
    },
    // ads.txt dosyasını yayıncı kimliğiyle üretir.
    generateBundle() {
      if (!ads) return;
      this.emitFile({ type: 'asset', fileName: 'ads.txt', source: `google.com, ${ads.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n` });
    },
  };
};

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), googleTags()],
  define: {
    __SITE_URL__: JSON.stringify(siteIds.siteUrl),
    __ADSENSE_CLIENT__: JSON.stringify(ADS_RE.test(siteIds.adsenseClient) ? siteIds.adsenseClient : ''),
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
})
