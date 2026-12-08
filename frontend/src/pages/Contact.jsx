import React, { useState, useEffect } from 'react';
import API_BASE from '../api';
import SEO from '../components/SEO';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import axios from 'axios';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Copy, Check, Mail, Instagram, Youtube, Handshake } from 'lucide-react';

const cardIn = (i) => ({
    initial: { opacity: 0, y: 26, rotate: i % 2 ? 1.2 : -1.2 },
    whileInView: { opacity: 1, y: 0, rotate: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: i * 0.1 },
});

const Contact = () => {
    const [settings, setSettings] = useState(null);
    const [copiedEmail, setCopiedEmail] = useState(false);

    useEffect(() => {
        axios.get(`${API_BASE}/api/settings`)
            .then(res => setSettings(res.data))
            .catch(() => {});
    }, []);

    const handleCopyEmail = (e) => {
        e.preventDefault();
        e.stopPropagation();
        navigator.clipboard.writeText('ceylan.me@outlook.com');
        setCopiedEmail(true);
        setTimeout(() => setCopiedEmail(false), 2000);
    };

    return (
        <div className="min-h-screen bg-[#FBF9F5] text-[#1A1918] flex flex-col justify-between font-sans selection:bg-[#A34828]/15 selection:text-[#1A1918]">
            <SEO 
                path="/contact"
                title="İletişim — Ceylan.m.e" 
                description="Ceylan.m.e seyahat günlüğü ile iletişime geçin. Rota önerileri, marka iş birlikleri ve seyahat projeleriniz için doğrudan kanallar." 
            />
            <Navbar />

            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 w-full">
                
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                    
                    {/* LEFT COLUMN */}
                    <div className="lg:col-span-5 space-y-6">
                        <span className="font-sans text-[11px] font-bold tracking-[0.2em] text-[#A34828] uppercase block">
                            İLETİŞİM & ORTAKLIK
                        </span>

                        <h1 className="font-serif text-4xl sm:text-6xl font-normal text-[#1A1918] leading-[1.12] tracking-tight">
                            Birlikte yeni bir rota çizelim.
                        </h1>

                        <p className="font-sans text-sm sm:text-base text-[#2D2B29] leading-relaxed max-w-md">
                            Bir seyahat önerisi, marka iş birliği teklifi veya yayın projeleriniz için doğrudan kanallarımdan bana ulaşabilirsiniz.
                        </p>

                        <svg className="contact-flight w-full max-w-sm h-16 text-[#A34828]" viewBox="0 0 320 64" fill="none" aria-hidden="true">
                            <path id="contact-route" d="M6 54 C 90 54, 120 8, 210 16 S 300 40, 314 30" stroke="currentColor" strokeWidth="1.3" strokeDasharray="2 6" strokeLinecap="round" opacity="0.7" />
                            <circle cx="6" cy="54" r="3.5" fill="currentColor" />
                            <circle cx="314" cy="30" r="5" fill="none" stroke="currentColor" strokeWidth="1.3" />
                            <circle cx="314" cy="30" r="2" fill="currentColor" />
                            <g className="contact-plane">
                                <path d="M-7 0 L7 0 M0 0 L-4 -6 M0 0 L-4 6 M-6 0 L-8 -3 M-6 0 L-8 3" stroke="#1A1918" strokeWidth="1.6" strokeLinecap="round" />
                                <animateMotion dur="7s" repeatCount="indefinite" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.55 1">
                                    <mpath href="#contact-route" />
                                </animateMotion>
                            </g>
                        </svg>
                    </div>

                    {/* RIGHT COLUMN: Stylish Distinct Card Boxes ("Kutucuk Kutucuk") */}
                    <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                        
                        {/* 01. E-POSTA KUTUSU */}
                        <motion.div {...cardIn(0)} className="airmail-card relative border border-[#1A1918]/15 bg-[#F4F0E8] p-6 pt-7 flex flex-col justify-between space-y-4 group hover:border-[#A34828] hover:-translate-y-1 hover:shadow-[0_18px_30px_-22px_rgba(26,25,24,0.55)] transition-all duration-300">
                            <AnimatePresence>
                                {copiedEmail && (
                                    <motion.svg
                                        key="copied"
                                        className="absolute right-6 top-14 w-24 h-24 text-[#A34828] pointer-events-none z-10"
                                        viewBox="0 0 120 120"
                                        aria-hidden="true"
                                        initial={{ opacity: 0, scale: 1.8, rotate: -24 }}
                                        animate={{ opacity: 0.9, scale: 1, rotate: -12 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ type: 'spring', stiffness: 480, damping: 20 }}
                                    >
                                        <circle cx="60" cy="60" r="52" fill="#FBF9F5" fillOpacity="0.6" stroke="currentColor" strokeWidth="2.5" />
                                        <circle cx="60" cy="60" r="43" fill="none" stroke="currentColor" strokeWidth="1" />
                                        <text x="60" y="57" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="currentColor" fontFamily="monospace" letterSpacing="1.5">KOPYALANDI</text>
                                        <text x="60" y="72" textAnchor="middle" fontSize="7" fill="currentColor" fontFamily="monospace" letterSpacing="1">CEYLAN.M.E</text>
                                    </motion.svg>
                                )}
                            </AnimatePresence>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 font-sans text-xs font-bold">
                                        <span className="text-[#A34828]">01</span>
                                        <span className="text-[#1A1918] uppercase tracking-widest">E-POSTA</span>
                                    </div>
                                    <div className="w-8 h-8 rounded-full bg-[#FBF9F5] border border-[#1A1918]/15 text-[#A34828] flex items-center justify-center">
                                        <Mail size={16} />
                                    </div>
                                </div>

                                <div>
                                    <h3 className="font-serif text-xl font-normal text-[#1A1918] group-hover:text-[#A34828] transition-colors">
                                        Doğrudan İletişim
                                    </h3>
                                    <p className="font-sans text-sm text-[#1A1918] font-semibold pt-1 break-all tracking-wide">
                                        ceylan.me@outlook.com
                                    </p>
                                </div>
                            </div>

                            <div className="pt-3 border-t border-[#1A1918]/10 flex items-center justify-between">
                                <button
                                    onClick={handleCopyEmail}
                                    className="font-sans text-xs font-semibold text-[#78746D] hover:text-[#A34828] transition-colors inline-flex items-center gap-1 cursor-pointer uppercase tracking-wider"
                                >
                                    {copiedEmail ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                                    <span>{copiedEmail ? 'Kopyalandı ✓' : 'Adresi Kopyala'}</span>
                                </button>
                                <a
                                    href="mailto:ceylan.me@outlook.com"
                                    className="text-[#1A1918] hover:text-[#A34828] transition-colors"
                                >
                                    <ArrowUpRight size={18} />
                                </a>
                            </div>
                        </motion.div>

                        {/* 02. INSTAGRAM KUTUSU */}
                        <motion.div {...cardIn(1)} className="airmail-card relative border border-[#1A1918]/15 bg-[#F4F0E8] p-6 pt-7 flex flex-col justify-between space-y-4 group hover:border-[#A34828] hover:-translate-y-1 hover:shadow-[0_18px_30px_-22px_rgba(26,25,24,0.55)] transition-all duration-300">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 font-sans text-xs font-bold">
                                        <span className="text-[#A34828]">02</span>
                                        <span className="text-[#1A1918] uppercase tracking-widest">INSTAGRAM</span>
                                    </div>
                                    <div className="w-8 h-8 rounded-full bg-[#FBF9F5] border border-[#1A1918]/15 text-[#A34828] flex items-center justify-center">
                                        <Instagram size={16} />
                                    </div>
                                </div>

                                <div>
                                    <h3 className="font-serif text-xl font-normal text-[#1A1918] group-hover:text-[#A34828] transition-colors">
                                        @ceylan.m.e
                                    </h3>
                                    <p className="font-sans text-xs text-[#2D2B29] pt-1 leading-relaxed">
                                        Anlık seyahat hikayeleri & canlı rotalar
                                    </p>
                                </div>
                            </div>

                            <div className="pt-3 border-t border-[#1A1918]/10 flex items-center justify-between">
                                <a
                                    href={settings?.instagramPostUrl || "https://www.instagram.com/ceylan.m.e/"}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-sans text-xs font-bold text-[#1A1918] group-hover:text-[#A34828] transition-colors inline-flex items-center gap-1 uppercase tracking-wider"
                                >
                                    <span>Profili İncele</span>
                                    <ArrowUpRight size={14} />
                                </a>
                            </div>
                        </motion.div>

                        {/* 03. YOUTUBE KUTUSU */}
                        <motion.div {...cardIn(2)} className="airmail-card relative border border-[#1A1918]/15 bg-[#F4F0E8] p-6 pt-7 flex flex-col justify-between space-y-4 group hover:border-[#A34828] hover:-translate-y-1 hover:shadow-[0_18px_30px_-22px_rgba(26,25,24,0.55)] transition-all duration-300">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 font-sans text-xs font-bold">
                                        <span className="text-[#A34828]">03</span>
                                        <span className="text-[#1A1918] uppercase tracking-widest">YOUTUBE</span>
                                    </div>
                                    <div className="w-8 h-8 rounded-full bg-[#FBF9F5] border border-[#1A1918]/15 text-[#A34828] flex items-center justify-center">
                                        <Youtube size={16} />
                                    </div>
                                </div>

                                <div>
                                    <h3 className="font-serif text-xl font-normal text-[#1A1918] group-hover:text-[#A34828] transition-colors">
                                        @Ceylan.m.e
                                    </h3>
                                    <p className="font-sans text-xs text-[#2D2B29] pt-1 leading-relaxed">
                                        Sinematik seyahat günlükleri & rehberler
                                    </p>
                                </div>
                            </div>

                            <div className="pt-3 border-t border-[#1A1918]/10 flex items-center justify-between">
                                <a
                                    href={settings?.youtubeUrl || "https://www.youtube.com/@Ceylan.m.e"}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-sans text-xs font-bold text-[#1A1918] group-hover:text-[#A34828] transition-colors inline-flex items-center gap-1 uppercase tracking-wider"
                                >
                                    <span>Kanala Git</span>
                                    <ArrowUpRight size={14} />
                                </a>
                            </div>
                        </motion.div>

                        {/* 04. MARKA İŞ BİRLİKLERİ KUTUSU */}
                        <motion.div {...cardIn(3)} className="airmail-card relative border border-[#1A1918]/15 bg-[#F4F0E8] p-6 pt-7 flex flex-col justify-between space-y-4 group hover:border-[#A34828] hover:-translate-y-1 hover:shadow-[0_18px_30px_-22px_rgba(26,25,24,0.55)] transition-all duration-300">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 font-sans text-xs font-bold">
                                        <span className="text-[#A34828]">04</span>
                                        <span className="text-[#1A1918] uppercase tracking-widest">ORTAKLIK</span>
                                    </div>
                                    <div className="w-8 h-8 rounded-full bg-[#FBF9F5] border border-[#1A1918]/15 text-[#A34828] flex items-center justify-center">
                                        <Handshake size={16} />
                                    </div>
                                </div>

                                <div>
                                    <h3 className="font-serif text-xl font-normal text-[#1A1918] group-hover:text-[#A34828] transition-colors">
                                        Sponsorluk & Yayın
                                    </h3>
                                    <p className="font-sans text-xs text-[#2D2B29] pt-1 leading-relaxed">
                                        Turizm kurulları, otel & marka ortaklıkları
                                    </p>
                                </div>
                            </div>

                            <div className="pt-3 border-t border-[#1A1918]/10 flex items-center justify-between">
                                <a
                                    href="mailto:ceylan.me@outlook.com?subject=Marka%20İş%20Birliği%20Teklifi"
                                    className="font-sans text-xs font-bold text-[#1A1918] group-hover:text-[#A34828] transition-colors inline-flex items-center gap-1 uppercase tracking-wider"
                                >
                                    <span>Teklif Gönder</span>
                                    <ArrowUpRight size={14} />
                                </a>
                            </div>
                        </motion.div>

                    </div>

                </div>

            </main>

            <Footer />
        </div>
    );
};

export default Contact;
