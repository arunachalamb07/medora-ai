import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle, XCircle } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

export default function MedicineReminderPage() {
  const [reminders, setReminders] = useState([]);

  const load = async () => {
    const { data } = await api.get('/clinical/reminders');
    setReminders(data.reminders || []);
  };

  useEffect(() => {
    load();
  }, []);

  const logDose = async (id, action) => {
    await api.post(`/clinical/reminders/${id}/log`, { action });
    load();
  };

  return (
    <DashboardLayout title="Medicine Reminders & Adherence" subtitle="Doctor-prescribed dosage schedules (morning/afternoon/night) & missed dose tracking">
      <div className="space-y-4">
        <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-200 text-xs text-navy-900">
          Safety Policy: Dosages shown below are locked to what was entered by your prescribing doctor and cannot be altered autonomously.
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {reminders.map((r) => (
            <div key={r._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 space-y-3 text-xs">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-navy-900 flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-medcyan-600" /> {r.medicineName}
                  </h3>
                  <p className="text-slate-600 font-semibold mt-0.5">{r.dosage}</p>
                  <p className="text-slate-500 mt-1">
                    Schedule: {[r.schedule?.morning && 'Morning', r.schedule?.afternoon && 'Afternoon', r.schedule?.night && 'Night'].filter(Boolean).join(' • ')}
                  </p>
                  <p className="text-slate-400">{r.startDate} to {r.endDate}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-700">{r.takenCount} Taken</p>
                  <p className="font-bold text-red-600">{r.missedCount} Missed</p>
                </div>
              </div>
              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button onClick={() => logDose(r._id, 'taken')} className="flex-1 py-2 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Mark Taken
                </button>
                <button onClick={() => logDose(r._id, 'missed')} className="flex-1 py-2 rounded-xl bg-red-50 text-red-700 font-bold flex items-center justify-center gap-1">
                  <XCircle className="w-3.5 h-3.5" /> Log Missed
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
