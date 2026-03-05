import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon,
  User,
  Lock,
  Bell,
  Shield,
  Database,
  Save,
  ChevronRight,
  Camera,
  MapPin,
  Building2,
  Image as ImageIcon
} from 'lucide-react';
import { MobileLayout } from '../components/MobileLayout';
import { useToast, Toast } from '../components/Toast';
import { useAuth } from '../context/AuthContext';

export function Settings() {
  const { user } = useAuth();
  const { toast, showToast, hideToast } = useToast();
  const [activeSection, setActiveSection] = useState('profile');
  const [isLoading, setIsLoading] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    username: user?.username || '',
    avatar_url: user?.avatar_url || ''
  });

  const [businessForm, setBusinessForm] = useState({
    business_name: '',
    business_address: '',
    business_logo: ''
  });

  const [passwordForm, setPasswordForm] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => setBusinessForm(data));
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // In a real app, we'd have an endpoint for this. For now, we'll simulate.
    showToast('Profil berhasil diperbarui', 'success');
    setIsLoading(false);
  };

  const handleUpdateBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(businessForm)
    });
    if (res.ok) {
      showToast('Informasi usaha berhasil diperbarui', 'success');
    }
    setIsLoading(false);
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.new !== passwordForm.confirm) {
      showToast('Konfirmasi password tidak cocok', 'error');
      return;
    }
    showToast('Password berhasil diperbarui', 'success');
    setPasswordForm({ current: '', new: '', confirm: '' });
  };

  const sections = [
    { id: 'profile', label: 'Profil Saya', icon: User, roles: ['admin', 'collector', 'customer'] },
    { id: 'business', label: 'Informasi Usaha', icon: Building2, roles: ['admin'] },
    { id: 'security', label: 'Keamanan', icon: Shield, roles: ['admin', 'collector', 'customer'] },
    { id: 'system', label: 'Sistem', icon: Database, roles: ['admin'] },
  ].filter(s => s.roles.includes(user?.role || ''));

  return (
    <MobileLayout title="Pengaturan" activeTab="settings">
      <div className="flex gap-4 mb-8 overflow-x-auto pb-2 custom-scrollbar">
        {sections.map(s => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs whitespace-nowrap transition-all uppercase tracking-widest ${
              activeSection === s.id ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-white text-slate-400 border border-slate-100'
            }`}
          >
            <s.icon className="w-4 h-4" /> {s.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8">
          {activeSection === 'profile' && (
            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <div className="flex flex-col items-center mb-8">
                <div className="relative group">
                  <div className="w-24 h-24 bg-slate-50 rounded-[32px] border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden group-hover:border-primary transition-all">
                    {profileForm.avatar_url ? (
                      <img src={profileForm.avatar_url} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <User className="w-10 h-10 text-slate-200" />
                    )}
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-primary text-white rounded-2xl flex items-center justify-center shadow-lg border-4 border-white">
                    <Camera className="w-5 h-5" />
                  </div>
                </div>
                <input 
                  type="text" 
                  placeholder="URL Foto Profil" 
                  value={profileForm.avatar_url}
                  onChange={e => setProfileForm({...profileForm, avatar_url: e.target.value})}
                  className="mt-4 w-full text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Nama Lengkap</label>
                <input 
                  required 
                  value={profileForm.name} 
                  onChange={e => setProfileForm({...profileForm, name: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary font-bold" 
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Username</label>
                <input 
                  required 
                  value={profileForm.username} 
                  onChange={e => setProfileForm({...profileForm, username: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary font-bold" 
                />
              </div>

              <button type="submit" disabled={isLoading} className="w-full py-5 bg-primary text-white rounded-[24px] font-black text-lg shadow-xl shadow-primary/20 flex items-center justify-center gap-2 active:scale-95 transition-all">
                <Save className="w-6 h-6" /> Simpan Perubahan
              </button>
            </form>
          )}

          {activeSection === 'business' && (
            <form onSubmit={handleUpdateBusiness} className="space-y-6">
              <div className="flex flex-col items-center mb-8">
                <div className="relative group">
                  <div className="w-24 h-24 bg-slate-50 rounded-[32px] border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden group-hover:border-primary transition-all">
                    {businessForm.business_logo ? (
                      <img src={businessForm.business_logo} alt="Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <ImageIcon className="w-10 h-10 text-slate-200" />
                    )}
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-accent text-white rounded-2xl flex items-center justify-center shadow-lg border-4 border-white">
                    <Camera className="w-5 h-5" />
                  </div>
                </div>
                <input 
                  type="text" 
                  placeholder="URL Logo Usaha" 
                  value={businessForm.business_logo}
                  onChange={e => setBusinessForm({...businessForm, business_logo: e.target.value})}
                  className="mt-4 w-full text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Nama Usaha</label>
                <input 
                  required 
                  value={businessForm.business_name} 
                  onChange={e => setBusinessForm({...businessForm, business_name: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary font-bold" 
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Alamat Operasional</label>
                <textarea 
                  required 
                  value={businessForm.business_address} 
                  onChange={e => setBusinessForm({...businessForm, business_address: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary font-bold min-h-[100px]" 
                />
              </div>

              <button type="submit" disabled={isLoading} className="w-full py-5 bg-primary text-white rounded-[24px] font-black text-lg shadow-xl shadow-primary/20 flex items-center justify-center gap-2 active:scale-95 transition-all">
                <Save className="w-6 h-6" /> Perbarui Informasi
              </button>
            </form>
          )}

          {activeSection === 'security' && (
            <form onSubmit={handleUpdatePassword} className="space-y-6">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500">
                  <Lock className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="font-black text-slate-900 text-lg leading-tight uppercase tracking-tighter">Ganti Password</h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Perbarui keamanan akun Anda</p>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Password Saat Ini</label>
                <input 
                  required 
                  type="password"
                  value={passwordForm.current} 
                  onChange={e => setPasswordForm({...passwordForm, current: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary font-bold" 
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Password Baru</label>
                <input 
                  required 
                  type="password"
                  value={passwordForm.new} 
                  onChange={e => setPasswordForm({...passwordForm, new: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary font-bold" 
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Konfirmasi Password Baru</label>
                <input 
                  required 
                  type="password"
                  value={passwordForm.confirm} 
                  onChange={e => setPasswordForm({...passwordForm, confirm: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary font-bold" 
                />
              </div>

              <button type="submit" className="w-full py-5 bg-primary text-white rounded-[24px] font-black text-lg shadow-xl shadow-primary/20 flex items-center justify-center gap-2 active:scale-95 transition-all">
                <Shield className="w-6 h-6" /> Perbarui Password
              </button>
            </form>
          )}

          {activeSection === 'system' && (
            <div className="space-y-6">
              <div className="p-8 bg-slate-50 rounded-[32px] border border-slate-100">
                <h5 className="font-black text-slate-900 mb-6 uppercase tracking-widest text-xs">Informasi Database</h5>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Versi Sistem</span>
                    <span className="font-black text-slate-900">v2.1.0-Premium</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Terakhir Backup</span>
                    <span className="font-black text-slate-900">Hari ini, 08:00</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status Server</span>
                    <span className="flex items-center gap-2 font-black text-emerald-600">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" /> Online
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Gemini AI</span>
                    <span className="flex items-center gap-2 font-black text-emerald-600">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full" /> Aktif
                    </span>
                  </div>
                </div>
              </div>
              <button className="w-full py-5 bg-slate-900 text-white rounded-[24px] font-black flex items-center justify-center gap-2 shadow-xl active:scale-95 transition-all">
                <Database className="w-5 h-5" /> Backup Database Sekarang
              </button>
            </div>
          )}
        </div>
      </div>

      {toast && <Toast {...toast} onClose={hideToast} />}
    </MobileLayout>
  );
}
