import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  ChevronRight,
  Zap,
  User,
  MapPin,
  Loader2,
  Trash2,
  X,
  Save,
  Map,
  CreditCard,
  Users
} from 'lucide-react';
import { MobileLayout } from '../components/MobileLayout';
import { useToast, Toast } from '../components/Toast';

export function MasterData() {
  const [activeTab, setActiveTab] = useState<'customers' | 'routes' | 'tariffs'>('customers');
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const { toast, showToast, hideToast } = useToast();

  // Master Lists for Selects
  const [routes, setRoutes] = useState<any[]>([]);
  const [tariffs, setTariffs] = useState<any[]>([]);

  // Form States
  const [customerForm, setCustomerForm] = useState({ id: '', nik: '', name: '', username: '', password: '', address: '', route_id: '', tariff_id: '' });
  const [routeForm, setRouteForm] = useState({ id: '', name: '', address: '', collector_name: '' });
  const [tariffForm, setTariffForm] = useState({ id: '', name: '', price: '', usage: '', mcb: '' });

  const fetchData = () => {
    setIsLoading(true);
    fetch(`/api/${activeTab}`)
      .then(res => res.json())
      .then(resData => {
        setData(resData);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
    if (activeTab === 'customers') {
      fetch('/api/routes').then(res => res.json()).then(setRoutes);
      fetch('/api/tariffs').then(res => res.json()).then(setTariffs);
    }
  }, [activeTab]);

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus data ini?')) return;
    await fetch(`/api/${activeTab}/${id}`, { method: 'DELETE' });
    showToast('Data berhasil dihapus', 'success');
    fetchData();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let body;
    if (activeTab === 'customers') body = customerForm;
    else if (activeTab === 'routes') body = routeForm;
    else body = tariffForm;
    
    const res = await fetch(`/api/${activeTab}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (res.ok) {
      showToast('Data berhasil disimpan', 'success');
      setShowModal(false);
      fetchData();
      // Reset forms
      setCustomerForm({ id: '', nik: '', name: '', username: '', password: '', address: '', route_id: '', tariff_id: '' });
      setRouteForm({ id: '', name: '', address: '', collector_name: '' });
      setTariffForm({ id: '', name: '', price: '', usage: '', mcb: '' });
    }
  };

  const filtered = data.filter(item => {
    const s = search.toLowerCase();
    const name = item.name || '';
    const id = item.id || '';
    const nik = item.nik || '';
    return name.toLowerCase().includes(s) || id.toLowerCase().includes(s) || nik.toLowerCase().includes(s);
  });

  return (
    <MobileLayout title="Kelola Pelanggan" activeTab="master">
      {/* Tabs */}
      <div className="flex p-1 bg-slate-100 rounded-[24px] mb-6 overflow-x-auto custom-scrollbar">
        {[
          { id: 'customers', label: 'Pelanggan', icon: Users },
          { id: 'routes', label: 'Jalur', icon: Map },
          { id: 'tariffs', label: 'Tarif', icon: CreditCard }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-2xl font-bold text-xs whitespace-nowrap transition-all ${activeTab === tab.id ? 'bg-white text-primary shadow-sm' : 'text-slate-500'}`}
          >
            <tab.icon className="w-4 h-4" /> {tab.label}
          </button>
        ))}
      </div>

      {/* Search & Actions */}
      <div className="flex gap-3 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder={`Cari ${activeTab === 'customers' ? 'pelanggan' : activeTab === 'routes' ? 'jalur' : 'tarif'}...`}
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

      {/* List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin mb-2" />
            <p className="font-medium">Memuat data...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <p className="font-medium">Tidak ada data ditemukan</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full bg-white rounded-3xl border border-slate-100 shadow-sm text-xs min-w-[800px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">No.</th>
                  {activeTab === 'customers' && (
                    <>
                      <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">ID</th>
                      <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">Nama</th>
                      <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">NIK</th>
                      <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">Jalur</th>
                      <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">Tarif</th>
                    </>
                  )}
                  {activeTab === 'routes' && (
                    <>
                      <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">ID</th>
                      <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">Nama</th>
                      <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">Alamat</th>
                      <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">Kolektor</th>
                    </>
                  )}
                  {activeTab === 'tariffs' && (
                    <>
                      <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">ID</th>
                      <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">Nama</th>
                      <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">Harga</th>
                      <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">Pakai</th>
                      <th className="p-4 text-left font-bold text-slate-400 uppercase tracking-widest">MCB</th>
                    </>
                  )}
                  <th className="p-4 text-center font-bold text-slate-400 uppercase tracking-widest">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((item, index) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-medium text-slate-500">{index + 1}</td>
                    {activeTab === 'customers' && (
                      <>
                        <td className="p-4 font-bold text-slate-900">{item.id}</td>
                        <td className="p-4 font-bold text-slate-900">{item.name}</td>
                        <td className="p-4 text-slate-500">{item.nik}</td>
                        <td className="p-4 text-slate-500">{item.route_name}</td>
                        <td className="p-4 text-slate-500">{item.tariff_name}</td>
                      </>
                    )}
                    {activeTab === 'routes' && (
                      <>
                        <td className="p-4 font-bold text-slate-900">{item.id}</td>
                        <td className="p-4 font-bold text-slate-900">{item.name}</td>
                        <td className="p-4 text-slate-500">{item.address}</td>
                        <td className="p-4 text-slate-500">{item.collector_name}</td>
                      </>
                    )}
                    {activeTab === 'tariffs' && (
                      <>
                        <td className="p-4 font-bold text-slate-900">{item.id}</td>
                        <td className="p-4 font-bold text-slate-900">{item.name}</td>
                        <td className="p-4 font-bold text-emerald-600">Rp {(item.price || 0).toLocaleString()}</td>
                        <td className="p-4 text-slate-500">{item.usage}</td>
                        <td className="p-4 text-slate-500">{item.mcb}</td>
                      </>
                    )}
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

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-slate-900">Tambah {activeTab === 'customers' ? 'Pelanggan' : activeTab === 'routes' ? 'Jalur' : 'Tarif'}</h3>
                <button onClick={() => setShowModal(false)} className="p-2 bg-slate-50 rounded-xl text-slate-400"><X className="w-6 h-6" /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {activeTab === 'customers' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">ID Pelanggan</label>
                        <input required value={customerForm.id} onChange={e => setCustomerForm({...customerForm, id: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="PLG-0001" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">NIK</label>
                        <input required value={customerForm.nik} onChange={e => setCustomerForm({...customerForm, nik: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="61xxxxxxxx..." />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Nama Lengkap</label>
                      <input required value={customerForm.name} onChange={e => setCustomerForm({...customerForm, name: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="Nama..." />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Username</label>
                        <input required value={customerForm.username} onChange={e => setCustomerForm({...customerForm, username: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="User..." />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Password</label>
                        <input required type="password" value={customerForm.password} onChange={e => setCustomerForm({...customerForm, password: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="Pass..." />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Jalur</label>
                        <select required value={customerForm.route_id} onChange={e => setCustomerForm({...customerForm, route_id: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium">
                          <option value="">Pilih Jalur</option>
                          {routes.map(r => <option key={r.id} value={r.id}>{r.name} ({r.id})</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Paket Tarif</label>
                        <select required value={customerForm.tariff_id} onChange={e => setCustomerForm({...customerForm, tariff_id: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium">
                          <option value="">Pilih Tarif</option>
                          {tariffs.map(t => <option key={t.id} value={t.id}>{t.name} ({t.id})</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Alamat</label>
                      <textarea value={customerForm.address} onChange={e => setCustomerForm({...customerForm, address: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium min-h-[80px]" placeholder="Alamat lengkap..." />
                    </div>
                  </div>
                )}

                {activeTab === 'routes' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">ID Jalur</label>
                        <input required value={routeForm.id} onChange={e => setRouteForm({...routeForm, id: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="JLR-01" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Nama Jalur</label>
                        <input required value={routeForm.name} onChange={e => setRouteForm({...routeForm, name: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="Hulu" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Alamat</label>
                      <input required value={routeForm.address} onChange={e => setRouteForm({...routeForm, address: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="RT.007 RW.003..." />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Kolektor</label>
                      <input required value={routeForm.collector_name} onChange={e => setRouteForm({...routeForm, collector_name: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="YOSUA" />
                    </div>
                  </div>
                )}

                {activeTab === 'tariffs' && (
                  <div className="grid grid-cols-1 gap-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">ID Tarif</label>
                        <input required value={tariffForm.id} onChange={e => setTariffForm({...tariffForm, id: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="TRF-A" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Nama Paket</label>
                        <input required value={tariffForm.name} onChange={e => setTariffForm({...tariffForm, name: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="Tarif Standar" />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Harga</label>
                        <input required type="number" value={tariffForm.price} onChange={e => setTariffForm({...tariffForm, price: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="6000" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Pemakaian</label>
                        <input required value={tariffForm.usage} onChange={e => setTariffForm({...tariffForm, usage: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="Lampu" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">MCB</label>
                        <input required value={tariffForm.mcb} onChange={e => setTariffForm({...tariffForm, mcb: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-medium" placeholder="1 Ampere" />
                      </div>
                    </div>
                  </div>
                )}

                <button type="submit" className="w-full py-5 bg-primary text-white rounded-[24px] font-bold text-lg shadow-xl flex items-center justify-center gap-2">
                  <Save className="w-6 h-6" /> Simpan Data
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
