import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Lock, Mail, Eye, EyeOff, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please provide both email and password.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await login(email.trim(), password);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify your email and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
    try {
      setLoading(true);
      await login(demoEmail, demoPass);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify your email and password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full flex flex-col justify-center items-center bg-slate-900 text-slate-100 px-4 py-6 relative overflow-x-hidden">
      {/* Background Decorative Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-blue-600/20 via-purple-600/10 to-transparent blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-blue-600 text-white font-serif text-xl sm:text-2xl font-bold shadow-lg shadow-blue-500/30 mb-3">
            A
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-serif">
            AURA Luxe ERP
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Accessories Shop POS & Inventory Management
          </p>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-emerald-400 text-[11px] font-semibold mt-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Connected to MongoDB Atlas</span>
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-slate-800/95 border border-slate-700/80 rounded-2xl p-5 sm:p-8 shadow-2xl">
          {error && (
            <div className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Staff Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="e.g. owner@auraluxe.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-base sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-base sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Sign In to ERP Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick-Click Demo Credentials */}
          <div className="mt-8 pt-6 border-t border-slate-700/60">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-3 text-center">
              Quick 1-Click Login Presets (ক্লিক করলেই সরাসরি লগইন হবে)
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickLogin('owner@auraluxe.com', 'admin123')}
                className="p-2.5 rounded-lg bg-slate-900/60 hover:bg-slate-900 border border-slate-700 text-left transition-colors cursor-pointer group disabled:opacity-50"
              >
                <div className="font-bold text-white group-hover:text-blue-400">Super Admin</div>
                <div className="text-[10px] text-slate-400 truncate">owner@auraluxe.com</div>
                <div className="text-[10px] text-emerald-400 font-mono mt-0.5">Pass: admin123</div>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickLogin('manager@auraluxe.com', 'manager123')}
                className="p-2.5 rounded-lg bg-slate-900/60 hover:bg-slate-900 border border-slate-700 text-left transition-colors cursor-pointer group disabled:opacity-50"
              >
                <div className="font-bold text-white group-hover:text-blue-400">Store Manager</div>
                <div className="text-[10px] text-slate-400 truncate">manager@auraluxe.com</div>
                <div className="text-[10px] text-emerald-400 font-mono mt-0.5">Pass: manager123</div>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickLogin('cashier@auraluxe.com', 'cashier123')}
                className="p-2.5 rounded-lg bg-slate-900/60 hover:bg-slate-900 border border-slate-700 text-left transition-colors cursor-pointer group disabled:opacity-50"
              >
                <div className="font-bold text-white group-hover:text-blue-400">Front Cashier</div>
                <div className="text-[10px] text-slate-400 truncate">cashier@auraluxe.com</div>
                <div className="text-[10px] text-emerald-400 font-mono mt-0.5">Pass: cashier123</div>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleQuickLogin('store@auraluxe.com', 'store123')}
                className="p-2.5 rounded-lg bg-slate-900/60 hover:bg-slate-900 border border-slate-700 text-left transition-colors cursor-pointer group disabled:opacity-50"
              >
                <div className="font-bold text-white group-hover:text-blue-400">Storekeeper</div>
                <div className="text-[10px] text-slate-400 truncate">store@auraluxe.com</div>
                <div className="text-[10px] text-emerald-400 font-mono mt-0.5">Pass: store123</div>
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-slate-500 mt-6">
          Accessories Shop Management ERP v2.4 • MongoDB Cloud Database
        </p>
      </div>
    </div>
  );
};

