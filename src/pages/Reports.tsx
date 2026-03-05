import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  BarChart3, 
  PieChart, 
  Download, 
  ChevronRight,
  Map,
  Users,
  AlertCircle,
  TrendingUp,
  Loader2,
  Calendar,
  ArrowLeft,
  Wallet,
  Search,
  CheckCircle2,
  X,
  Save,
  CreditCard
} from 'lucide-react';
import { MobileLayout } from '../components/MobileLayout';
import { useToast, Toast } from '../components/Toast';
import { useAuth } from '../context/AuthContext';

export function Reports() {
  const { user } = useAuth();
  const { toast, showToast, hideToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [activeReport, setActiveReport] = useState<string | null>(null);
  const [reportData, setReportData] = useState<any[]>([]);
  const [filter, setFilter] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    date: new Date().toISOString().split('T')[0]
  });

  // Payment States
  const [searchQuery, setSearchQuery] = useState('');
  const [bills, setBills] = useState<any[]>([]);
  const [selectedBill, setSelectedBill] = useState<any>(null);
  const [paymentForm, setPaymentForm] = useState({
    amount_paid: 0,
    fine: 0,
    notes: ''
  });

  const reports = [
    { id: 'payment', title: 'Transaksi Pembayaran', icon: Wallet, color: 'bg-emerald-500', desc: 'Input & Kelola pembayaran' },
    { id: 'daily', title: 'Rekap Harian', icon: TrendingUp, color: 'bg-blue-500', desc: 'Total pembayaran hari ini' },
    { id: 'route', title: 'Per Jalur', icon: Map, color: 'bg-indigo-500', desc: 'Statistik tagihan per wilayah' },
    { id: 'arrears', title: 'Tunggakan', icon: AlertCircle, color: 'bg-red-500', desc: 'Daftar pelanggan menunggak' },
  ];

  const fetchReport = async (id: string) => {
    setIsLoading(true);
    setActiveReport(id);
    if (id === 'payment') {
      fetchBills();
      setIsLoading(false);
      return;
    }
    const params = new URLSearchParams(filter as any);
    try {
      const res = await fetch(`/api/reports/${id}?${params}`);
      const data = await res.json();
      setReportData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchBills = async () => {
    setIsLoading(true);
    const res = await fetch('/api/bills?status=unpaid,partial');
    const data = await res.json();
    setBills(data);
    setIsLoading(false);
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bill_id: selectedBill.id,
        amount_paid: paymentForm.amount_paid,
        fine: paymentForm.fine,
        notes: paymentForm.notes,
        collector_id: user?.id
      })
    });

    if (res.ok) {
      showToast('Pembayaran berhasil diproses', 'success');
      setSelectedBill(null);
      fetchBills();
    }
  };

  useEffect(() => {
    if (activeReport && activeReport !== 'payment') fetchReport(activeReport);
  }, [filter]);

  const filteredBills = bills.filter(b => 
    b.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.customer_id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <MobileLayout title="Laporan & Transaksi" activeTab="reports">
      {!activeReport ? (
        <div className="grid grid-cols-1 gap-4">
          {reports.map((report) => {
            const Icon = report.icon;
            return (
              <button
                key={report.id}
                onClick={() => fetchReport(report.id)}
                className="bg-white p-6 rounded-[40px] border border-slate-100 shadow-sm flex items-center gap-6 hover:shadow-xl hover:-translate-y-1 transition-all active:scale-98 text-left group"
              >
                <div className={`w-16 h-16 ${report.color} rounded-[24px] flex items-center justify-center text-white shadow-lg shrink-0 group-hover:rotate-6 transition-transform`}>
                  <Icon className="w-8 h-8" />
                </div>
                <div className="flex-1">
                  <h4 className="font-black text-slate-900 text-lg leading-tight">{report.title}</h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{report.desc}</p>
                </div>
                <ChevronRight className="w-6 h-6 text-slate-200 group-hover:text-primary transition-colors" />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-6">
          <button 
            onClick={() => setActiveReport(null)}
            className="flex items-center gap-2 text-slate-400 font-black text-[10px] uppercase tracking-widest mb-4 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali
          </button>

          {activeReport === 'payment' ? (
            <div className="space-y-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari nama atau ID pelanggan..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-5 bg-white border border-slate-100 rounded-[24px] outline-none focus:ring-2 focus:ring-primary shadow-sm font-bold text-sm"
                />
              </div>

              <div className="space-y-4">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                    <Loader2 className="w-8 h-8 animate-spin mb-2" />
                    <p className="font-medium">Memuat tagihan...</p>
                  </div>
                ) : filteredBills.length === 0 ? (
                  <div className="text-center py-20 text-slate-400">
                    <p className="font-medium">Tidak ada tagihan tertunggak</p>
                  </div>
                ) : (
                  filteredBills.map(bill => (
                    <button
                      key={bill.id}
                      onClick={() => {
                        setSelectedBill(bill);
                        setPaymentForm({ amount_paid: bill.amount - (bill.amount_paid || 0), fine: 0, notes: '' });
                      }}
                      className="w-full bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center justify-between hover:shadow-md transition-all text-left"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-black text-slate-900">{bill.customer_name}</span>
                          <span className="px-2 py-0.5 bg-slate-100 text-[10px] font-black text-slate-500 rounded-md uppercase tracking-wider">{bill.customer_id}</span>
                        </div>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                          {new Date(0, bill.month-1).toLocaleString('id-ID', {month: 'long'})} {bill.year}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-black text-primary">Rp {(bill.amount - (bill.amount_paid || 0)).toLocaleString()}</p>
                        {bill.status !== 'Belum Bayar' && <p className="text-[10px] text-orange-500 font-bold uppercase tracking-widest">Terbayar: Rp {bill.amount_paid.toLocaleString()}</p>}
                        <div className={`mt-1 text-[8px] font-black uppercase px-2 py-0.5 rounded inline-block ${
                          bill.status === 'Sebagian' ? 'bg-blue-100 text-blue-600' :
                          bill.status === 'Menunggak' ? 'bg-red-100 text-red-600' :
                          'bg-orange-100 text-orange-600'
                        }`}>{bill.status}</div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Filters */}
              <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
                <div className="grid grid-cols-2 gap-4">
                  {activeReport === 'daily' ? (
                    <div className="col-span-2">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Pilih Tanggal</label>
                      <input 
                        type="date" 
                        value={filter.date}
                        onChange={e => setFilter({...filter, date: e.target.value})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl font-semibold text-sm"
                      />
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Bulan</label>
                        <select value={filter.month} onChange={e => setFilter({...filter, month: parseInt(e.target.value)})} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl font-semibold text-sm">
                          {Array.from({length: 12}, (_, i) => <option key={i+1} value={i+1}>{new Date(0, i).toLocaleString('id-ID', {month: 'long'})}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Tahun</label>
                        <select value={filter.year} onChange={e => setFilter({...filter, year: parseInt(e.target.value)})} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl font-semibold text-sm">
                          {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Report Content */}
              <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-xl overflow-hidden">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold text-slate-900">
                    {reports.find(r => r.id === activeReport)?.title}
                  </h3>
                  <button className="p-3 bg-primary text-white rounded-xl shadow-lg active:scale-95 transition-all">
                    <Download className="w-5 h-5" />
                  </button>
                </div>

                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                    <Loader2 className="w-8 h-8 animate-spin mb-2" />
                    <p className="font-medium">Mengolah data...</p>
                  </div>
                ) : reportData.length === 0 ? (
                  <div className="text-center py-20 text-slate-400">
                    <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    <p className="font-medium">Tidak ada data untuk periode ini</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-100">
                          {activeReport === 'daily' && (
                            <>
                              <th className="pb-4 font-bold text-slate-400 uppercase tracking-widest text-[10px]">Pelanggan</th>
                              <th className="pb-4 font-bold text-slate-400 uppercase tracking-widest text-[10px] text-right">Total</th>
                            </>
                          )}
                          {activeReport === 'route' && (
                            <>
                              <th className="pb-4 font-bold text-slate-400 uppercase tracking-widest text-[10px]">Jalur</th>
                              <th className="pb-4 font-bold text-slate-400 uppercase tracking-widest text-[10px] text-center">Lunas</th>
                              <th className="pb-4 font-bold text-slate-400 uppercase tracking-widest text-[10px] text-right">Terkumpul</th>
                            </>
                          )}
                          {activeReport === 'arrears' && (
                            <>
                              <th className="pb-4 font-bold text-slate-400 uppercase tracking-widest text-[10px]">Pelanggan</th>
                              <th className="pb-4 font-bold text-slate-400 uppercase tracking-widest text-[10px]">Periode</th>
                              <th className="pb-4 font-bold text-slate-400 uppercase tracking-widest text-[10px] text-right">Tagihan</th>
                            </>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {reportData.map((row, i) => (
                          <tr key={i}>
                            {activeReport === 'daily' && (
                              <>
                                <td className="py-4">
                                  <p className="font-bold text-slate-900">{row.customer_name}</p>
                                  <p className="text-[10px] text-slate-400 font-medium">{row.customer_code}</p>
                                </td>
                                <td className="py-4 text-right font-bold text-emerald-600">Rp {((row.amount || 0) + (row.fine || 0)).toLocaleString()}</td>
                              </>
                            )}
                            {activeReport === 'route' && (
                              <>
                                <td className="py-4 font-bold text-slate-900">{row.route_name}</td>
                                <td className="py-4 text-center">
                                  <span className="text-xs font-bold text-slate-600">{row.paid_count}/{row.total_bills}</span>
                                </td>
                                <td className="py-4 text-right font-bold text-emerald-600">Rp {(row.collected_amount || 0).toLocaleString()}</td>
                              </>
                            )}
                            {activeReport === 'arrears' && (
                              <>
                                <td className="py-4">
                                  <p className="font-bold text-slate-900">{row.customer_name}</p>
                                  <p className="text-[10px] text-slate-400 font-medium">{row.route_name}</p>
                                </td>
                                <td className="py-4 text-xs font-bold text-slate-600">{new Date(0, row.month-1).toLocaleString('id-ID', {month: 'short'})} {row.year}</td>
                                <td className="py-4 text-right font-bold text-red-500">Rp {(row.amount || 0).toLocaleString()}</td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Payment Modal */}
      {selectedBill && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-black text-slate-900">Input Pembayaran</h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">{selectedBill.customer_name}</p>
                </div>
                <button onClick={() => setSelectedBill(null)} className="p-2 bg-slate-50 rounded-xl text-slate-400"><X className="w-6 h-6" /></button>
              </div>

              <form onSubmit={handlePayment} className="space-y-6">
                <div className="p-6 bg-primary/5 rounded-3xl border border-primary/10">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Tagihan</span>
                    <span className="text-xl font-black text-primary">Rp {(selectedBill.amount - (selectedBill.amount_paid || 0)).toLocaleString()}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest text-right">Periode: {new Date(0, selectedBill.month-1).toLocaleString('id-ID', {month: 'long'})} {selectedBill.year}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Jumlah Bayar</label>
                    <div className="relative">
                      <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                        required 
                        type="number" 
                        value={paymentForm.amount_paid} 
                        onChange={e => setPaymentForm({...paymentForm, amount_paid: parseInt(e.target.value)})}
                        className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary font-bold" 
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Denda (Opsional)</label>
                    <input 
                      type="number" 
                      value={paymentForm.fine} 
                      onChange={e => setPaymentForm({...paymentForm, fine: parseInt(e.target.value)})}
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary font-bold" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Keterangan / Catatan</label>
                  <textarea 
                    value={paymentForm.notes} 
                    onChange={e => setPaymentForm({...paymentForm, notes: e.target.value})}
                    placeholder="Misal: Bayar cicil, titip tetangga, dll"
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary font-medium min-h-[100px]" 
                  />
                </div>

                <button type="submit" className="w-full py-5 bg-primary text-white rounded-[24px] font-bold text-lg shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-all">
                  <Save className="w-6 h-6" /> Simpan Pembayaran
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
