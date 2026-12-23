import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';

interface AdminLoginProps {
  onLoginSuccess?: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!supabase) {
        throw new Error('Supabase is not configured.');
      }

      const { data, error: fetchError } = await supabase
        .from('admins')
        .select('*')
        .eq('email', email.trim().toLowerCase())
        .eq('password', password.trim())
        .single();

      if (fetchError || !data) {
        throw new Error('Invalid email or password.');
      }

      // Keep the authenticated admin identity available to dashboard permissions.
      localStorage.setItem('adminName', data.name);
      localStorage.setItem('adminEmail', String(data.email || email).trim().toLowerCase());

      if (onLoginSuccess) {
        onLoginSuccess();
      }
    } catch (err: any) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="transit-dot-grid flex min-h-screen items-center justify-center bg-[#F6F8FC] p-4">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-card">
        {/* Solar Navy Top Band */}
        <div
          className="px-8 py-8 text-center text-white"
          style={{
            background:
              'radial-gradient(circle at 86% 20%, rgba(249, 115, 22, 0.36) 0%, transparent 48%), linear-gradient(135deg, #091229 0%, #0F1D40 60%, #1D4ED8 100%)',
          }}
        >
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-orange-500 text-lg font-extrabold text-white shadow-solar">
            U
          </div>
          <p className="mt-3 text-[11px] font-extrabold uppercase tracking-[0.18em] text-orange-300">
            UniRide Control Centre
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white">Admin Login</h2>
          <p className="mt-1.5 text-xs text-blue-100/90">UniRide System Admin Access</p>
        </div>

        <div className="p-7 sm:p-8">
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 block h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                placeholder="admin@uniride.lk"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 block h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 h-12 w-full rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-4 text-sm font-extrabold text-white shadow-solar transition hover:brightness-105 disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          <a
            href="/"
            className="mt-5 block text-center text-xs font-semibold text-slate-400 transition hover:text-blue-600"
          >
            ← Back to UniRide home
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
