import React, { useEffect, useState, useRef } from 'react';
import API_BASE from '../api';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ChevronDown, Instagram, Youtube, Plane, ArrowUpRight } from 'lucide-react';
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
                if (y < 120) setIsHidden(false);
                else if (y > lastY + 6) setIsHidden(true);
                else if (y < lastY - 6) setIsHidden(false);
                lastY = y;
                ticking = false;
            });
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Sayfa değişince mobil menüyü kapat
    useEffect(() => {
        setIsMobileMenuOpen(false);
        setOpenRegionId(null);
    }, [location.pathname]);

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
    const hideHeader = isHidden && !isMobileMenuOpen && !openRegionId;
    const closeMobile = () => setIsMobileMenuOpen(false);

    const navLinkClass = (active) => `nav-link font-sans text-[11px] font-bold uppercase tracking-wider transition-colors py-1 ${active ? 'is-active text-[#A34828]' : 'text-[#1A1918] hover:text-[#A34828]'}`;

    const mobileItem = (i) => ({
        initial: { opacity: 0, y: reduceMotion ? 0 : 18 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.08 + i * 0.045 },
    });

    return (
        <>
            <header className={`site-header sticky top-0 z-50 transition-[transform,background-color,box-shadow,padding] duration-300 ${hideHeader ? '-translate-y-full' : 'translate-y-0'} ${isScrolled
                    ? 'bg-[#FBF9F5]/90 backdrop-blur-md py-1.5 shadow-[0_8px_24px_-18px_rgba(26,25,24,0.45)]'
                    : 'bg-[#FBF9F5] py-3'
                }`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-12" ref={dropdownRef}>

                    {/* Logo */}
                    <Link to="/" className="flex items-center shrink-0 group min-h-[44px]" aria-label={siteTitle}>
                        <img
                            src="/logo.png"
                            alt={siteTitle}
                            className={`w-auto object-contain mix-blend-multiply transition-all duration-300 group-hover:-rotate-2 group-hover:scale-105 ${isScrolled ? 'h-7 sm:h-8' : 'h-8 sm:h-9'}`}
                        />
                    </Link>

                    {/* Bölgeler */}
                    <nav className="hidden lg:flex items-center space-x-5 shrink-0" aria-label="Bölgeler">
                        {regionMenuItems.map((region, idx) => {
                            if (!region._id) return null;
                            const children = getChildren(region._id);
                            const hasChildren = children.length > 0;
                            const isRegionActive = location.pathname.includes(region._id);
                            const isOpen = openRegionId === region._id;

                            return (
                                <div
                                    key={region._id || idx}
                                    className="relative py-2"
                                    onMouseEnter={() => setOpenRegionId(region._id)}
                                    onMouseLeave={() => setOpenRegionId(null)}
                                >
                                    <button
                                        onClick={() => {
                                            if (isOpen) setOpenRegionId(null);
                                            else setOpenRegionId(region._id);
                                            navigate(`/destination/${region._id}`);
                                        }}
                                        aria-expanded={hasChildren ? isOpen : undefined}
                                        className={`${navLinkClass(isRegionActive)} flex items-center gap-1 cursor-pointer`}
                                    >
                                        <span>{region.name}</span>
                                        {hasChildren && <ChevronDown size={11} className={`transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#A34828]' : ''}`} />}
                                    </button>

                                    {/* Şehir paneli */}
                                    <AnimatePresence>
                                        {(isOpen && hasChildren) && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                                                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                                                style={{ transformOrigin: 'top left' }}
                                                className="nav-dropdown absolute top-full left-0 min-w-[220px] bg-[#FBF9F5] border border-[#1A1918]/15 shadow-[0_24px_40px_-24px_rgba(26,25,24,0.55)] z-50 p-2"
                                            >
                                                <div className="flex items-center justify-between gap-2 font-sans text-[9px] font-bold text-[#A34828] uppercase tracking-[0.2em] px-2.5 pt-1 pb-2 mb-1 border-b border-dashed border-[#1A1918]/20">
                                                    <span>{region.name}</span>
                                                    <Plane size={11} aria-hidden="true" />
                                                </div>
                                                {children.map((child, ci) => (
                                                    <motion.div
                                                        key={child._id}
                                                        initial={{ opacity: 0, x: -6 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ duration: 0.2, delay: 0.03 * ci }}
                                                    >
                                                        <Link
                                                            to={`/destination/${child._id}`}
                                                            onClick={() => setOpenRegionId(null)}
                                                            className="group/city flex items-center justify-between px-2.5 py-1.5 font-sans text-[11px] font-semibold text-[#1A1918] hover:text-[#A34828] hover:bg-[#F4F0E8] transition-colors uppercase tracking-wider"
                                                        >
                                                            <span>{child.name}</span>
                                                            <span className="text-[#A34828] opacity-0 -translate-x-1 group-hover/city:opacity-100 group-hover/city:translate-x-0 transition-all">→</span>
                                                        </Link>
                                                    </motion.div>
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

                        <Link to="/destinations" className={navLinkClass(isActive('/destinations'))}>
                            TÜM ROTALAR
                        </Link>
                    </nav>

                    {/* Sağ bağlantılar */}
                    <div className="hidden lg:flex items-center space-x-4 shrink-0">
                        <Link to="/" className={navLinkClass(isActive('/'))}>ANA SAYFA</Link>
                        <Link to="/about" className={navLinkClass(isActive('/about'))}>HAKKIMDA</Link>
                        <Link to="/contact" className={navLinkClass(isActive('/contact') || isActive('/iletisim'))}>İLETİŞİM</Link>
                    </div>

                    {/* Mobil menü düğmesi (çizgiler X'e dönüşür) */}
                    <div className="lg:hidden flex items-center">
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className={`burger w-11 h-11 flex items-center justify-center text-[#1A1918] hover:text-[#A34828] transition-colors focus:outline-none touch-manipulation ${isMobileMenuOpen ? 'is-open' : ''}`}
                            aria-label={isMobileMenuOpen ? 'Menüyü Kapat' : 'Menüyü Aç'}
                            aria-expanded={isMobileMenuOpen}
                        >
                            <span className="burger-lines" aria-hidden="true"><span /><span /><span /></span>
                        </button>
                    </div>

                </div>
                {/* Alt çizgi: kesikli rota motifi */}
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
