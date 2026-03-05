import { useState, useEffect } from 'react';
import { 
  Users, 
  Receipt, 
  Wallet, 
  TrendingUp, 
  ChevronRight, 
  ArrowUpRight,
  Package,
  FileText,
  Settings,
  Map,
  Printer,
  Zap,
  Clock,
  CheckCircle2,
  CreditCard,
  History,
  UserCircle,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MobileLayout } from '../components/MobileLayout';
import { AIAssistant } from '../components/AIAssistant';

export function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    customers: 0,
    pendingBills: 0,
    revenue: 0,
    collectors: 0,
    paidBills: 0,
    unpaidBills: 0
  });
  const [settings, setSettings] = useState<any>({});

  useEffect(() => {
    const params = user?.role === 'collector' ? `?collector_id=${user.id}` : '';
    fetch(`/api/dashboard/stats${params}`)
      .then(res => res.json())
      .then(data => setStats(data));
    
    fetch('/api/settings').then(res => res.json()).then(setSettings);
  }, [user]);

  const adminMenu = [
    { id: 'master', icon: Users, label: 'Kelola Pelanggan', color: 'bg-blue-500', desc: 'Pelanggan, Jalur, Tarif' },
    { id: 'operators', icon: ShieldCheck, label: 'Kelola Operator', color: 'bg-slate-800', desc: 'Admin & Kolektor' },
    { id: 'billing', icon: Receipt, label: 'Tagihan Bulanan', color: 'bg-emerald-500', desc: 'Generate & Kelola' },
    { id: 'reports', icon: FileText, label: 'Laporan & Transaksi', color: 'bg-purple-500', desc: 'Rekap & Pembayaran' },
    { id: 'management', icon: Printer, label: 'Management Cetak', color: 'bg-orange-500', desc: 'F4/A4 Documents' },
    { id: 'studio', icon: Settings, label: 'Template Studio', color: 'bg-slate-400', desc: 'Desain Struk/Invoice' },
  ];

  const collectorMenu = [
    { id: 'master', icon: Users, label: 'Pelanggan Saya', color: 'bg-blue-500', desc: 'Wilayah Anda' },
    { id: 'reports', icon: Clock, label: 'Tagihan Berjalan', color: 'bg-orange-500', desc: 'Bulan Ini' },
    { id: 'reports', icon: Wallet, label: 'Input Pembayaran', color: 'bg-emerald-500', desc: 'Terima Bayar' },
    { id: 'management', icon: Printer, label: 'Cetak Slip Thermal', color: 'bg-slate-700', desc: 'Print Struk' },
    { id: 'reports', icon: History, label: 'Riwayat Penagihan', color: 'bg-purple-500', desc: 'Data Penagihan' },
    { id: 'settings', icon: UserCircle, label: 'Profil Saya', color: 'bg-slate-400', desc: 'Data Diri' },
  ];

  const menuItems = user?.role === 'admin' ? adminMenu : collectorMenu;

  return (
    <MobileLayout title="Beranda" activeTab="dashboard">
      {/* Welcome Card */}
      <div className="bg-primary rounded-[40px] p-8 text-white mb-8 relative overflow-hidden shadow-2xl shadow-primary/20">
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center overflow-hidden">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <UserCircle className="w-10 h-10 text-white/40" />
              )}
            </div>
            <div>
              <p className="text-white/60 font-bold text-[10px] uppercase tracking-[0.2em] mb-1">Selamat Datang,</p>
              <h2 className="text-2xl font-black tracking-tight">{user?.name}</h2>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-3xl p-4">
              <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider mb-1">
                {user?.role === 'collector' ? 'Pelanggan Saya' : 'Total Pelanggan'}
              </p>
              <p className="text-2xl font-black">{stats.customers}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-3xl p-4">
              <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider mb-1">
                {user?.role === 'collector' ? 'Total Setoran' : 'Total Pendapatan'}
              </p>
              <p className="text-2xl font-black">Rp {stats.revenue.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-accent/20 rounded-full blur-[80px]" />
        <div className="absolute -left-12 -bottom-12 w-48 h-48 bg-blue-400/20 rounded-full blur-[60px]" />
      </div>

      {/* Stats for Collector */}
      {user?.role === 'collector' && (
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-[32px] flex items-center gap-4">
            <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Lunas</p>
              <p className="text-lg font-black text-emerald-900">{stats.paidBills}</p>
            </div>
          </div>
          <div className="bg-orange-50 border border-orange-100 p-5 rounded-[32px] flex items-center gap-4">
            <div className="w-10 h-10 bg-orange-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-orange-200">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-orange-600 uppercase tracking-wider">Belum Bayar</p>
              <p className="text-lg font-black text-orange-900">{stats.unpaidBills}</p>
            </div>
          </div>
        </div>
      )}

      {/* AI Assistant */}
      {user?.role === 'admin' && <AIAssistant stats={stats} />}

      {/* Menu Grid */}
      <div className="flex items-center justify-between mb-6 px-1">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Menu {user?.role === 'admin' ? 'Administrator' : 'Kolektor'}</h3>
        <div className="h-px flex-1 bg-slate-100 ml-4" />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => window.location.hash = `#/${item.id}`}
              className="bg-white p-6 rounded-[40px] border border-slate-100 shadow-sm flex flex-col items-start gap-4 hover:shadow-xl hover:-translate-y-1 transition-all active:scale-95 group"
            >
              <div className={`w-14 h-14 ${item.color} rounded-[20px] flex items-center justify-center text-white shadow-lg group-hover:rotate-6 transition-transform`}>
                <Icon className="w-7 h-7" />
              </div>
              <div className="w-full">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-black text-slate-900 leading-tight">{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-primary transition-colors" />
                </div>
                {item.desc && <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{item.desc}</p>}
              </div>
            </button>
          );
        })}
      </div>

      {/* Business Info */}
      <div className="mt-12 bg-slate-900 rounded-[40px] p-8 text-white relative overflow-hidden shadow-2xl">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10">
              <Map className="w-5 h-5 text-accent" />
            </div>
            <h4 className="font-black text-lg tracking-tight">Informasi Usaha</h4>
          </div>
          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Nama Usaha</span>
              <span className="font-bold text-white">{settings.business_name || 'PLTD IMMANUEL'}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Alamat Operasional</span>
              <span className="text-sm font-medium text-white/80 leading-relaxed">
                {settings.business_address || 'RT.007 RW.003, Dusun Lipat Gunting, Desa Suak Burung.'}
              </span>
            </div>
          </div>
        </div>
        <div className="absolute right-0 bottom-0 opacity-10">
          <Zap className="w-48 h-48 -mr-12 -mb-12" />
        </div>
      </div>
    </MobileLayout>
  );
}
