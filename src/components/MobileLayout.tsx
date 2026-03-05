import { motion, AnimatePresence } from 'motion/react';
import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Receipt, 
  Wallet, 
  FileText, 
  Settings, 
  LogOut,
  Map,
  Package,
  ChevronDown,
  User as UserIcon,
  Bell,
  Shield,
  Menu,
  Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  title: string;
  activeTab?: string;
}

export function MobileLayout({ children, title, activeTab }: LayoutProps) {
  const { user, logout } = useAuth();
  const [showProfilePopup, setShowProfilePopup] = useState(false);
  const [settings, setSettings] = useState<any>({});
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/settings').then(res => res.json()).then(setSettings);
    
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setShowProfilePopup(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Beranda', roles: ['admin', 'collector', 'customer'] },
    { id: 'master', icon: Users, label: 'Pelanggan', roles: ['admin'] },
    { id: 'operators', icon: Shield, label: 'Operator', roles: ['admin'] },
    { id: 'billing', icon: Receipt, label: 'Tagihan', roles: ['admin', 'collector'] },
    { id: 'reports', icon: FileText, label: 'Laporan', roles: ['admin', 'collector'] },
  ].filter(item => item.roles.includes(user?.role || ''));

  return (
    <div className="min-h-screen flex flex-col bg-surface pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 overflow-hidden">
            {settings.business_logo ? (
              <img src={settings.business_logo} alt="Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <Zap className="w-6 h-6 text-white" />
            )}
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900 tracking-tighter leading-none uppercase">
              {settings.business_name || 'PLTD IMMANUEL'}
            </h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Power System</p>
          </div>
        </div>

        <div className="relative" ref={popupRef}>
          <button 
            onClick={() => setShowProfilePopup(!showProfilePopup)}
            className="flex items-center gap-2 p-1 pr-3 bg-slate-50 rounded-full border border-slate-100 hover:bg-slate-100 transition-all"
          >
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border border-primary/20">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <UserIcon className="w-4 h-4 text-primary" />
              )}
            </div>
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${showProfilePopup ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {showProfilePopup && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-3 w-64 bg-white rounded-[32px] shadow-2xl border border-slate-100 overflow-hidden z-50"
              >
                <div className="p-6 bg-slate-50/50 border-b border-slate-100">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center overflow-hidden border border-slate-100">
                      {user?.avatar_url ? (
                        <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <UserIcon className="w-6 h-6 text-slate-300" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 leading-tight">{user?.name}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{user?.role}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => window.location.hash = '#/settings'}
                    className="w-full py-2.5 bg-white text-slate-600 rounded-xl text-xs font-bold border border-slate-100 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                  >
                    <UserIcon className="w-3.5 h-3.5" /> Lihat Profil
                  </button>
                </div>
                
                <div className="p-2">
                  <button 
                    onClick={() => { window.location.hash = '#/dashboard'; setShowProfilePopup(false); }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-2xl transition-all text-sm font-bold"
                  >
                    <Menu className="w-4 h-4 text-slate-400" /> Navigasi Menu
                  </button>
                  <button 
                    onClick={() => { window.location.hash = '#/settings'; setShowProfilePopup(false); }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-2xl transition-all text-sm font-bold"
                  >
                    <Settings className="w-4 h-4 text-slate-400" /> Pengaturan
                  </button>
                  <div className="h-px bg-slate-100 my-2 mx-4" />
                  <button 
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-2xl transition-all text-sm font-bold"
                  >
                    <LogOut className="w-4 h-4" /> Keluar Aplikasi
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-xl border-t border-slate-100 px-4 py-3 flex items-center justify-around shadow-[0_-4px_20px_-2px_rgba(0,0,0,0.05)]">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => window.location.hash = `#/${item.id}`}
              className={`flex flex-col items-center gap-1 transition-all ${
                isActive ? 'text-primary' : 'text-slate-400'
              }`}
            >
              <div className={`p-2 rounded-2xl transition-all ${isActive ? 'bg-primary/10' : ''}`}>
                <Icon className={`w-6 h-6 transition-transform ${isActive ? 'scale-110' : ''}`} />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
