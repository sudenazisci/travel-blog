import React, { useEffect, useState, useRef } from 'react';
import API_BASE from '../api';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ChevronDown, Instagram, Youtube, Plane, ArrowUpRight, Search, X } from 'lucide-react';
import { getCachedData, setCachedData, sharedGet, STORAGE_KEYS, DEFAULT_STATIC_REGIONS } from '../cache';

const Navbar = () => {
    const cachedSettings = getCachedData(STORAGE_KEYS.SETTINGS);
    const cachedDests = getCachedData(STORAGE_KEYS.DESTINATIONS);

    const [siteTitle, setSiteTitle] = useState(cachedSettings?.siteTitle || 'Ceylan.m.e.');
    const [destinations, setDestinations] = useState(cachedDests && cachedDests.length > 0 ? cachedDests : DEFAULT_STATIC_REGIONS);
    const [activeDestIds, setActiveDestIds] = useState(new Set());
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [openRegionId, setOpenRegionId] = useState(null);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isHidden, setIsHidden] = useState(false);
    const [openMobileRegion, setOpenMobileRegion] = useState(null);
    const [isStuck, setIsStuck] = useState(false);
    const [hoverKey, setHoverKey] = useState(null);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchText, setSearchText] = useState('');
    const mastheadRef = useRef(null);
    const searchInputRef = useRef(null);
    const reduceMotion = useReducedMotion();

    const location = useLocation();
    const navigate = useNavigate();
    const dropdownRef = useRef(null);

    useEffect(() => {
        if (isMobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isMobileMenuOpen]);

    // Aşağı kaydırınca menü gizlenir, yukarı kaydırınca geri gelir (okurken ekranı kaplamasın)
    useEffect(() => {
        let lastY = window.scrollY;
        let ticking = false;
        const handleScroll = () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                const y = window.scrollY;
                setIsScrolled(y > 15);
                const mh = mastheadRef.current ? mastheadRef.current.offsetHeight : 0;
                setIsStuck(y >= mh - 1);
                if (y < 320) setIsHidden(false);
                else if (y > lastY + 6) setIsHidden(true);
                else if (y < lastY - 6) setIsHidden(false);
                lastY = y;
                ticking = false;
            });
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Sayfa değişince menüleri kapat
    useEffect(() => {
        setIsMobileMenuOpen(false);
        setOpenRegionId(null);
        setIsSearchOpen(false);
    }, [location.pathname, location.search]);

    useEffect(() => {
        if (isSearchOpen) setTimeout(() => searchInputRef.current?.focus(), 50);
        const onKey = (e) => { if (e.key === 'Escape') setIsSearchOpen(false); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isSearchOpen]);

    const submitSearch = (e) => {
        e.preventDefault();
        const q = searchText.trim();
        if (!q) return;
        setIsSearchOpen(false);
        setIsMobileMenuOpen(false);
        navigate(`/?search=${encodeURIComponent(q)}`);
    };

    const todayLabel = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpenRegionId(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const orderedRegions = ['TÜRKİYE', 'AFRİKA', 'ASYA', 'AVRUPA', 'GÜNEY AMERİKA', 'KUZEY AMERİKA'];

    useEffect(() => {
        let isMounted = true;

        const loadNavData = async () => {
            // Independent, non-blocking requests for instant render
            sharedGet(axios, `${API_BASE}/api/settings`)
                .then(res => {
                    if (isMounted && res.data?.siteTitle) {
                        setSiteTitle(res.data.siteTitle);
                        setCachedData(STORAGE_KEYS.SETTINGS, res.data);
                    }
                })
                .catch(() => { });

            sharedGet(axios, `${API_BASE}/api/destinations`)
                .then(res => {
                    if (isMounted && Array.isArray(res.data) && res.data.length > 0) {
                        setDestinations(res.data);
                        setCachedData(STORAGE_KEYS.DESTINATIONS, res.data);
                    }
                })
                .catch(() => { });

            axios.get(`${API_BASE}/api/blogs?limit=100&fields=destination,isDraft`)
                .then(res => {
                    if (isMounted) {
                        const activeBlogs = res.data?.blogs || res.data || [];
                        const blogDestIds = new Set(
                            activeBlogs
                                .filter(b => b && !b.isDraft)
                                .map(b => (b.destination && typeof b.destination === 'object') ? b.destination._id : b.destination)
                                .filter(Boolean)
                                .map(id => String(id))
                        );
                        setActiveDestIds(blogDestIds);
                    }
                })
                .catch(() => { });
        };

        loadNavData();
        return () => { isMounted = false; };
    }, []);

    const getChildren = (parentId) => destinations.filter(d => {
        if (!d || !d.parent) return false;
        const pId = typeof d.parent === 'object' ? d.parent._id : d.parent;
        const matchesParent = String(pId) === String(parentId);
        const hasActiveBlog = activeDestIds.has(String(d._id));
        return matchesParent && hasActiveBlog;
    });

    const dbRegions = destinations.filter(d => d && (d.isRegion || !d.parent));

    const regionMenuItems = orderedRegions.map(name => {
        const found = dbRegions.find(d => d && d.name && (
            d.name.trim().toUpperCase() === name.trim().toUpperCase() ||
            d.name.replace(/[Iİiı]/g, 'i').toLowerCase() === name.replace(/[Iİiı]/g, 'i').toLowerCase()
        ));
        return found || { _id: `static-${name}`, name: name, isRegion: true };
    });

    dbRegions.forEach(d => {
        if (d && d._id && !regionMenuItems.some(r => r && r._id === d._id)) {
            regionMenuItems.push(d);
        }
    });

    const isActive = (path) => location.pathname === path;
    const instagramUrl = cachedSettings?.instagramPostUrl || 'https://www.instagram.com/ceylan.m.e/';
    const youtubeUrl = cachedSettings?.youtubeUrl || 'https://www.youtube.com/@Ceylan.m.e';
    const hideHeader = isHidden && !isMobileMenuOpen && !openRegionId && !isSearchOpen;
    const closeMobile = () => setIsMobileMenuOpen(false);


    const mobileItem = (i) => ({
        initial: { opacity: 0, y: reduceMotion ? 0 : 18 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.08 + i * 0.045 },
    });

    return (
        <>
            {/* Dergi kapağı gibi üst başlık (yalnızca masaüstü, sayfayla birlikte kayar) */}
            <div ref={mastheadRef} className="hidden lg:block">
                <div className="max-w-7xl mx-auto px-8">
                    <div className="flex items-center justify-between py-2 border-b border-[#1A1918]/10 font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[#78746D]">
                        <span className="first-letter:uppercase">{todayLabel}</span>
                        <div className="flex items-center gap-4">
                            <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-[#A34828] transition-colors"><Instagram size={12} /> Instagram</a>
                            <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-[#A34828] transition-colors"><Youtube size={12} /> YouTube</a>
                            <Link to="/contact" className="hover:text-[#A34828] transition-colors">İş Birliği</Link>
                        </div>
                    </div>
                    <div className="grid grid-cols-3 items-center py-5">
                        <span className="font-serif italic text-sm text-[#4A4744]">Kişisel seyahat günlüğü</span>
                        <Link to="/" className="justify-self-center group" aria-label={siteTitle}>
                            <img src="/logo.png" alt={siteTitle} className="h-16 w-auto object-contain mix-blend-multiply transition-transform duration-500 group-hover:-rotate-2 group-hover:scale-105" />
                        </Link>
                        <div className="justify-self-end flex items-center gap-2 font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[#A34828]">
                            <Plane size={13} aria-hidden="true" />
                            <span>Rotalar · Rehberler · Hikâyeler</span>
                        </div>
                    </div>
                </div>
            </div>

            <header className={`site-header sticky top-0 z-50 transition-[transform,background-color,box-shadow] duration-300 ${hideHeader ? '-translate-y-full' : 'translate-y-0'} ${isStuck
                    ? 'bg-[#FBF9F5]/92 backdrop-blur-md shadow-[0_10px_28px_-20px_rgba(26,25,24,0.55)]'
                    : 'bg-[#FBF9F5] lg:bg-transparent'
                }`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 lg:h-14 gap-3" ref={dropdownRef}>

                    {/* Mobil: menü düğmesi */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className={`lg:hidden burger w-11 h-11 -ml-2 flex items-center justify-center text-[#1A1918] hover:text-[#A34828] transition-colors focus:outline-none touch-manipulation ${isMobileMenuOpen ? 'is-open' : ''}`}
                        aria-label={isMobileMenuOpen ? 'Menüyü Kapat' : 'Menüyü Aç'}
                        aria-expanded={isMobileMenuOpen}
                    >
                        <span className="burger-lines" aria-hidden="true"><span /><span /><span /></span>
                    </button>

                    {/* Logo: mobilde ortada, masaüstünde yapışınca soldan kayarak gelir */}
                    <Link
                        to="/"
                        aria-label={siteTitle}
                        className={`flex items-center shrink-0 group min-h-[44px] transition-all duration-500 lg:overflow-hidden ${isStuck ? 'lg:max-w-[140px] lg:opacity-100 lg:mr-2' : 'lg:max-w-0 lg:opacity-0 lg:mr-0'}`}
                    >
                        <img src="/logo.png" alt={siteTitle} className="h-8 w-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:-rotate-2" />
                    </Link>

                    {/* Masaüstü bağlantıları; üzerine gelinen bağlantıya küçük bir uçak uçar */}
                    <nav
                        className={`hidden lg:flex items-center gap-1 flex-1 ${isStuck ? 'justify-start' : 'justify-center'}`}
                        aria-label="Ana menü"
                        onMouseLeave={() => setHoverKey(null)}
                    >
                        {(() => {
                            const activeKey = regionMenuItems.find(r => r._id && location.pathname.includes(r._id))?._id
                                || (isActive('/destinations') ? 'all' : isActive('/about') ? 'about' : (isActive('/contact') || isActive('/iletisim')) ? 'contact' : isActive('/') ? 'home' : null);
                            const planeKey = hoverKey || activeKey;
                            const Marker = ({ k }) => (planeKey === k ? (
                                <motion.span layoutId="nav-plane" className="nav-plane" transition={{ type: 'spring', stiffness: 380, damping: 30 }} aria-hidden="true">
                                    <Plane size={11} fill="#A34828" strokeWidth={1.5} />
                                </motion.span>
                            ) : null);
                            const item = (k, content, extra = {}) => (
                                <div key={k} className="relative px-2.5 py-3" onMouseEnter={() => { setHoverKey(k); if (extra.onEnter) extra.onEnter(); }} onMouseLeave={extra.onLeave}>
                                    <Marker k={k} />
                                    {content}
                                    {extra.after}
                                </div>
                            );
                            const linkCls = (k) => `font-sans text-[11px] font-bold uppercase tracking-[0.14em] transition-colors flex items-center gap-1 ${planeKey === k ? 'text-[#A34828]' : 'text-[#1A1918]'}`;

                            return (
                                <>
                                    {item('home', <Link to="/" className={linkCls('home')}>Ana Sayfa</Link>)}
                                    <span className="w-px h-3 bg-[#1A1918]/20 mx-1" aria-hidden="true" />
                                    {regionMenuItems.map((region) => {
                                        if (!region._id) return null;
                                        const children = getChildren(region._id);
                                        const hasChildren = children.length > 0;
                                        const isOpen = openRegionId === region._id;
                                        return item(region._id,
                                            <button
                                                onClick={() => { setOpenRegionId(null); navigate(`/destination/${region._id}`); }}
                                                aria-expanded={hasChildren ? isOpen : undefined}
                                                className={`${linkCls(region._id)} cursor-pointer`}
                                            >
                                                <span>{region.name}</span>
                                                {hasChildren && <ChevronDown size={11} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />}
                                            </button>,
                                            {
                                                onEnter: () => setOpenRegionId(region._id),
                                                onLeave: () => setOpenRegionId(null),
                                                after: (
                                                    <AnimatePresence>
                                                        {(isOpen && hasChildren) && (
                                                            <motion.div
                                                                initial={{ opacity: 0, y: 8, rotate: -1.5 }}
                                                                animate={{ opacity: 1, y: 0, rotate: 0 }}
                                                                exit={{ opacity: 0, y: 6 }}
                                                                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                                                                style={{ transformOrigin: 'top left' }}
                                                                className="nav-ticket absolute top-full left-0 min-w-[240px] z-50"
                                                            >
                                                                <div className="flex items-center justify-between px-4 pt-3 pb-2 font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#A34828]">
                                                                    <span>Biniş kartı · {region.name}</span>
                                                                    <Plane size={11} aria-hidden="true" />
                                                                </div>
                                                                <div className="border-t border-dashed border-[#1A1918]/25 mx-3" />
                                                                <div className="p-2">
                                                                    {children.map((child, ci) => (
                                                                        <motion.div key={child._id} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2, delay: 0.03 * ci }}>
                                                                            <Link
                                                                                to={`/destination/${child._id}`}
                                                                                onClick={() => setOpenRegionId(null)}
                                                                                className="group/city flex items-center justify-between px-2.5 py-2 font-serif text-base text-[#1A1918] hover:text-[#A34828] hover:bg-[#F4F0E8] transition-colors"
                                                                            >
                                                                                <span>{child.name}</span>
                                                                                <span className="font-sans text-[10px] text-[#A34828] opacity-0 -translate-x-1 group-hover/city:opacity-100 group-hover/city:translate-x-0 transition-all">→</span>
                                                                            </Link>
                                                                        </motion.div>
                                                                    ))}
                                                                </div>
                                                                <Link
                                                                    to={`/destination/${region._id}`}
                                                                    onClick={() => setOpenRegionId(null)}
                                                                    className="block px-4 py-2.5 font-sans text-[10px] font-bold text-[#FBF9F5] bg-[#A34828] hover:bg-[#1A1918] transition-colors uppercase tracking-[0.15em]"
                                                                >
                                                                    Tüm {region.name} rehberleri →
                                                                </Link>
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                ),
                                            }
                                        );
                                    })}
                                    {item('all', <Link to="/destinations" className={linkCls('all')}>Tüm Rotalar</Link>)}
                                    <span className="w-px h-3 bg-[#1A1918]/20 mx-1" aria-hidden="true" />
                                    {item('about', <Link to="/about" className={linkCls('about')}>Hakkımda</Link>)}
                                    {item('contact', <Link to="/contact" className={linkCls('contact')}>İletişim</Link>)}
                                </>
                            );
                        })()}
                    </nav>

                    {/* Arama */}
                    <button
                        onClick={() => setIsSearchOpen(v => !v)}
                        className={`w-11 h-11 -mr-2 lg:mr-0 flex items-center justify-center transition-colors ${isSearchOpen ? 'text-[#A34828]' : 'text-[#1A1918] hover:text-[#A34828]'}`}
                        aria-label={isSearchOpen ? 'Aramayı kapat' : 'Yazılarda ara'}
                        aria-expanded={isSearchOpen}
                    >
                        {isSearchOpen ? <X size={19} strokeWidth={1.8} /> : <Search size={19} strokeWidth={1.8} />}
                    </button>
                </div>

                {/* Arama paneli */}
                <AnimatePresence>
                    {isSearchOpen && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden border-t border-[#1A1918]/10 bg-[#F4F0E8]"
                        >
                            <form onSubmit={submitSearch} className="max-w-3xl mx-auto px-4 sm:px-6 py-5 sm:py-7 flex items-end gap-3" role="search">
                                <label className="flex-1">
                                    <span className="block font-sans text-[10px] font-bold uppercase tracking-[0.25em] text-[#A34828] mb-1">Nereye gidiyoruz?</span>
                                    <input
                                        ref={searchInputRef}
                                        value={searchText}
                                        onChange={(e) => setSearchText(e.target.value)}
                                        placeholder="Şehir, ülke ya da rota yaz…"
                                        className="w-full bg-transparent border-0 border-b-2 border-[#1A1918] focus:border-[#A34828] outline-none focus-visible:outline-none font-serif text-2xl sm:text-3xl text-[#1A1918] placeholder:text-[#1A1918]/30 py-1"
                                    />
                                </label>
                                <button type="submit" className="shrink-0 bg-[#1A1918] hover:bg-[#A34828] text-[#FBF9F5] font-sans text-[11px] font-bold uppercase tracking-[0.15em] px-4 sm:px-5 h-11 transition-colors inline-flex items-center gap-2">
                                    <Plane size={13} /> <span className="hidden sm:inline">Ara</span>
                                </button>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>
                <div className="header-rule" aria-hidden="true" />
            </header>

            {/* Mobil menü */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        key="mobile-menu"
                        initial={{ clipPath: reduceMotion ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)' }}
                        animate={{ clipPath: 'inset(0 0 0% 0)' }}
                        exit={{ clipPath: reduceMotion ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)', opacity: reduceMotion ? 0 : 1 }}
                        transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
                        className="fixed inset-0 z-[9999] lg:hidden flex flex-col paper-grain"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menü"
                    >
                        <div className="px-4 h-[72px] border-b border-[#1A1918]/15 flex items-center justify-between">
                            <Link to="/" onClick={closeMobile} className="flex items-center gap-2">
                                <img src="/logo.png" alt="Ceylan.m.e." className="h-8 w-auto object-contain mix-blend-multiply" />
                            </Link>
                            <button
                                onClick={closeMobile}
                                className="burger is-open w-11 h-11 flex items-center justify-center text-[#1A1918]"
                                aria-label="Menüyü Kapat"
                            >
                                <span className="burger-lines" aria-hidden="true"><span /><span /><span /></span>
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-6 pt-6 pb-8">
                            <motion.span {...mobileItem(0)} className="font-sans text-[10px] font-bold text-[#A34828] uppercase tracking-[0.25em] flex items-center gap-2 mb-3">
                                <Plane size={12} aria-hidden="true" /> Rotalar
                            </motion.span>

                            <ul className="border-t border-[#1A1918]/15">
                                {regionMenuItems.map((region, i) => {
                                    const children = getChildren(region._id);
                                    const open = openMobileRegion === region._id;
                                    return (
                                        <motion.li key={region._id || region.name} {...mobileItem(i + 1)} className="border-b border-[#1A1918]/15">
                                            <div className="flex items-center">
                                                <Link
                                                    to={`/destination/${region._id}`}
                                                    onClick={closeMobile}
                                                    className="flex-1 flex items-baseline gap-3 py-3 min-h-[52px] group"
                                                >
                                                    <span className="font-sans text-[10px] font-bold text-[#A34828] tabular-nums w-5">{String(i + 1).padStart(2, '0')}</span>
                                                    <span className="font-serif text-2xl text-[#1A1918] group-hover:text-[#A34828] transition-colors">{region.name}</span>
                                                </Link>
                                                {children.length > 0 && (
                                                    <button
                                                        onClick={() => setOpenMobileRegion(open ? null : region._id)}
                                                        className="w-11 h-11 flex items-center justify-center text-[#1A1918]"
                                                        aria-label={`${region.name} şehirleri`}
                                                        aria-expanded={open}
                                                    >
                                                        <ChevronDown size={18} className={`transition-transform duration-300 ${open ? 'rotate-180 text-[#A34828]' : ''}`} />
                                                    </button>
                                                )}
                                            </div>
                                            <AnimatePresence initial={false}>
                                                {open && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                                                        className="overflow-hidden"
                                                    >
                                                        <div className="flex flex-wrap gap-2 pl-8 pb-4">
                                                            {children.map(child => (
                                                                <Link
                                                                    key={child._id}
                                                                    to={`/destination/${child._id}`}
                                                                    onClick={closeMobile}
                                                                    className="font-sans text-[11px] font-bold uppercase tracking-wider text-[#1A1918] border border-[#1A1918]/20 px-3 py-2 hover:border-[#A34828] hover:text-[#A34828] transition-colors"
                                                                >
                                                                    {child.name}
                                                                </Link>
                                                            ))}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </motion.li>
                                    );
                                })}
                            </ul>

                            <motion.div {...mobileItem(regionMenuItems.length + 1)} className="grid grid-cols-2 gap-2 mt-6">
                                {[
                                    ['/', 'Ana Sayfa'],
                                    ['/destinations', 'Tüm Rotalar'],
                                    ['/about', 'Hakkımda'],
                                    ['/contact', 'İletişim'],
                                ].map(([to, label]) => (
                                    <Link
                                        key={to}
                                        to={to}
                                        onClick={closeMobile}
                                        className={`font-sans text-[11px] font-bold uppercase tracking-wider px-3 py-3 border text-center transition-colors ${isActive(to) ? 'bg-[#1A1918] text-[#FBF9F5] border-[#1A1918]' : 'bg-[#F4F0E8] text-[#1A1918] border-[#1A1918]/15 hover:border-[#A34828] hover:text-[#A34828]'}`}
                                    >
                                        {label}
                                    </Link>
                                ))}
                            </motion.div>
                        </div>

                        <motion.div {...mobileItem(regionMenuItems.length + 2)} className="px-6 py-4 border-t border-[#1A1918]/15 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-10 h-10 flex items-center justify-center border border-[#1A1918]/20 text-[#1A1918] hover:text-[#A34828] hover:border-[#A34828] transition-colors">
                                    <Instagram size={16} />
                                </a>
                                <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="w-10 h-10 flex items-center justify-center border border-[#1A1918]/20 text-[#1A1918] hover:text-[#A34828] hover:border-[#A34828] transition-colors">
                                    <Youtube size={16} />
                                </a>
                            </div>
                            <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[#A34828] inline-flex items-center gap-1">
                                @ceylan.m.e <ArrowUpRight size={12} />
                            </a>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Navbar;
