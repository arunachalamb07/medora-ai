import React, { useEffect, useState } from 'react';
import { FlaskConical, FileCheck, Clock, Download } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import { downloadLabReportPDF } from '../utils/pdfGenerator';
import api from '../services/api';

export default function LabDashboard() {
  const { appMode } = useAuth();
  const [tests, setTests] = useState([]);

  const load = async () => {
    const { data } = await api.get(`/clinical/labs?mode=${appMode}`);
    setTests(data.labTests || []);
  };

  useEffect(() => {
    load();
  }, [appMode]);

  const advanceStatus = async (test) => {
    const order = ['Pending Collection', 'Sample Collected', 'Processing', 'Completed'];
    const next = order[Math.min(order.indexOf(test.sampleStatus) + 1, order.length - 1)];
    await api.patch(`/clinical/labs/${test._id}`, { sampleStatus: next });
    load();
  };

  return (
    <DashboardLayout title="Laboratory Staff Console" subtitle="Sample collection tracking, diagnostic processing & digital reports">
      <div className="space-y-6">
        <div className="grid sm:grid-cols-3 gap-4">
          <StatCard title="Total Test Requests" value={tests.length} icon={FlaskConical} accent="cyan" />
          <StatCard title="Pending Collection" value={tests.filter((t) => t.sampleStatus === 'Pending Collection').length} icon={Clock} accent="amber" />
          <StatCard title="Completed Reports" value={tests.filter((t) => t.sampleStatus === 'Completed').length} icon={FileCheck} accent="emerald" />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
          <h2 className="text-base font-bold text-navy-900">Active Diagnostic Queue</h2>
          <div className="space-y-3">
            {tests.map((t) => (
              <div key={t._id} className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 text-[11px] font-bold">{t.testCategory}</span>
                    <p className="text-sm font-bold text-navy-900">{t.testName}</p>
                    {t.isSyntheticDemo && <span className="text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">Synthetic Demo</span>}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Patient: {t.patientName} • Ordered by: {t.orderedByDoctor} • Status: <strong className="text-navy-900">{t.sampleStatus}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {t.sampleStatus !== 'Completed' && (
                    <button onClick={() => advanceStatus(t)} className="px-3 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-bold">
                      Advance Status →
                    </button>
                  )}
                  <button
                    onClick={() => downloadLabReportPDF(t)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
