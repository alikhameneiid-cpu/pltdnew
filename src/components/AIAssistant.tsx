import { useState, useEffect } from 'react';
import { Sparkles, Brain, ArrowRight, Loader2, Zap } from 'lucide-react';
import { analyzeStats } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';

interface AIAssistantProps {
  stats: any;
}

export function AIAssistant({ stats }: AIAssistantProps) {
  const [analysis, setAnalysis] = useState<string | undefined>();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const result = await analyzeStats(stats);
    setAnalysis(result);
    setIsAnalyzing(false);
    setIsOpen(true);
  };

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4 px-1">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
          <Sparkles className="w-3 h-3 text-accent" /> Gemini AI Assistant
        </h3>
        <div className="h-px flex-1 bg-slate-100 ml-4" />
      </div>

      <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden p-6 relative group">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-[24px] flex items-center justify-center text-white shadow-xl shadow-indigo-200 group-hover:scale-110 transition-transform duration-500">
            <Brain className="w-8 h-8" />
          </div>
          <div className="flex-1">
            <h4 className="font-black text-slate-900 text-lg leading-tight uppercase tracking-tighter">Analisis Cerdas</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Dapatkan wawasan dari data Anda</p>
          </div>
          <button 
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-all disabled:opacity-50"
          >
            {isAnalyzing ? <Loader2 className="w-6 h-6 animate-spin" /> : <ArrowRight className="w-6 h-6" />}
          </button>
        </div>

        <AnimatePresence>
          {isOpen && analysis && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-6 pt-6 border-t border-slate-50"
            >
              <div className="bg-slate-50 rounded-3xl p-6 relative">
                <div className="absolute -top-3 -left-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100">
                  <Zap className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-sm font-medium text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {analysis}
                </div>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="mt-4 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-primary transition-colors"
                >
                  Tutup Analisis
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
