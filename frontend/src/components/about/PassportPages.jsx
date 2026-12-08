import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

// Basit, her seferinde aynı sonucu veren sayı üretici: damgalar her ziyarette aynı yerde dursun.
const hash = (str) => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
};

const SHAPES = ['rect', 'round', 'oval', 'rect', 'double'];
const INKS = ['#A34828', '#2F4A6B', '#3F5E4A', '#A34828', '#6B3A5B'];

const trUpper = (s) => String(s || '').toLocaleUpperCase('tr-TR');

// Havalimanı kodu gibi üç harf: "Lizbon" -> "LZB"
const code = (name) => {
    const letters = trUpper(name).replace(/[^A-ZÇĞİÖŞÜ]/g, '');
    if (letters.length <= 3) return letters;
    const consonants = letters.slice(1).replace(/[AEIİOÖUÜ]/g, '');
    return (letters[0] + consonants + letters.slice(1)).slice(0, 3);
};

const Stamp = ({ dest, index }) => {
    const h = hash(String(dest._id || dest.name));
    const shape = SHAPES[h % SHAPES.length];
    const ink = INKS[(h >> 3) % INKS.length];
    const rotate = ((h >> 5) % 23) - 11;
    const shiftY = ((h >> 9) % 15) - 7;

    return (
        <motion.div
            className="flex items-center justify-center"
            style={{ marginTop: shiftY }}
            initial={{ opacity: 0, scale: 1.9, rotate: rotate - 12 }}
            whileInView={{ opacity: 1, scale: 1, rotate }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ type: 'spring', stiffness: 480, damping: 20, mass: 0.7, delay: (index % 6) * 0.08 }}
        >
            <Link
                to={`/destination/${dest._id}`}
                className={`visa-stamp visa-stamp--${shape}`}
                style={{ '--ink': ink }}
                title={`${dest.name} rehberini oku`}
            >
                <span className="visa-stamp-top">GİRİŞ · ENTRY</span>
                <span className="visa-stamp-name">{trUpper(dest.name)}</span>
                <span className="visa-stamp-code">{code(dest.name)}</span>
            </Link>
        </motion.div>
    );
};

// Pasaportun vize sayfaları: gezilen yerler damga olarak basılır.
const PassportPages = ({ destinations }) => {
    const stamps = useMemo(
        () => (destinations || []).filter((d) => d && !d.isRegion && d.name),
        [destinations]
    );
    if (stamps.length === 0) return null;

    const half = Math.ceil(stamps.length / 2);
    const pages = [stamps.slice(0, half), stamps.slice(half)];

    return (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 md:py-20 border-b border-[#1A1918]/15">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
                <div className="space-y-3">
                    <span className="font-mono text-[10px] font-bold text-[#A34828] uppercase tracking-[0.25em] block">
                        PASAPORTUMDAN
                    </span>
                    <h2 className="font-serif text-2xl sm:text-4xl text-[#1A1918] font-normal">
                        Damga basılan her yer bir hikâye.
                    </h2>
                </div>
                <p className="font-serif italic text-sm text-[#78746D] max-w-xs">
                    Bir damgaya dokun, o yerin rehberine git.
                </p>
            </div>

            <div className="passport-spread">
                {pages.map((page, p) => (
                    page.length > 0 && (
                        <div key={p} className={`passport-page ${p === 1 ? 'passport-page--right' : ''}`}>
                            <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.25em] text-[#8C6D53] mb-4">
                                <span>VİZELER · VISAS</span>
                                <span>{String(p * 2 + 7).padStart(2, '0')}</span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-6 py-2">
                                {page.map((dest, i) => (
                                    <Stamp key={dest._id || dest.name} dest={dest} index={i} />
                                ))}
                            </div>
                        </div>
                    )
                ))}
            </div>
        </section>
    );
};

export default PassportPages;
