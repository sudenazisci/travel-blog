import React, { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { PlaneTakeoff } from 'lucide-react';

const CHARSET = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ0123456789';
const randomChar = () => CHARSET[Math.floor(Math.random() * CHARSET.length)];

// Havalimanı kalkış tablosu: harfler tek tek dönerek yerine oturur.
const SplitFlapBoard = ({ text }) => {
    const target = String(text || '').toLocaleUpperCase('tr-TR').replace(/\s+/g, ' ').trim();
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.4 });
    const reduce = useReducedMotion();
    const [chars, setChars] = useState(() => target.split('').map((c) => (c === ' ' ? ' ' : ' ')));
    const [done, setDone] = useState(false);

    useEffect(() => {
        const letters = target.split('');
        if (reduce) {
            setChars(letters);
            setDone(true);
            return undefined;
        }
        if (!inView) {
            setChars(letters.map(() => ' '));
            return undefined;
        }
        // Her harf için kaç tikten sonra yerine oturacağı (soldan sağa dalga + biraz rastgelelik)
        const settleAt = letters.map((_, i) => 4 + Math.floor(i * 0.9) + Math.floor(Math.random() * 6));
        const last = Math.max(...settleAt, 0);
        let tick = 0;
        setDone(false);
        const id = setInterval(() => {
            tick += 1;
            setChars(letters.map((c, i) => (c === ' ' ? ' ' : tick >= settleAt[i] ? c : randomChar())));
            if (tick >= last) {
                clearInterval(id);
                setDone(true);
            }
        }, 55);
        return () => clearInterval(id);
    }, [target, inView, reduce]);

    if (!target) return null;

    // Kelimeleri bölünmeden alt satıra geçebilsin diye kelime kelime grupla
    const words = [];
    let idx = 0;
    target.split(' ').forEach((w) => {
        words.push({ start: idx, len: w.length });
        idx += w.length + 1;
    });

    return (
        <section ref={ref} aria-label="Duyuru" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
            <div className="flap-board relative bg-[#F4F0E8] text-[#1A1918] border border-[#1A1918]/15 px-4 sm:px-8 py-4 sm:py-5">
                <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-dashed border-[#1A1918]/20 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.25em]">
                    <span className="flex items-center gap-2 text-[#A34828]">
                        <PlaneTakeoff size={13} aria-hidden="true" />
                        Kalkış · Departures
                    </span>
                    <span className="flex items-center gap-2 text-[#78746D]">
                        <span className={`flap-status-dot ${done ? 'is-live' : ''}`} aria-hidden="true" />
                        {done ? 'Biniş Yakında' : 'Güncelleniyor'}
                    </span>
                </div>

                <p className="sr-only">{target}</p>
                <div aria-hidden="true" className="flex flex-wrap justify-center gap-x-2.5 sm:gap-x-4 gap-y-1.5">
                    {words.map((w) => (
                        <span key={w.start} className="flex gap-[2px] sm:gap-[3px]">
                            {chars.slice(w.start, w.start + w.len).map((c, i) => (
                                <span key={i} className={`flap-cell ${c !== target[w.start + i] ? 'is-spinning' : ''}`}>
                                    <span className="flap-char">{c}</span>
                                </span>
                            ))}
                        </span>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default SplitFlapBoard;
