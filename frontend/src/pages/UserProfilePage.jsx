import React, { useEffect, useState } from 'react';
import { ShieldCheck, Save } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function UserProfilePage() {
  const { user, updateUserLocal } = useAuth();
  const [profile, setProfile] = useState(user || {});
  const [auditLogs, setAuditLogs] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/auth/profile').then((r) => setProfile(r.data.user)).catch(() => {});
    api.get('/auth/audit-logs').then((r) => setAuditLogs(r.data.logs || [])).catch(() => {});
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    const { data } = await api.put('/auth/profile', {
      name: profile.name,
      phone: profile.phone,
      age: profile.age ? Number(profile.age) : undefined,
      bloodGroup: profile.bloodGroup,
      address: profile.address,
      consentSettings: profile.consentSettings,
    });
    updateUserLocal(data.user);
    setMsg('Profile and consent preferences saved securely.');
  };

  return (
    <DashboardLayout title="User Profile, Privacy & Consent Control" subtitle="Indian healthcare data protection, consent-based sharing & access audit trail">
      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={saveProfile} className="lg:col-span-7 bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4 text-xs">
          <h2 className="text-base font-bold text-navy-900">Personal & Clinical Profile</h2>
          {msg && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 font-semibold">{msg}</div>}

          <div className="grid sm:grid-cols-2 gap-3">
            <label>Full Name<input value={profile.name || ''} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></label>
            <label>Phone<input value={profile.phone || ''} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></label>
            <label>Age<input type="number" value={profile.age || ''} onChange={(e) => setProfile({ ...profile, age: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></label>
            <label>Blood Group<input value={profile.bloodGroup || ''} onChange={(e) => setProfile({ ...profile, bloodGroup: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></label>
            <label className="sm:col-span-2">Address<input value={profile.address || ''} onChange={(e) => setProfile({ ...profile, address: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></label>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            <h3 className="font-bold text-navy-900 flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-medcyan-600" /> Consent-Based Medical Data Permissions</h3>
            {[
              ['shareWithDoctors', 'Allow authorized consulting doctors to view my medical history'],
              ['shareWithLabs', 'Allow diagnostic labs to attach digital test reports'],
              ['shareWithPharmacy', 'Allow pharmacy staff to verify active prescriptions'],
              ['emergencyAccessOverride', 'Allow emergency response access during active SOS'],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(profile.consentSettings?.[key])}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      consentSettings: { ...(profile.consentSettings || {}), [key]: e.target.checked },
                    })
                  }
                />
                {label}
              </label>
            ))}
          </div>

          <button type="submit" className="px-5 py-2.5 rounded-xl bg-navy-900 text-white font-bold flex items-center gap-2">
            <Save className="w-4 h-4" /> Save Profile & Consent
          </button>
        </form>

        <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-3">
          <h2 className="text-base font-bold text-navy-900">Health Record Access Audit Log</h2>
          <div className="space-y-2 max-h-96 overflow-y-auto text-xs">
            {auditLogs.slice(0, 12).map((log) => (
              <div key={log._id} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="font-bold text-navy-900">{log.action}</p>
                <p className="text-slate-600">Actor: {log.actorName} ({log.actorRole})</p>
                <p className="text-[11px] text-slate-400">{new Date(log.timestamp).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
