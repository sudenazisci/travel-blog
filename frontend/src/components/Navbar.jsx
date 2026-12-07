import React, { useEffect, useState, useRef } from 'react';
import API_BASE from '../api';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ChevronDown, Instagram, Youtube, Plane, ArrowUpRight, Search, X, Compass } from 'lucide-react';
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
    const [hoverKey, setHoverKey] = useState(null);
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

    const MNAV = (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('mnav')) || 'i';
    const menuLines = (color = 'currentColor') => (
        <span className="flex flex-col items-end gap-[4px]" aria-hidden="true">
            <span className="block h-[1.5px] w-[16px] rounded-full" style={{ background: color }} />
            <span className="block h-[1.5px] w-[10px] rounded-full" style={{ background: color }} />
        </span>
    );
    const mobileLogo = (h = 'h-8') => (
        <Link to="/" aria-label={siteTitle} className="shrink-0">
            <img src="/logo-transparent.png" alt={siteTitle} className={`${h} w-auto select-none`} draggable="false" />
        </Link>
    );
    const mobileHeader = () => {
        if (MNAV === 'i') {
            // Hikâye halkaları: üstte ince logo satırı; altında her bölge için fotoğraflı yuvarlak halkalar
            // (telefon kullanıcılarının hemen tanıdığı "hikâye" düzeni). Halkaya dokununca bölgeye gider.
            const regionImage = (r) => r.image || getChildren(r._id).find(c => c.image)?.image || null;
            return (
                <>
                    <header className={`lg:hidden fixed top-0 inset-x-0 z-50 pt-[env(safe-area-inset-top)] transition-[transform,box-shadow] duration-500 bg-[#FBF9F5]/92 backdrop-blur-md ${hideHeader ? '-translate-y-full' : ''} ${isScrolled ? 'shadow-[0_10px_26px_-22px_rgba(26,25,24,0.7)]' : ''}`}>
                        <div className="relative h-[54px] px-3 flex items-center justify-between">
                            <button onClick={() => setIsMobileMenuOpen(true)} aria-label="Menüyü aç" className="w-10 h-10 flex flex-col items-center justify-center gap-[5px] text-[#1A1918]">
                                <span className="block h-[1.5px] w-[20px] bg-current rounded-full" />
                                <span className="block h-[1.5px] w-[20px] bg-current rounded-full" />
                                <span className="block h-[1.5px] w-[20px] bg-current rounded-full" />
                            </button>
                            <Link to="/" aria-label={siteTitle} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                                <img src="/logo-transparent.png" alt={siteTitle} className="h-9 w-auto select-none" draggable="false" />
                            </Link>
                            <button onClick={() => setIsSearchOpen(v => !v)} aria-label="Ara" className="w-10 h-10 flex items-center justify-center text-[#1A1918]">
                                <Search size={19} strokeWidth={1.6} />
                            </button>
                        </div>
                    </header>
                    <div className="lg:hidden h-[calc(54px+env(safe-area-inset-top))]" aria-hidden="true" />
                    <nav aria-label="Bölgeler" className="lg:hidden overflow-x-auto no-scrollbar">
                        <div className="flex gap-3.5 px-4 pt-2 pb-3">
                            <Link to="/destinations" className="shrink-0 w-[64px] flex flex-col items-center gap-1.5">
                                <span className="w-[60px] h-[60px] rounded-full p-[2px] bg-[conic-gradient(from_200deg,#A34828,#C9A24B,#A34828)]">
                                    <span className="w-full h-full rounded-full bg-[#F4F0E8] border-2 border-[#FBF9F5] flex items-center justify-center text-[#A34828]">
                                        <Compass size={22} strokeWidth={1.5} />
                                    </span>
                                </span>
                                <span className="font-sans text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#1A1918] whitespace-nowrap">Tümü</span>
                            </Link>
                            {regionMenuItems.map(r => {
                                const img = regionImage(r);
                                const on = activeKey === r._id;
                                return (
                                    <Link key={r._id} to={`/destination/${r._id}`} className="shrink-0 w-[64px] flex flex-col items-center gap-1.5">
                                        <span className={`w-[60px] h-[60px] rounded-full p-[2px] ${on ? 'bg-[#1A1918]' : 'bg-[conic-gradient(from_200deg,#A34828,#C9A24B,#A34828)]'}`}>
                                            <span className="block w-full h-full rounded-full border-2 border-[#FBF9F5] overflow-hidden bg-[#E9E1D3]">
                                                {img
                                                    ? <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
                                                    : <span className="w-full h-full flex items-center justify-center italic text-[18px] text-[#A34828]">{r.name?.charAt(0)}</span>}
                                            </span>
                                        </span>
                                        <span className="font-sans text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#1A1918] whitespace-nowrap max-w-[72px] truncate">{r.name}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </nav>
                </>
            );
        }
        if (MNAV === 'j') {
            // Renk bloğu: kiremit renkli, altı yuvarlatılmış bir başlık; logo krem rengine dönüşür.
            return (
                <>
                    <header className={`lg:hidden fixed top-0 inset-x-0 z-50 transition-transform duration-500 ${hideHeader ? '-translate-y-full' : ''}`}>
                        <div className="relative bg-[#A34828] text-[#FBF9F5] rounded-b-[22px] pt-[env(safe-area-inset-top)] shadow-[0_14px_30px_-18px_rgba(163,72,40,0.9)]">
                            <div className="relative h-[60px] px-4 flex items-center justify-between">
                                <button onClick={() => setIsMobileMenuOpen(true)} aria-label="Menüyü aç" className="h-10 flex items-center gap-2.5">
                                    <span className="flex flex-col gap-[5px]" aria-hidden="true">
                                        <span className="block h-[1.5px] w-[20px] bg-current rounded-full" />
                                        <span className="block h-[1.5px] w-[14px] bg-current rounded-full" />
                                    </span>
                                    <span className="font-sans text-[10px] font-bold uppercase tracking-[0.22em]">Menü</span>
                                </button>
                                <Link to="/" aria-label={siteTitle} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                                    <img src="/logo-transparent.png" alt={siteTitle} className="h-9 w-auto select-none brightness-0 invert opacity-95" draggable="false" />
                                </Link>
                                <button onClick={() => setIsSearchOpen(v => !v)} aria-label="Ara" className="w-10 h-10 -mr-2 flex items-center justify-center">
                                    <Search size={18} strokeWidth={1.6} />
                                </button>
                            </div>
                        </div>
                    </header>
                    <div className="lg:hidden h-[calc(72px+env(safe-area-inset-top))]" aria-hidden="true" />
                </>
            );
        }
        if (MNAV === 'h') {
            // İnce çizgi: logodaki ince yazı ve altın yıldızla uyumlu. Kalın düğme yok;
            // solda italik "Menü" (altın yıldız ve ince alt çizgi), ortada logo, sağda italik "Ara".
            // Altında logodaki uçak izini anımsatan ince, kesik çizgili bir rota.
            const fine = 'group relative flex items-center gap-1.5 h-10 px-1 text-[#1A1918] active:opacity-70';
            const word = 'italic text-[15px] tracking-[0.02em] leading-none';
            return (
                <>
                    <header className={`lg:hidden fixed top-0 inset-x-0 z-50 pt-[env(safe-area-inset-top)] transition-[transform,background-color] duration-500 ${hideHeader ? '-translate-y-full' : ''} ${isScrolled ? 'bg-[#FBF9F5]/90 backdrop-blur-md' : 'bg-[#FBF9F5]'}`}>
                        <div className="relative h-[58px] px-4 flex items-center justify-between">
                            <button onClick={() => setIsMobileMenuOpen(true)} aria-label="Menüyü aç" className={fine}>
                                <span className="text-[#C9A24B] text-[11px] leading-none" aria-hidden="true">✦</span>
                                <span className={word}>Menü</span>
                                <span className="absolute left-1 right-1 bottom-2 h-px bg-[#1A1918]/40 origin-left scale-x-100 group-active:scale-x-0 transition-transform" aria-hidden="true" />
                            </button>
                            <Link to="/" aria-label={siteTitle} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                                <img src="/logo-transparent.png" alt={siteTitle} className="h-9 w-auto select-none" draggable="false" />
                            </Link>
                            <button onClick={() => setIsSearchOpen(v => !v)} aria-label="Ara" className={fine}>
                                <span className={word}>Ara</span>
                                <Search size={14} strokeWidth={1.4} />
                                <span className="absolute left-1 right-1 bottom-2 h-px bg-[#1A1918]/40" aria-hidden="true" />
                            </button>
                        </div>
                        <svg viewBox="0 0 390 10" preserveAspectRatio="none" className="block w-full h-[10px] text-[#1A1918]/30" aria-hidden="true">
                            <path d="M0 6 C 90 1, 160 9, 230 5 S 340 2, 372 5" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
                        </svg>
                        <Plane size={9} strokeWidth={1.6} className="absolute right-3 bottom-[1px] rotate-45 text-[#C9A24B]" aria-hidden="true" />
                    </header>
                    <div className="lg:hidden h-[calc(68px+env(safe-area-inset-top))]" aria-hidden="true" />
                </>
            );
        }
        if (MNAV === 'g') {
            // Bilet: logo solda; sağda bilet koçanı gibi kesik çizgili, açıkça "Menü" yazan kiremit düğme.
            // Altında parmakla kaydırılan bölge şeridi; sağ kenardaki solma, şeridin kaydığını belli eder.
            return (
                <>
                    <header className={`lg:hidden fixed top-0 inset-x-0 z-50 pt-[env(safe-area-inset-top)] transition-[transform,box-shadow] duration-500 bg-[#FBF9F5]/92 backdrop-blur-md ${hideHeader ? '-translate-y-full' : ''} ${isScrolled ? 'shadow-[0_12px_30px_-24px_rgba(26,25,24,0.7)]' : ''}`}>
                        <div className="h-[56px] pl-4 pr-3 flex items-center justify-between">
                            {mobileLogo('h-9')}
                            <div className="flex items-center gap-2">
                                <button onClick={() => setIsSearchOpen(v => !v)} aria-label="Ara" className="w-10 h-10 rounded-full border border-[#1A1918]/15 flex items-center justify-center text-[#1A1918] active:scale-95 transition-transform">
                                    <Search size={16} strokeWidth={1.8} />
                                </button>
                                <button onClick={() => setIsMobileMenuOpen(true)} aria-label="Menüyü aç" className="relative h-10 flex items-stretch rounded-md bg-[#A34828] text-[#FBF9F5] shadow-[0_10px_22px_-12px_rgba(163,72,40,0.9)] active:scale-95 transition-transform">
                                    <span className="flex items-center pl-3 pr-2.5">
                                        <span className="flex flex-col gap-[4px]" aria-hidden="true">
                                            <span className="block h-[1.6px] w-[16px] bg-current rounded-full" />
                                            <span className="block h-[1.6px] w-[16px] bg-current rounded-full" />
                                            <span className="block h-[1.6px] w-[16px] bg-current rounded-full" />
                                        </span>
                                    </span>
                                    <span className="border-l border-dashed border-[#FBF9F5]/55" aria-hidden="true" />
                                    <span className="flex items-center pl-2.5 pr-3 font-sans text-[11px] font-bold uppercase tracking-[0.18em]">Menü</span>
                                    <span className="absolute left-[34px] -top-[4px] w-2 h-2 rounded-full bg-[#FBF9F5]" aria-hidden="true" />
                                    <span className="absolute left-[34px] -bottom-[4px] w-2 h-2 rounded-full bg-[#FBF9F5]" aria-hidden="true" />
                                </button>
                            </div>
                        </div>
                        <div className="relative border-t border-[#1A1918]/10">
                            <div className="overflow-x-auto no-scrollbar">
                                <div className="flex items-center gap-2 px-4 h-11 whitespace-nowrap">
                                    {regionMenuItems.map(r => (
                                        <Link key={r._id} to={`/destination/${r._id}`} className={`shrink-0 px-3 py-1.5 rounded-full border font-sans text-[10.5px] font-bold uppercase tracking-[0.14em] transition-colors ${activeKey === r._id ? 'bg-[#1A1918] border-[#1A1918] text-[#FBF9F5]' : 'border-[#1A1918]/15 text-[#1A1918]'}`}>{r.name}</Link>
                                    ))}
                                    <span className="w-6 shrink-0" aria-hidden="true" />
                                </div>
                            </div>
                            <span className="pointer-events-none absolute right-0 inset-y-0 w-10 bg-gradient-to-l from-[#FBF9F5] to-transparent" aria-hidden="true" />
                        </div>
                    </header>
                    <div className="lg:hidden h-[calc(101px+env(safe-area-inset-top))]" aria-hidden="true" />
                </>
            );
        }
        if (MNAV === 'd') {
            // Kenar sekmesi: çubuk yok. Logo ortada sayfanın üstünde; sağ kenarda dikey yazılı ince bir kiremit sekme menüyü açar.
            return (
                <>
                    <div className="lg:hidden flex justify-center pt-[calc(16px+env(safe-area-inset-top))] pb-2">{mobileLogo('h-10')}</div>
                    <div className={`lg:hidden fixed right-0 top-[26%] z-50 flex flex-col items-end gap-1.5 transition-transform duration-500 ${hideHeader ? 'translate-x-[70%]' : ''}`}>
                        <button onClick={() => setIsMobileMenuOpen(true)} aria-label="Menüyü aç" className="w-9 py-4 rounded-l-xl bg-[#A34828] text-[#FBF9F5] flex flex-col items-center gap-3 shadow-[-8px_10px_24px_-14px_rgba(163,72,40,0.9)] active:translate-x-0.5 transition-transform">
                            <Plane size={13} strokeWidth={2} className="rotate-45" />
                            <span className="font-sans text-[10px] font-bold uppercase tracking-[0.28em] [writing-mode:vertical-rl]">Rotalar</span>
                        </button>
                        <button onClick={() => setIsSearchOpen(v => !v)} aria-label="Ara" className="w-9 h-10 rounded-l-xl bg-[#FBF9F5] border border-r-0 border-[#1A1918]/15 text-[#1A1918] flex items-center justify-center shadow-[-6px_8px_20px_-14px_rgba(26,25,24,0.6)]">
                            <Search size={15} strokeWidth={1.8} />
                        </button>
                    </div>
                </>
            );
        }
        if (MNAV === 'e') {
            // Dergi künyesi: ortada logo, altında yana kaydırılan bölge adları. Bölge satırı kaydırırken üstte yapışık kalır.
            return (
                <>
                    <div className="lg:hidden flex justify-center pt-[calc(14px+env(safe-area-inset-top))] pb-1">{mobileLogo('h-10')}</div>
                    <div className={`lg:hidden sticky top-0 z-50 transition-[transform,background-color] duration-500 ${hideHeader ? '-translate-y-full' : ''} ${isScrolled ? 'bg-[#FBF9F5]/90 backdrop-blur-md' : 'bg-transparent'}`}>
                        <div className="flex items-center border-y border-[#1A1918]/12">
                            <button onClick={() => setIsMobileMenuOpen(true)} aria-label="Menüyü aç" className="shrink-0 w-11 h-10 flex items-center justify-center text-[#A34828] border-r border-[#1A1918]/12">
                                {menuLines()}
                            </button>
                            <div className="flex-1 overflow-x-auto no-scrollbar">
                                <div className="flex items-center gap-4 px-4 h-10 whitespace-nowrap">
                                    {regionMenuItems.map((r, i) => (
                                        <React.Fragment key={r._id}>
                                            {i > 0 && <span className="text-[#A34828]/60 text-[8px]" aria-hidden="true">✦</span>}
                                            <Link to={`/destination/${r._id}`} className={`font-sans text-[11px] font-bold uppercase tracking-[0.18em] ${activeKey === r._id ? 'text-[#A34828]' : 'text-[#1A1918]'}`}>{r.name}</Link>
                                        </React.Fragment>
                                    ))}
                                </div>
                            </div>
                            <button onClick={() => setIsSearchOpen(v => !v)} aria-label="Ara" className="shrink-0 w-11 h-10 flex items-center justify-center text-[#1A1918] border-l border-[#1A1918]/12">
                                <Search size={15} strokeWidth={1.8} />
                            </button>
                        </div>
                    </div>
                </>
            );
        }
        if (MNAV === 'f') {
            // Kitap ayracı: sağ üstten sarkan kiremit bir kurdele; uçağı ve menü çizgileri üstünde. Logo solda sayfada.
            return (
                <>
                    <div className="lg:hidden flex items-center pl-5 pr-20 pt-[calc(16px+env(safe-area-inset-top))] pb-2">{mobileLogo('h-10')}</div>
                    <div className={`lg:hidden fixed right-5 top-0 z-50 flex items-start gap-2 transition-transform duration-500 ${hideHeader ? '-translate-y-[62%]' : ''}`}>
                        <button onClick={() => setIsSearchOpen(v => !v)} aria-label="Ara" className="mt-[calc(14px+env(safe-area-inset-top))] w-9 h-9 rounded-full bg-[#FBF9F5]/90 backdrop-blur border border-[#1A1918]/15 flex items-center justify-center text-[#1A1918]">
                            <Search size={15} strokeWidth={1.8} />
                        </button>
                        <button onClick={() => setIsMobileMenuOpen(true)} aria-label="Menüyü aç" className="ribbon relative w-11 pt-[calc(14px+env(safe-area-inset-top))] pb-6 bg-[#A34828] text-[#FBF9F5] flex flex-col items-center gap-2.5 drop-shadow-[0_8px_10px_rgba(163,72,40,0.35)] active:translate-y-1 transition-transform">
                            <Plane size={13} strokeWidth={2} className="rotate-[135deg]" />
                            {menuLines('#FBF9F5')}
                        </button>
                    </div>
                </>
            );
        }
        if (MNAV === 'b') {
            // Damga: çubuk yok. Logo sayfanın üstünde durur, sağ üstte dönen yazılı bir pasaport damgası menüyü açar.
            return (
                <>
                    <div className="lg:hidden flex items-center pl-5 pr-24 pt-[calc(14px+env(safe-area-inset-top))] pb-2">{mobileLogo('h-10')}</div>
                    <div className={`lg:hidden fixed right-3 top-[calc(10px+env(safe-area-inset-top))] z-50 flex items-center gap-2 transition-transform duration-500 ${hideHeader ? '-translate-y-[140%]' : ''}`}>
                        <button onClick={() => setIsSearchOpen(v => !v)} aria-label="Ara" className="w-10 h-10 rounded-full bg-[#FBF9F5]/90 backdrop-blur border border-[#1A1918]/15 flex items-center justify-center text-[#1A1918] shadow-[0_8px_20px_-14px_rgba(26,25,24,0.7)]">
                            <Search size={16} strokeWidth={1.8} />
                        </button>
                        <button onClick={() => setIsMobileMenuOpen(true)} aria-label="Menüyü aç" className="relative w-[58px] h-[58px] rounded-full bg-[#A34828] text-[#FBF9F5] flex items-center justify-center shadow-[0_12px_26px_-14px_rgba(163,72,40,0.9)] active:scale-95 transition-transform">
                            <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full animate-[spin_18s_linear_infinite] motion-reduce:animate-none" aria-hidden="true">
                                <defs><path id="stamp-ring" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" /></defs>
                                <text fill="#FBF9F5" fontSize="10.5" letterSpacing="2.2" fontFamily="Times New Roman, serif" fontWeight="700">
                                    <textPath href="#stamp-ring">ROTALAR ✦ MENÜ ✦ ROTALAR ✦ MENÜ ✦</textPath>
                                </text>
                            </svg>
                            <span className="absolute inset-[9px] rounded-full border border-dashed border-[#FBF9F5]/50" aria-hidden="true" />
                            <Plane size={15} strokeWidth={2} className="relative -rotate-45" />
                        </button>
                    </div>
                </>
            );
        }
        if (MNAV === 'c') {
            // Kapsül: üstte kenarlardan ayrık, yüzen krem bir kapsül
            return (
                <>
                    <div className={`lg:hidden fixed inset-x-3 top-[calc(10px+env(safe-area-inset-top))] z-50 transition-transform duration-500 ${hideHeader ? '-translate-y-[160%]' : ''}`}>
                        <div className="h-[52px] pl-4 pr-1.5 flex items-center justify-between rounded-full bg-[#FBF9F5]/85 backdrop-blur-md border border-[#1A1918]/10 shadow-[0_14px_34px_-22px_rgba(26,25,24,0.7)]">
                            {mobileLogo('h-8')}
                            <div className="flex items-center gap-1">
                                <button onClick={() => setIsSearchOpen(v => !v)} aria-label="Ara" className="w-10 h-10 rounded-full flex items-center justify-center text-[#1A1918]">
                                    <Search size={17} strokeWidth={1.8} />
                                </button>
                                <button onClick={() => setIsMobileMenuOpen(true)} aria-label="Menüyü aç" className="h-10 pl-4 pr-3.5 rounded-full bg-[#1A1918] text-[#FBF9F5] flex items-center gap-2 active:scale-95 transition-transform">
                                    <span className="font-sans text-[10px] font-bold uppercase tracking-[0.16em]">Menü</span>
                                    {menuLines('#E7B58F')}
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="lg:hidden h-[calc(72px+env(safe-area-inset-top))]" aria-hidden="true" />
                </>
            );
        }
        // Pul: posta pulu gibi tırtıklı alt kenarlı ince krem çubuk
        return (
            <>
                <header className={`lg:hidden fixed top-0 inset-x-0 z-50 pt-[env(safe-area-inset-top)] transition-transform duration-500 ${hideHeader ? '-translate-y-full' : ''}`}>
                    <div className="stamp-edge bg-[#F4F0E8] pb-[7px] drop-shadow-[0_6px_10px_rgba(26,25,24,0.10)]">
                        <div className="h-[52px] px-4 flex items-center justify-between">
                            {mobileLogo('h-8')}
                            <div className="flex items-center gap-1.5">
                                <button onClick={() => setIsSearchOpen(v => !v)} aria-label="Ara" className="w-9 h-9 rounded-full flex items-center justify-center text-[#1A1918]">
                                    <Search size={17} strokeWidth={1.8} />
                                </button>
                                <button onClick={() => setIsMobileMenuOpen(true)} aria-label="Menüyü aç" className="h-9 pl-3.5 pr-3 rounded-full border border-[#A34828] text-[#A34828] flex items-center gap-2 active:scale-95 transition-transform">
                                    <span className="font-sans text-[10px] font-bold uppercase tracking-[0.16em]">Rotalar</span>
                                    {menuLines()}
                                </button>
                            </div>
                        </div>
                    </div>
                </header>
                <div className="lg:hidden h-[calc(62px+env(safe-area-inset-top))]" aria-hidden="true" />
            </>
        );
    };


    const mobileItem = (i) => ({
        initial: { opacity: 0, y: reduceMotion ? 0 : 18 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.08 + i * 0.045 },
    });

    const activeKey = regionMenuItems.find(r => r._id && location.pathname.includes(r._id))?._id
        || (isActive('/destinations') ? 'all' : isActive('/about') ? 'about' : (isActive('/contact') || isActive('/iletisim')) ? 'contact' : isActive('/') ? 'home' : null);
    const pillKey = hoverKey || activeKey;

    // Masaüstü kapsül menüsündeki tek bir öğe; üzerine gelinen öğenin arkasına kiremit renkli bir kapsül kayar
    const pillItem = (k, label, { to, onClick, hasChildren, isOpen, children } = {}) => (
        <div
            key={k}
            className="relative"
            onMouseEnter={() => { setHoverKey(k); if (hasChildren !== undefined) setOpenRegionId(k); }}
            onMouseLeave={() => { if (hasChildren !== undefined) setOpenRegionId(null); }}
        >
            {pillKey === k && (
                <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-[#A34828]"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    aria-hidden="true"
                />
            )}
            {to ? (
                <Link to={to} className={`relative z-10 flex items-center gap-1 px-3.5 py-1.5 rounded-full font-sans text-[10.5px] font-bold uppercase tracking-[0.12em] whitespace-nowrap transition-colors duration-200 ${pillKey === k ? 'text-[#FBF9F5]' : 'text-[#1A1918]'}`}>
                    {label}
                </Link>
            ) : (
                <button onClick={onClick} aria-expanded={hasChildren ? isOpen : undefined} className={`relative z-10 flex items-center gap-1 px-3.5 py-1.5 rounded-full font-sans text-[10.5px] font-bold uppercase tracking-[0.12em] whitespace-nowrap cursor-pointer transition-colors duration-200 ${pillKey === k ? 'text-[#FBF9F5]' : 'text-[#1A1918]'}`}>
                    {label}
                    {hasChildren && <ChevronDown size={10} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />}
                </button>
            )}
            {children}
        </div>
    );

    return (
        <>
            {/* Masaüstü: çubuk yok. Logo sayfanın üstüne doğrudan yazılmış gibi durur, menü yüzen bir kapsüldür. */}
            <header
                className={`site-header hidden lg:block sticky top-0 z-50 h-0 transition-transform duration-500 ${hideHeader ? '-translate-y-24' : 'translate-y-0'}`}
            >
                <div className="max-w-7xl mx-auto px-8 flex items-start justify-between pt-3 pointer-events-none" ref={dropdownRef}>
                    <Link
                        to="/"
                        aria-label={siteTitle}
                        className={`pointer-events-auto block origin-left transition-all duration-500 ${isScrolled ? 'opacity-0 -translate-y-3 scale-90 pointer-events-none' : 'opacity-100 translate-y-0 scale-100'}`}
                    >
                        <img src="/logo-transparent.png" alt={siteTitle} className="h-[46px] w-auto select-none" draggable="false" />
                    </Link>

                    <nav
                        aria-label="Ana menü"
                        onMouseLeave={() => setHoverKey(null)}
                        className={`pointer-events-auto flex items-center gap-0.5 p-1 rounded-full border border-[#1A1918]/12 bg-[#FBF9F5]/80 backdrop-blur-md transition-shadow duration-500 ${isScrolled ? 'shadow-[0_14px_34px_-16px_rgba(26,25,24,0.45)]' : 'shadow-[0_6px_20px_-14px_rgba(26,25,24,0.35)]'}`}
                    >
                        <AnimatePresence initial={false}>
                            {isScrolled && (
                                <motion.div
                                    key="mini-logo"
                                    initial={{ width: 0, opacity: 0 }}
                                    animate={{ width: 'auto', opacity: 1 }}
                                    exit={{ width: 0, opacity: 0 }}
                                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                                    className="overflow-hidden"
                                >
                                    <Link to="/" aria-label={siteTitle} className="block pl-3 pr-2">
                                        <img src="/logo-transparent.png" alt="" className="h-7 w-auto max-w-none" draggable="false" />
                                    </Link>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {pillItem('home', 'Ana Sayfa', { to: '/' })}
                        {regionMenuItems.map((region) => {
                            if (!region._id) return null;
                            const kids = getChildren(region._id);
                            const hasChildren = kids.length > 0;
                            const isOpen = openRegionId === region._id;
                            return pillItem(region._id, region.name, {
                                onClick: () => { setOpenRegionId(null); navigate(`/destination/${region._id}`); },
                                hasChildren,
                                isOpen,
                                children: (
                                    <AnimatePresence>
                                        {(isOpen && hasChildren) && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10, rotate: -2 }}
                                                animate={{ opacity: 1, y: 0, rotate: 0 }}
                                                exit={{ opacity: 0, y: 6 }}
                                                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                                style={{ transformOrigin: 'top center' }}
                                                className="nav-ticket absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2 min-w-[230px] z-50"
                                            >
                                                <div className="flex items-center justify-between px-4 pt-3 pb-2 font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[#A34828]">
                                                    <span>Biniş kartı · {region.name}</span>
                                                    <Plane size={11} aria-hidden="true" />
                                                </div>
                                                <div className="border-t border-dashed border-[#1A1918]/25 mx-3" />
                                                <div className="p-2">
                                                    {kids.map((child, ci) => (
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
                            });
                        })}
                        {pillItem('all', 'Tüm Rotalar', { to: '/destinations' })}
                        {pillItem('about', 'Hakkımda', { to: '/about' })}
                        {pillItem('contact', 'İletişim', { to: '/contact' })}

                        <button
                            onClick={() => setIsSearchOpen(v => !v)}
                            onMouseEnter={() => setHoverKey(null)}
                            className={`ml-0.5 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isSearchOpen ? 'bg-[#1A1918] text-[#FBF9F5]' : 'bg-[#1A1918]/[0.06] text-[#1A1918] hover:bg-[#1A1918] hover:text-[#FBF9F5]'}`}
                            aria-label={isSearchOpen ? 'Aramayı kapat' : 'Yazılarda ara'}
                            aria-expanded={isSearchOpen}
                        >
                            {isSearchOpen ? <X size={14} /> : <Search size={14} />}
                        </button>
                    </nav>
                </div>
            </header>
            {/* Masaüstünde logo ve kapsül sayfanın üstünde yüzer; içerik için yer aç */}
            <div className="hidden lg:block h-[70px]" aria-hidden="true" />

            {mobileHeader()}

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
                        className="fixed inset-0 z-[9999] lg:hidden flex flex-col paper-grain"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menü"
                    >
                        <div className="px-4 h-[72px] border-b border-[#1A1918]/15 flex items-center justify-between">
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
