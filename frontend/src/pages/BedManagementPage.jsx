import React, { useEffect, useState } from 'react';
import { BedDouble } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function BedManagementPage() {
  const { user } = useAuth();
  const [beds, setBeds] = useState([]);
  const [filter, setFilter] = useState('All');

  const load = async () => {
    const { data } = await api.get('/clinical/beds');
    setBeds(data.beds || []);
  };

  useEffect(() => {
    load();
  }, []);

  const canManage = ['admin', 'nurse', 'doctor'].includes(user?.role);

  const updateStatus = async (id, status) => {
    await api.patch(`/clinical/beds/${id}`, { status });
    load();
  };

  const filtered = filter === 'All' ? beds : beds.filter((b) => b.wardType === filter);

  return (
    <DashboardLayout title="Bed, ICU & Ward Management" subtitle="General Ward, Private Rooms, ICU & Emergency Bed Status (Clearly Marked Demo Data)">
      <div className="space-y-6">
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
          Demo Hospital Capacity Data: Connect an authorized Hospital Information System (HIS) API for live real-world bed feeds.
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'General Ward', 'Private Room', 'ICU', 'Emergency'].map((w) => (
            <button
              key={w}
              onClick={() => setFilter(w)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${filter === w ? 'bg-navy-900 text-white border-navy-900' : 'bg-white border-slate-200 text-slate-700'}`}
            >
              {w}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((b) => (
            <div key={b._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm text-navy-900 flex items-center gap-1.5">
                  <BedDouble className="w-4 h-4 text-medcyan-600" /> {b.bedNumber}
                </span>
                <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                  b.status === 'Available' ? 'bg-emerald-100 text-emerald-700' :
                  b.status === 'Occupied' ? 'bg-navy-900 text-white' : 'bg-amber-100 text-amber-800'
                }`}>{b.status}</span>
              </div>
              <p className="font-semibold text-medcyan-600">{b.wardType}</p>
              <p className="text-slate-500">{b.wardName}</p>
              {b.patientName && <p className="text-navy-900 font-semibold">Occupant: {b.patientName}</p>}
              {canManage && (
                <div className="flex gap-1 pt-2 border-t border-slate-100">
                  {['Available', 'Occupied', 'Cleaning'].map((st) => (
                    <button key={st} onClick={() => updateStatus(b._id, st)} className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 font-semibold">
                      {st}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
