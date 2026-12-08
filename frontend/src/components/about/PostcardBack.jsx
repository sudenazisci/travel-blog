import React from 'react';
import { motion } from 'motion/react';
import { POSTCARD_ANSWERS, POSTCARD_SIGNATURE } from '../../content/aboutContent';

// Kartpostalın arkası: solda kısa cevaplar, sağda pul, posta damgası ve adres satırları.
const PostcardBack = () => (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 md:py-20 border-b border-[#1A1918]/15">
        <div className="text-center space-y-3 mb-8 md:mb-10">
            <span className="font-mono text-[10px] font-bold text-[#A34828] uppercase tracking-[0.25em] block">
                KARTPOSTALIN ARKASI
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl text-[#1A1918] font-normal">
                Biraz daha yakından tanış
            </h2>
        </div>

        <motion.div
            className="postcard-back max-w-5xl mx-auto"
            initial={{ opacity: 0, y: 30, rotate: 0 }}
            whileInView={{ opacity: 1, y: 0, rotate: -1.2 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
            <div className="grid grid-cols-1 md:grid-cols-[1.35fr_1px_1fr] gap-6 md:gap-8">
                {/* Mesaj tarafı */}
                <div className="space-y-4">
                    <p className="font-serif italic text-xl text-[#1A1918]">Sevgili okur,</p>
                    <dl className="space-y-3">
                        {POSTCARD_ANSWERS.map(({ q, a }) => (
                            <div key={q} className="postcard-line">
                                <dt className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#A34828]">{q}</dt>
                                <dd className="font-serif italic text-[15px] sm:text-base text-[#2D2B29] leading-snug">{a}</dd>
                            </div>
                        ))}
                    </dl>
                    <p className="font-serif italic text-lg text-[#1A1918] pt-1">{POSTCARD_SIGNATURE}</p>
                </div>

                <div className="hidden md:block bg-[#1A1918]/20" aria-hidden="true" />

                {/* Adres tarafı */}
                <div className="flex flex-col">
                    <div className="flex items-start justify-between gap-4">
                        <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#78746D] leading-relaxed pt-1">
                            CARTE POSTALE<br />KARTPOSTAL
                        </div>
                        <div className="relative shrink-0">
                            <div className="perforated-stamp w-[90px] h-[108px] sm:w-[99px] sm:h-[117px]">
                                <img src="/hakkımda1.jpg" alt="" className="w-full h-full object-cover" loading="lazy" />
                                <span className="absolute bottom-1 right-1.5 font-serif text-[11px] text-white drop-shadow">₺5</span>
                            </div>
                            <svg className="postmark absolute -left-14 top-8 w-[110px] h-[70px]" viewBox="0 0 110 70" aria-hidden="true">
                                <circle cx="35" cy="35" r="27" fill="none" stroke="currentColor" strokeWidth="1.4" />
                                <circle cx="35" cy="35" r="21" fill="none" stroke="currentColor" strokeWidth="0.8" />
                                <text x="35" y="31" textAnchor="middle" fontSize="7" fill="currentColor" fontFamily="monospace" letterSpacing="1">CEYLAN</text>
                                <text x="35" y="41" textAnchor="middle" fontSize="6" fill="currentColor" fontFamily="monospace">{new Date().getFullYear()}</text>
                                <path d="M66 22 q6 -4 12 0 t12 0 t12 0 M66 32 q6 -4 12 0 t12 0 t12 0 M66 42 q6 -4 12 0 t12 0 t12 0" fill="none" stroke="currentColor" strokeWidth="1.2" />
                            </svg>
                        </div>
                    </div>

                    <div className="mt-8 md:mt-auto space-y-4 font-serif italic text-lg text-[#1A1918]">
                        <div className="address-line">Ceylan.m.e okurlarına</div>
                        <div className="address-line">Yolda, bir sonraki durakta</div>
                        <div className="address-line">ceylanme.com</div>
                    </div>
                </div>
            </div>
        </motion.div>
    </section>
);

export default PostcardBack;
