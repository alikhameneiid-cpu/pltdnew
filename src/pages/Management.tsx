import React, { useState, useEffect, useRef } from 'react';
import { 
  Printer, 
  FileText, 
  BookOpen, 
  Users, 
  Mail, 
  Layout,
  ChevronRight,
  ArrowLeft,
  Search,
  Download,
  Eye,
  Loader2,
  AlertCircle,
  Filter,
  CheckCircle2,
  Clock,
  Zap
} from 'lucide-react';
import { MobileLayout } from '../components/MobileLayout';
import { useToast, Toast } from '../components/Toast';
// @ts-ignore
import html2pdf from 'html2pdf.js';

export function Management() {
  const [view, setView] = useState<'menu' | 'bill_print'>('menu');
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerated, setIsGenerated] = useState(false);
  const [bills, setBills] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [collectors, setCollectors] = useState<any[]>([]);
  const [template, setTemplate] = useState<any>(null);
  const [settings, setSettings] = useState<any>({});
  const { toast, showToast, hideToast } = useToast();
  const printRef = useRef<HTMLDivElement>(null);

  const [filters, setFilters] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    paperSize: 'A4',
    route_id: 'all',
    status: 'all',
    collector_id: 'all',
    search: ''
  });

  useEffect(() => {
    if (view === 'bill_print') {
      fetchData();
    }
  }, [view, filters.month, filters.year]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [checkRes, routeRes, collectorRes, templateRes, settingsRes] = await Promise.all([
        fetch(`/api/bills/check?month=${filters.month}&year=${filters.year}`),
        fetch('/api/routes'),
        fetch('/api/collectors'),
        fetch('/api/templates/default/sheet'),
        fetch('/api/settings')
      ]);

      const checkData = await checkRes.json();
      setIsGenerated(checkData.generated);
      setRoutes(await routeRes.json());
      setCollectors(await collectorRes.json());
      setTemplate(await templateRes.json());
      setSettings(await settingsRes.json());

      if (checkData.generated) {
        const billRes = await fetch(`/api/bills?month=${filters.month}&year=${filters.year}`);
        setBills(await billRes.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredBills = bills.filter(b => {
    const matchRoute = filters.route_id === 'all' || b.route_id === filters.route_id;
    const matchStatus = filters.status === 'all' || b.status === filters.status;
    const matchCollector = filters.collector_id === 'all' || b.collector_id === parseInt(filters.collector_id);
    const matchSearch = b.customer_name.toLowerCase().includes(filters.search.toLowerCase()) || 
                       b.customer_code.toLowerCase().includes(filters.search.toLowerCase());
    return matchRoute && matchStatus && matchCollector && matchSearch;
  });

  const totalSlips = filteredBills.length;
  const totalSheets = Math.ceil(totalSlips / 4);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    if (!printRef.current) return;
    const opt = {
      margin: 0,
      filename: `Tagihan_${filters.month}_${filters.year}.pdf`,
      image: { type: 'jpeg' as const, quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm' as const, format: (filters.paperSize === 'A4' ? 'a4' : [215, 330]) as any, orientation: 'landscape' as const }
    };
    html2pdf().from(printRef.current).set(opt).save();
  };

  const Slip = ({ bill }: { bill: any }) => (
    <div className="bill-card" style={{ height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
      <div className="bill-header">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-black text-xs">PLTD</div>
          <div>
            <div className="font-black text-slate-900 text-[10px] leading-none uppercase">{settings.business_name || 'PLTD IMMANUEL'}</div>
            <div className="text-[6px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{settings.business_address || 'RT.007 RW.003 Dusun Lipat Gunting'}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="bill-title">SLIP TAGIHAN, {new Date().toLocaleDateString('id-ID')}</div>
        </div>
      </div>

      <div className="flex-1 py-1">
        <div className="cust-name">{bill.customer_name}</div>
        
        <div className="grid grid-cols-2 gap-x-2 gap-y-1 mb-2">
          <div>
            <div className="label">Jalur</div>
            <div className="value">{bill.route_name}</div>
          </div>
          <div>
            <div className="label">Tarif</div>
            <div className="value">{bill.tariff_name} (Rp {bill.tariff_nominal?.toLocaleString()})</div>
          </div>
          <div>
            <div className="label">Operasi Efektif</div>
            <div className="flex items-baseline gap-1">
              <span className="text-sm font-black text-slate-900">{bill.effective_nights}</span>
              <span className="text-[8px] font-bold text-slate-400 uppercase">Malam</span>
            </div>
          </div>
          <div>
            <div className="label">Total Tagihan</div>
            <div className="text-sm font-black text-primary">Rp {bill.amount?.toLocaleString()}</div>
          </div>
        </div>

        <div className="total-box p-2 bg-slate-50 rounded-lg space-y-0.5">
          <div className="flex justify-between items-center">
            <span className="label">Dibayar</span>
            <span className="value">Rp {bill.amount_paid?.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="label">Sisa</span>
            <span className="value">Rp {(bill.amount - bill.amount_paid).toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center pt-1 border-t border-slate-100">
            <span className="label">Status</span>
            <span className={`status-badge text-[8px] px-2 py-0.5 rounded font-black uppercase ${
              bill.status === 'Lunas' ? 'bg-emerald-100 text-emerald-600' :
              bill.status === 'Sebagian' ? 'bg-blue-100 text-blue-600' :
              bill.status === 'Menunggak' ? 'bg-red-100 text-red-600' :
              'bg-orange-100 text-orange-600'
            }`}>{bill.status}</span>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-1 opacity-60">
          <div>
            <div className="text-[6px] font-bold text-slate-400 uppercase">Total Bulan</div>
            <div className="text-[8px] font-black">{bill.total_ops} Malam</div>
          </div>
          <div>
            <div className="text-[6px] font-bold text-slate-400 uppercase">Non-Op Jalur</div>
            <div className="text-[8px] font-black">{bill.route_non_op} Malam</div>
          </div>
          <div>
            <div className="text-[6px] font-bold text-slate-400 uppercase">Non-Op Umum</div>
            <div className="text-[8px] font-black">{bill.general_non_op} Malam</div>
          </div>
        </div>
      </div>

      <div className="footer-sig flex justify-end mt-2">
        <div className="text-center">
          <div className="label mb-4">Collector</div>
          <div className="value border-t border-slate-200 pt-0.5">{bill.collector_name || 'YOSUA'}</div>
          <div className="text-[6px] font-bold text-slate-400 uppercase mt-0.5">Tanda Tangan</div>
        </div>
      </div>
    </div>
  );

  const PrintLayout = () => {
    if (!template) return null;
    const { config } = template;
    const paperW = filters.paperSize === 'A4' ? 297 : 330;
    const paperH = filters.paperSize === 'A4' ? 210 : 215;
    const margin = config.margin || 5;
    const gapX = config.gapX || 10;
    const gapY = config.gapY || 10;
    const cols = 2;
    const rows = 2;

    const usableW = paperW - (margin * 2);
    const usableH = paperH - (margin * 2);
    const itemW = (usableW - (cols - 1) * gapX) / cols;
    const itemH = (usableH - (rows - 1) * gapY) / rows;

    const pages = [];
    for (let i = 0; i < filteredBills.length; i += 4) {
      pages.push(filteredBills.slice(i, i + 4));
    }

    return (
      <div id="print-area" ref={printRef} className="print-container">
        <style dangerouslySetInnerHTML={{ __html: template?.config?.css || '' }} />
        <style>{`
          @media print {
            @page { size: ${filters.paperSize === 'A4' ? 'A4' : '330mm 215mm'} landscape; margin: 0; }
            body { margin: 0; padding: 0; background: white; }
            .print-page { page-break-after: always; }
            .print-page:last-child { page-break-after: auto; }
            .no-print { display: none !important; }
          }
          .print-page {
            width: ${paperW}mm;
            height: ${paperH}mm;
            padding: ${margin}mm;
            background: white;
            box-sizing: border-box;
            display: grid;
            grid-template-columns: repeat(${cols}, 1fr);
            grid-template-rows: repeat(${rows}, 1fr);
            gap: ${gapY}mm ${gapX}mm;
            overflow: hidden;
          }
        `}</style>
        {pages.map((pageBills, pageIdx) => (
          <div key={pageIdx} className="print-page">
            {pageBills.map((bill, billIdx) => (
              <div key={billIdx} style={{ width: `${itemW}mm`, height: `${itemH}mm`, overflow: 'hidden' }}>
                <Slip bill={bill} />
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  };

  if (view === 'bill_print') {
    return (
      <MobileLayout title="Cetak Tagihan F4/A4" activeTab="management">
        <div className="space-y-6 no-print">
          <button 
            onClick={() => setView('menu')}
            className="flex items-center gap-2 text-slate-400 font-black text-[10px] uppercase tracking-widest mb-4 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Management
          </button>

          <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Filter Tagihan</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Sesuaikan data yang ingin dicetak</p>
              </div>
              <div className="flex gap-2">
                <div className="px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-2">
                  <Layout className="w-4 h-4 text-primary" />
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{filters.paperSize} Landscape</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Bulan</label>
                <select value={filters.month} onChange={e => setFilters({...filters, month: parseInt(e.target.value)})} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm">
                  {Array.from({length: 12}, (_, i) => <option key={i+1} value={i+1}>{new Date(0, i).toLocaleString('id-ID', {month: 'long'})}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Tahun</label>
                <select value={filters.year} onChange={e => setFilters({...filters, year: parseInt(e.target.value)})} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm">
                  {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Ukuran Kertas</label>
                <select value={filters.paperSize} onChange={e => setFilters({...filters, paperSize: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm">
                  <option value="A4">A4</option>
                  <option value="F4">F4</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Jalur</label>
                <select value={filters.route_id} onChange={e => setFilters({...filters, route_id: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm">
                  <option value="all">Semua Jalur</option>
                  {routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Cari nama pelanggan..." 
                  value={filters.search}
                  onChange={e => setFilters({...filters, search: e.target.value})}
                  className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <select value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})} className="w-full px-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm">
                  <option value="all">Semua Status</option>
                  <option value="Belum Bayar">Belum Bayar</option>
                  <option value="Sebagian">Sebagian</option>
                  <option value="Lunas">Lunas</option>
                  <option value="Menunggak">Menunggak</option>
                </select>
                <select value={filters.collector_id} onChange={e => setFilters({...filters, collector_id: e.target.value})} className="w-full px-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm">
                  <option value="all">Semua Kolektor</option>
                  {collectors.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>
          </div>

          {!isGenerated ? (
            <div className="bg-orange-50 p-12 rounded-[40px] border border-orange-100 text-center">
              <AlertCircle className="w-16 h-16 text-orange-400 mx-auto mb-4" />
              <h4 className="text-xl font-black text-orange-900 uppercase tracking-tighter">Tagihan Belum Digenerate</h4>
              <p className="text-sm text-orange-600 font-bold mt-2">Silakan generate tagihan untuk periode ini di menu Penagihan.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Slip</p>
                  <p className="text-3xl font-black text-slate-900">{totalSlips}</p>
                </div>
                <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Lembar</p>
                  <p className="text-3xl font-black text-primary">{totalSheets}</p>
                </div>
                <div className="bg-primary p-6 rounded-[32px] shadow-xl shadow-primary/20 flex flex-col justify-between">
                  <p className="text-[10px] font-black text-white/60 uppercase tracking-widest mb-1">Aksi Cepat</p>
                  <div className="flex gap-2">
                    <button onClick={handlePrint} className="flex-1 py-3 bg-white text-primary rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all">
                      <Printer className="w-4 h-4" /> Print
                    </button>
                    <button onClick={handleDownloadPDF} className="flex-1 py-3 bg-accent text-white rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all">
                      <Download className="w-4 h-4" /> PDF
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-black text-slate-900 tracking-tighter uppercase">Preview Cetak</h3>
                  <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-primary" /> 4 Slip / Lembar</span>
                    <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-primary" /> Landscape</span>
                  </div>
                </div>

                <div className="bg-slate-100 p-8 rounded-[32px] overflow-auto flex flex-col items-center gap-8 max-h-[800px] custom-scrollbar">
                  {isLoading ? (
                    <div className="py-20 flex flex-col items-center gap-4">
                      <Loader2 className="w-10 h-10 text-primary animate-spin" />
                      <p className="font-black text-slate-400 uppercase tracking-widest text-xs">Menyiapkan Preview...</p>
                    </div>
                  ) : filteredBills.length === 0 ? (
                    <div className="py-20 text-center">
                      <AlertCircle className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                      <p className="font-bold text-slate-400">Tidak ada tagihan yang sesuai filter</p>
                    </div>
                  ) : (
                    <div className="origin-top scale-[0.4] sm:scale-[0.6] lg:scale-[0.8]">
                      <PrintLayout />
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
        
        {/* Hidden Print Area - Fixed for html2pdf capture */}
        <div className="fixed top-0 left-0 -z-50 opacity-0 pointer-events-none overflow-hidden h-0">
          <PrintLayout />
        </div>
      </MobileLayout>
    );
  }

  const printOptions = [
    { id: 'bill_print', title: 'Cetak Tagihan F4/A4', icon: Printer, color: 'bg-blue-500', desc: 'Cetak tagihan pelanggan' },
    { id: 'book', title: 'Cetak Pembukuan', icon: BookOpen, color: 'bg-emerald-500', desc: 'Rekapitulasi pembukuan bulanan' },
    { id: 'route_recap', title: 'Cetak Rekap Jalur', icon: Layout, color: 'bg-orange-500', desc: 'Rekap tagihan per jalur' },
    { id: 'collector_recap', title: 'Cetak Rekap Kolektor', icon: Users, color: 'bg-purple-500', desc: 'Rekap setoran kolektor' },
    { id: 'notice', title: 'Cetak Surat Pemberitahuan', icon: Mail, color: 'bg-red-500', desc: 'Surat peringatan tunggakan' },
    { id: 'cover', title: 'Cetak Cover Pembukuan', icon: FileText, color: 'bg-slate-700', desc: 'Sampul laporan pembukuan' },
  ];

  return (
    <MobileLayout title="Management" activeTab="management">
      <div className="grid grid-cols-1 gap-4">
        {printOptions.map((option) => {
          const Icon = option.icon;
          return (
            <button
              key={option.id}
              onClick={() => {
                if (option.id === 'bill_print') setView('bill_print');
                else showToast(`Fitur ${option.title} akan segera hadir`, 'info');
              }}
              className="bg-white p-6 rounded-[40px] border border-slate-100 shadow-sm flex items-center gap-6 hover:shadow-xl hover:-translate-y-1 transition-all active:scale-98 text-left group"
            >
              <div className={`w-16 h-16 ${option.color} rounded-[24px] flex items-center justify-center text-white shadow-lg shrink-0 group-hover:rotate-6 transition-transform`}>
                <Icon className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <h4 className="font-black text-slate-900 text-lg leading-tight">{option.title}</h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{option.desc}</p>
              </div>
              <ChevronRight className="w-6 h-6 text-slate-200 group-hover:text-primary transition-colors" />
            </button>
          );
        })}
      </div>
      {toast && <Toast {...toast} onClose={hideToast} />}
    </MobileLayout>
  );
}
