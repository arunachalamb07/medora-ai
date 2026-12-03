import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, AlertTriangle, Sparkles, ShieldCheck, LogOut, LayoutDashboard } from 'lucide-react';
import MedoraLogo from './MedoraLogo';
import { useAuth, ROLE_DASHBOARD_MAP } from '../context/AuthContext';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user, logout, appMode, switchMode } = useAuth();
  const navigate = useNavigate();

  const links = [
    { label: 'Home', to: '/' },
    { label: 'Find Doctors', to: '/find-doctors' },
    { label: 'Hospitals', to: '/find-hospitals' },
    { label: 'Treatments', to: '/#treatments' },
    { label: 'AI Health Assistant', to: '/ai-assistant' },
    { label: 'Emergency', to: '/emergency-sos' },
    { label: 'About', to: '/#about' },
  ];

  const handleNavClick = (to) => {
    setOpen(false);
    if (to.startsWith('/#')) {
      const id = to.slice(2);
      navigate('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    }
  };

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0">
          <MedoraLogo size="sm" />
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {links.map((l) =>
            l.to.startsWith('/#') ? (
              <button
                key={l.label}
                onClick={() => handleNavClick(l.to)}
                className="px-3 py-2 text-sm font-medium text-slate-700 hover:text-navy-900 hover:bg-slate-100 rounded-lg transition"
              >
                {l.label}
              </button>
            ) : (
              <NavLink
                key={l.label}
                to={l.to}
                className={({ isActive }) =>
                  `px-3 py-2 text-sm font-medium rounded-lg transition ${
                    l.label === 'Emergency'
                      ? 'text-red-600 hover:bg-red-50 font-semibold flex items-center gap-1'
                      : isActive
                      ? 'bg-navy-900 text-white'
                      : 'text-slate-700 hover:text-navy-900 hover:bg-slate-100'
                  }`
                }
              >
                {l.label === 'Emergency' && <AlertTriangle className="w-3.5 h-3.5" />}
                {l.label === 'AI Health Assistant' && <Sparkles className="w-3.5 h-3.5 inline mr-1 text-medcyan-500" />}
                {l.label}
              </NavLink>
            )
          )}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          <button
            onClick={() => switchMode(appMode === 'demo' ? 'real' : 'demo')}
            title="Toggle Demo Mode vs Real Integration Mode"
            className={`px-2.5 py-1.5 rounded-full text-xs font-semibold border transition flex items-center gap-1.5 ${
              appMode === 'demo'
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            {appMode === 'demo' ? 'Demo Mode' : 'Real Mode'}
          </button>

          {isAuthenticated ? (
            <>
              <Link
                to={ROLE_DASHBOARD_MAP[user.role] || '/dashboard/patient'}
                className="px-3.5 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition flex items-center gap-1.5"
              >
                <LayoutDashboard className="w-4 h-4 text-medcyan-400" />
                Dashboard
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-xl text-sm font-semibold text-navy-900 hover:bg-slate-100 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-navy-900 to-medcyan-600 text-white text-sm font-semibold shadow-sm hover:shadow-glow transition"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        <button
          className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-2">
          {links.map((l) => (
            <Link
              key={l.label}
              to={l.to.startsWith('/#') ? '/' : l.to}
              onClick={() => handleNavClick(l.to)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              {l.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2">
            {isAuthenticated ? (
              <Link
                to={ROLE_DASHBOARD_MAP[user.role] || '/dashboard/patient'}
                onClick={() => setOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold"
              >
                Open {user.role.replace('_', ' ')} Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="flex-1 text-center py-2 rounded-xl border border-slate-300 text-sm font-semibold">
                  Login
                </Link>
                <Link to="/register" onClick={() => setOpen(false)} className="flex-1 text-center py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
