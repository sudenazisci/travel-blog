// Build sonrası SEO adımı (vite build'den sonra "postbuild" olarak çalışır).
//
// Site tek sayfalık bir React uygulaması: her adres aynı index.html'i alır ve başlık/açıklama
// ancak JavaScript çalışınca değişir. Google çoğu zaman JS'i çalıştırır ama geç ve her zaman değil;
// WhatsApp, Facebook, X gibi bağlantı önizlemeleri ise JS'i HİÇ çalıştırmaz.
//
// Bu betik, build sırasında alınan içerik snapshot'ını (scripts/snapshot.mjs) kullanarak:
//   1. Her yazı, destinasyon ve sabit sayfa için kendi <title>, açıklama, canonical, Open Graph,
//      Twitter ve JSON-LD etiketleriyle ayrı bir HTML dosyası yazar (dist/blog/<id>/index.html ...).
//      Sayfanın görünümü ve çalışması değişmez; React açılınca aynı etiketleri yönetmeye devam eder.
//   2. Tüm yazıları ve destinasyonları içeren güncel sitemap.xml üretir.
//   3. robots.txt içindeki Sitemap satırını kanonik adrese göre yazar.
// Hata olursa build ASLA başarısız olmaz; en kötü ihtimalle eski davranış sürer.
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { siteIds } from '../site-ids.config.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SNAP = path.join(DIST, 'snapshot');
const SITE = siteIds.siteUrl;
const SITE_NAME = 'Ceylan.m.e';
const DEFAULT_TITLE = `${SITE_NAME} — Kişisel Seyahat Günlüğü & Rota Rehberi`;
const DEFAULT_DESC = 'Dünyanın dört bir yanından özenle hazırlanmış seyahat rotaları, şehir rehberleri ve özgün gezi günlükleri.';
const DEFAULT_IMAGE = `${SITE}/logo.png`;
const ID_RE = /^[a-f0-9]{24}$/i;

