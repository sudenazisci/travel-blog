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
    const [hoverKey, setHoverKey] = useState(null);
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
    const dnav = new URLSearchParams(location.search).get('dnav') || (typeof window !== 'undefined' ? sessionStorage.getItem('dnav') : null);
    useEffect(() => { const q = new URLSearchParams(location.search).get('dnav'); if (q) sessionStorage.setItem('dnav', q); }, [location.search]);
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
            {/* Masaüstü menüsü. Deneme için üç stil: ?dnav=a (krem, varsayılan), ?dnav=b (gece), ?dnav=c (ortada logo) */}
            {(() => {
                const v = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'].includes(dnav) ? dnav : 'k';
                const dark = v === 'b' || v === 'f';
                const ink = v === 'f' ? 'text-[#FBF9F5]/85' : dark ? 'text-[#F4F0E8]' : 'text-[#1A1918]';
                const accent = v === 'f' ? 'hover:text-[#1A1918]' : dark ? 'hover:text-[#C9A24B]' : 'hover:text-[#A34828]';
                const activeCls = v === 'f' ? 'is-active text-[#FBF9F5]' : dark ? 'is-active text-[#C9A24B]' : 'is-active text-[#A34828]';
                const linkCls = (on) => `nav-link ${v === 'f' ? 'nav-link-cream' : dark ? 'nav-link-gold' : ''} flex items-center gap-1 py-1.5 font-sans text-[10.5px] xl:text-[11px] font-bold uppercase tracking-[0.16em] whitespace-nowrap transition-colors cursor-pointer ${on ? activeCls : `${ink} ${accent}`}`;
                const star = <span aria-hidden="true" className={`text-[9px] ${dark ? 'text-[#C9A24B]' : 'text-[#C9A24B]'}`}>✦</span>;

                const regionItem = (region) => {
                    if (!region._id) return null;
                    const kids = getChildren(region._id);
                    const hasChildren = kids.length > 0;
                    const isOpen = openRegionId === region._id;
                    return (
                        <div key={region._id} className="relative" onMouseEnter={() => setOpenRegionId(region._id)} onMouseLeave={() => setOpenRegionId(null)}>
                            <button
                                onClick={() => { setOpenRegionId(null); navigate(`/destination/${region._id}`); }}
                                aria-expanded={hasChildren ? isOpen : undefined}
                                className={linkCls(location.pathname.includes(region._id))}
                            >
                                {region.name}
                                {hasChildren && <ChevronDown size={10} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />}
                            </button>
                            <AnimatePresence>
                                {(isOpen && hasChildren) && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 6 }}
                                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                                        className="nav-ticket absolute top-full mt-2 left-1/2 -translate-x-1/2 min-w-[220px] z-50"
                                    >
                                        <div className="flex items-center justify-between px-4 pt-3 pb-2 font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#A34828]">
                                            <span>Biniş kartı · {region.name}</span>
                                            <Plane size={11} aria-hidden="true" />
                                        </div>
                                        <div className="border-t border-dashed border-[#1A1918]/25 mx-3" />
                                        <div className="p-2">
                                            {kids.map(child => (
                                                <Link key={child._id} to={`/destination/${child._id}`} onClick={() => setOpenRegionId(null)}
                                                    className="group/city flex items-center justify-between px-2.5 py-2 font-serif text-base text-[#1A1918] hover:text-[#A34828] hover:bg-[#F4F0E8] transition-colors">
                                                    <span>{child.name}</span>
                                                    <span className="font-sans text-[10px] text-[#A34828] opacity-0 group-hover/city:opacity-100 transition-opacity">→</span>
                                                </Link>
                                            ))}
                                        </div>
                                        <Link to={`/destination/${region._id}`} onClick={() => setOpenRegionId(null)}
                                            className="block px-4 py-2.5 font-sans text-[10px] font-bold text-[#FBF9F5] bg-[#A34828] hover:bg-[#1A1918] transition-colors uppercase tracking-[0.15em]">
                                            Tüm {region.name} rehberleri →
                                        </Link>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    );
                };

                const searchBtn = (
                    <button
                        onClick={() => setIsSearchOpen(s => !s)}
                        aria-label={isSearchOpen ? 'Aramayı kapat' : 'Yazılarda ara'}
                        className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-colors ${dark
                            ? 'border-[#F4F0E8]/25 text-[#F4F0E8] hover:bg-[#C9A24B] hover:border-[#C9A24B] hover:text-[#1A1918]'
                            : 'border-[#1A1918]/15 text-[#1A1918] hover:bg-[#A34828] hover:border-[#A34828] hover:text-[#FBF9F5]'}`}
                    >
                        {isSearchOpen ? <X size={14} strokeWidth={1.8} /> : <Search size={14} strokeWidth={1.8} />}
                    </button>
                );

                const logo = (h) => (
                    <Link to="/" aria-label={siteTitle} className="shrink-0 group">
                        <img src="/logo-transparent.png" alt={siteTitle} draggable="false"
                            className={`${h} w-auto select-none transition-transform duration-500 group-hover:-rotate-2 ${dark ? 'invert brightness-[1.8] sepia-[.25]' : ''}`} />
                    </Link>
                );

                const pageLinks = (
                    <>
                        <Link to="/about" className={linkCls(isActive('/about'))}>Hakkımda</Link>
                        <Link to="/contact" className={linkCls(isActive('/contact'))}>İletişim</Link>
                    </>
                );

                const shell = dark
                    ? `bg-[#1A1918] ${isScrolled ? 'shadow-[0_10px_30px_-18px_rgba(0,0,0,0.8)]' : ''}`
                    : `${isScrolled ? 'bg-[#FBF9F5]/90 backdrop-blur-md shadow-[0_10px_30px_-22px_rgba(26,25,24,0.5)]' : 'bg-[#FBF9F5]'}`;

                if (v === 'j') {
                    // Uçak postası: sayfa renginde bant, altında kiremit-mürekkep çapraz zarf şeridi, sağda pul gibi kenarlı arama
                    return (
                        <header className={`hidden lg:block sticky top-0 z-50 transition-all duration-300 bg-[#F4F0E8] ${isScrolled ? 'shadow-[0_10px_24px_-20px_rgba(26,25,24,0.6)]' : ''}`}>
                            <div className="max-w-7xl mx-auto px-6 xl:px-8 h-[66px] flex items-center justify-between gap-5" ref={dropdownRef}>
                                {logo('h-[42px]')}
                                <nav aria-label="Ana menü" className="flex items-center gap-3.5 xl:gap-6">
                                    {regionMenuItems.map(regionItem)}
                                    <Link to="/destinations" className={`hidden xl:flex ${linkCls(isActive('/destinations'))}`}>Tüm Rotalar</Link>
                                </nav>
                                <div className="flex items-center gap-4 xl:gap-5 shrink-0">
                                    <Link to="/about" className={linkCls(isActive('/about'))}>Hakkımda</Link>
                                    <Link to="/contact" className={linkCls(isActive('/contact'))}>İletişim</Link>
                                    <button onClick={() => setIsSearchOpen(s => !s)} aria-label={isSearchOpen ? 'Aramayı kapat' : 'Yazılarda ara'}
                                        className="stamp-btn w-10 h-10 flex items-center justify-center text-[#A34828] hover:text-[#1A1918] transition-colors">
                                        {isSearchOpen ? <X size={14} strokeWidth={1.8} /> : <Search size={14} strokeWidth={1.8} />}
                                    </button>
                                </div>
                            </div>
                            <div className="airmail h-[5px]" aria-hidden="true" />
                        </header>
                    );
                }

                if (v === 'k') {
                    // Kayan kapsül: bölgeler kum renkli bir rayda, üzerine gelince kiremit kapsül kayarak o bölgeye geçer
                    const pill = (key, label, opts) => {
                        const on = hoverKey === key || (!hoverKey && opts.active);
                        const inner = (
                            <span className="relative z-10 flex items-center gap-1">{label}{opts.chev}</span>
                        );
                        const cls = `relative flex items-center h-8 px-3 xl:px-4 rounded-full font-sans text-[10px] xl:text-[10.5px] font-bold uppercase tracking-[0.14em] whitespace-nowrap transition-colors duration-200 ${on ? 'text-[#FBF9F5]' : 'text-[#3A3632]'}`;
                        const bg = on && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-[#A34828]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />;
                        return opts.to
                            ? <Link key={key} to={opts.to} className={cls} onMouseEnter={() => setHoverKey(key)}>{bg}{inner}</Link>
                            : <button key={key} onClick={opts.onClick} className={cls} onMouseEnter={() => setHoverKey(key)}>{bg}{inner}</button>;
                    };
                    const activeRegion = regionMenuItems.find(r => r._id && location.pathname.includes(r._id));
                    return (
                        <header className={`hidden lg:block sticky top-0 z-50 transition-all duration-300 bg-[#F4F0E8] ${isScrolled ? 'shadow-[0_10px_24px_-20px_rgba(26,25,24,0.6)]' : ''}`}>
                            <div className="max-w-7xl mx-auto px-6 xl:px-8 h-[68px] flex items-center justify-between gap-4" ref={dropdownRef}>
                                {logo('h-[42px]')}
                                <nav aria-label="Ana menü" className="flex items-center p-1 rounded-full bg-[#E8DFCF] shadow-[inset_0_1px_2px_rgba(26,25,24,0.08)]" onMouseLeave={() => { setHoverKey(null); }}>
                                    {regionMenuItems.map(region => {
                                        if (!region._id) return null;
                                        const kids = getChildren(region._id);
                                        const isOpen = openRegionId === region._id;
                                        return (
                                            <div key={region._id} className="relative" onMouseEnter={() => setOpenRegionId(region._id)} onMouseLeave={() => setOpenRegionId(null)}>
                                                {pill(region._id, region.name, {
                                                    active: activeRegion?._id === region._id,
                                                    onClick: () => { setOpenRegionId(null); navigate(`/destination/${region._id}`); },
                                                    chev: kids.length > 0 ? <ChevronDown size={10} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} /> : null,
                                                })}
                                                {regionItem(region)?.props?.children?.[1]}
                                            </div>
                                        );
                                    })}
                                    <div className="hidden xl:block">{pill('all', 'Tüm Rotalar', { to: '/destinations', active: isActive('/destinations') })}</div>
                                </nav>
                                <div className="flex items-center gap-4 shrink-0">
                                    <Link to="/about" className={linkCls(isActive('/about'))}>Hakkımda</Link>
                                    <Link to="/contact" className={linkCls(isActive('/contact'))}>İletişim</Link>
                                    {searchBtn}
                                </div>
                            </div>
                        </header>
                    );
                }

                if (v === 'l') {
                    // Gazete sayfası: koyu kum zemin, büyük harf yerine kitap yazısı gibi bağlantılar, aralarda küçük noktalar
                    const serif = (on) => `nav-link flex items-center gap-1 py-1 text-[15px] xl:text-[16px] whitespace-nowrap transition-colors ${on ? 'is-active text-[#A34828]' : 'text-[#2A2724] hover:text-[#A34828]'}`;
                    const dot = <span aria-hidden="true" className="w-1 h-1 rounded-full bg-[#A34828]/50" />;
                    return (
                        <header className={`hidden lg:block sticky top-0 z-50 transition-all duration-300 bg-[#ECE4D6] border-b border-[#1A1918]/20`}>
                            <div className="max-w-7xl mx-auto px-6 xl:px-8 h-[64px] flex items-center justify-between gap-5" ref={dropdownRef}>
                                {logo('h-[42px]')}
                                <nav aria-label="Ana menü" className="flex items-center gap-3 xl:gap-4">
                                    {regionMenuItems.map((r, i) => {
                                        if (!r._id) return null;
                                        const el = regionItem(r);
                                        const btn = el.props.children[0];
                                        const styled = React.cloneElement(btn, { className: serif(location.pathname.includes(r._id)) }, r.name.charAt(0) + r.name.slice(1).toLocaleLowerCase('tr-TR'), btn.props.children[1]);
                                        return (
                                            <React.Fragment key={r._id}>
                                                {i > 0 && dot}
                                                {React.cloneElement(el, {}, styled, el.props.children[1])}
                                            </React.Fragment>
                                        );
                                    })}
                                </nav>
                                <div className="flex items-center gap-4 xl:gap-5 shrink-0">
                                    <Link to="/destinations" className={`hidden xl:flex ${serif(isActive('/destinations'))}`}>Tüm rotalar</Link>
                                    <Link to="/about" className={serif(isActive('/about'))}>Hakkımda</Link>
                                    <Link to="/contact" className={serif(isActive('/contact'))}>İletişim</Link>
                                    {searchBtn}
                                </div>
                            </div>
                        </header>
                    );
                }

                if (v === 'g') {
                    // Kum sekmeler: kum tonu bant, seçili/üzerine gelinen bağlantı sayfa rengindeki bir sekmeye dönüşüp aşağıdaki sayfayla birleşir
                    const tab = (on) => `tab-link flex items-center gap-1 h-full px-3 xl:px-4 font-sans text-[10px] xl:text-[11px] font-bold uppercase tracking-[0.14em] whitespace-nowrap transition-colors ${on ? 'is-on text-[#A34828]' : 'text-[#3A3632] hover:text-[#A34828]'}`;
                    const tabRegion = (region) => {
                        const el = regionItem(region);
                        return el;
                    };
                    return (
                        <header className="hidden lg:block sticky top-0 z-50 bg-[#E9E1D2] shadow-[inset_0_-1px_0_rgba(26,25,24,0.08)]">
                            <div className="max-w-7xl mx-auto pl-6 xl:pl-8 pr-4 h-[60px] flex items-stretch justify-between gap-4" ref={dropdownRef}>
                                <div className="flex items-center">{logo('h-[40px]')}</div>
                                <nav aria-label="Ana menü" className="tab-row flex items-stretch">
                                    {regionMenuItems.map(tabRegion)}
                                    <Link to="/destinations" className={`hidden xl:flex ${tab(isActive('/destinations'))}`}>Tüm Rotalar</Link>
                                </nav>
                                <div className="tab-row flex items-stretch">
                                    <Link to="/about" className={tab(isActive('/about'))}>Hakkımda</Link>
                                    <Link to="/contact" className={tab(isActive('/contact'))}>İletişim</Link>
                                    <div className="flex items-center pl-2">{searchBtn}</div>
                                </div>
                            </div>
                        </header>
                    );
                }

                if (v === 'h') {
                    // Sayfayla bir bütün: zemin sayfanın kendi rengi, sağda Hakkımda/İletişim/Ara tek bir kapsülde, altta kiremitten altına geçen ince çizgi
                    return (
                        <header className={`hidden lg:block sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-[#F4F0E8]/92 backdrop-blur-md' : 'bg-[#F4F0E8]'}`}>
                            <div className="max-w-7xl mx-auto px-6 xl:px-8 h-[70px] flex items-center justify-between gap-5" ref={dropdownRef}>
                                {logo('h-[44px]')}
                                <nav aria-label="Ana menü" className="flex items-center gap-3.5 xl:gap-6">
                                    {regionMenuItems.map(regionItem)}
                                    <Link to="/destinations" className={`hidden xl:flex ${linkCls(isActive('/destinations'))}`}>Tüm Rotalar</Link>
                                </nav>
                                <div className="flex items-center h-10 rounded-full border border-[#1A1918]/15 bg-[#EDE6D9] pl-4 pr-1 gap-3 xl:gap-4 shrink-0">
                                    <Link to="/about" className={linkCls(isActive('/about'))}>Hakkımda</Link>
                                    <span className="w-px h-3 bg-[#1A1918]/20" aria-hidden="true" />
                                    <Link to="/contact" className={linkCls(isActive('/contact'))}>İletişim</Link>
                                    <button onClick={() => setIsSearchOpen(s => !s)} aria-label={isSearchOpen ? 'Aramayı kapat' : 'Yazılarda ara'}
                                        className="w-8 h-8 rounded-full bg-[#A34828] text-[#FBF9F5] flex items-center justify-center hover:bg-[#1A1918] transition-colors">
                                        {isSearchOpen ? <X size={13} strokeWidth={1.8} /> : <Search size={13} strokeWidth={1.8} />}
                                    </button>
                                </div>
                            </div>
                            <div className="h-[2px] bg-gradient-to-r from-[#A34828]/0 via-[#A34828]/60 to-[#C9A24B]/0" />
                        </header>
                    );
                }

                if (v === 'i') {
                    // İki katlı ince: üstte koyu kum şerit (Hakkımda, İletişim, sosyal), altta sayfa renginde ana menü
                    return (
                        <header className={`hidden lg:block sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'shadow-[0_10px_24px_-20px_rgba(26,25,24,0.6)]' : ''}`}>
                            <div className="bg-[#E3D8C4]">
                                <div className="max-w-7xl mx-auto px-6 xl:px-8 h-[30px] flex items-center justify-between font-sans text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#5A524A]">
                                    <span className="flex items-center gap-2"><span className="text-[#A34828]">✦</span> Bir gezginin defterinden</span>
                                    <div className="flex items-center gap-5">
                                        <Link to="/about" className={`hover:text-[#A34828] transition-colors ${isActive('/about') ? 'text-[#A34828]' : ''}`}>Hakkımda</Link>
                                        <Link to="/contact" className={`hover:text-[#A34828] transition-colors ${isActive('/contact') ? 'text-[#A34828]' : ''}`}>İletişim</Link>
                                        <span className="w-px h-3 bg-[#1A1918]/20" aria-hidden="true" />
                                        <a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-[#A34828]"><Instagram size={13} /></a>
                                        <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="hover:text-[#A34828]"><Youtube size={14} /></a>
                                    </div>
                                </div>
                            </div>
                            <div className={`${isScrolled ? 'bg-[#F4F0E8]/92 backdrop-blur-md' : 'bg-[#F4F0E8]'} border-b border-[#1A1918]/10`}>
                                <div className="max-w-7xl mx-auto px-6 xl:px-8 h-[60px] flex items-center justify-between gap-6" ref={dropdownRef}>
                                    {logo('h-[42px]')}
                                    <nav aria-label="Ana menü" className="flex items-center gap-4 xl:gap-6">
                                        {regionMenuItems.map(regionItem)}
                                        {star}
                                        <Link to="/destinations" className={linkCls(isActive('/destinations'))}>Tüm Rotalar</Link>
                                    </nav>
                                    {searchBtn}
                                </div>
                            </div>
                        </header>
                    );
                }

                if (v === 'd') {
                    // Biniş kartı: menünün tamamı koçanlı bir bilet
                    return (
                        <header className={`hidden lg:block sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-[#F4F0E8]/85 backdrop-blur-md' : 'bg-transparent'} pt-3 pb-2`}>
                            <div className="max-w-7xl mx-auto px-6 xl:px-8" ref={dropdownRef}>
                                <div className="pass-bar relative flex items-stretch h-[62px] bg-[#FBF9F5] border border-[#1A1918]/15 shadow-[0_18px_30px_-26px_rgba(26,25,24,0.7)]">
                                    <div className="flex flex-col justify-center pl-5 pr-6 shrink-0">
                                        <span className="font-sans text-[8px] font-bold uppercase tracking-[0.3em] text-[#A34828] leading-none mb-1">Yolcu</span>
                                        {logo('h-[34px]')}
                                    </div>
                                    <div className="pass-cut" aria-hidden="true" />
                                    <nav aria-label="Ana menü" className="flex-1 flex items-center justify-center gap-4 xl:gap-6 px-4">
                                        {regionMenuItems.map(regionItem)}
                                        <Link to="/destinations" className={`hidden xl:flex ${linkCls(isActive('/destinations'))}`}>Tüm Rotalar</Link>
                                    </nav>
                                    <div className="pass-cut" aria-hidden="true" />
                                    <div className="flex items-center gap-4 pl-6 pr-4 shrink-0">
                                        <div className="hidden min-[1200px]:flex flex-col leading-none">
                                            <Link to="/about" className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#1A1918] hover:text-[#A34828] py-1">Hakkımda</Link>
                                            <Link to="/contact" className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#1A1918] hover:text-[#A34828] py-1">İletişim</Link>
                                        </div>
                                        {searchBtn}
                                    </div>
                                </div>
                            </div>
                        </header>
                    );
                }

                if (v === 'e') {
                    // Rota: bağlantılar noktalı bir yol çizgisi üzerinde durak gibi dizili
                    return (
                        <header className={`hidden lg:block sticky top-0 z-50 transition-all duration-300 ${shell}`}>
                            <div className="max-w-7xl mx-auto px-6 xl:px-8 h-[76px] flex items-center gap-8" ref={dropdownRef}>
                                {logo('h-[46px]')}
                                <nav aria-label="Ana menü" className="route-line relative flex-1 flex items-center justify-between">
                                    {[...regionMenuItems.map(r => ({ r })), { to: '/destinations', label: 'Tüm Rotalar' }].map((it, i) => (
                                        <div key={it.r?._id || it.to} className="route-stop relative flex flex-col items-center px-2 bg-inherit">
                                            <span className={`route-dot ${(it.r ? location.pathname.includes(it.r._id) : isActive(it.to)) ? 'is-on' : ''}`} aria-hidden="true" />
                                            {it.r ? regionItem(it.r) : <Link to={it.to} className={linkCls(isActive(it.to))}>{it.label}</Link>}
                                        </div>
                                    ))}
                                    <Plane size={14} className="route-plane text-[#A34828] rotate-45" aria-hidden="true" />
                                </nav>
                                <div className="flex items-center gap-4 shrink-0">
                                    <div className="hidden min-[1360px]:contents">{pageLinks}</div>
                                    {searchBtn}
                                </div>
                            </div>
                        </header>
                    );
                }

                if (v === 'f') {
                    // Kiremit bant: sitenin vurgu renginde, krem yazılı cesur şerit
                    return (
                        <header className={`hidden lg:block sticky top-0 z-50 transition-all duration-300 bg-[#A34828] ${isScrolled ? 'shadow-[0_12px_30px_-18px_rgba(90,30,10,0.8)]' : ''}`}>
                            <div className="max-w-7xl mx-auto px-6 xl:px-8 h-[64px] flex items-center justify-between gap-6" ref={dropdownRef}>
                                <Link to="/" aria-label={siteTitle} className="shrink-0 group">
                                    <img src="/logo-transparent.png" alt={siteTitle} draggable="false" className="h-[44px] w-auto select-none invert brightness-[2] transition-transform duration-500 group-hover:-rotate-2" />
                                </Link>
                                <nav aria-label="Ana menü" className="flex items-center gap-4 xl:gap-6">
                                    {regionMenuItems.map(regionItem)}
                                    <span aria-hidden="true" className="text-[9px] text-[#F4D9A0]">✦</span>
                                    <Link to="/destinations" className={linkCls(isActive('/destinations'))}>Tüm Rotalar</Link>
                                </nav>
                                <div className="flex items-center gap-4 xl:gap-6">
                                    <div className="hidden xl:contents">{pageLinks}</div>
                                    <button onClick={() => setIsSearchOpen(s => !s)} aria-label={isSearchOpen ? 'Aramayı kapat' : 'Yazılarda ara'}
                                        className="w-9 h-9 rounded-full bg-[#FBF9F5] text-[#A34828] flex items-center justify-center hover:bg-[#1A1918] hover:text-[#FBF9F5] transition-colors">
                                        {isSearchOpen ? <X size={14} strokeWidth={1.8} /> : <Search size={14} strokeWidth={1.8} />}
                                    </button>
                                </div>
                            </div>
                            <div className="h-[5px] bg-[repeating-linear-gradient(90deg,#FBF9F5_0_10px,transparent_10px_18px)] opacity-25" />
                        </header>
                    );
                }

                if (v === 'c') {
                    const half = Math.ceil(regionMenuItems.length / 2);
                    return (
                        <header className={`hidden lg:block sticky top-0 z-50 transition-all duration-300 ${shell}`}>
                            <div className="max-w-7xl mx-auto px-6 xl:px-8 h-[68px] grid grid-cols-[1fr_auto_1fr] items-center gap-6" ref={dropdownRef}>
                                <nav aria-label="Bölgeler" className="flex items-center justify-end gap-4 xl:gap-6">
                                    <div className="hidden xl:contents">{pageLinks}{star}</div>
                                    {regionMenuItems.slice(0, half).map(regionItem)}
                                </nav>
                                <div className="flex flex-col items-center">
                                    {logo('h-[46px]')}
                                </div>
                                <nav aria-label="Ana menü" className="flex items-center gap-4 xl:gap-6">
                                    {regionMenuItems.slice(half).map(regionItem)}
                                    <Link to="/destinations" className={`hidden xl:flex ${linkCls(isActive('/destinations'))}`}>Tüm Rotalar</Link>
                                    {searchBtn}
                                </nav>
                            </div>
                            <div className="h-px bg-[#1A1918]/12" />
                            <div className="h-px mt-[3px] bg-[#1A1918]/12" />
                        </header>
                    );
                }

                return (
                    <header className={`hidden lg:block sticky top-0 z-50 transition-all duration-300 ${shell}`}>
                        <div className={`max-w-7xl mx-auto px-6 xl:px-8 flex items-center justify-between gap-6 transition-[height] duration-300 ${isScrolled ? 'h-[60px]' : 'h-[72px]'}`} ref={dropdownRef}>
                            {logo(isScrolled ? 'h-[40px]' : 'h-[48px]')}
                            <nav aria-label="Ana menü" className="flex items-center gap-4 xl:gap-6">
                                {regionMenuItems.map(regionItem)}
                                {star}
                                <Link to="/destinations" className={linkCls(isActive('/destinations'))}>Tüm Rotalar</Link>
                            </nav>
                            <div className="flex items-center gap-4 xl:gap-6">
                                <div className="hidden xl:contents">{pageLinks}</div>
                                {searchBtn}
                            </div>
                        </div>
                        {dark
                            ? <div className="h-[2px] bg-gradient-to-r from-transparent via-[#C9A24B] to-transparent opacity-70" />
                            : <>
                                <div className="h-px bg-[#1A1918]/12" />
                                <div className="h-px mt-[3px] bg-[#1A1918]/12" />
                            </>}
                    </header>
                );
            })()}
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
