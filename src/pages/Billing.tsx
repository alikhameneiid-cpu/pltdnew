import { useState, useEffect } from 'react';
import { 
  Receipt, 
  Calendar, 
  Filter, 
  ChevronRight, 
  AlertCircle,
  CheckCircle2,
  Clock,
  RefreshCw,
  Printer,
  Loader2,
  X,
  Save,
  Info,
  Zap
} from 'lucide-react';
import { MobileLayout } from '../components/MobileLayout';
import { useToast, Toast } from '../components/Toast';
import { useAuth } from '../context/AuthContext';

export function Billing() {
  const { user } = useAuth();
  const [bills, setBills] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showGenModal, setShowGenModal] = useState(false);
  const [genStep, setGenStep] = useState<'form' | 'preview'>('form');
  const { toast, showToast, hideToast } = useToast();

  const [filter, setFilter] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    status: ''
  });

  // Generation Form State
  const [genForm, setGenForm] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    total_ops: 31,
    general_non_op: 0,
    route_non_ops: {
      'JLR-01': 0,
      'JLR-02': 0,
      'JLR-03': 0,
      'JLR-04': 0,
      'JLR-05': 0
    } as Record<string, number>
  });

  const [routes, setRoutes] = useState<any[]>([]);
  const [previewData, setPreviewData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/routes').then(res => res.json()).then(setRoutes);
  }, []);

  // Update total_ops when month/year changes
  useEffect(() => {
    const days = new Date(genForm.year, genForm.month, 0).getDate();
    setGenForm(prev => ({ ...prev, total_ops: days }));
  }, [genForm.month, genForm.year]);

  const fetchBills = () => {
    setIsLoading(true);
    const params = new URLSearchParams(filter as any);
    fetch(`/api/bills?${params}`)
      .then(res => res.json())
      .then(data => {
        setBills(data);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchBills();
  }, [filter]);

  const handleGenerate = async () => {
    // Final validation
    const now = new Date();
    const targetDate = new Date(genForm.year, genForm.month - 1, 1);
    if (targetDate > now) {
      showToast('Tagihan hanya bisa digenerate mulai tanggal 1 di bulan tersebut', 'error');
      return;
    }

    setIsGenerating(true);
    try {
      const res = await fetch('/api/bills/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          ...genForm, 
          generated_by: user?.name 
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Berhasil generate ${data.generated} tagihan`, 'success');
        setShowGenModal(false);
        fetchBills();
      } else {
        showToast(data.message || 'Gagal generate tagihan', 'error');
      }
    } catch (e) {
      showToast('Gagal generate tagihan', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePreview = async () => {
    // Validation
    if (genForm.general_non_op > genForm.total_ops) {
      showToast('Tidak Operasi Umum tidak boleh melebihi Total Operasi', 'error');
      return;
    }
    for (const rid in genForm.route_non_ops) {
      if (genForm.route_non_ops[rid] > genForm.total_ops) {
        showToast(`Tidak Operasi Jalur ${rid} tidak boleh melebihi Total Operasi`, 'error');
        return;
      }
      if (genForm.total_ops - genForm.general_non_op - genForm.route_non_ops[rid] < 0) {
        showToast(`Malam Efektif Jalur ${rid} tidak boleh negatif`, 'error');
        return;
      }
    }

    // Fetch preview stats
    const res = await fetch('/api/dashboard/stats');
    const stats = await res.json();
    
    setPreviewData({
      customerCount: stats.customers,
      routeCount: routes.length,
      effectiveNights: routes.map(r => ({
        id: r.id,
        name: r.name,
        eff: genForm.total_ops - genForm.general_non_op - (genForm.route_non_ops[r.id] || 0)
      }))
    });
    setGenStep('preview');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid': return <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded-full uppercase tracking-wider"><CheckCircle2 className="w-3 h-3" /> Lunas</span>;
      case 'unpaid': return <span className="flex items-center gap-1 text-[10px] font-bold text-orange-500 bg-orange-50 px-2 py-1 rounded-full uppercase tracking-wider"><Clock className="w-3 h-3" /> Belum Bayar</span>;
      case 'overdue': return <span className="flex items-center gap-1 text-[10px] font-bold text-red-500 bg-red-50 px-2 py-1 rounded-full uppercase tracking-wider"><AlertCircle className="w-3 h-3" /> Menunggak</span>;
      default: return null;
    }
  };

  return (
    <MobileLayout title="Tagihan" activeTab="billing">
      {/* Filters & Actions */}
      <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm mb-6">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Bulan</label>
            <select 
              value={filter.month}
              onChange={(e) => setFilter({...filter, month: parseInt(e.target.value)})}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-semibold text-sm"
            >
              {Array.from({length: 12}, (_, i) => (
                <option key={i+1} value={i+1}>{new Date(0, i).toLocaleString('id-ID', {month: 'long'})}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Tahun</label>
            <select 
              value={filter.year}
              onChange={(e) => setFilter({...filter, year: parseInt(e.target.value)})}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-semibold text-sm"
            >
              {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={fetchBills}
            className="flex-1 py-4 bg-slate-50 text-slate-900 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-100 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button 
            onClick={() => {
              setGenStep('form');
              setShowGenModal(true);
            }}
            className="flex-1 py-4 bg-primary text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all"
          >
            <Receipt className="w-4 h-4" /> Generate Tagihan
          </button>
        </div>
      </div>

      {/* Modal Generate */}
      {showGenModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Generate Tagihan</h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                    {genStep === 'form' ? 'Input Data Operasi' : 'Preview Ringkasan'}
                  </p>
                </div>
                <button onClick={() => setShowGenModal(false)} className="p-2 bg-slate-50 rounded-xl text-slate-400"><X className="w-6 h-6" /></button>
              </div>

              {genStep === 'form' ? (
                <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Bulan</label>
                      <select 
                        value={genForm.month}
                        onChange={(e) => setGenForm({...genForm, month: parseInt(e.target.value)})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-semibold text-sm"
                      >
                        {Array.from({length: 12}, (_, i) => (
                          <option key={i+1} value={i+1}>{new Date(0, i).toLocaleString('id-ID', {month: 'long'})}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Tahun</label>
                      <select 
                        value={genForm.year}
                        onChange={(e) => setGenForm({...genForm, year: parseInt(e.target.value)})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-semibold text-sm"
                      >
                        {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Total Operasi (Malam)</label>
                      <input 
                        type="number" 
                        value={genForm.total_ops}
                        onChange={(e) => setGenForm({...genForm, total_ops: parseInt(e.target.value) || 0})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-semibold text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Tidak Operasi Umum</label>
                      <input 
                        type="number" 
                        value={genForm.general_non_op}
                        onChange={(e) => setGenForm({...genForm, general_non_op: parseInt(e.target.value) || 0})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-accent font-semibold text-sm"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Tidak Operasi Per Jalur</h4>
                    <div className="space-y-3">
                      {routes.map(route => (
                        <div key={route.id} className="flex items-center justify-between bg-slate-50 p-3 rounded-2xl border border-slate-100">
                          <span className="text-xs font-bold text-slate-700">{route.name} <span className="text-[10px] text-slate-400">({route.id})</span></span>
                          <input 
                            type="number" 
                            value={genForm.route_non_ops[route.id] || 0}
                            onChange={(e) => setGenForm({
                              ...genForm, 
                              route_non_ops: { ...genForm.route_non_ops, [route.id]: parseInt(e.target.value) || 0 }
                            })}
                            className="w-20 px-3 py-2 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-accent font-bold text-center text-sm"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={handlePreview}
                    className="w-full py-5 bg-primary text-white rounded-[24px] font-bold text-lg shadow-xl flex items-center justify-center gap-2"
                  >
                    Lanjut ke Preview <ChevronRight className="w-6 h-6" />
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="bg-slate-50 p-6 rounded-[32px] border border-slate-100">
                    <div className="grid grid-cols-2 gap-6 mb-6">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Pelanggan</p>
                        <p className="text-xl font-bold text-slate-900">{previewData?.customerCount} Orang</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Jalur</p>
                        <p className="text-xl font-bold text-slate-900">{previewData?.routeCount} Jalur</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Malam Efektif Per Jalur</p>
                      {previewData?.effectiveNights.map((n: any) => (
                        <div key={n.id} className="flex justify-between text-xs font-bold">
                          <span className="text-slate-500">{n.name}</span>
                          <span className="text-primary">{n.eff} Malam</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button 
                      onClick={() => setGenStep('form')}
                      className="flex-1 py-5 bg-slate-100 text-slate-600 rounded-[24px] font-bold text-lg"
                    >
                      Kembali
                    </button>
                    <button 
                      onClick={handleGenerate}
                      disabled={isGenerating}
                      className="flex-[2] py-5 bg-emerald-500 text-white rounded-[24px] font-bold text-lg shadow-xl flex items-center justify-center gap-2 disabled:opacity-70"
                    >
                      {isGenerating ? <Loader2 className="w-6 h-6 animate-spin" /> : <CheckCircle2 className="w-6 h-6" />} Generate Final
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin mb-2" />
            <p className="font-medium">Memuat tagihan...</p>
          </div>
        ) : bills.length === 0 ? (
          <div className="text-center py-20 text-slate-400 bg-white rounded-[32px] border border-dashed border-slate-200">
            <Receipt className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p className="font-medium">Belum ada tagihan di periode ini</p>
            <p className="text-xs mt-1">Klik tombol Generate untuk membuat tagihan baru</p>
          </div>
        ) : (
          bills.map((bill) => (
            <div 
              key={bill.id}
              className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all"
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${bill.status === 'paid' ? 'bg-emerald-50 text-emerald-500' : 'bg-orange-50 text-orange-500'}`}>
                <Receipt className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-slate-900">{bill.customer_name}</h4>
                  {getStatusBadge(bill.status)}
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-500 font-medium">{bill.route_name} • {bill.customer_code}</p>
                  <p className="text-sm font-bold text-slate-900">Rp {(bill.amount || 0).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => window.print()}
                  className="p-2 text-slate-300 hover:text-primary transition-colors"
                >
                  <Printer className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => window.location.hash = `#/payment?bill_id=${bill.id}`}
                  className="p-2 text-slate-300 hover:text-accent transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {toast && <Toast {...toast} onClose={hideToast} />}
    </MobileLayout>
  );
}