const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const xmlEsc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const jsonLd = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const abs = (u) => {
    if (!u) return '';
    if (/^https?:\/\//i.test(u)) return u;
    if (u.startsWith('//')) return `https:${u}`;
    return `${SITE}${u.startsWith('/') ? '' : '/'}${u}`;
};
const plain = (html, max = 160) => {
    const t = String(html || '').replace(/<[^>]*>?/gm, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    if (t.length <= max) return t;
    const cut = t.slice(0, max - 1);
    const sp = cut.lastIndexOf(' ');
    return `${(sp > 80 ? cut.slice(0, sp) : cut).trim()}…`;
};
const brand = (t) => (!t ? DEFAULT_TITLE : /ceylan\.?m\.?e/i.test(t) ? t : `${t} | ${SITE_NAME}`);
const isoDate = (d) => {
    const x = d ? new Date(d) : null;
    return x && !isNaN(x) ? x.toISOString() : '';
};

const readJson = async (p) => {
    try { return JSON.parse(await readFile(p, 'utf8')); } catch { return null; }
};

// Sayfaya özel <head> etiketleri. data-rh="true": React Helmet açılışta bunları kendi etiketleriyle değiştirir,
// böylece aynı etiket iki kez görünmez.
const headTags = ({ title, description, pathName, image, type = 'website', published, modified, schema = [], preloadImage, fallback = false }) => {
    const url = `${SITE}${pathName}`;
    const t = esc(brand(title));
    const d = esc(plain(description || DEFAULT_DESC, 200));
    const img = esc(abs(image) || DEFAULT_IMAGE);
    const r = 'data-rh="true"';
    const tags = [
        `<title>${t}</title>`,
        `<meta ${r} name="description" content="${d}" />`,
        `<meta ${r} name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
        `<meta ${r} property="og:type" content="${type}" />`,
        `<meta ${r} property="og:site_name" content="${SITE_NAME}" />`,
        `<meta ${r} property="og:locale" content="tr_TR" />`,
        `<meta ${r} property="og:title" content="${t}" />`,
        `<meta ${r} property="og:description" content="${d}" />`,
        `<meta ${r} property="og:image" content="${img}" />`,
    ];
    // Ana sayfa dosyası (index.html) aynı zamanda henüz önceden işlenmemiş tüm adreslerin yedeğidir
    // (ör. build'den sonra yayınlanan yeni yazı). Ona sabit canonical konmaz; React açılınca doğrusunu ekler.
    if (!fallback) {
        tags.splice(3, 0, `<link ${r} rel="canonical" href="${esc(url)}" />`);
        tags.push(`<meta ${r} property="og:url" content="${esc(url)}" />`, `<meta ${r} name="twitter:url" content="${esc(url)}" />`);
    }
    if (type === 'article' && published) tags.push(`<meta ${r} property="article:published_time" content="${esc(published)}" />`);
    if (type === 'article' && (modified || published)) tags.push(`<meta ${r} property="article:modified_time" content="${esc(modified || published)}" />`);
    tags.push(
        `<meta ${r} name="twitter:card" content="summary_large_image" />`,
        `<meta ${r} name="twitter:title" content="${t}" />`,
        `<meta ${r} name="twitter:description" content="${d}" />`,
        `<meta ${r} name="twitter:image" content="${img}" />`,
    );
    if (preloadImage) tags.push(`<link rel="preload" as="image" href="${esc(preloadImage)}" fetchpriority="high" />`);
    for (const s of schema) tags.push(`<script ${r} type="application/ld+json">${jsonLd(s)}</script>`);
    return tags.map((x) => `    ${x}`).join('\n');
};

const render = (template, meta) => {
    // Önceki çalıştırmadan kalan etiketler de temizlenir (betik tekrar çalışsa bile aynı sonuç)
    const html = template
        .replace(/[ \t]*<title>[\s\S]*?<\/title>[ \t]*\r?\n?/, '')
        .replace(/[ \t]*<(?:meta|link) data-rh="true"[^>]*>[ \t]*\r?\n?/g, '')
        .replace(/[ \t]*<script data-rh="true"[^>]*>[\s\S]*?<\/script>[ \t]*\r?\n?/g, '')
        .replace(/[ \t]*<link rel="preload" as="image"[^>]*fetchpriority="high"[^>]*>[ \t]*\r?\n?/g, '')
        .replace(/[ \t]*<meta name="title"[^>]*>[ \t]*\r?\n?/g, '');
    return html.replace(/([ \t]*)<meta name="viewport"/, (m, indent) => `${headTags(meta)}\n${indent}<meta name="viewport"`);
};

const writePage = async (template, pathName, meta) => {
    const html = render(template, { ...meta, pathName });
    const file = pathName === '/' ? path.join(DIST, 'index.html') : path.join(DIST, ...pathName.split('/').filter(Boolean), 'index.html');
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, html);
};

const breadcrumb = (items) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${SITE}${it.path}` })),
});
const publisher = { '@type': 'Organization', name: SITE_NAME, url: `${SITE}/`, logo: { '@type': 'ImageObject', url: `${SITE}/icon-512.png` } };

// Sayfalardaki <SEO> bileşenleriyle aynı başlık/açıklamalar
const STATIC_PAGES = [
    { path: '/destinations', title: 'Keşfedilen Rotalar — Ceylan.m.e', description: 'Dünyanın dört bir yanından özenle seçilmiş seyahat rotaları ve rehberler.', changefreq: 'weekly', priority: '0.9' },
    { path: '/about', title: 'Hakkımda — Ceylan.m.e', description: 'Ceylan.m.e seyahat günlüğü, gezi rehberleri, fotoğrafçılık ve seyahat hikayeleri.', changefreq: 'monthly', priority: '0.7' },
    { path: '/contact', title: 'İletişim — Ceylan.m.e', description: 'Ceylan.m.e seyahat günlüğü ile iletişime geçin. Rota önerileri, marka iş birlikleri ve seyahat projeleriniz için doğrudan kanallar.', changefreq: 'monthly', priority: '0.6' },
    { path: '/privacy-policy', title: 'Gizlilik Politikası', description: 'Ceylan.m.e gizlilik politikası: Google Analytics, Google AdSense, çerezler ve KVKK kapsamındaki haklarınız.', changefreq: 'yearly', priority: '0.3' },
    { path: '/terms-of-service', title: 'Kullanım Şartları', description: 'Ceylan.m.e kullanım koşulları.', changefreq: 'yearly', priority: '0.3' },
    { path: '/cookie-policy', title: 'Çerez Politikası', description: 'Çerezler (cookies) hakkında tatlı ve kısa bir bilgilendirme.', changefreq: 'yearly', priority: '0.3' },
    { path: '/advertising-policy', title: 'Reklam ve İş Birliği Politikası - Ceylan.m.e', description: 'Ceylan.m.e seyahat blogu reklam ilkeleri, sponsorlu içerik şeffaflığı ve Google AdSense standartları.', changefreq: 'yearly', priority: '0.3' },
];

