import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Stethoscope, MapPin, AlertTriangle, Calendar, Clock, FileText,
  FileSearch, Sparkles, Pill, FlaskConical, Activity, Droplet, BedDouble, Scissors,
  Shield, CreditCard, Video, Bell, Syringe, MessageSquare, User, Settings, LogOut,
  Menu, X, Building2, ArrowLeftRight
} from 'lucide-react';
import MedoraLogo from '../components/MedoraLogo';
import { useAuth, ROLE_DASHBOARD_MAP } from '../context/AuthContext';

export default function DashboardLayout({ children, title, subtitle }) {
  const { user, logout, appMode, switchMode, notifications } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const roleHome = ROLE_DASHBOARD_MAP[user?.role] || '/dashboard/patient';

  const navGroups = [
    {
      heading: 'Workspace',
      items: [
        { label: 'Role Dashboard', to: roleHome, icon: LayoutDashboard },
        { label: 'User Profile & Consent', to: '/profile', icon: User },
        { label: 'Notifications', to: '/notifications', icon: Bell },
      ],
    },
    {
      heading: 'Discovery & AI',
      items: [
        { label: 'Find Doctors', to: '/find-doctors', icon: Stethoscope },
        { label: 'Compare Doctors', to: '/compare-doctors', icon: ArrowLeftRight },
        { label: 'Find Hospitals', to: '/find-hospitals', icon: Building2 },
        { label: 'GPS Live Map', to: '/gps-map', icon: MapPin },
        { label: 'AI Health Assistant', to: '/ai-assistant', icon: Sparkles },
        { label: 'AI Report Analyzer', to: '/ai-report-analyzer', icon: FileSearch },
      ],
    },
    {
      heading: 'Clinical Workflows',
      items: [
        { label: 'Appointments', to: '/appointments', icon: Calendar },
        { label: 'Queue Management', to: '/queue-management', icon: Clock },
        { label: 'Telemedicine', to: '/telemedicine', icon: Video },
        { label: 'Medical History', to: '/medical-history', icon: FileText },
        { label: 'Medical Reports', to: '/medical-reports', icon: FileText },
        { label: 'Prescriptions', to: '/prescriptions', icon: Pill },
        { label: 'Patient Monitoring', to: '/patient-monitoring', icon: Activity },
        { label: 'Medicine Reminders', to: '/medicine-reminders', icon: Bell },
        { label: 'Vaccinations', to: '/vaccinations', icon: Syringe },
      ],
    },
    {
      heading: 'Hospital Services',
      items: [
        { label: 'Emergency SOS', to: '/emergency-sos', icon: AlertTriangle, danger: true },
        { label: 'Laboratory', to: '/laboratory', icon: FlaskConical },
        { label: 'Pharmacy', to: '/pharmacy', icon: Pill },
        { label: 'Blood Bank', to: '/blood-bank', icon: Droplet },
        ...(['admin', 'doctor', 'nurse'].includes(user?.role) ? [{ label: 'Bed & ICU Management', to: '/bed-management', icon: BedDouble }] : []),
        { label: 'Surgery Management', to: '/surgery-management', icon: Scissors },
        { label: 'Insurance', to: '/insurance', icon: Shield },
        { label: 'Billing & Invoices', to: '/billing', icon: CreditCard },
        { label: 'Patient Feedback', to: '/feedback', icon: MessageSquare },
        ...(user?.role === 'admin' ? [{ label: 'Admin Settings', to: '/admin-settings', icon: Settings }] : []),
      ],
    },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-navy-950 text-slate-300">
      <div className="p-4 border-b border-navy-800 flex items-center justify-between">
        <Link to="/">
          <MedoraLogo darkText={false} size="sm" />
        </Link>
        <button className="lg:hidden p-1 text-slate-400" onClick={() => setSidebarOpen(false)}>
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-3 border-b border-navy-800/80 bg-navy-900/50">
        <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
        <div className="flex items-center justify-between mt-1">
          <span className="text-[11px] uppercase tracking-wider px-2 py-0.5 rounded bg-medcyan-500/20 text-medcyan-400 font-semibold">
            {user?.role?.replace('_', ' ')}
          </span>
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${appMode === 'demo' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
            {appMode === 'demo' ? 'DEMO' : 'REAL'}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.heading}>
            <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">{group.heading}</p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                        item.danger
                          ? 'text-red-400 hover:bg-red-500/15'
                          : isActive
                          ? 'bg-gradient-to-r from-medcyan-600 to-medteal-600 text-white shadow-sm'
                          : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-navy-800">
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-navy-800 hover:bg-red-600/20 hover:text-red-300 text-slate-300 text-xs font-semibold transition"
        >
          <LogOut className="w-4 h-4" /> Secure Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-slate-100">
              <Menu className="w-5 h-5 text-navy-900" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-navy-900 truncate">{title || 'MEDORA AI Console'}</h1>
              {subtitle && <p className="text-xs text-slate-500 truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => switchMode(appMode === 'demo' ? 'real' : 'demo')}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                appMode === 'demo' ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}
            >
              {appMode === 'demo' ? 'Demo Data Isolated' : 'Real Integration Mode'}
            </button>
            <Link
              to="/emergency-sos"
              className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <AlertTriangle className="w-3.5 h-3.5" /> SOS 112
            </Link>
            <Link to="/notifications" className="relative p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700">
              <Bell className="w-4 h-4" />
              {notifications.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-medcyan-500 text-white text-[10px] flex items-center justify-center font-bold">
                  {Math.min(notifications.length, 9)}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
