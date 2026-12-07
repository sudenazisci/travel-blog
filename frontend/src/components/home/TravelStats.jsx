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
    if (/^\s*(bin|k\b)/.test(rest)) suffix = 'B';
    else if (/^\s*(milyon|m\b)/.test(rest)) suffix = 'M';
    return { num, suffix };
};

// Görünür olunca sıfırdan sayan "yolculuk defteri" şeridi.
const COLS = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3' };

const TravelStats = ({ countries, posts, followers }) => {
    const items = [];
    const c = parseCount(countries);
    if (c) items.push({ key: 'c', ...c, label: 'Ülke', note: 'gezildi' });
    if (posts > 0) items.push({ key: 'p', num: posts, suffix: '', label: 'Rota', note: 'yazıldı' });
    const f = parseCount(followers);
    if (f) items.push({ key: 'f', ...f, label: 'Takipçi', note: 'yol arkadaşı' });
    if (items.length === 0) return null;

    return (
        <section aria-label="Yolculuk defteri" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
            <div className={`grid ${COLS[items.length]} border-y border-[#1A1918]/15 divide-x divide-[#1A1918]/15`}>
                {items.map((it, i) => (
                    <div key={it.key} className="py-5 sm:py-8 px-2 text-center">
                        <div className="font-serif text-[#1A1918] leading-none text-4xl sm:text-6xl lg:text-7xl tracking-tight tabular-nums">
                            <CountUp to={it.num} duration={1.4} delay={i * 0.15} />
                            {it.suffix && <span className="text-[#A34828] text-2xl sm:text-4xl lg:text-5xl align-top ml-0.5">{it.suffix}</span>}
                            {it.key === 'c' && <span className="text-[#A34828]">+</span>}
                        </div>
                        <div className="mt-2 sm:mt-3 font-sans text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#1A1918]">{it.label}</div>
                        <div className="font-serif italic text-[11px] sm:text-sm text-[#78746D]">{it.note}</div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default TravelStats;