const main = async () => {
    const template = await readFile(path.join(DIST, 'index.html'), 'utf8');
    const home = (await readJson(path.join(SNAP, 'home.json'))) || {};
    const settings = home.settings || {};

    // Yazılar (taslaklar snapshot'a zaten girmez; yine de elenir)
    let blogs = [];
    try {
        const files = (await readdir(path.join(SNAP, 'blog'))).filter((f) => f.endsWith('.json'));
        blogs = (await Promise.all(files.map((f) => readJson(path.join(SNAP, 'blog', f)))))
            .filter((b) => b && ID_RE.test(String(b._id)) && b.title && !b.isDraft);
    } catch { /* snapshot yok: yalnızca sabit sayfalar */ }
    blogs.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    const destinations = (Array.isArray(home.destinations) ? home.destinations : []).filter((d) => d && ID_RE.test(String(d._id)) && d.name);
    const destById = new Map(destinations.map((d) => [String(d._id), d]));
    const blogDestId = (b) => String((b.destination && typeof b.destination === 'object' ? b.destination._id : b.destination) || '');

    // Ana sayfa
    await writePage(template, '/', {
        fallback: true,
        // Yalnızca marka adı (ör. "Ceylan.m.e.") Google için zayıf bir başlık; o durumda açıklayıcı başlık kullanılır
        title: settings.siteTitle && settings.siteTitle.length > 20 ? settings.siteTitle : DEFAULT_TITLE,
        description: settings.heroSubtitle || DEFAULT_DESC,
        schema: [
            {
                '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, alternateName: 'Ceylan.m.e Seyahat Günlüğü',
                url: `${SITE}/`, inLanguage: 'tr-TR',
                potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: `${SITE}/?search={search_term_string}` }, 'query-input': 'required name=search_term_string' },
            },
            { '@context': 'https://schema.org', '@type': 'Organization', name: SITE_NAME, url: `${SITE}/`, logo: `${SITE}/icon-512.png`, sameAs: ['https://www.instagram.com/ceylan.m.e/', settings.youtubeUrl || 'https://www.youtube.com/@Ceylan.m.e'] },
        ],
    });

    for (const p of STATIC_PAGES) await writePage(template, p.path, p);

    for (const b of blogs) {
        const url = `${SITE}/blog/${b._id}`;
        const image = b.image ? abs(b.image) : '';
        const description = b.metaDescription || plain(b.content);
        const dest = destById.get(blogDestId(b)) || (b.destination && typeof b.destination === 'object' && b.destination.name ? b.destination : null);
        const crumbs = [{ name: 'Ana Sayfa', path: '/' }];
        if (dest && dest._id) crumbs.push({ name: dest.name, path: `/destination/${dest._id}` });
        crumbs.push({ name: b.title, path: `/blog/${b._id}` });
        await writePage(template, `/blog/${b._id}`, {
            title: b.metaTitle || b.title,
            description,
            image,
            type: 'article',
            published: isoDate(b.createdAt),
            modified: isoDate(b.updatedAt || b.createdAt),
            preloadImage: /^https?:\/\//i.test(b.image || '') ? b.image : '',
            schema: [
                {
                    '@context': 'https://schema.org', '@type': 'BlogPosting',
                    mainEntityOfPage: { '@type': 'WebPage', '@id': url }, url,
                    headline: String(b.title).slice(0, 110), description,
                    ...(image ? { image: [image] } : {}),
                    datePublished: isoDate(b.createdAt) || undefined, dateModified: isoDate(b.updatedAt || b.createdAt) || undefined,
                    inLanguage: 'tr-TR',
                    ...(dest && dest.name ? { about: { '@type': 'Place', name: dest.name } } : {}),
                    author: [{ '@type': 'Person', name: 'Ceylan', url: `${SITE}/about` }],
                    publisher,
                },
                breadcrumb(crumbs),
            ],
        });
    }

    for (const d of destinations) {
        const related = blogs.filter((b) => {
            const id = blogDestId(b);
            if (id === String(d._id)) return true;
            const child = destById.get(id);
            const parent = child && child.parent ? String(typeof child.parent === 'object' ? child.parent._id : child.parent) : '';
            return parent === String(d._id);
        });
        await writePage(template, `/destination/${d._id}`, {
            title: `${d.name} Gezi Rehberi ve Rota Yazıları`,
            description: d.description || `${d.name} gezi rehberi: gezilecek yerler, rota önerileri ve seyahat yazıları.`,
            image: d.image,
            schema: [
                {
                    '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${d.name} Gezi Rehberi`,
                    url: `${SITE}/destination/${d._id}`, inLanguage: 'tr-TR', about: { '@type': 'Place', name: d.name },
                    hasPart: related.slice(0, 30).map((b) => ({ '@type': 'BlogPosting', headline: b.title, url: `${SITE}/blog/${b._id}` })),
                },
                breadcrumb([{ name: 'Ana Sayfa', path: '/' }, { name: 'Rotalar', path: '/destinations' }, { name: d.name, path: `/destination/${d._id}` }]),
            ],
        });
    }

    // sitemap.xml (yazı kapak görselleriyle birlikte; Google Görseller için)
    const latest = blogs.reduce((m, b) => Math.max(m, new Date(b.updatedAt || b.createdAt || 0).getTime() || 0), 0);
    const today = new Date().toISOString().slice(0, 10);
    const homeLastmod = latest ? new Date(latest).toISOString().slice(0, 10) : today;
    const urls = [
        { loc: `${SITE}/`, lastmod: homeLastmod, changefreq: 'daily', priority: '1.0' },
        ...STATIC_PAGES.map((p) => ({ loc: `${SITE}${p.path}`, changefreq: p.changefreq, priority: p.priority, lastmod: p.path === '/destinations' ? homeLastmod : '' })),
        ...blogs.map((b) => ({
            loc: `${SITE}/blog/${b._id}`,
            lastmod: (isoDate(b.updatedAt || b.createdAt) || '').slice(0, 10),
            changefreq: 'monthly', priority: '0.8',
            image: b.image ? abs(b.image) : '', imageTitle: b.title,
        })),
        ...destinations.map((d) => ({ loc: `${SITE}/destination/${d._id}`, changefreq: 'weekly', priority: '0.7', image: d.image ? abs(d.image) : '', imageTitle: d.name })),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map((u) => `  <url>
    <loc>${xmlEsc(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${u.image ? `\n    <image:image><image:loc>${xmlEsc(u.image)}</image:loc></image:image>` : ''}
  </url>`).join('\n')}
</urlset>
`;
    await writeFile(path.join(DIST, 'sitemap.xml'), xml);

    // robots.txt: Sitemap satırı kanonik adrese göre
    try {
        const robotsPath = path.join(DIST, 'robots.txt');
        const robots = await readFile(robotsPath, 'utf8');
        await writeFile(robotsPath, robots.replace(/^Sitemap:.*$/m, `Sitemap: ${SITE}/sitemap.xml`));
    } catch { /* yoksay */ }

    console.log(`[prerender] ${1 + STATIC_PAGES.length} sabit sayfa, ${blogs.length} yazı, ${destinations.length} destinasyon için SEO etiketli HTML ve sitemap (${urls.length} adres) yazıldı.`);
};

try {
    await main();
} catch (err) {
    console.warn('[prerender] Atlandı (build devam ediyor):', err.message);
}
