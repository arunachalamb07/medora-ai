import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, ArrowRight, ShieldCheck, KeyRound } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth, ROLE_DASHBOARD_MAP } from '../context/AuthContext';
import api from '../services/api';

const DEMO_ACCOUNTS = [
  { role: 'Patient', email: 'patient@medora.ai' },
  { role: 'Doctor', email: 'doctor@medora.ai' },
  { role: 'Nurse', email: 'nurse@medora.ai' },
  { role: 'Hospital Admin', email: 'admin@medora.ai' },
  { role: 'Pharmacist', email: 'pharmacist@medora.ai' },
  { role: 'Lab Staff', email: 'lab@medora.ai' },
  { role: 'Ambulance Ops', email: 'ambulance@medora.ai' },
];

export default function LoginPage() {
  const [email, setEmail] = useState('patient@medora.ai');
  const [password, setPassword] = useState('Medora@2026');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotMsg, setForgotMsg] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(ROLE_DASHBOARD_MAP[user.role] || '/dashboard/patient');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check credentials and backend server.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setForgotMsg(data.message);
    } catch {
      setForgotMsg('Unable to request reset right now.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-5xl w-full mx-auto px-4 py-10 grid lg:grid-cols-12 gap-8 items-center">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-7 bg-white rounded-3xl p-8 shadow-card border border-slate-100"
        >
          <div className="mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-medcyan-600">Secure JWT Authentication</span>
            <h1 className="text-2xl font-extrabold text-navy-900 mt-1">Sign in to MEDORA AI</h1>
            <p className="text-sm text-slate-500 mt-1">Role-based access to Patient, Clinical, Lab, Pharmacy, Ambulance & Admin consoles.</p>
          </div>

          {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-medcyan-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-medcyan-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <button type="button" onClick={() => setForgotOpen(!forgotOpen)} className="text-medcyan-600 font-semibold hover:underline">
                Forgot password?
              </button>
              <Link to="/register" className="text-navy-900 font-semibold hover:underline">
                Create new account →
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-navy-900 to-medcyan-600 text-white font-bold text-sm hover:shadow-glow transition flex items-center justify-center gap-2"
            >
              {loading ? 'Authenticating...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {forgotOpen && (
            <form onSubmit={handleForgot} className="mt-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
                <KeyRound className="w-4 h-4 text-medcyan-600" /> Password Recovery (Demo Flow)
              </div>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-xs"
                />
                <button type="submit" className="px-3 py-2 rounded-lg bg-navy-900 text-white text-xs font-semibold">
                  Send Reset
                </button>
              </div>
              {forgotMsg && <p className="text-xs text-emerald-700">{forgotMsg}</p>}
            </form>
          )}
        </motion.div>

        {/* Quick 7-Role Demo Selector */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-5 bg-navy-950 text-white rounded-3xl p-7 shadow-xl space-y-4"
        >
          <div className="flex items-center gap-2 text-medcyan-400 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" /> Hackathon Demo Quick-Access
          </div>
          <h2 className="text-lg font-bold">Instant 7-Role Demo Accounts</h2>
          <p className="text-xs text-slate-400">
            Click any role below to auto-fill its demo credentials (Password: <code className="text-cyan-300">Medora@2026</code>). Demo records are strictly isolated from real user accounts.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 pt-1">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword('Medora@2026');
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition flex items-center justify-between text-xs ${
                  email === acc.email
                    ? 'bg-medcyan-500/20 border-medcyan-400 text-white'
                    : 'bg-navy-900/80 border-navy-800 text-slate-300 hover:border-navy-600'
                }`}
              >
                <span className="font-bold">{acc.role}</span>
                <span className="text-cyan-300">{acc.email}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
