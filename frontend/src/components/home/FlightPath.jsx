import React, { useEffect, useId, useRef } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { Plane } from 'lucide-react';

const VB_W = 1000;
const VB_H = 100;
const PATH = 'M 12 78 C 180 6, 330 96, 500 52 S 820 8, 988 40';

// Bölümler arasında kaydırdıkça çizilen kesikli uçuş rotası; ucunda küçük bir uçak ilerler.
const FlightPath = ({ from = '', to = '' }) => {
    const wrapRef = useRef(null);
    const pathRef = useRef(null);
    const planeRef = useRef(null);
    const maskId = `route-mask-${useId().replace(/:/g, '')}`;
    const reduce = useReducedMotion();

    const { scrollYProgress } = useScroll({ target: wrapRef, offset: ['start 0.95', 'end 0.45'] });
    const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });

    const placePlane = (p) => {
        const path = pathRef.current;
        const plane = planeRef.current;
        const wrap = wrapRef.current;
        if (!path || !plane || !wrap) return;
        const total = path.getTotalLength();
        const v = reduce ? 1 : Math.min(1, Math.max(0, p));
        const at = Math.max(0.5, v * total);
        const pt = path.getPointAtLength(at);
        const prev = path.getPointAtLength(Math.max(0, at - 2));
        const sx = wrap.clientWidth / VB_W;
        const sy = wrap.clientHeight / VB_H;
        const angle = Math.atan2((pt.y - prev.y) * sy, (pt.x - prev.x) * sx) * (180 / Math.PI);
        plane.style.left = `${(pt.x / VB_W) * 100}%`;
        plane.style.top = `${(pt.y / VB_H) * 100}%`;
        // lucide Plane simgesi 45° yukarı-sağa bakar
        plane.style.transform = `translate(-50%, -50%) rotate(${angle + 45}deg)`;
        plane.style.opacity = v > 0.01 ? '1' : '0';
    };

    useMotionValueEvent(progress, 'change', placePlane);
    useEffect(() => {
        placePlane(progress.get());
        const onResize = () => placePlane(progress.get());
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [reduce]);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-hidden="true">
            <div className="flex items-center justify-between font-sans text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.25em] text-[#78746D]">
                <span>{from}</span>
                <span className="text-[#A34828]">{to}</span>
            </div>
            <div ref={wrapRef} className="relative h-[56px] sm:h-[80px] my-1">
                <svg viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible">
                    <defs>
                        <mask id={maskId} maskUnits="userSpaceOnUse" x="-20" y="-20" width={VB_W + 40} height={VB_H + 40}>
                            <motion.path
                                d={PATH}
                                fill="none"
                                stroke="#fff"
                                strokeWidth="14"
                                style={{ pathLength: reduce ? 1 : progress }}
                            />
                        </mask>
                    </defs>
                    {/* Silik iz: rotanın tamamı */}
                    <path d={PATH} fill="none" stroke="#1A1918" strokeOpacity="0.08" strokeWidth="1.5" strokeDasharray="2 7" vectorEffect="non-scaling-stroke" />
                    {/* Çizilen kesikli rota */}
                    <path ref={pathRef} d={PATH} fill="none" stroke="#A34828" strokeWidth="1.75" strokeDasharray="7 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" mask={`url(#${maskId})`} />
                </svg>
                <span className="absolute left-[1.2%] top-[78%] -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-2 border-[#A34828] bg-[#FBF9F5]" />
                <span className="absolute left-[98.8%] top-[40%] -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#A34828] route-end-dot" />
                <span ref={planeRef} className="absolute w-7 h-7 flex items-center justify-center text-[#1A1918] opacity-0 transition-opacity duration-300 will-change-transform">
                    <Plane size={18} fill="#FBF9F5" strokeWidth={1.6} />
                </span>
            </div>
        </div>
    );
};

export default FlightPath;
