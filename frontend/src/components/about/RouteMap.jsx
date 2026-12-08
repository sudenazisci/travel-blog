import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useNavigate } from 'react-router-dom';

const pinIcon = (index) => L.divIcon({
    className: 'route-pin-wrap',
    html: `<span class="route-pin pin-drop" style="--pin-delay:${Math.min(index * 0.08, 2.2).toFixed(2)}s"><span class="pin-ring"></span></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
});

// Eski bir haritanın üstüne kurşun kalemle çizilmiş rota: batıdan doğuya duraklar.
const RouteMap = ({ destinations }) => {
    const navigate = useNavigate();
    const wrapRef = useRef(null);
    const [ready, setReady] = useState(false);

    const stops = useMemo(
        () => (destinations || [])
            .filter((d) => d && !d.isRegion && Number.isFinite(d.lat) && Number.isFinite(d.lng) && (d.lat !== 0 || d.lng !== 0))
            .sort((a, b) => a.lng - b.lng),
        [destinations]
    );

    useEffect(() => {
        const el = wrapRef.current;
        if (!el || ready) return undefined;
        if (typeof IntersectionObserver === 'undefined') { setReady(true); return undefined; }
        const io = new IntersectionObserver((entries) => {
            if (entries.some((e) => e.isIntersecting)) { setReady(true); io.disconnect(); }
        }, { threshold: 0.3 });
        io.observe(el);
        return () => io.disconnect();
    }, [ready, stops.length]);

    if (stops.length === 0) return null;

    const line = stops.map((d) => [d.lat, d.lng]);

    return (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 md:py-20 border-b border-[#1A1918]/15">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                <div className="lg:col-span-4 space-y-4">
                    <span className="font-mono text-[10px] font-bold text-[#A34828] uppercase tracking-[0.25em] block">
                        ROTA DEFTERİ
                    </span>
                    <h2 className="font-serif text-2xl sm:text-4xl text-[#1A1918] font-normal">
                        Haritada bıraktığım izler
                    </h2>
                    <p className="font-sans text-sm sm:text-base text-[#4A4744] font-light leading-relaxed">
                        Batıdan doğuya, yazdığım her durak bu çizginin üstünde. Bir noktaya dokunup o yerin rehberini açabilirsin.
                    </p>
                    <ol className="hidden lg:block pt-2 max-h-[260px] overflow-y-auto pr-2 font-mono text-[10px] uppercase tracking-widest text-[#4A4744] divide-y divide-dashed divide-[#1A1918]/15">
                        {stops.map((d, i) => (
                            <li key={d._id}>
                                <button
                                    type="button"
                                    onClick={() => navigate(`/destination/${d._id}`)}
                                    className="w-full flex items-center gap-3 py-1.5 text-left hover:text-[#A34828] transition-colors cursor-pointer"
                                >
                                    <span className="text-[#A34828] w-5">{String(i + 1).padStart(2, '0')}</span>
                                    <span>{d.name}</span>
                                </button>
                            </li>
                        ))}
                    </ol>
                </div>

                <div className="lg:col-span-8">
                    <div ref={wrapRef} className={`route-map relative border border-[#1A1918]/15 bg-[#F4F0E8] p-2 sm:p-3 ${ready ? 'pins-ready' : ''}`}>
                        <div className="relative h-[300px] sm:h-[420px] overflow-hidden">
                            <MapContainer
                                center={[30, 20]}
                                zoom={2}
                                minZoom={1}
                                maxZoom={8}
                                scrollWheelZoom={false}
                                zoomControl={false}
                                attributionControl={false}
                                worldCopyJump={false}
                                maxBounds={[[-85, -200], [85, 200]]}
                                className="w-full h-full z-0 bg-[#EDE6D6]"
                            >
                                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                {ready && (
                                    <Polyline
                                        positions={line}
                                        pathOptions={{ color: '#A34828', weight: 1.6, opacity: 0.8, dashArray: '2 7', lineCap: 'round', className: 'route-line' }}
                                    />
                                )}
                                {stops.map((d, i) => (
                                    <Marker
                                        key={d._id}
                                        position={[d.lat, d.lng]}
                                        icon={pinIcon(i)}
                                        eventHandlers={{ click: () => navigate(`/destination/${d._id}`) }}
                                    >
                                        <Tooltip direction="top" offset={[0, -8]} className="route-tooltip">{d.name}</Tooltip>
                                    </Marker>
                                ))}
                            </MapContainer>
                            <span className="absolute top-3 left-3 z-[500] pointer-events-none font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#A34828] bg-[#FBF9F5]/90 px-2.5 py-0.5 border border-[#1A1918]/15">
                                {stops.length} DURAK
                            </span>
                            <svg className="absolute bottom-3 right-3 z-[500] pointer-events-none w-12 h-12 text-[#1A1918]/60" viewBox="0 0 48 48" aria-hidden="true">
                                <circle cx="24" cy="24" r="20" fill="#FBF9F5" fillOpacity="0.85" stroke="currentColor" strokeWidth="0.8" />
                                <path d="M24 12 L27 24 L24 38 L21 24 Z" fill="none" stroke="currentColor" strokeWidth="0.8" />
                                <path d="M24 12 L27 24 L21 24 Z" fill="#A34828" />
                                <text x="24" y="10.5" textAnchor="middle" fontSize="5" fill="currentColor" fontFamily="serif">K</text>
                            </svg>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default RouteMap;
