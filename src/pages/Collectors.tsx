import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  ChevronRight,
  User,
  Phone,
  Loader2,
  Trash2,
  X,
  Save,
  ShieldCheck,
  Camera,
  Key
} from 'lucide-react';
import { MobileLayout } from '../components/MobileLayout';
import { useToast, Toast } from '../components/Toast';

export function Collectors() {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const { toast, showToast, hideToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    username: '',
    password: '',
    phone: '',
    avatar_url: ''
  });

  const fetchData = () => {
    setIsLoading(true);
    fetch('/api/collectors')
      .then(res => res.json())
      .then(resData => {
        setData(resData);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus operator ini?')) return;
    await fetch(`/api/collectors/${id}`, { method: 'DELETE' });
    showToast('Operator berhasil dihapus', 'success');
    fetchData();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/collectors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });

    if (res.ok) {
      showToast('Operator berhasil disimpan', 'success');
      setShowModal(false);
      fetchData();
      setForm({ name: '', username: '', password: '', phone: '', avatar_url: '' });
    }
  };

  const filtered = data.filter(item => {
    const s = search.toLowerCase();
    return (item.name || '').toLowerCase().includes(s) || (item.username || '').toLowerCase().includes(s);
  });

  return (
    <MobileLayout title="Kelola Operator" activeTab="operators">
      <div className="flex gap-3 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama atau username..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent transition-all font-medium"
          />
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="w-14 h-14 bg-primary text-white rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-all"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin mb-2" />
            <p className="font-medium">Memuat data...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <p className="font-medium">Tidak ada operator ditemukan</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full bg-white rounded-3xl border border-slate-100 shadow-sm text-xs min-w-[700px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">No.</th>
                  <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">Foto</th>
                  <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">ID Collector</th>
                  <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">Nama</th>
                  <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">Username</th>
                  <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">Telepon</th>
                  <th className="p-4 text-center font-bold text-slate-400 uppercase tracking-widest">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((item, index) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-medium text-slate-500">{index + 1}</td>
                    <td className="p-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 overflow-hidden border border-slate-200">
                        {item.avatar_url ? (
                          <img src={item.avatar_url} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300">
                            <User className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-4 font-bold text-slate-900">COL-{item.id.toString().padStart(3, '0')}</td>
                    <td className="p-4 font-bold text-slate-900">{item.name}</td>
                    <td className="p-4 text-slate-500">{item.username}</td>
                    <td className="p-4 text-slate-500">{item.phone}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => showToast('Fitur Edit segera hadir', 'info')} className="px-2 py-1 bg-blue-50 text-blue-600 rounded-md font-bold hover:bg-blue-100">Edit</button>
                        <button onClick={() => handleDelete(item.id)} className="p-1 text-slate-300 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-slate-900">Tambah Operator</h3>
                <button onClick={() => setShowModal(false)} className="p-2 bg-slate-50 rounded-xl text-slate-400"><X className="w-6 h-6" /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex justify-center mb-6">
                  <div className="relative group">
                    <div className="w-24 h-24 rounded-[32px] bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden transition-all group-hover:border-primary">
                      {form.avatar_url ? (
                        <img src={form.avatar_url} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <Camera className="w-8 h-8 text-slate-300" />
                      )}
                    </div>
                    <input 
                      type="text" 
                      placeholder="URL Foto" 
                      value={form.avatar_url}
                      onChange={e => setForm({...form, avatar_url: e.target.value})}
                      className="mt-2 w-full text-[10px] text-center outline-none text-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Nama Lengkap</label>
                  <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="Nama..." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Username</label>
                    <input required value={form.username} onChange={e => setForm({...form, username: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="User..." />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Password</label>
                    <input required type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="Pass..." />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">No. Telepon</label>
                  <input required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="08xxxx..." />
                </div>

                <button type="submit" className="w-full py-5 bg-primary text-white rounded-[24px] font-bold text-lg shadow-xl flex items-center justify-center gap-2">
                  <Save className="w-6 h-6" /> Simpan Operator
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast {...toast} onClose={hideToast} />}
    </MobileLayout>
  );
}
