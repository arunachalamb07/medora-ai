import React, { useEffect, useState } from 'react';
import { Scissors, CheckSquare } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

export default function SurgeryManagementPage() {
  const [surgeries, setSurgeries] = useState([]);

  const load = async () => {
    try {
      const { data } = await api.get('/clinical/surgeries');
      setSurgeries(data.surgeries || []);
    } catch {
      // restricted to doctor/nurse/admin
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    await api.patch(`/clinical/surgeries/${id}`, { status });
    load();
  };

  return (
    <DashboardLayout title="Surgery & Operating Room Management" subtitle="Scheduling, surgeon assignment, pre-operative checklist & post-op status">
      <div className="space-y-4">
        {surgeries.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center text-xs text-slate-500 border border-slate-200">
            Surgery workflow is accessible to authorized Doctors, Nurses, and Hospital Administrators.
          </div>
        ) : (
          surgeries.map((s) => (
            <div key={s._id} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-navy-900 flex items-center gap-2">
                    <Scissors className="w-4 h-4 text-medcyan-600" /> {s.procedureName}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Patient: <strong>{s.patientName}</strong> • Surgeon: <strong>{s.surgeonName}</strong> • {s.operatingRoom} • {s.scheduledDate}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-navy-900 text-medcyan-400 text-xs font-bold">{s.status}</span>
              </div>

              <div className="space-y-1.5 text-xs">
                <p className="font-bold text-slate-500 uppercase">Pre-Operative Checklist</p>
                {(s.preOpChecklist || []).map((c, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-slate-700">
                    <CheckSquare className={`w-4 h-4 ${c.completed ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span className={c.completed ? 'line-through text-slate-400' : ''}>{c.item}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                {['Scheduled', 'Pre-Op Ready', 'In-Progress', 'Post-Op Monitoring', 'Completed'].map((st) => (
                  <button
                    key={st}
                    onClick={() => updateStatus(s._id, st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${s.status === st ? 'bg-medcyan-600 text-white border-medcyan-600' : 'bg-slate-50 border-slate-200 text-slate-700'}`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
}
