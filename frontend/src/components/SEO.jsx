import React from 'react';
import { Helmet } from 'react-helmet-async';

// Sitenin kanonik adresi (site-ids.config.js → siteUrl). Tüm canonical/og:url bununla kurulur,
// böylece www/www'suz ya da vercel.app kopyaları Google'da ayrı sayfa gibi görünmez.
export const SITE_URL = typeof __SITE_URL__ !== 'undefined' && __SITE_URL__ ? __SITE_URL__ : 'https://ceylanme.com';
export const SITE_NAME = 'Ceylan.m.e';
export const DEFAULT_DESCRIPTION = 'Dünyanın dört bir yanından özenle hazırlanmış seyahat rotaları, şehir rehberleri ve özgün gezi günlükleri.';
const DEFAULT_IMAGE = `${SITE_URL}/logo.png`;

export const absoluteUrl = (value) => {
    if (!value) return '';
    if (/^https?:\/\//i.test(value)) return value;
    if (value.startsWith('//')) return `https:${value}`;
    return `${SITE_URL}${value.startsWith('/') ? '' : '/'}${value}`;
};

// HTML'den düz metin + arama sonuçlarına uygun uzunlukta (~160 karakter) kısaltma
export const toPlainDescription = (html, max = 160) => {
    const text = String(html || '')
        .replace(/<[^>]*>?/gm, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ')
        .trim();
    if (text.length <= max) return text;
    const cut = text.slice(0, max - 1);
    const lastSpace = cut.lastIndexOf(' ');
    return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trim()}…`;
};

const brandTitle = (title) => {
    if (!title) return `${SITE_NAME} — Kişisel Seyahat Günlüğü & Rota Rehberi`;
    // Başlıkta marka zaten varsa ikinci kez eklenmez ("İletişim — Ceylan.m.e | Ceylan.m.e." olmasın)
    if (/ceylan\.?m\.?e/i.test(title)) return title;
    return `${title} | ${SITE_NAME}`;
};

/**
 * Sayfa başına SEO etiketleri.
 * path: kanonik yol (ör. "/blog/123"). Verilmezse mevcut yol kullanılır (sorgu parametreleri hariç).
 * type: "website" | "article"
 * noindex: true ise Google'a "bu sayfayı dizine ekleme" denir (404 vb.)
 * schema: JSON-LD nesnesi ya da nesne dizisi
 */
const SEO = ({ title, description, keywords, image, url, path, type = 'website', noindex = false, schema, publishedTime, modifiedTime }) => {
    const finalTitle = brandTitle(title);
    const finalDescription = toPlainDescription(description || DEFAULT_DESCRIPTION, 200);
    const finalImage = absoluteUrl(image) || DEFAULT_IMAGE;
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
    const finalUrl = url || absoluteUrl(path || currentPath);
    const schemas = schema ? (Array.isArray(schema) ? schema : [schema]) : [];

    return (
        <Helmet>
            {/* Standard Metadata */}
            <title>{finalTitle}</title>
            <meta name="description" content={finalDescription} />
            {keywords && <meta name="keywords" content={keywords} />}
            <meta name="robots" content={noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1'} />
            {!noindex && <link rel="canonical" href={finalUrl} />}

            {/* Open Graph / Facebook / WhatsApp */}
            <meta property="og:type" content={type} />
            <meta property="og:site_name" content={SITE_NAME} />
            <meta property="og:locale" content="tr_TR" />
            <meta property="og:url" content={finalUrl} />
            <meta property="og:title" content={finalTitle} />
            <meta property="og:description" content={finalDescription} />
            <meta property="og:image" content={finalImage} />
            {type === 'article' && publishedTime && <meta property="article:published_time" content={publishedTime} />}
            {type === 'article' && (modifiedTime || publishedTime) && <meta property="article:modified_time" content={modifiedTime || publishedTime} />}

            {/* Twitter / X */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:url" content={finalUrl} />
            <meta name="twitter:title" content={finalTitle} />
            <meta name="twitter:description" content={finalDescription} />
            <meta name="twitter:image" content={finalImage} />

            {/* Structured Data (JSON-LD) */}
            {schemas.map((s, i) => (
                <script key={i} type="application/ld+json">
                    {JSON.stringify(s)}
                </script>
            ))}
        </Helmet>
    );
};

export default SEO;
