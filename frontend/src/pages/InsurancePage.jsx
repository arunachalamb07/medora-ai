import React, { useEffect, useState } from 'react';
import { Shield } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function InsurancePage() {
  const { appMode } = useAuth();
  const [bills, setBills] = useState([]);
  const [provider, setProvider] = useState('Star Health Demo Shield');
  const [policyNumber, setPolicyNumber] = useState('DEMO-POL-88412');

  const load = async () => {
    const { data } = await api.get(`/clinical/bills?mode=${appMode}`);
    setBills(data.bills || []);
  };

  useEffect(() => {
    load();
  }, [appMode]);

  const submitClaim = async (billId) => {
    await api.patch(`/clinical/bills/${billId}`, {
      insuranceProvider: provider,
      policyNumber,
      claimStatus: 'Approved (Demo)',
    });
    load();
  };

  return (
    <DashboardLayout title="Health Insurance & Claim Tracking" subtitle="Manage policy details and track claim processing (Clearly Labeled Demo Processing)">
      <div className="space-y-6">
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
          Demo Notice: Insurance claim submissions and approvals shown here are simulated for prototype evaluation.
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 grid sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Insurance Provider</label>
            <input value={provider} onChange={(e) => setProvider(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Policy Number</label>
            <input value={policyNumber} onChange={(e) => setPolicyNumber(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200" />
          </div>
        </div>

        <div className="space-y-3">
          {bills.map((b) => (
            <div key={b._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <h3 className="font-bold text-sm text-navy-900 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-medcyan-600" /> {b.invoiceNumber} — ₹{b.totalAmount}
                </h3>
                <p className="text-slate-500 mt-1">Provider: {b.insuranceProvider || 'None'} • Claim Status: <strong className="text-navy-900">{b.claimStatus}</strong></p>
              </div>
              <button onClick={() => submitClaim(b._id)} className="px-4 py-2 rounded-xl bg-navy-900 text-white font-bold">
                Process Demo Claim
              </button>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
