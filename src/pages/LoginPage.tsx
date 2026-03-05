import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Zap, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast, Toast } from '../components/Toast';

export function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { toast, showToast, hideToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success) {
        showToast('Login berhasil! Mengalihkan...', 'success');
        setTimeout(() => {
          login(data.user);
          window.location.hash = '#/dashboard';
        }, 1000);
      } else {
        showToast(data.message || 'Login gagal. Periksa kembali akun Anda.', 'error');
      }
    } catch (error) {
      showToast('Terjadi kesalahan koneksi.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
            <Zap className="w-10 h-10 text-white" fill="currentColor" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Selamat Datang</h1>
          <p className="text-slate-500 font-medium mt-2">Masuk ke sistem PLTD Immanuel</p>
        </div>

        <div className="bg-white p-8 rounded-[32px] shadow-xl border border-slate-100">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Demo Info */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 mb-6">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Akun Demo (Pilih Salah Satu):</p>
              <div className="grid grid-cols-1 gap-1 text-[11px] font-medium text-slate-600">
                <p>• Admin: <span className="font-bold text-accent">admin</span> / <span className="font-bold text-accent">123456</span></p>
                <p>• Collector: <span className="font-bold text-accent">yosua.col</span> / <span className="font-bold text-accent">123456</span></p>
                <p>• Pelanggan: <span className="font-bold text-accent">siprus.pltd</span> / <span className="font-bold text-accent">123456</span></p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-accent focus:bg-white transition-all outline-none font-medium"
                placeholder="Masukkan username"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-accent focus:bg-white transition-all outline-none font-medium"
                  placeholder="Masukkan password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                'Masuk Sekarang'
              )}
            </button>
          </form>
        </div>

        <p className="text-center mt-8 text-slate-400 text-sm font-medium">
          Lupa password? Hubungi Admin PLTD Immanuel
        </p>
      </motion.div>

      {toast && <Toast {...toast} onClose={hideToast} />}
    </div>
  );
}
