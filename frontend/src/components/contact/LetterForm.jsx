import React, { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'motion/react';
import API_BASE from '../../api';

const todayStamp = () => new Date()
    .toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' })
    .toLocaleUpperCase('tr-TR');

const Postmark = ({ className = '' }) => (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="60" cy="60" r="42" fill="none" stroke="currentColor" strokeWidth="1" />
        <text x="60" y="50" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor" fontFamily="monospace" letterSpacing="2">YOLA</text>
        <text x="60" y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor" fontFamily="monospace" letterSpacing="2">ÇIKTI</text>
        <text x="60" y="80" textAnchor="middle" fontSize="7.5" fill="currentColor" fontFamily="monospace" letterSpacing="1">{todayStamp()}</text>
    </svg>
);

// Uçak postası zarfı içinde mektup kâğıdı; gönderince kâğıt zarfa girip uçar.
// Mesaj, sitenin hazır iletişim adresine (/api/contact) gider.
const LetterForm = () => {
    const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });
    const [status, setStatus] = useState('idle'); // idle | sending | sent | error
    const [error, setError] = useState('');

    const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

    const onSubmit = async (e) => {
        e.preventDefault();
        if (status === 'sending') return;
        setError('');
        if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
            setError('Mektubun gidebilmesi için adını, e-postanı ve birkaç satır yazman yeterli.');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            setError('E-posta adresini bir kontrol eder misin?');
            return;
        }
        setStatus('sending');
        // Botlar gizli alanı doldurur: gönderiyor gibi yapıp hiçbir şey yollamıyoruz.
        if (form.website) {
            setTimeout(() => setStatus('sent'), 1400);
            return;
        }
        try {
            await Promise.all([
                axios.post(`${API_BASE}/api/contact`, {
                    name: form.name.trim(),
                    email: form.email.trim(),
                    subject: 'Web sitesinden mektup',
                    message: form.message.trim(),
                }, { timeout: 45000 }),
                new Promise((r) => setTimeout(r, 1400)),
            ]);
            setStatus('sent');
            setForm({ name: '', email: '', message: '', website: '' });
        } catch (err) {
            setStatus('error');
            setError(err?.response?.data?.message || 'Mektup yola çıkamadı. Biraz sonra tekrar dener misin? Dilersen yukarıdaki e-posta adresine de yazabilirsin.');
        }
    };

    const sending = status === 'sending';

    return (
        <section aria-labelledby="letter-title" className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start pt-14 sm:pt-20 mt-14 sm:mt-20 border-t border-[#1A1918]/15">
            <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-28">
                <span className="font-mono text-[10px] font-bold text-[#A34828] uppercase tracking-[0.25em] block">
                    UÇAK POSTASI
                </span>
                <h2 id="letter-title" className="font-serif text-3xl sm:text-4xl text-[#1A1918] font-normal leading-tight">
                    Bana bir mektup yaz.
                </h2>
                <p className="font-sans text-sm sm:text-base text-[#2D2B29] leading-relaxed max-w-sm">
                    Bir rota sorusu, bir öneri ya da sadece bir merhaba. Kâğıda dök, mühürle, gerisini bana bırak.
                </p>
            </div>

            <div className="lg:col-span-8 relative">
                <AnimatePresence mode="wait">
                    {status === 'sent' ? (
                        <motion.div
                            key="sent"
                            className="airmail-envelope"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <div className="letter-paper text-center py-14 sm:py-16 space-y-4">
                                <motion.div
                                    initial={{ scale: 2, opacity: 0, rotate: -25 }}
                                    animate={{ scale: 1, opacity: 1, rotate: -12 }}
                                    transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.15 }}
                                    className="mx-auto w-28 h-28 text-[#A34828]"
                                >
                                    <Postmark className="w-full h-full" />
                                </motion.div>
                                <h3 className="font-serif text-2xl sm:text-3xl text-[#1A1918]">Mektubun yola çıktı.</h3>
                                <p className="font-serif italic text-[#4A4744]">Yazdığın için teşekkürler, okuyacağım.</p>
                                <button
                                    type="button"
                                    onClick={() => setStatus('idle')}
                                    className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1918] hover:text-[#A34828] transition-colors border-b border-current pb-0.5 cursor-pointer"
                                >
                                    Bir mektup daha yaz
                                </button>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.form
                            key="letter"
                            onSubmit={onSubmit}
                            noValidate
                            className="airmail-envelope"
                            initial={{ opacity: 0, y: 20 }}
                            animate={sending
                                ? { x: ['0%', '0%', '115%'], y: [0, 12, -60], rotate: [0, -1, 8], opacity: [1, 1, 0] }
                                : { opacity: 1, y: 0, x: '0%', rotate: 0 }}
                            exit={{ opacity: 0 }}
                            transition={sending ? { duration: 1.3, times: [0, 0.35, 1], ease: 'easeIn' } : { duration: 0.5 }}
                        >
                            <div className="letter-paper">
                                {/* Başlık: uçak postası etiketi, pul ve tarih */}
                                <div className="flex items-start justify-between gap-4 mb-6">
                                    <div className="space-y-2">
                                        <span className="inline-block font-mono text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-[#2F4A6B] border border-[#2F4A6B] px-2 py-1">
                                            PAR AVION · UÇAK POSTASI
                                        </span>
                                        <div className="font-mono text-[10px] uppercase tracking-widest text-[#78746D]">{todayStamp()}</div>
                                    </div>
                                    <div className="relative shrink-0">
                                        <div className="perforated-stamp w-[63px] h-[81px] sm:w-[81px] sm:h-[99px]">
                                            <span className="block w-full h-full bg-[#F4F0E8]"><img src="/logo-transparent.png" alt="" className="w-full h-full object-contain p-1" /></span>
                                        </div>
                                        <svg className="postmark absolute -left-10 top-6 w-[80px] h-[50px]" viewBox="0 0 110 70" aria-hidden="true">
                                            <circle cx="35" cy="35" r="27" fill="none" stroke="currentColor" strokeWidth="1.4" />
                                            <text x="35" y="38" textAnchor="middle" fontSize="8" fill="currentColor" fontFamily="monospace" letterSpacing="1">CEYLAN</text>
                                            <path d="M66 22 q6 -4 12 0 t12 0 t12 0 M66 32 q6 -4 12 0 t12 0 t12 0 M66 42 q6 -4 12 0 t12 0 t12 0" fill="none" stroke="currentColor" strokeWidth="1.2" />
                                        </svg>
                                    </div>
                                </div>

                                <p className="font-serif italic text-xl text-[#1A1918] mb-1">Sevgili Ceylan,</p>
                                <label htmlFor="letter-message" className="sr-only">Mektubun</label>
                                <textarea
                                    id="letter-message"
                                    className="letter-lines"
                                    rows={7}
                                    maxLength={4000}
                                    placeholder="Aklındakini yaz…"
                                    value={form.message}
                                    onChange={update('message')}
                                    disabled={sending}
                                />

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-8 mt-6">
                                    <label className="block">
                                        <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#A34828]">Sevgilerle,</span>
                                        <input className="letter-input" type="text" autoComplete="name" maxLength={120} placeholder="Adın" value={form.name} onChange={update('name')} disabled={sending} />
                                    </label>
                                    <label className="block">
                                        <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#A34828]">Dönüş adresi</span>
                                        <input className="letter-input" type="email" autoComplete="email" maxLength={200} placeholder="E-posta adresin" value={form.email} onChange={update('email')} disabled={sending} />
                                    </label>
                                </div>

                                {/* Botlar için gizli alan */}
                                <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={update('website')} className="hidden" aria-hidden="true" />

                                <div className="flex items-center justify-between gap-4 mt-8">
                                    <p className={`font-serif italic text-sm ${error ? 'text-[#A34828]' : 'text-[#78746D]'}`} role={error ? 'alert' : undefined}>
                                        {error || 'Mühre bastığında mektubun doğrudan bana ulaşır.'}
                                    </p>
                                    <button type="submit" className="wax-seal shrink-0" disabled={sending} aria-label="Mektubu mühürle ve gönder">
                                        <span className="relative font-mono text-[9px] font-bold uppercase tracking-[0.15em] leading-tight block">
                                            {sending ? 'Yolda…' : <>Mühürle<br />gönder</>}
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </motion.form>
                    )}
                </AnimatePresence>
            </div>
        </section>
    );
};

export default LetterForm;
