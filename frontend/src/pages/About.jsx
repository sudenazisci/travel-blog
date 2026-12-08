import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import API_BASE from '../api';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import CountUp from '../components/CountUp';
import PassportStamp from '../components/home/PassportStamp';

// "25+" -> { num: 25, after: '+' }, "100K+" -> { num: 100, after: 'K+' }
const splitStat = (raw) => {
    const m = String(raw ?? '').match(/^(\D*)(\d+(?:[.,]\d+)?)(.*)$/);
    if (!m) return null;
    const num = parseFloat(m[2].replace(',', '.'));
    return Number.isFinite(num) ? { before: m[1], num, after: m[3] } : null;
};

const StatValue = ({ value, delay }) => {
    const parts = splitStat(value);
    if (!parts) return <>{value}</>;
    return (
        <>
            {parts.before}
            <CountUp to={parts.num} duration={1.4} delay={delay} />
            {parts.after}
        </>
    );
};

const reveal = {
    initial: { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.25 },
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
};

const About = () => {
    const [settings, setSettings] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await axios.get(`${API_BASE}/api/settings`);
                setSettings(res.data);
            } catch (err) {
                console.error('About page settings error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const aboutSubtitle = settings?.aboutSubtitle || 'Bilinmeyen rotaların heyecanı, antik sokakların fısıltısı ve farklı kültürlerin sıcaklığı... Ceylan.m.e, seyahat tutkusunu yaşayan gezginler için ilham dolu bir pusula.';
    const storyTitle = settings?.aboutStoryTitle || 'Bir Sırt Çantası ve Sonsuz Bir Merakla Başlayan Serüven';
    const storyContent = settings?.aboutStoryContent || `Ceylan.m.e, dünyayı yalnızca harita üzerinden izlemek yerine ona dokunmak, sokaklarında kaybolmak ve yerel insanların gözünden yaşamı anlamak tutkusuyla doğdu.

Tokyo’nun neon ışıklı sokaklarından Kapadokya’nın masalsı vadilerine, Amalfi’nin dik kıyılarından Marakeş’in baharat kokulu çarşılarına uzanan bu yolculukta amacımız; her gezginin kendi rüya seyahatini en doğru ve samimi bilgilerle planlamasını sağlamak.`;
    const aboutImg = settings?.aboutImage || 'https://images.unsplash.com/photo-1527631746610-bca00a040d60?w=1000&auto=format&fit=crop&q=80';
    const fullImgUrl = aboutImg.startsWith('http') ? aboutImg : `${API_BASE}${aboutImg}`;

    const statCountries = settings?.aboutStatsCountries || '25+';
    const statCities = settings?.aboutStatsCities || '100+';
    const statCommunity = settings?.aboutStatsCommunity || settings?.instagramFollowerCount || '100K+';
    const statGuides = settings?.aboutStatsGuides || '500+';

    return (
        <div className="bg-[#FBF9F5] min-h-screen flex flex-col justify-between font-sans text-[#1A1918] antialiased selection:bg-[#A34828]/15 selection:text-[#1A1918]">
            <SEO
                path="/about"
                title="Hakkımda — Ceylan.m.e"
                description="Ceylan.m.e seyahat günlüğü, gezi rehberleri, fotoğrafçılık ve seyahat hikayeleri."
            />
            <Navbar />

            <main className="flex-grow">
                {/* Hero */}
                <section className="py-12 md:py-24 border-b border-[#1A1918]/15">
                    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

                            <div className="lg:col-span-7 space-y-6">
                                <span className="font-mono text-[10px] font-bold text-[#A34828] uppercase tracking-[0.25em] block">
                                    CEYLAN’IN SEYAHAT GÜNLÜĞÜ
                                </span>

                                <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-[#1A1918] font-normal leading-[1.1] tracking-tight">
                                    {settings?.aboutTitle || 'Dünyayı keşfetmek, anılar biriktirmek ve ilham vermek için yoldayız.'}
                                </h1>

                                <p className="font-sans text-base sm:text-lg text-[#4A4744] font-light max-w-xl leading-relaxed">
                                    {aboutSubtitle}
                                </p>

                                <div className="pt-4 flex items-center gap-4 border-t border-[#1A1918]/15">
                                    <span className="font-serif italic text-xl text-[#1A1918]">Ceylan</span>
                                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#78746D]">
                                        Seyahat Yazarı & İçerik Üreticisi
                                    </span>
                                </div>
                            </div>

                            <motion.div className="lg:col-span-5 px-2 sm:px-4" {...reveal}>
                                <div className="taped-photo relative border border-[#1A1918]/15 bg-[#F4F0E8] p-2.5 sm:p-3 rotate-[1.5deg]">
                                    <img
                                        src="/hakkımda1.jpg"
                                        alt="Ceylan'ın seyahat günlüğü"
                                        className="w-full h-auto max-h-[500px] object-contain object-center"
                                    />
                                    <div className="pt-2 font-mono text-[10px] uppercase text-[#78746D] flex justify-between">
                                        <span>{settings?.aboutHeroImageCaption || "LAPLAND, FİNLANDİYA"}</span>
                                        <span>{settings?.aboutHeroImageCoords || "67°55′20″ N, 26°30′16″ E"}</span>
                                    </div>
                                    <PassportStamp
                                        label={(settings?.aboutHeroImageCaption || 'LAPLAND, FİNLANDİYA').split(',')[0]}
                                        className="absolute -left-4 bottom-12 sm:-left-6"
                                        delay={0.5}
                                    />
                                </div>
                            </motion.div>

                        </div>
                    </div>
                </section>

                {/* Narrative */}
                <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 md:py-20 border-b border-[#1A1918]/15">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                        <div className="lg:col-span-7 space-y-6 order-1 lg:order-2">
                            <span className="font-mono text-[10px] font-bold text-[#A34828] uppercase tracking-[0.25em] block">
                                HİKAYEM
                            </span>

                            <h2 className="font-serif text-2xl sm:text-4xl text-[#1A1918] font-normal">
                                {storyTitle}
                            </h2>

                            <div className="drop-cap font-sans text-sm sm:text-base text-[#4A4744] font-light leading-relaxed whitespace-pre-line space-y-4">
                                {storyContent}
                            </div>

                            <p className="font-serif italic text-xl text-[#1A1918] pt-2">— Ceylan</p>
                        </div>

                        <motion.div className="lg:col-span-5 order-2 lg:order-1 px-2 sm:px-4" {...reveal}>
                            <div className="taped-photo relative border border-[#1A1918]/15 bg-[#F4F0E8] p-2.5 sm:p-3 -rotate-[1.2deg]">
                                <img
                                    src="/hakkımda2.jpg"
                                    alt="Ceylan'ın seyahat hikâyesi"
                                    className="w-full h-auto max-h-[600px] object-contain object-center"
                                />
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* Stats: biniş kartı gibi krem şerit */}
                <section className="py-10 sm:py-14 px-4 sm:px-8 lg:px-12">
                    <div className="ticket-band max-w-5xl mx-auto">
                        <div className="grid grid-cols-2 md:grid-cols-4 text-center">
                            {[
                                [statCountries, settings?.aboutStatsCountriesLabel || 'Keşfedilen Ülke'],
                                [statCities, settings?.aboutStatsCitiesLabel || 'Şehir Rehberi'],
                                [statCommunity, settings?.aboutStatsCommunityLabel || 'Gezgin Topluluğu'],
                                [statGuides, settings?.aboutStatsGuidesLabel || 'Fotoğraf & İpucu'],
                            ].map(([value, label], i) => (
                                <div key={label} className={`py-5 sm:py-7 px-2 ${i % 2 ? 'border-l' : ''} ${i === 2 ? 'md:border-l' : ''} ${i > 1 ? 'border-t md:border-t-0' : ''} border-dashed border-[#1A1918]/20`}>
                                    <span className="block font-serif text-3xl sm:text-4xl text-[#A34828] leading-none mb-2 tabular-nums whitespace-nowrap">
                                        <StatValue value={value} delay={i * 0.12} />
                                    </span>
                                    <span className="font-mono text-[9px] sm:text-[10px] uppercase text-[#4A4744] tracking-[0.2em]">{label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default About;
