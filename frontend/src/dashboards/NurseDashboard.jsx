import React, { useEffect, useState } from 'react';
import { BedDouble, Activity, ClipboardCheck } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function NurseDashboard() {
  const { user } = useAuth();
  const [beds, setBeds] = useState([]);
  const [obsNote, setObsNote] = useState('');
  const [selectedPatient, setSelectedPatient] = useState('');
  const [msg, setMsg] = useState('');

  const loadBeds = async () => {
    const { data } = await api.get('/clinical/beds');
    setBeds(data.beds || []);
  };

  useEffect(() => {
    loadBeds();
  }, []);

  const updateBedStatus = async (id, status) => {
    await api.patch(`/clinical/beds/${id}`, { status });
    loadBeds();
  };

  const logObservation = async (e) => {
    e.preventDefault();
    if (!selectedPatient || !obsNote) return;
    await api.post('/clinical/records', {
      patientId: selectedPatient,
      patientName: selectedPatient,
      visitType: 'IPD',
      department: user?.staffMeta?.department || 'Nursing Care',
      chiefComplaint: 'IPD Nurse Round Observation',
      treatmentPlan: obsNote,
    });
    setMsg(`Logged IPD nursing observation for ${selectedPatient}.`);
    setObsNote('');
  };

  const occupied = beds.filter((b) => b.status === 'Occupied');

  return (
    <DashboardLayout title={`Nurse Station — ${user?.name}`} subtitle={`${user?.staffMeta?.department || 'Ward'} • ${user?.staffMeta?.shift || 'Active Shift'}`}>
      <div className="space-y-6">
        <div className="grid sm:grid-cols-3 gap-4">
          <StatCard title="Occupied Ward/ICU Beds" value={occupied.length} icon={BedDouble} accent="navy" />
          <StatCard title="Beds Available" value={beds.filter((b) => b.status === 'Available').length} icon={ClipboardCheck} accent="emerald" />
          <StatCard title="Beds Cleaning" value={beds.filter((b) => b.status === 'Cleaning').length} icon={Activity} accent="amber" />
        </div>

        {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">{msg}</div>}

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 shadow-card border border-slate-100">
            <h2 className="text-base font-bold text-navy-900 mb-4">IPD Ward & Bed Assignment Monitor (Demo Ward Data)</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {beds.map((bed) => (
                <div key={bed._id} className="p-4 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-navy-900">{bed.bedNumber} ({bed.wardType})</span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      bed.status === 'Available' ? 'bg-emerald-100 text-emerald-700' :
                      bed.status === 'Occupied' ? 'bg-navy-900 text-white' : 'bg-amber-100 text-amber-800'
                    }`}>{bed.status}</span>
                  </div>
                  <p className="text-xs text-slate-500">{bed.wardName}</p>
                  {bed.patientName && <p className="text-xs font-semibold text-medcyan-600">Patient: {bed.patientName}</p>}
                  <div className="flex gap-1.5 pt-1">
                    {['Available', 'Cleaning', 'Occupied'].map((st) => (
                      <button
                        key={st}
                        onClick={() => updateBedStatus(bed._id, st)}
                        className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700"
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-card border border-slate-100">
            <h2 className="text-base font-bold text-navy-900 mb-4">Record IPD Nurse Observation & MAR</h2>
            <form onSubmit={logObservation} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Select Inpatient</label>
                <select
                  required
                  value={selectedPatient}
                  onChange={(e) => setSelectedPatient(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="">-- Choose Occupied Bed Patient --</option>
                  {occupied.map((b) => (
                    <option key={b._id} value={b.patientId || b.patientName}>
                      {b.bedNumber}: {b.patientName} ({b.patientId})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Observation / Medication Administered</label>
                <textarea
                  rows={4}
                  required
                  value={obsNote}
                  onChange={(e) => setObsNote(e.target.value)}
                  placeholder="Vitals stable, IV medication administered on schedule..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-navy-900 text-white font-bold">
                Save Nurse Observation
              </button>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
