import { useState, useEffect } from 'react';
import { 
  Zap, 
  ArrowRight, 
  ShieldCheck, 
  Clock, 
  Phone, 
  MapPin, 
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { motion } from 'motion/react';

export function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-lg border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" fill="currentColor" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900">PLTD Immanuel</span>
              <p className="text-[10px] font-bold text-accent uppercase tracking-widest">Powering Life</p>
            </div>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-semibold text-slate-600 hover:text-primary">Layanan</a>
            <a href="#tariffs" className="text-sm font-semibold text-slate-600 hover:text-primary">Tarif</a>
            <a href="#contact" className="text-sm font-semibold text-slate-600 hover:text-primary">Kontak</a>
            <button 
              onClick={() => window.location.hash = '#/login'}
              className="px-6 py-2.5 bg-primary text-white rounded-full text-sm font-bold hover:shadow-lg transition-all"
            >
              Masuk
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2">
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-accent/10 rounded-full mb-8"
          >
            <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
            <span className="text-xs font-bold text-accent uppercase tracking-wider">Layanan Listrik Mandiri Modern</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold text-slate-900 tracking-tight mb-6 leading-[1.1]"
          >
            Energi Terpercaya untuk <br className="hidden md:block" /> 
            <span className="text-accent">Masa Depan Anda.</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-slate-500 max-w-2xl mx-auto mb-10"
          >
            PLTD Immanuel hadir dengan sistem manajemen digital modern untuk memudahkan akses, pembayaran, dan monitoring penggunaan listrik Anda.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button 
              onClick={() => window.location.hash = '#/login'}
              className="w-full sm:w-auto px-8 py-4 bg-primary text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-2 hover:shadow-xl hover:-translate-y-1 transition-all"
            >
              Mulai Sekarang <ArrowRight className="w-5 h-5" />
            </button>
            <a 
              href="#contact"
              className="w-full sm:w-auto px-8 py-4 bg-slate-50 text-slate-900 rounded-2xl font-bold text-lg hover:bg-slate-100 transition-all"
            >
              Hubungi Kami
            </a>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-slate-50 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: ShieldCheck, title: "Aman & Transparan", desc: "Setiap transaksi tercatat otomatis dalam sistem digital kami." },
              { icon: Clock, title: "Layanan 24/7", desc: "Tim teknis kami siap siaga membantu kendala kelistrikan Anda kapan saja." },
              { icon: Zap, title: "Tarif Kompetitif", desc: "Pilihan paket yang fleksibel sesuai dengan kebutuhan daya rumah tangga Anda." }
            ].map((f, i) => (
              <div key={i} className="p-8 bg-white rounded-3xl border border-slate-100 hover:shadow-xl transition-all">
                <div className="w-14 h-14 bg-accent/10 rounded-2xl flex items-center justify-center mb-6">
                  <f.icon className="w-8 h-8 text-accent" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                <p className="text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats/Info */}
      <section id="tariffs" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-primary rounded-[40px] p-10 md:p-20 text-white relative overflow-hidden">
            <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-4xl font-bold mb-6">Jangkauan Layanan Kami</h2>
                <p className="text-slate-300 text-lg mb-8">Kami melayani berbagai jalur di wilayah operasional kami dengan sistem penagihan kolektif yang efisien.</p>
                <div className="space-y-4">
                  {['Hulu', 'Tengah', 'Hilir', 'Lipat Gunting', 'Sembatang'].map(path => (
                    <div key={path} className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center">
                        <ChevronRight className="w-4 h-4 text-white" />
                      </div>
                      <span className="font-semibold">{path}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Paket A", price: "6.000" },
                  { label: "Paket B", price: "7.000" },
                  { label: "Paket C", price: "8.000" },
                  { label: "Paket D", price: "9.000" }
                ].map(p => (
                  <div key={p.label} className="p-6 bg-white/10 backdrop-blur-md rounded-3xl border border-white/10">
                    <p className="text-sm font-bold text-accent uppercase tracking-widest mb-1">{p.label}</p>
                    <p className="text-2xl font-bold">Rp {p.price}</p>
                    <p className="text-[10px] text-slate-400 mt-1">per kWh / Bulan</p>
                  </div>
                ))}
              </div>
            </div>
            {/* Decorative circles */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-accent/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-accent/20 rounded-full blur-3xl" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="py-20 bg-white border-t border-slate-100 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <Zap className="w-8 h-8 text-primary" fill="currentColor" />
              <span className="text-2xl font-bold tracking-tight text-slate-900">PLTD Immanuel</span>
            </div>
            <p className="text-slate-500 max-w-sm mb-8">Solusi energi mandiri terpercaya untuk masyarakat. Dikelola secara profesional dengan sistem digital modern.</p>
            <div className="flex gap-4">
              <button className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center hover:bg-accent hover:text-white transition-all">
                <Phone className="w-5 h-5" />
              </button>
              <button className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center hover:bg-accent hover:text-white transition-all">
                <MapPin className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-6">Perusahaan</h4>
            <ul className="space-y-4 text-slate-500 font-medium">
              <li><a href="#" className="hover:text-primary">Tentang Kami</a></li>
              <li><a href="#" className="hover:text-primary">Karir</a></li>
              <li><a href="#" className="hover:text-primary">Kebijakan Privasi</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-6">Bantuan</h4>
            <ul className="space-y-4 text-slate-500 font-medium">
              <li><a href="#" className="hover:text-primary">Pusat Bantuan</a></li>
              <li><a href="#" className="hover:text-primary">Syarat & Ketentuan</a></li>
              <li><a href="#" className="hover:text-primary">Kontak Kami</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-slate-100 text-center text-slate-400 text-sm font-medium">
          &copy; 2026 PLTD Immanuel. All rights reserved. Owned by EGGY STWN.
        </div>
      </footer>
    </div>
  );
}
