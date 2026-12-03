import React, { useEffect, useState } from 'react';
import { Settings, Server, Shield } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function AdminSettingsPage() {
  const { appMode, switchMode } = useAuth();
  const [health, setHealth] = useState(null);

  useEffect(() => {
    api.get('/health').then((r) => setHealth(r.data)).catch(() => {});
  }, []);

  return (
    <DashboardLayout title="Hospital Admin System Settings" subtitle="Environment health, Gemini API status, MongoDB connection & Demo/Real mode governance">
      <div className="grid md:grid-cols-2 gap-6 text-xs">
        <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-3">
          <h2 className="text-base font-bold text-navy-900 flex items-center gap-2"><Server className="w-5 h-5 text-medcyan-600" /> Backend & Integration Status</h2>
          <p>Service: <strong>{health?.service || 'Checking...'}</strong></p>
          <p>Database Mode: <strong>{health?.database?.mode || 'in-memory-demo-store'}</strong></p>
          <p>Gemini AI Live Key: <strong>{health?.geminiConfigured ? 'Configured (Live Gemini)' : 'Not Set (Intelligent Demo Engine)'}</strong></p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-3">
          <h2 className="text-base font-bold text-navy-900 flex items-center gap-2"><Settings className="w-5 h-5 text-medcyan-600" /> Data Isolation Mode</h2>
          <p className="text-slate-600">
            MEDORA AI strictly isolates synthetic demo data from real patient registrations. Never mix synthetic demo records with real patient records.
          </p>
          <div className="flex gap-2 pt-2">
            <button onClick={() => switchMode('demo')} className={`px-4 py-2 rounded-xl font-bold ${appMode === 'demo' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700'}`}>
              Demo Mode
            </button>
            <button onClick={() => switchMode('real')} className={`px-4 py-2 rounded-xl font-bold ${appMode === 'real' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
              Real Integration Mode
            </button>
          </div>
          <p className="text-[11px] text-slate-500 flex items-center gap-1 pt-2"><Shield className="w-3.5 h-3.5" /> Role-Based Access Control enforced on all backend routes.</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
