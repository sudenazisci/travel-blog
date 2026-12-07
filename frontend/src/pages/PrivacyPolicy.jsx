import React from 'react';
import SEO from '../components/SEO';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Shield, Lock, Eye, CheckCircle, Globe, FileText, ArrowUpRight, Plane, Cloud } from 'lucide-react';
import { motion } from 'motion/react';

const PrivacyPolicy = () => {
    return (
        <div className="min-h-screen bg-slate-50 font-sans text-gray-700 overflow-hidden relative selection:bg-blue-100">
            <SEO path="/privacy-policy" title="Gizlilik Politikası" description="Ceylan.m.e gizlilik politikası: Google Analytics, Google AdSense, çerezler ve KVKK kapsamındaki haklarınız." />
            <Navbar />

            {/* Dynamic Background - Travel Theme: Sky & Ocean */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-200 via-emerald-50 to-white opacity-90" />

                {/* Floating Blobs (Clouds) */}
                <motion.div
                    animate={{ x: [0, 50, 0], y: [0, 10, 0] }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                    className="absolute top-[10%] left-[10%] text-white/40"
                >
                    <Cloud size={180} fill="white" />
                </motion.div>
                <motion.div
                    animate={{ x: [0, -40, 0], y: [0, 20, 0] }}
                    transition={{ duration: 30, repeat: Infinity, ease: "linear", delay: 2 }}
                    className="absolute top-[20%] right-[15%] text-white/30"
                >
                    <Cloud size={120} fill="white" />
                </motion.div>

                {/* Travel Icons */}
                <motion.div
                    animate={{ x: [-100, 1200], y: [50, -50], rotate: [0, 10] }}
                    transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                    className="absolute top-[15%] left-[-10%] text-sky-900/10"
                >
                    <Plane size={140} />
                </motion.div>

                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 100, repeat: Infinity, ease: "linear" }}
                    className="absolute bottom-[-10%] right-[-5%] text-emerald-900/5"
                >
                    <Globe size={400} strokeWidth={0.5} />
                </motion.div>

                {/* Abstract Colors */}
                <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-[20%] left-[20%] w-[500px] h-[500px] bg-emerald-200/30 rounded-full blur-[120px] mix-blend-multiply"
                />

                {/* Grid Pattern Overlay */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-soft-light"></div>
            </div>

            {/* Hero Section */}
            <div className="pt-32 pb-16 px-4 text-center relative z-10">
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", duration: 0.8 }}
                    className="inline-flex items-center justify-center p-4 bg-white/80 backdrop-blur-md shadow-xl shadow-blue-900/5 rounded-2xl mb-8 border border-white/60 ring-1 ring-blue-50"
                >
                    <Shield size={32} className="text-blue-600 drop-shadow-sm" strokeWidth={1.5} />
                </motion.div>
                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="text-3xl md:text-4xl font-serif font-black text-slate-800 mb-6 tracking-tight"
                >
                    Gizlilik Politikası
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    className="max-w-xl mx-auto text-sm md:text-sm text-slate-500 leading-relaxed font-normal"
                >
                    Web sitemizi ziyaret ettiğinizde verilerinizin nasıl işlendiği ve
                    <span className="text-blue-600 font-semibold mx-1">Google reklamları</span>
                    hakkında yasal bilgilendirme.
                </motion.p>
            </div>

            <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 relative z-10">
                <div className="bg-white/90 backdrop-blur-xl p-8 md:p-12 rounded-3xl border border-white/60 shadow-xl shadow-slate-200/50">
                    
                    <section className="mb-8">
                        <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-4">
                            <em>Son güncelleme: 4 Aralık 2026</em>
                        </p>
                        <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-4 font-serif border-b border-slate-100 pb-3 flex items-center gap-2">
                            <span className="text-blue-500">1.</span> Veri Sorumlusu
                        </h2>
                        <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-4">
                            Bu gizlilik politikası, ceylanme.com adresinde yayınlanan Ceylan.m.e seyahat bloğunu ziyaret ettiğinizde kişisel verilerinizin nasıl işlendiğini 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ve Avrupa Birliği Genel Veri Koruma Tüzüğü (GDPR) çerçevesinde açıklar. Veri sorumlusu Ceylan.m.e site sahibidir. Gizlilikle ilgili her türlü soru ve talebiniz için <a href="mailto:ceylan.me@outlook.com" className="text-blue-600 hover:text-blue-800 font-medium underline underline-offset-2">ceylan.me@outlook.com</a> adresine yazabilirsiniz.
                        </p>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-4 font-serif border-b border-slate-100 pb-3 flex items-center gap-2">
                            <span className="text-blue-500">2.</span> Hangi Verileri Topluyoruz?
                        </h2>
                        <ul className="list-disc pl-5 md:pl-6 text-slate-600 text-sm md:text-base space-y-3 mb-4">
                            <li><strong>Sunucu kayıtları:</strong> Siteyi ziyaret ettiğinizde barındırma altyapımız teknik olarak IP adresinizi, tarayıcı türünüzü, ziyaret edilen sayfayı ve tarih/saat bilgisini kısa süreliğine kaydeder. Bu kayıtlar güvenlik ve hata takibi için kullanılır.</li>
                            <li><strong>Site içi ziyaret istatistikleri:</strong> Hangi yazıların okunduğunu görmek için tarayıcınızda rastgele oluşturulmuş bir ziyaretçi numarası saklanır; sayfa görüntülemeleri ve sitede geçirilen süre bu numarayla sayılır. Adınız, e-postanız veya IP adresiniz bu istatistiklerde tutulmaz.</li>
                            <li><strong>Google Analytics (yalnızca izin verirseniz):</strong> Ziyaret sayısı, trafik kaynakları, cihaz türü, yaklaşık konum (ülke/şehir) ve sayfalarda geçirilen süre gibi bilgiler toplu olarak analiz edilir.</li>
                            <li><strong>Reklam verileri (Google AdSense):</strong> Reklam gösterimi sırasında Google, cihaz ve tarayıcı bilgilerinizi işler. Reklam çerezlerine izin verirseniz bu bilgiler ilgi alanlarınıza göre reklam göstermek için de kullanılabilir.</li>
                            <li><strong>Bize yazdığınızda:</strong> E-posta ile iletişime geçerseniz adınız, e-posta adresiniz ve mesajınız yalnızca size cevap vermek için kullanılır.</li>
                        </ul>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-4 font-serif border-b border-slate-100 pb-3 flex items-center gap-2">
                            <span className="text-blue-500">3.</span> Çerezler ve Onayınız
                        </h2>
                        <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-4">
                            Sitemize ilk girişinizde çıkan çerez bandından analiz ve reklam çerezlerine izin verip vermeyeceğinizi seçersiniz. İzin vermediğiniz sürece Google Analytics ve reklam çerezleri cihazınıza yazılmaz; bunun için Google İzin Modu (Consent Mode v2) kullanılır. Seçiminizi istediğiniz zaman sayfanın altındaki <strong>Çerez Tercihleri</strong> bağlantısından değiştirebilirsiniz.
                        </p>
                        <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-4">
                            Zorunlu çerezler ve tarayıcı depolama alanı yalnızca sitenin çalışması ve çerez tercihinizin hatırlanması için kullanılır. Ayrıntılar için <a href="/cookie-policy" className="text-blue-600 hover:text-blue-800 font-medium underline underline-offset-2">Çerez Politikası</a> sayfasına bakabilirsiniz.
                        </p>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-4 font-serif border-b border-slate-100 pb-3 flex items-center gap-2">
                            <span className="text-blue-500">4.</span> Google Analytics
                        </h2>
                        <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-4">
                            Sitemizin nasıl kullanıldığını anlamak için Google Ireland Ltd. tarafından sunulan Google Analytics 4 hizmetini kullanırız. Google Analytics 4 IP adreslerini saklamaz. Toplanan veriler Google sunucularında, yurt dışında işlenebilir. Ayrıntılar için <a href="https://policies.google.com/privacy?hl=tr" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 font-medium underline underline-offset-2">Google Gizlilik Politikası</a> ve <a href="https://policies.google.com/technologies/partner-sites?hl=tr" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 font-medium underline underline-offset-2">Google iş ortağı sitelerindeki veri kullanımı</a> sayfalarına bakabilirsiniz. Google Analytics'i tüm sitelerde engellemek isterseniz <a href="https://tools.google.com/dlpage/gaoptout?hl=tr" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 font-medium underline underline-offset-2">Google Analytics devre dışı bırakma eklentisini</a> kurabilirsiniz.
                        </p>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-4 font-serif border-b border-slate-100 pb-3 flex items-center gap-2">
                            <span className="text-blue-500">5.</span> Google AdSense ve Reklam Çerezleri
                        </h2>
                        <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-4">
                            Sitemizde Google AdSense aracılığıyla reklam yayınlanır.
                        </p>
                        <ul className="list-disc pl-5 md:pl-6 text-slate-600 text-sm md:text-base space-y-3 mb-4">
                            <li>Google dahil üçüncü taraf tedarikçiler, sitemize veya diğer sitelere yaptığınız önceki ziyaretlere dayalı reklam göstermek için çerez kullanır.</li>
                            <li>Google'ın reklam çerezlerini kullanması, Google'ın ve iş ortaklarının sizin sitemize ve/veya internetteki diğer sitelere yaptığınız ziyaretlere dayalı reklamlar sunmasını sağlar.</li>
                            <li>Reklam çerezlerine izin vermezseniz, size kişiselleştirilmemiş (sınırlı) reklamlar gösterilir.</li>
                            <li>Kişiselleştirilmiş reklamları <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 font-medium underline underline-offset-2">Google Reklam Ayarları</a> sayfasından kapatabilir, diğer reklam şirketlerinin çerezlerini <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 font-medium underline underline-offset-2">www.aboutads.info</a> adresinden yönetebilirsiniz.</li>
                            <li>Google'ın reklamlarda verileri nasıl kullandığı hakkında bilgi: <a href="https://policies.google.com/technologies/ads?hl=tr" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 font-medium underline underline-offset-2">Google Reklamcılık Politikası</a>.</li>
                        </ul>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-4 font-serif border-b border-slate-100 pb-3 flex items-center gap-2">
                            <span className="text-blue-500">6.</span> Verilerin İşlenme Amacı ve Hukuki Sebebi
                        </h2>
                        <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-4">
                            Sunucu kayıtları ve site içi istatistikler, sitenin güvenli ve düzgün çalışması ile içeriklerin geliştirilmesi amacıyla meşru menfaatimize dayanarak (KVKK md. 5/2-f, GDPR md. 6/1-f) işlenir. Google Analytics ve reklam çerezleri ise yalnızca açık rızanıza dayanarak (KVKK md. 5/1, GDPR md. 6/1-a) kullanılır; rızanızı dilediğiniz an geri alabilirsiniz.
                        </p>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-4 font-serif border-b border-slate-100 pb-3 flex items-center gap-2">
                            <span className="text-blue-500">7.</span> Saklama Süresi ve Yurt Dışına Aktarım
                        </h2>
                        <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-4">
                            Google Analytics verileri 14 ay sonra otomatik olarak silinir. Çerez tercihiniz siz silene kadar tarayıcınızda saklanır. Google Analytics ve AdSense kullanımı nedeniyle veriler Google'ın yurt dışındaki sunucularına aktarılabilir; bu aktarım, çerez bandında verdiğiniz açık rızaya ve Google'ın standart sözleşme hükümlerine dayanır.
                        </p>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-4 font-serif border-b border-slate-100 pb-3 flex items-center gap-2">
                            <span className="text-blue-500">8.</span> Haklarınız
                        </h2>
                        <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-4">
                            KVKK'nın 11. maddesi ve GDPR kapsamında; verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, işlenme amacını öğrenme, aktarıldığı kişileri bilme, eksik veya yanlış verilerin düzeltilmesini, silinmesini ya da yok edilmesini isteme, işlemeye itiraz etme ve zarara uğramanız halinde tazminat talep etme haklarına sahipsiniz.
                        </p>
                        <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-4">
                            Bu haklarınızı kullanmak için <a href="mailto:ceylan.me@outlook.com" className="text-blue-600 hover:text-blue-800 font-medium underline underline-offset-2">ceylan.me@outlook.com</a> adresine yazabilirsiniz. Talebiniz en geç 30 gün içinde ücretsiz olarak cevaplanır. Cevabımızı yeterli bulmazsanız Kişisel Verileri Koruma Kurumu'na başvurabilirsiniz.
                        </p>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-4 font-serif border-b border-slate-100 pb-3 flex items-center gap-2">
                            <span className="text-blue-500">9.</span> Üçüncü Taraf Bağlantıları
                        </h2>
                        <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-4">
                            Yazılarımızda başka sitelere bağlantılar bulunabilir. Bu sitelerin gizlilik uygulamalarından sorumlu değiliz; ziyaret ettiğiniz sitelerin kendi gizlilik politikalarını incelemenizi öneririz.
                        </p>
                    </section>

                    <section className="">
                        <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-4 font-serif border-b border-slate-100 pb-3 flex items-center gap-2">
                            <span className="text-blue-500">10.</span> Değişiklikler
                        </h2>
                        <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-4">
                            Bu politikayı zaman zaman güncelleyebiliriz. Güncel metin her zaman bu sayfada yayınlanır ve en üstteki tarih değiştirilir.
                        </p>
                    </section>
                </div>

                <div className="mt-12 text-center text-xs text-slate-400 font-medium flex items-center justify-center gap-2">
                    <CheckCircle size={14} className="text-green-500" />
                    KVKK ve GDPR kapsamında hazırlanmıştır
                </div>
            </main>
            <div className="relative z-10">
                <Footer />
            </div>
        </div>
    );
};

export default PrivacyPolicy;
