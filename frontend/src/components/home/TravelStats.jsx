import React from 'react';
import CountUp from '../CountUp';

const parseCount = (raw) => {
    const s = String(raw ?? '').trim();
    const m = s.match(/(\d+(?:[.,]\d+)?)/);
    if (!m) return null;
    const num = parseFloat(m[1].replace(',', '.'));
    if (!Number.isFinite(num)) return null;
    const rest = s.slice(m.index + m[1].length).toLocaleLowerCase('tr-TR');
    let suffix = '';
    if (/^\s*(bin|k\b)/.test(rest)) suffix = 'bin';
    else if (/^\s*(milyon|m\b)/.test(rest)) suffix = 'milyon';
    return { num, suffix };
};

const COLS = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3' };

// Görünür olunca sıfırdan sayan kompakt "yolculuk defteri" şeridi.
const TravelStats = ({ countries, posts, followers }) => {
    const items = [];
    const c = parseCount(countries);
    if (c) items.push({ key: 'c', ...c, after: '+', label: 'Ülke', note: 'gezildi' });
    if (posts > 0) items.push({ key: 'p', num: posts, suffix: '', label: 'Rota', note: 'yazıldı' });
    const f = parseCount(followers);
    if (f) {
        // Ayarlarda yalnızca "116" yazıyorsa bu binlik takipçi sayısıdır
        const suffix = f.suffix || (f.num < 10000 ? 'bin' : '');
        items.push({ key: 'f', num: f.num, suffix, label: 'Takipçi', note: 'yol arkadaşı' });
    }
    if (items.length === 0) return null;

    return (
        <section aria-label="Yolculuk defteri" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
            <div className={`grid ${COLS[items.length]} border-y border-[#1A1918]/15 divide-x divide-[#1A1918]/15`}>
                {items.map((it, i) => (
                    <div key={it.key} className="py-3 sm:py-4 px-1 text-center">
                        <div className="font-serif text-[#1A1918] leading-none text-2xl sm:text-3xl tracking-tight tabular-nums whitespace-nowrap">
                            <CountUp to={it.num} duration={1.4} delay={i * 0.15} />
                            {it.suffix && <span className="text-[#A34828] text-sm sm:text-lg ml-0.5">{it.suffix}</span>}
                            {it.after && <span className="text-[#A34828]">{it.after}</span>}
                        </div>
                        <div className="mt-1 font-sans text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1918]">
                            {it.label} <span className="font-serif italic normal-case tracking-normal font-normal text-[#78746D]">{it.note}</span>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default TravelStats;
