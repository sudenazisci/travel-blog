import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'motion/react';
import { Calendar, ArrowRight } from 'lucide-react';
import API_BASE from '../../api';
import PassportStamp from './PassportStamp';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&auto=format&fit=crop&q=80';

const imageUrl = (img) => {
    if (!img) return FALLBACK_IMG;
    if (img.startsWith('http')) return img;
    return `${API_BASE}${img.startsWith('/') ? '' : '/'}${img}`;
};

const canHover = () => typeof window !== 'undefined' && window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

// Yazı kartı: kaydırınca belirir, fotoğraf sepyadan renge "banyo olur", üzerine gelince kartpostal gibi eğilir.
// variant="wide" dergi düzenindeki geniş kart (iki sütunu kaplar).
const PostCard = ({ blog, index, variant = 'default', reverse = false }) => {
    const frameRef = useRef(null);
    const imgRef = useRef(null);
    const developed = useInView(imgRef, { once: true, amount: 0.35 });
    const wide = variant === 'wide';
    const link = `/blog/${blog._id}`;
    const excerpt = blog.content ? blog.content.replace(/<[^>]*>?/gm, '').substring(0, wide ? 260 : 130) : '';

    const onMove = (e) => {
        const el = frameRef.current;
        if (!el || !canHover()) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
        el.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
        el.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`);
    };
    const onLeave = () => {
        const el = frameRef.current;
        if (!el) return;
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
    };

    return (
        <motion.article
            className={`group flex flex-col h-full pb-5 border-b border-[#1A1918]/15 ${wide ? `md:col-span-2 md:grid md:grid-cols-5 md:gap-8 md:items-center` : ''}`}
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: wide ? 0 : (index % 2) * 0.12 }}
        >
            <div className={`postcard-stage ${wide ? `md:col-span-3 ${reverse ? 'md:order-2' : ''}` : ''}`}>
                <Link
                    ref={frameRef}
                    to={link}
                    onMouseMove={onMove}
                    onMouseLeave={onLeave}
                    className={`postcard-frame block relative overflow-hidden bg-[#F4F0E8] ${wide ? 'aspect-[16/10]' : 'aspect-[16/9]'} ${wide ? 'mb-3 md:mb-0' : 'mb-3'} border border-[#1A1918]/10`}
                >
                    <img
                        ref={imgRef}
                        src={imageUrl(blog.image)}
                        alt={blog.title}
                        loading={index < 4 ? 'eager' : 'lazy'}
                        fetchpriority={index < 2 ? 'high' : 'auto'}
                        decoding="async"
                        className={`w-full h-full object-cover img-editorial-zoom photo-develop ${developed ? 'is-developed' : ''}`}
                        style={{ objectPosition: `center ${blog.imagePosition || '50%'}` }}
                        onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
                    />
                    <span className="postcard-glare" aria-hidden="true" />
                    <div className="absolute top-3 left-3 z-10">
                        <PassportStamp label={blog.destination?.name || 'Seyahat'} date={blog.createdAt} delay={0.25} />
                    </div>
                </Link>
            </div>

            <div className={`flex-1 flex flex-col justify-between space-y-2 ${wide ? 'md:col-span-2 md:py-4' : ''}`}>
                <div>
                    {wide && (
                        <span className="font-sans text-[10px] font-bold text-[#A34828] uppercase tracking-[0.25em] block mb-2">
                            {index === 0 ? 'Son Yazı' : 'Editörün Seçimi'}
                        </span>
                    )}
                    <div className="flex items-center gap-1.5 font-sans text-[11px] font-semibold text-[#78746D] mb-1 uppercase tracking-wider">
                        <Calendar size={11} className="text-[#A34828]" />
                        <time dateTime={blog.createdAt}>
                            {new Date(blog.createdAt || Date.now()).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </time>
                    </div>

                    <h3 className={`font-serif font-normal text-[#1A1918] group-hover:text-[#A34828] transition-colors leading-snug mb-1 ${wide ? 'text-2xl sm:text-3xl lg:text-4xl md:mb-3' : 'text-xl sm:text-2xl'}`}>
                        <Link to={link}>{blog.title}</Link>
                    </h3>

                    <p className={`font-sans text-[#4A4744] font-light leading-relaxed mb-3 ${wide ? 'text-xs sm:text-sm line-clamp-2 md:line-clamp-4' : 'text-xs line-clamp-2'}`}>
                        {excerpt}...
                    </p>
                </div>

                <div className="pt-2 border-t border-[#1A1918]/10 flex items-center justify-between mt-auto">
                    <Link
                        to={link}
                        className="font-sans text-xs font-bold uppercase tracking-wider text-[#1A1918] group-hover:text-[#A34828] transition-colors inline-flex items-center gap-1.5 min-h-[38px]"
                    >
                        <span>Yazıyı Oku</span>
                        <ArrowRight size={12} className="transform group-hover:translate-x-1 transition-transform text-[#A34828]" />
                    </Link>
                </div>
            </div>
        </motion.article>
    );
};

export default PostCard;
