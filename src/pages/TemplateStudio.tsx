import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Printer, 
  Plus, 
  Copy, 
  Trash2, 
  Save, 
  Layout, 
  Smartphone,
  Eye,
  Code,
  Check,
  ChevronRight,
  Loader2,
  Download,
  Zap
} from 'lucide-react';
import { MobileLayout } from '../components/MobileLayout';
import { useToast, Toast } from '../components/Toast';

export function TemplateStudio() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'sheet' | 'thermal'>('sheet');
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [settings, setSettings] = useState<any>({});
  const { toast, showToast, hideToast } = useToast();

  const fetchTemplates = () => {
    setIsLoading(true);
    fetch('/api/templates')
      .then(res => res.json())
      .then(data => {
        setTemplates(data);
        const currentTypeTemplates = data.filter((t: any) => t.type === activeTab);
        const defaultTpl = currentTypeTemplates.find((t: any) => t.is_default) || currentTypeTemplates[0];
        
        if (defaultTpl) {
          setSelectedTemplate({ 
            ...defaultTpl, 
            config: typeof defaultTpl.config === 'string' ? JSON.parse(defaultTpl.config) : defaultTpl.config 
          });
        } else {
          setSelectedTemplate(null);
        }
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetch('/api/settings').then(res => res.json()).then(setSettings);
    fetchTemplates();
  }, [activeTab]);

  const handleSave = async () => {
    if (!selectedTemplate) return;
    setIsLoading(true);
    try {
      const res = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selectedTemplate)
      });
      if (res.ok) {
        showToast('Template berhasil disimpan', 'success');
        fetchTemplates();
      } else {
        showToast('Gagal menyimpan template', 'error');
      }
    } catch (e) {
      showToast('Terjadi kesalahan koneksi', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDuplicate = () => {
    if (!selectedTemplate) return;
    const newTemplate = {
      ...selectedTemplate,
      id: undefined,
      name: `${selectedTemplate.name} (Copy)`,
      is_default: 0
    };
    setSelectedTemplate(newTemplate);
    showToast('Template diduplikasi (Klik Simpan untuk menyimpan permanen)', 'info');
  };

  const handleDelete = async () => {
    if (!selectedTemplate?.id) return;
    if (selectedTemplate.is_default) {
      showToast('Template default tidak bisa dihapus', 'error');
      return;
    }
    if (!confirm('Hapus template ini?')) return;

    setIsLoading(true);
    try {
      const res = await fetch(`/api/templates/${selectedTemplate.id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Template berhasil dihapus', 'success');
        fetchTemplates();
      } else {
        const data = await res.json();
        showToast(data.message || 'Gagal menghapus template', 'error');
      }
    } catch (e) {
      showToast('Terjadi kesalahan koneksi', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrintTest = () => {
    window.print();
  };

  const SlipContent = ({ type }: { type: 'sheet' | 'thermal' }) => (
    <div className={`${type === 'sheet' ? 'bill-card' : 'thermal-bill'}`}>
      <style dangerouslySetInnerHTML={{ __html: selectedTemplate?.config?.css || '' }} />
      
      {/* Header */}
      <div className={type === 'sheet' ? 'bill-header' : 't-header'}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-black text-xs">PLTD</div>
          <div>
            <div className="font-black text-slate-900 text-sm leading-none">{settings.business_name || 'PLTD IMMANUEL'}</div>
            <div className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{settings.business_address || 'RT.007 RW.003 Dusun Lipat Gunting'}</div>
          </div>
        </div>
        {type === 'sheet' && (
          <div className="text-right">
            <div className="bill-title">SLIP TAGIHAN, {new Date().toLocaleDateString('id-ID')}</div>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 py-2">
        <div className="cust-name">SIPRUS</div>
        
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-4">
          <div>
            <div className="label">Jalur</div>
            <div className="value">Hulu</div>
          </div>
          <div>
            <div className="label">Tarif</div>
            <div className="value">Tarif Standar (Rp 6.000)</div>
          </div>
          <div>
            <div className="label">Operasi Efektif</div>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-black text-slate-900">28</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Malam</span>
            </div>
          </div>
          <div>
            <div className="label">Total Tagihan</div>
            <div className="text-lg font-black text-primary">Rp 5.419</div>
          </div>
        </div>

        <div className="total-box space-y-1">
          <div className="flex justify-between items-center">
            <span className="label">Dibayar</span>
            <span className="value">Rp 0</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="label">Sisa</span>
            <span className="value">Rp 5.419</span>
          </div>
          <div className="flex justify-between items-center pt-1 border-t border-slate-100">
            <span className="label">Status</span>
            <span className="status-badge bg-orange-100 text-orange-600">Belum Bayar</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 opacity-60">
          <div>
            <div className="text-[8px] font-bold text-slate-400 uppercase">Total Bulan</div>
            <div className="text-[10px] font-black">31 Malam</div>
          </div>
          <div>
            <div className="text-[8px] font-bold text-slate-400 uppercase">Non-Op Jalur</div>
            <div className="text-[10px] font-black">2 Malam</div>
          </div>
          <div>
            <div className="text-[8px] font-bold text-slate-400 uppercase">Non-Op Umum</div>
            <div className="text-[10px] font-black">1 Malam</div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="footer-sig">
        <div>
          <div className="label mb-8">Collector</div>
          <div className="value border-t border-slate-200 pt-1">YOSUA</div>
          <div className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">Tanda Tangan</div>
        </div>
      </div>
    </div>
  );

  const renderSheetPreview = () => {
    if (!selectedTemplate) return null;
    const { config } = selectedTemplate;
    const paperW = config.paperSize === 'A4' ? 297 : 330; // Landscape
    const paperH = config.paperSize === 'A4' ? 210 : 215; // Landscape
    
    const margin = config.margin || 5;
    const gapX = config.gapX || 10;
    const gapY = config.gapY || 10;
    const cols = 2;
    const rows = 2;

    const usableW = paperW - (margin * 2);
    const usableH = paperH - (margin * 2);
    const itemW = (usableW - (cols - 1) * gapX) / cols;
    const itemH = (usableH - (rows - 1) * gapY) / rows;

    return (
      <div className="bg-slate-200 p-4 rounded-xl overflow-auto flex justify-center">
        <div 
          className="bg-white shadow-2xl relative origin-top scale-[0.3] sm:scale-[0.5]"
          style={{ 
            width: `${paperW}mm`, 
            height: `${paperH}mm`,
            padding: `${margin}mm`
          }}
        >
          <div 
            className="grid"
            style={{ 
              gridTemplateColumns: `repeat(${cols}, 1fr)`,
              gridTemplateRows: `repeat(${rows}, 1fr)`,
              gap: `${gapY}mm ${gapX}mm`,
              width: '100%',
              height: '100%'
            }}
          >
            {Array.from({ length: cols * rows }).map((_, i) => (
              <div 
                key={i} 
                style={{ width: `${itemW}mm`, height: `${itemH}mm` }}
              >
                <SlipContent type="sheet" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderThermalPreview = () => {
    if (!selectedTemplate) return null;
    const { config } = selectedTemplate;
    return (
      <div className="bg-slate-200 p-8 rounded-xl flex justify-center">
        <div 
          className="bg-white shadow-xl font-mono text-xs overflow-hidden"
          style={{ 
            width: `${config.width}mm`,
            paddingTop: `${config.paddingTop || 5}mm`,
            paddingRight: `${config.paddingRight || 5}mm`,
            paddingBottom: `${config.paddingBottom || 5}mm`,
            paddingLeft: `${config.paddingLeft || 5}mm`,
          }}
        >
          <SlipContent type="thermal" />
        </div>
      </div>
    );
  };

  return (
    <MobileLayout title="Template Studio" activeTab="studio">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .print-preview-container { 
            position: fixed; 
            top: 0; 
            left: 0; 
            width: 100%; 
            height: 100%; 
            z-index: 9999; 
            background: white;
            display: flex !important;
            justify-content: center;
            align-items: flex-start;
          }
          .print-preview-container > div {
            transform: scale(1) !important;
            box-shadow: none !important;
          }
        }
      `}</style>
      <div className="flex p-1 bg-slate-100 rounded-2xl mb-6 no-print">
        <button 
          onClick={() => setActiveTab('sheet')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-black text-xs transition-all uppercase tracking-widest ${activeTab === 'sheet' ? 'bg-white text-primary shadow-sm' : 'text-slate-400'}`}
        >
          <Layout className="w-4 h-4" /> Sheet (A4/F4)
        </button>
        <button 
          onClick={() => setActiveTab('thermal')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-black text-xs transition-all uppercase tracking-widest ${activeTab === 'thermal' ? 'bg-white text-primary shadow-sm' : 'text-slate-400'}`}
        >
          <Smartphone className="w-4 h-4" /> Thermal
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Editor */}
        <div className="space-y-6 no-print">
          <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-black text-slate-900 uppercase tracking-tighter text-xl">Konfigurasi Layout</h3>
              <div className="flex gap-2">
                <button 
                  onClick={handleDuplicate}
                  className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:text-primary transition-colors"
                  title="Duplikat Template"
                >
                  <Copy className="w-5 h-5" />
                </button>
                <button 
                  onClick={handleDelete}
                  className="p-3 bg-red-50 text-red-400 rounded-xl hover:bg-red-500 hover:text-white transition-all"
                  title="Hapus Template"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {selectedTemplate && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Pilih Template</label>
                    <select 
                      value={selectedTemplate.id || ''}
                      onChange={(e) => {
                        const tpl = templates.find(t => t.id === parseInt(e.target.value));
                        if (tpl) setSelectedTemplate({ ...tpl, config: typeof tpl.config === 'string' ? JSON.parse(tpl.config) : tpl.config });
                      }}
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-primary"
                    >
                      {templates.filter(t => t.type === activeTab).map(t => (
                        <option key={t.id} value={t.id}>{t.name} {t.is_default ? '(Default)' : ''}</option>
                      ))}
                      {!selectedTemplate.id && <option value="">Template Baru (Belum Simpan)</option>}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Nama Template</label>
                    <input 
                      type="text" 
                      value={selectedTemplate.name} 
                      onChange={e => setSelectedTemplate({...selectedTemplate, name: e.target.value})}
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <input 
                    type="checkbox" 
                    id="is_default"
                    checked={selectedTemplate.is_default === 1}
                    onChange={e => setSelectedTemplate({...selectedTemplate, is_default: e.target.checked ? 1 : 0})}
                    className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary"
                  />
                  <label htmlFor="is_default" className="text-xs font-black text-slate-600 uppercase tracking-widest cursor-pointer">Jadikan Template Default</label>
                </div>

                {activeTab === 'sheet' ? (
                  <>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Ukuran Kertas</label>
                      <select 
                        value={selectedTemplate.config.paperSize || 'A4'}
                        onChange={(e) => setSelectedTemplate({...selectedTemplate, config: {...selectedTemplate.config, paperSize: e.target.value}})}
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="A4">A4 (210x297)</option>
                        <option value="F4">F4 (215x330)</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="opacity-50 pointer-events-none">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Orientasi</label>
                        <div className="px-5 py-4 bg-slate-100 border border-slate-200 rounded-2xl font-bold text-sm">Landscape</div>
                      </div>
                      <div className="opacity-50 pointer-events-none">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Grid (Kolom x Baris)</label>
                        <div className="px-5 py-4 bg-slate-100 border border-slate-200 rounded-2xl font-bold text-sm">2 x 2</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="opacity-50 pointer-events-none">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Gap (X & Y)</label>
                        <div className="px-5 py-4 bg-slate-100 border border-slate-200 rounded-2xl font-bold text-sm">10mm</div>
                      </div>
                      <div className="opacity-50 pointer-events-none">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Margin</label>
                        <div className="px-5 py-4 bg-slate-100 border border-slate-200 rounded-2xl font-bold text-sm">5mm</div>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Ukuran Thermal</label>
                      <select 
                        value={selectedTemplate.config.width || 58}
                        onChange={(e) => setSelectedTemplate({...selectedTemplate, config: {...selectedTemplate.config, width: parseInt(e.target.value) || 58}})}
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value={58}>58mm</option>
                        <option value={80}>80mm</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Padding Atas</label>
                        <input type="number" value={selectedTemplate.config.paddingTop || 0} onChange={e => setSelectedTemplate({...selectedTemplate, config: {...selectedTemplate.config, paddingTop: parseInt(e.target.value)}})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Padding Bawah</label>
                        <input type="number" value={selectedTemplate.config.paddingBottom || 0} onChange={e => setSelectedTemplate({...selectedTemplate, config: {...selectedTemplate.config, paddingBottom: parseInt(e.target.value)}})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Padding Kiri</label>
                        <input type="number" value={selectedTemplate.config.paddingLeft || 0} onChange={e => setSelectedTemplate({...selectedTemplate, config: {...selectedTemplate.config, paddingLeft: parseInt(e.target.value)}})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Padding Kanan</label>
                        <input type="number" value={selectedTemplate.config.paddingRight || 0} onChange={e => setSelectedTemplate({...selectedTemplate, config: {...selectedTemplate.config, paddingRight: parseInt(e.target.value)}})} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm" />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Custom CSS Editor</label>
                  <textarea 
                    value={selectedTemplate.config.css || ''}
                    onChange={(e) => setSelectedTemplate({...selectedTemplate, config: {...selectedTemplate.config, css: e.target.value}})}
                    className="w-full px-5 py-4 bg-slate-900 text-emerald-400 border border-slate-800 rounded-3xl font-mono text-xs min-h-[250px] outline-none focus:ring-2 focus:ring-primary"
                    placeholder="/* Masukkan CSS kustom di sini... */"
                  />
                </div>

                <button 
                  onClick={handleSave}
                  disabled={isLoading}
                  className="w-full py-5 bg-primary text-white rounded-[24px] font-black text-lg shadow-xl shadow-primary/20 flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
                  Simpan Template
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Preview */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm sticky top-24 print-preview-container">
            <div className="flex items-center justify-between mb-8 no-print">
              <h3 className="font-black text-slate-900 uppercase tracking-tighter text-xl">Live Preview</h3>
              <button 
                onClick={handlePrintTest}
                className="flex items-center gap-2 px-6 py-3 bg-accent text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg shadow-accent/20 active:scale-95 transition-all"
              >
                <Printer className="w-4 h-4" /> Print Test
              </button>
            </div>
            {activeTab === 'sheet' ? renderSheetPreview() : renderThermalPreview()}
            
            <div className="mt-8 p-6 bg-slate-50 rounded-3xl border border-slate-100 no-print">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Tips Kustomisasi</h4>
              <ul className="space-y-2 text-xs font-bold text-slate-600">
                <li className="flex gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0" /> Gunakan unit mm untuk ukuran presisi.</li>
                <li className="flex gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0" /> Edit CSS untuk mengubah warna & font.</li>
                <li className="flex gap-2"><Check className="w-4 h-4 text-emerald-500 shrink-0" /> Preview otomatis diperbarui saat mengetik.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {toast && <Toast {...toast} onClose={hideToast} />}
    </MobileLayout>
  );
}
