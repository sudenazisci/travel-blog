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
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchText, setSearchText] = useState('');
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
                if (y < 160) setIsHidden(false);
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

    // Menü kurdelesinin üstündeki iki çizgi
    const menuLines = (color = 'currentColor') => (
        <span className="flex flex-col items-end gap-[4px]" aria-hidden="true">
            <span className="block h-[1.5px] w-[16px] rounded-full" style={{ background: color }} />
            <span className="block h-[1.5px] w-[10px] rounded-full" style={{ background: color }} />
        </span>
    );

    const mobileItem = (i) => ({
        initial: { opacity: 0, y: reduceMotion ? 0 : 18 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.08 + i * 0.045 },
    });

    return (
        <>
            {/* Masaüstü: sitenin önceki (canlıdaki) menüsü, değiştirilmedi */}
            <header className={`hidden lg:block sticky top-0 z-50 transition-all duration-300 ${isScrolled
                    ? 'bg-white/95 backdrop-blur-md border-b border-[#1A1918]/15 py-2 shadow-xs'
                    : 'bg-white border-b border-[#1A1918]/15 py-3'
                }`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-12" ref={dropdownRef}>

                    {/* Left: Clean Logo Image (Without double text) */}
                    <Link to="/" className="flex items-center shrink-0 group min-h-[44px]">
                        <img
                            src="/logo.png"
                            alt={siteTitle}
                            className="h-8 sm:h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                    </Link>

                    {/* Center: Region Links with Hover & Click City Panels */}
                    <nav className="hidden lg:flex items-center space-x-5 shrink-0">
                        {regionMenuItems.map((region, idx) => {
                            if (!region._id) return null;
                            const children = getChildren(region._id);
                            const hasChildren = children.length > 0;
                            const isRegionActive = location.pathname.includes(region._id);
                            const isOpen = openRegionId === region._id;

                            return (
                                <div
                                    key={region._id || idx}
                                    className="relative group py-2"
                                    onMouseEnter={() => setOpenRegionId(region._id)}
                                    onMouseLeave={() => setOpenRegionId(null)}
                                >
                                    <button
                                        onClick={() => {
                                            if (isOpen) setOpenRegionId(null);
                                            else setOpenRegionId(region._id);
                                            navigate(`/destination/${region._id}`);
                                        }}
                                        className={`font-sans text-[11px] font-bold uppercase tracking-wider transition-colors py-1 flex items-center gap-1 cursor-pointer ${isRegionActive
                                                ? 'text-[#A34828] border-b-2 border-[#A34828]'
                                                : 'text-[#1A1918] hover:text-[#A34828]'
                                            }`}
                                    >
                                        <span>{region.name}</span>
                                        {hasChildren && <ChevronDown size={11} className={`transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#A34828]' : ''}`} />}
                                    </button>

                                    {/* City Panel Dropdown */}
                                    <AnimatePresence>
                                        {(isOpen && hasChildren) && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 5 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: 5 }}
                                                transition={{ duration: 0.15 }}
                                                className="absolute top-full left-0 min-w-[200px] bg-white border border-[#1A1918]/15 shadow-xl z-50 p-2 space-y-1"
                                            >
                                                <div className="font-sans text-[9px] font-bold text-[#A34828] uppercase tracking-widest px-2.5 py-1 border-b border-[#1A1918]/10 mb-1">
                                                    {region.name} ŞEHİRLERİ
                                                </div>
                                                {children.map(child => (
                                                    <Link
                                                        key={child._id}
                                                        to={`/destination/${child._id}`}
                                                        onClick={() => setOpenRegionId(null)}
                                                        className="block px-2.5 py-1.5 font-sans text-[11px] font-semibold text-[#1A1918] hover:text-[#A34828] hover:bg-[#F4F0E8] transition-colors uppercase tracking-wider"
                                                    >
                                                        {child.name}
                                                    </Link>
                                                ))}
                                                <Link
                                                    to={`/destination/${region._id}`}
                                                    onClick={() => setOpenRegionId(null)}
                                                    className="block px-2.5 py-1.5 font-sans text-[10px] font-bold text-[#A34828] hover:bg-[#F4F0E8] transition-colors uppercase tracking-wider border-t border-[#1A1918]/10 mt-1"
                                                >
                                                    Tüm {region.name} Rehberleri →
                                                </Link>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })}

                        <Link
                            to="/destinations"
                            className={`font-sans text-[11px] font-bold uppercase tracking-wider transition-colors py-1 ${isActive('/destinations') ? 'text-[#A34828] border-b-2 border-[#A34828]' : 'text-[#1A1918] hover:text-[#A34828]'
                                }`}
                        >
                            TÜM ROTALAR
                        </Link>
                    </nav>

                    {/* Right Info Links: Ana Sayfa + Hakkımda + İletişim */}
                    <div className="hidden lg:flex items-center space-x-4 shrink-0 font-sans text-[11px] font-bold uppercase tracking-wider">
                        <Link
                            to="/"
                            className={`transition-colors py-1 ${isActive('/') ? 'text-[#A34828] border-b-2 border-[#A34828]' : 'text-[#1A1918] hover:text-[#A34828]'
                                }`}
                        >
                            ANA SAYFA
                        </Link>
                        <Link
                            to="/about"
                            className={`transition-colors py-1 ${isActive('/about') ? 'text-[#A34828] border-b-2 border-[#A34828]' : 'text-[#1A1918] hover:text-[#A34828]'
                                }`}
                        >
                            HAKKIMDA
                        </Link>
                        <Link
                            to="/contact"
                            className={`transition-colors py-1 ${isActive('/contact') ? 'text-[#A34828] border-b-2 border-[#A34828]' : 'text-[#1A1918] hover:text-[#A34828]'
                                }`}
                        >
                            İLETİŞİM
                        </Link>
                    </div>

                </div>
            </header>
            {/* Mobil: logo solda sayfanın üstünde. Menü sağ üstteki kitap ayracında. */}
            <div className="lg:hidden flex items-center pl-5 pr-28 pt-[calc(16px+env(safe-area-inset-top))] pb-2">
                <Link to="/" aria-label={siteTitle} className="shrink-0">
                    <img src="/logo-transparent.png" alt={siteTitle} className="h-10 w-auto select-none" draggable="false" />
                </Link>
            </div>


            {/* Arama ve menü kurdelesi: sağ üstten sarkan kiremit bir kitap ayracı. Aşağı kaydırınca yukarı çekilir. */}
            <div className={`lg:hidden fixed top-0 right-5 z-50 flex items-start gap-2 lg:gap-3 transition-transform duration-500 ${hideHeader ? '-translate-y-[62%]' : ''}`}>
                <button
                    onClick={() => setIsSearchOpen(v => !v)}
                    aria-label={isSearchOpen ? 'Aramayı kapat' : 'Yazılarda ara'}
                    aria-expanded={isSearchOpen}
                    className={`mt-[calc(14px+env(safe-area-inset-top))] lg:mt-[22px] w-9 h-9 lg:w-10 lg:h-10 rounded-full backdrop-blur border flex items-center justify-center transition-colors ${isSearchOpen ? 'bg-[#1A1918] border-[#1A1918] text-[#FBF9F5]' : 'bg-[#FBF9F5]/90 border-[#1A1918]/15 text-[#1A1918] hover:border-[#A34828] hover:text-[#A34828]'}`}
                >
                    {isSearchOpen ? <X size={15} strokeWidth={1.8} /> : <Search size={15} strokeWidth={1.8} />}
                </button>
                <button
                    onClick={() => setIsMobileMenuOpen(true)}
                    aria-label="Menüyü aç"
                    aria-expanded={isMobileMenuOpen}
                    className="ribbon group relative w-11 lg:w-12 pt-[calc(14px+env(safe-area-inset-top))] lg:pt-[22px] pb-6 lg:pb-7 lg:hover:pb-9 bg-[#A34828] text-[#FBF9F5] flex flex-col items-center gap-2.5 drop-shadow-[0_8px_10px_rgba(163,72,40,0.35)] active:translate-y-1 transition-[padding,transform] duration-300"
                >
                    <Plane size={13} strokeWidth={2} className="rotate-[135deg]" />
                    {menuLines('#FBF9F5')}
                </button>
            </div>
            {/* Arama: üstten açılan panel (masaüstü ve mobil) */}
            <AnimatePresence>
                {isSearchOpen && (
                    <>
                        <motion.div
                            key="search-backdrop"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsSearchOpen(false)}
                            className="fixed inset-0 z-[70] bg-[#1A1918]/25 backdrop-blur-[2px]"
                        />
                        <motion.div
                            key="search-panel"
                            initial={{ y: '-100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '-100%' }}
                            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                            className="fixed top-0 left-0 right-0 z-[71] paper-grain border-b border-[#1A1918]/15 shadow-[0_20px_40px_-24px_rgba(26,25,24,0.5)]"
                        >
                            <form onSubmit={submitSearch} className="max-w-3xl mx-auto px-5 sm:px-6 py-6 sm:py-8 flex items-end gap-3" role="search">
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
                                <button type="submit" className="shrink-0 rounded-full bg-[#1A1918] hover:bg-[#A34828] text-[#FBF9F5] font-sans text-[11px] font-bold uppercase tracking-[0.15em] px-4 sm:px-5 h-11 transition-colors inline-flex items-center gap-2">
                                    <Plane size={13} /> <span className="hidden sm:inline">Ara</span>
                                </button>
                                <button type="button" onClick={() => setIsSearchOpen(false)} className="shrink-0 w-11 h-11 rounded-full border border-[#1A1918]/20 flex items-center justify-center text-[#1A1918]" aria-label="Aramayı kapat">
                                    <X size={16} />
                                </button>
                            </form>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Mobil menü */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        key="mobile-menu"
                        initial={{ clipPath: reduceMotion ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)' }}
                        animate={{ clipPath: 'inset(0 0 0% 0)' }}
                        exit={{ clipPath: reduceMotion ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)', opacity: reduceMotion ? 0 : 1 }}
                        transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
                        className="fixed inset-0 z-[9999] flex flex-col paper-grain"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menü"
                    >
                        <div className="px-4 lg:px-8 h-[72px] border-b border-[#1A1918]/15 flex items-center justify-between">
                            <Link to="/" onClick={closeMobile} className="flex items-center gap-2">
                                <img src="/logo-transparent.png" alt="Ceylan.m.e." className="h-9 w-auto" />
                            </Link>
                            <button
                                onClick={closeMobile}
                                className="burger is-open w-11 h-11 flex items-center justify-center text-[#1A1918]"
                                aria-label="Menüyü Kapat"
                            >
                                <span className="burger-lines" aria-hidden="true"><span /><span /><span /></span>
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-6 pt-6 pb-8 w-full lg:max-w-3xl lg:mx-auto lg:pt-12">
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
