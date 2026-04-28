import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Zap, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import ErrorAlert from '../components/ErrorAlert';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || '/dashboard';
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { setError('All fields are required'); return; }
    setLoading(true); setError('');
    try {
      await login(form.email, form.password);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center shadow-hard">
              <Zap size={28} className="text-white" />
            </div>
            <span className="text-3xl font-black text-white">Workshop<span className="text-gradient">Hub</span></span>
          </div>
          <h1 className="text-2xl font-black text-white">Welcome back</h1>
          <p className="text-slate-400 mt-1">Sign in to your account</p>
        </div>

        {/* Card */}
        <div className="bg-slate-900 border-2 border-slate-700 rounded-2xl p-8 shadow-hard">
          <ErrorAlert message={error} onDismiss={() => setError('')} />

          <form onSubmit={handleSubmit} className="space-y-5 mt-4">
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  className="input-field pl-10"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPwd ? 'text' : 'password'}
                  className="input-field pl-10 pr-12"
                  placeholder="Your password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors">
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} id="login-submit"
              className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? (
                <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing in...</>
              ) : (
                <>Sign In <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-6 p-4 bg-slate-800/60 border border-slate-700 rounded-xl">
            <p className="text-xs text-slate-400 font-bold uppercase mb-2">Demo Accounts</p>
            <div className="space-y-3 text-xs text-slate-400">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p>👑 Admin</p>
                  <p className="text-white font-mono text-sm">admin@workshophub.com / admin123</p>
                </div>
                <button
                  type="button"
                  onClick={() => setForm({ email: 'admin@workshophub.com', password: 'admin123' })}
                  className="btn-secondary text-xs py-2 px-3"
                >Use Admin</button>
              </div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p>👤 User</p>
                  <p className="text-white font-mono text-sm">user@workshophub.com / user123</p>
                </div>
                <button
                  type="button"
                  onClick={() => setForm({ email: 'user@workshophub.com', password: 'user123' })}
                  className="btn-secondary text-xs py-2 px-3"
                >Use User</button>
              </div>
            </div>
          </div>

          <p className="text-center text-slate-400 mt-6 font-medium">
            Don't have an account?{' '}
            <Link to="/signup" className="text-primary-400 hover:text-primary-300 font-bold">Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
