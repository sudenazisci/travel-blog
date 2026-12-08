import React from 'react';
import { motion } from 'motion/react';
import { PACKING_LIST } from '../../content/aboutContent';

// "Çantamda neler var": her eşya bir bagaj etiketi gibi, ipiyle asılı.
const PackingTags = () => (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 md:py-20 border-b border-[#1A1918]/15">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-10">
            <div className="space-y-3">
                <span className="font-mono text-[10px] font-bold text-[#A34828] uppercase tracking-[0.25em] block">
                    ÇANTAMDA NELER VAR
                </span>
                <h2 className="font-serif text-2xl sm:text-4xl text-[#1A1918] font-normal">
                    Her yolculukta yanımdakiler
                </h2>
            </div>
            <p className="font-serif italic text-sm text-[#78746D] max-w-xs">
                Az eşya, çok yer: çantama girenler hep aynı.
            </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
            {PACKING_LIST.map(({ item, note }, i) => (
                <motion.div
                    key={item}
                    className="luggage-tag-wrap"
                    initial={{ opacity: 0, y: -18, rotate: 0 }}
                    whileInView={{ opacity: 1, y: 0, rotate: i % 2 ? 2 : -2 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ type: 'spring', stiffness: 160, damping: 12, delay: (i % 4) * 0.08 }}
                >
                    <div className="luggage-tag">
                        <div className="flex items-center justify-between font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#A34828]">
                            <span>BAGAJ</span>
                            <span>{String(i + 1).padStart(2, '0')}</span>
                        </div>
                        <h3 className="font-serif text-lg sm:text-xl text-[#1A1918] leading-tight mt-3">{item}</h3>
                        <p className="font-sans text-xs sm:text-sm text-[#4A4744] font-light leading-relaxed mt-1.5">{note}</p>
                    </div>
                </motion.div>
            ))}
        </div>
    </section>
);

export default PackingTags;
