import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import API_BASE from '../api';

const FeaturedBlogSlider = ({ blogs = [], featuredBlogs = [] }) => {
    const validFeatured = (featuredBlogs || []).filter(b => b && (b._id || b.title));
    const validBlogs = (blogs || []).filter(b => b && (b._id || b.title));
    const items = validFeatured.length > 0 ? validFeatured : validBlogs.slice(0, 5);

    const [currentIndex, setCurrentIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const reduceMotion = useReducedMotion();
    const touchStartX = useRef(0);
    const touchEndX = useRef(0);

    const SLIDE_MS = 6500;

    if (!items || items.length === 0) {
        return (
            <section className="w-full mb-10 select-none">
                <div className="flex items-center justify-between pb-2 mb-4 border-b border-[#1A1918]/15">
                    <span className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[#A34828]">
                        ÖNE ÇIKAN SEYAHAT ROTALARI
                    </span>
                    <span className="font-sans text-[11px] font-bold text-[#78746D]">
                        01 / 01
                    </span>
                </div>
                <div className="relative w-full h-[360px] sm:h-[400px] lg:h-[440px] overflow-hidden bg-[#1A1918] animate-pulse flex flex-col justify-end p-6 sm:p-10">
                    <div className="space-y-3 max-w-2xl">
                        <div className="h-4 bg-[#2A2928] w-24 rounded"></div>
                        <div className="h-8 bg-[#2A2928] w-3/4 rounded"></div>
                        <div className="h-4 bg-[#2A2928] w-1/2 rounded"></div>
                    </div>
                </div>
            </section>
        );
    }

    const currentSlide = items[currentIndex] || items[0];

    const nextSlide = () => {
        setCurrentIndex(prev => (prev + 1) % items.length);
    };

    const prevSlide = () => {
        setCurrentIndex(prev => (prev === 0 ? items.length - 1 : prev - 1));
    };

    const handleTouchStart = (e) => {
        touchStartX.current = e.targetTouches[0].clientX;
    };

    const handleTouchMove = (e) => {
        touchEndX.current = e.targetTouches[0].clientX;
    };

    const handleTouchEnd = () => {
        if (!touchStartX.current || !touchEndX.current) return;
        const distance = touchStartX.current - touchEndX.current;
        if (Math.abs(distance) > 50) {
            if (distance > 0) nextSlide();
            else prevSlide();
        }
        touchStartX.current = 0;
        touchEndX.current = 0;
    };

    const getImageUrl = (img) => {
        if (!img) return 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1600&auto=format&fit=crop&q=80';
        if (img.startsWith('http')) return img;
        return `${API_BASE}${img.startsWith('/') ? '' : '/'}${img}`;
    };

    const getExcerpt = (slide) => {
        if (slide.metaDescription) return slide.metaDescription;
        if (slide.subtitle) return slide.subtitle;
        if (slide.content) {
            const stripped = slide.content.replace(/<[^>]*>?/gm, '');
            return stripped.length > 120 ? `${stripped.substring(0, 120)}...` : stripped;
        }
        return 'Dünyanın dört bir yanından ilham verici seyahat hikayeleri ve özgün rotalar.';
    };

    const blogLink = currentSlide._id ? `/blog/${currentSlide._id}` : (currentSlide.link || '/destinations');

    return (
        <section 
            className="w-full mb-10 select-none"
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') setIsHovered(true); }}
            onPointerLeave={(e) => { if (e.pointerType === 'mouse') setIsHovered(false); }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            {/* Header Bar */}
            <div className="flex items-center justify-between pb-2 mb-4 border-b border-[#1A1918]/15">
                <span className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[#A34828]">
                    ÖNE ÇIKAN SEYAHAT ROTALARI
                </span>
                <span className="font-sans text-[11px] font-bold text-[#78746D]">
                    0{currentIndex + 1} / 0{items.length}
                </span>
            </div>

            {/* Compact Slider Container */}
            <div className="relative w-full h-[360px] sm:h-[400px] lg:h-[440px] overflow-hidden bg-[#1A1918] group">
                
                <AnimatePresence initial={false}>
                    <motion.div
                        key={currentSlide._id || currentIndex}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.9, ease: [0.25, 1, 0.5, 1] }}
                        className="absolute inset-0 z-10"
                    >
                        {/* Yavaş yakınlaşan kapak fotoğrafı (Ken Burns) */}
                        <motion.div
                            className="absolute inset-0 bg-cover bg-center will-change-transform"
                            initial={{ scale: reduceMotion ? 1 : 1.02 }}
                            animate={{ scale: reduceMotion ? 1 : 1.14 }}
                            transition={{ duration: (SLIDE_MS / 1000) + 3, ease: 'linear' }}
                            style={{
                                backgroundImage: `url('${getImageUrl(currentSlide.image)}')`,
                                backgroundPosition: `center ${currentSlide.imagePosition || '50%'}`,
                                transformOrigin: currentIndex % 2 ? '30% 40%' : '70% 60%'
                            }}
                        >
                            <img
                                src={getImageUrl(currentSlide.image)}
                                alt=""
                                loading="eager"
                                fetchpriority="high"
                                className="hidden"
                            />
                        </motion.div>
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1918] via-[#1A1918]/45 to-transparent"></div>
                        <div className="absolute inset-0 bg-gradient-to-r from-[#1A1918]/40 to-transparent"></div>

                        {/* Content Overlay */}
                        <div className="relative z-20 h-full max-w-7xl mx-auto px-6 sm:px-10 pb-8 sm:pb-10 flex flex-col justify-end text-white">
                            
                            <div className="space-y-2.5 max-w-2xl">
                                {/* Tag */}
                                {(currentSlide.destination || currentSlide.category) && (
                                    <motion.span
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.5, delay: 0.15 }}
                                        className="font-sans text-[10px] font-bold text-[#A34828] bg-[#FBF9F5] px-2.5 py-0.5 uppercase tracking-[0.2em] inline-block">
                                        {currentSlide.destination?.name || currentSlide.category || 'Öne Çıkan'}
                                    </motion.span>
                                )}

                                {/* Headline */}
                                <h1 className="font-serif text-2xl sm:text-4xl lg:text-4xl font-normal leading-tight text-white tracking-tight">
                                    <Link to={blogLink} className="hover:text-[#F4F0E8] transition-colors" aria-label={currentSlide.title}>
                                        {String(currentSlide.title || '').split(' ').map((word, i) => (
                                            <span key={i} aria-hidden="true" className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
                                                <motion.span
                                                    className="inline-block"
                                                    initial={{ y: '110%' }}
                                                    animate={{ y: '0%' }}
                                                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.25 + i * 0.05 }}
                                                >
                                                    {word}{'\u00A0'}
                                                </motion.span>
                                            </span>
                                        ))}
                                    </Link>
                                </h1>

                                {/* Excerpt */}
                                <motion.p
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: 0.55 }}
                                    className="font-sans text-xs sm:text-sm text-[#FBF9F5]/80 font-light leading-relaxed line-clamp-2"
                                >
                                    {getExcerpt(currentSlide)}
                                </motion.p>

                                {/* Action Button */}
                                <motion.div
                                    className="pt-1"
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: 0.7 }}
                                >
                                    <Link
                                        to={blogLink}
                                        className="inline-flex items-center gap-2 bg-[#FBF9F5] text-[#1A1918] px-5 py-2 font-sans text-xs font-bold uppercase tracking-widest hover:bg-[#A34828] hover:text-white transition-all duration-300 group/btn"
                                    >
                                        <span>Hikayeyi Oku</span>
                                        <ArrowRight size={12} className="transform group-hover/btn:translate-x-1 transition-transform" />
                                    </Link>
                                </motion.div>

                            </div>

                        </div>

                    </motion.div>
                </AnimatePresence>

                {/* Slayt süre çizgileri: dolan çizgi bir sonraki slayta geçişi gösterir */}
                {items.length > 1 && (
                    <div className="absolute top-0 left-0 right-0 z-30 flex gap-1.5 px-4 sm:px-6 pt-3 sm:pt-4">
                        {items.map((it, i) => (
                            <button
                                key={it._id || i}
                                type="button"
                                onClick={() => setCurrentIndex(i)}
                                aria-label={`${i + 1}. slayta git`}
                                aria-current={i === currentIndex}
                                className="flex-1 py-2 -my-2 cursor-pointer group/seg"
                            >
                                <span className="block h-[2px] bg-[#FBF9F5]/30 group-hover/seg:bg-[#FBF9F5]/50 overflow-hidden transition-colors">
                                    {i < currentIndex && <span className="block h-full bg-[#FBF9F5]" />}
                                    {i === currentIndex && (
                                        <span
                                            key={currentIndex}
                                            className="slide-progress block h-full bg-[#FBF9F5]"
                                            style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: isHovered ? 'paused' : 'running' }}
                                            onAnimationEnd={nextSlide}
                                        />
                                    )}
                                </span>
                            </button>
                        ))}
                    </div>
                )}

                {/* Arrow Buttons */}
                {items.length > 1 && (
                    <div className="absolute bottom-5 right-5 sm:bottom-8 sm:right-8 z-30 flex items-center gap-1.5">
                        <button
                            onClick={prevSlide}
                            aria-label="Önceki slide"
                            className="w-9 h-9 bg-[#FBF9F5]/90 hover:bg-[#FBF9F5] text-[#1A1918] hover:text-[#A34828] flex items-center justify-center transition-colors border border-[#1A1918]/15"
                        >
                            <ArrowLeft size={14} />
                        </button>
                        <button
                            onClick={nextSlide}
                            aria-label="Sonraki slide"
                            className="w-9 h-9 bg-[#FBF9F5]/90 hover:bg-[#FBF9F5] text-[#1A1918] hover:text-[#A34828] flex items-center justify-center transition-colors border border-[#1A1918]/15"
                        >
                            <ArrowRight size={14} />
                        </button>
                    </div>
                )}

            </div>
        </section>
    );
};

export default FeaturedBlogSlider;
