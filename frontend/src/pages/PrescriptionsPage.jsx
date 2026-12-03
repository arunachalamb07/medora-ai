import React, { useEffect, useState } from 'react';
import { Pill, Download } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { downloadDischargePDF } from '../utils/pdfGenerator';
import api from '../services/api';

export default function PrescriptionsPage() {
  const { appMode } = useAuth();
  const [records, setRecords] = useState([]);

  useEffect(() => {
    api.get(`/clinical/records?mode=${appMode}`).then((r) => setRecords(r.data.records || [])).catch(() => {});
  }, [appMode]);

  const withRx = records.filter((r) => r.prescriptions?.length > 0);

  return (
    <DashboardLayout title="Doctor-Approved Prescriptions" subtitle="Digital prescriptions with verified dosage schedules">
      <div className="space-y-4">
        {withRx.map((rec) => (
          <div key={rec._id} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-navy-900 text-sm">{rec.doctorName} — {rec.department}</h3>
                <p className="text-xs text-slate-500">Diagnosis: {rec.diagnosis}</p>
              </div>
              <button onClick={() => downloadDischargePDF(rec)} className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" /> Prescription PDF
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              {rec.prescriptions.map((rx, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                  <Pill className="w-4 h-4 text-medcyan-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-navy-900">{rx.medicineName} ({rx.dosage})</p>
                    <p className="text-slate-600">{rx.instructions} • {rx.durationDays} days</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
