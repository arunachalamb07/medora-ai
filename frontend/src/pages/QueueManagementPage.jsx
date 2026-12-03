import React, { useEffect, useState } from 'react';
import { Clock, RefreshCw } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function QueueManagementPage() {
  const { appMode, socket } = useAuth();
  const [appointments, setAppointments] = useState([]);

  const load = async () => {
    const { data } = await api.get(`/clinical/appointments?mode=${appMode}`);
    setAppointments(data.appointments || []);
  };

  useEffect(() => {
    load();
    if (socket) {
      socket.on('queue_update', load);
      return () => socket.off('queue_update', load);
    }
  }, [appMode, socket]);

  const changeStatus = async (id, status) => {
    await api.patch(`/clinical/appointments/${id}`, { status });
    load();
  };

  return (
    <DashboardLayout title="Appointment & OPD Queue Management" subtitle="Live digital token queue, estimated wait time, reschedule & cancellation">
      <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-medcyan-600" /> Active Appointment Tokens
          </h2>
          <button onClick={load} className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-semibold flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        <div className="space-y-3">
          {appointments.map((apt) => (
            <div key={apt._id} className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-navy-900 text-medcyan-400 text-xs font-extrabold">{apt.tokenNumber}</span>
                  <span className="text-sm font-bold text-navy-900">{apt.doctorName}</span>
                  <span className="text-xs text-slate-500">({apt.department})</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {apt.date} • {apt.slot} • Queue #{apt.queueNumber} • Est. Wait: <strong>{apt.estimatedWaitMinutes} mins</strong>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-cyan-50 text-medcyan-600 text-xs font-bold">{apt.status}</span>
                {apt.status === 'Booked' && (
                  <>
                    <button onClick={() => changeStatus(apt._id, 'Checked-In')} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold">
                      Check-In
                    </button>
                    <button onClick={() => changeStatus(apt._id, 'Cancelled')} className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-semibold">
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
