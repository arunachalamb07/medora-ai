import React, { useEffect, useState } from 'react';
import { Calendar, Users, CheckCircle, ClipboardPlus, Video } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function DoctorDashboard() {
  const { user, appMode } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [selectedApt, setSelectedApt] = useState(null);
  const [opdForm, setOpdForm] = useState({
    diagnosis: '',
    treatmentPlan: '',
    medicineName: '',
    dosage: '',
    durationDays: 7,
    labOrder: '',
    followUpDate: '',
  });
  const [statusMsg, setStatusMsg] = useState('');

  const loadData = async () => {
    try {
      const { data } = await api.get(`/clinical/appointments?mode=${appMode}`);
      setAppointments(data.appointments || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadData();
  }, [appMode]);

  const updateStatus = async (id, status) => {
    await api.patch(`/clinical/appointments/${id}`, { status });
    loadData();
  };

  const submitOPDConsultation = async (e) => {
    e.preventDefault();
    if (!selectedApt) return;
    await api.patch(`/clinical/appointments/${selectedApt._id}`, {
      status: 'Completed',
      diagnosis: opdForm.diagnosis,
      doctorNotes: opdForm.treatmentPlan,
      followUpDate: opdForm.followUpDate,
    });
    await api.post('/clinical/records', {
      patientId: selectedApt.patientId,
      patientName: selectedApt.patientName,
      visitType: 'OPD',
      department: selectedApt.department,
      hospitalName: selectedApt.hospitalName,
      chiefComplaint: selectedApt.symptoms,
      diagnosis: opdForm.diagnosis,
      treatmentPlan: opdForm.treatmentPlan,
      prescriptions: opdForm.medicineName
        ? [
            {
              medicineName: opdForm.medicineName,
              dosage: opdForm.dosage,
              schedule: { morning: true, afternoon: false, night: true },
              durationDays: Number(opdForm.durationDays || 7),
              instructions: 'As directed by physician',
            },
          ]
        : [],
      labOrders: opdForm.labOrder ? [{ testName: opdForm.labOrder, urgency: 'Routine', status: 'Ordered' }] : [],
    });
    setStatusMsg(`Consultation & prescription saved for ${selectedApt.patientName}.`);
    setSelectedApt(null);
    loadData();
  };

  const waiting = appointments.filter((a) => ['Booked', 'Checked-In', 'In-Consultation'].includes(a.status));
  const completed = appointments.filter((a) => a.status === 'Completed');

  return (
    <DashboardLayout title={`Doctor Console — ${user?.name}`} subtitle={`${user?.staffMeta?.department || 'Clinical'} OPD & Teleconsultation`}>
      <div className="space-y-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Today's Appointments" value={appointments.length} icon={Calendar} accent="navy" />
          <StatCard title="Waiting Queue" value={waiting.length} icon={Users} accent="amber" />
          <StatCard title="Completed" value={completed.length} icon={CheckCircle} accent="emerald" />
          <StatCard title="Telemedicine" value={appointments.filter((a) => a.consultationType === 'Online').length} icon={Video} accent="cyan" />
        </div>

        {statusMsg && <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">{statusMsg}</div>}

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
            <h2 className="text-base font-bold text-navy-900">Patient Queue & Appointments</h2>
            <div className="space-y-3">
              {appointments.map((apt) => (
                <div key={apt._id} className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-navy-900 text-medcyan-400 text-xs font-bold">{apt.tokenNumber}</span>
                      <p className="text-sm font-bold text-navy-900">{apt.patientName}</p>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{apt.symptoms || 'Routine Consultation'} • {apt.slot} ({apt.consultationType})</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => updateStatus(apt._id, 'In-Consultation')}
                      className="px-3 py-1.5 rounded-lg bg-cyan-50 text-medcyan-600 text-xs font-bold hover:bg-cyan-100"
                    >
                      Call Patient
                    </button>
                    <button
                      onClick={() => setSelectedApt(apt)}
                      className="px-3 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-bold hover:bg-navy-800"
                    >
                      Enter OPD Notes
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-card border border-slate-100">
            <h2 className="text-base font-bold text-navy-900 flex items-center gap-2 mb-4">
              <ClipboardPlus className="w-5 h-5 text-medcyan-600" />
              {selectedApt ? `OPD Consultation: ${selectedApt.patientName}` : 'Select a Patient to Record Consultation'}
            </h2>
            {selectedApt ? (
              <form onSubmit={submitOPDConsultation} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Clinical Diagnosis</label>
                  <input
                    required
                    value={opdForm.diagnosis}
                    onChange={(e) => setOpdForm({ ...opdForm, diagnosis: e.target.value })}
                    placeholder="Doctor-entered diagnosis"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Approved Treatment Plan</label>
                  <textarea
                    rows={2}
                    required
                    value={opdForm.treatmentPlan}
                    onChange={(e) => setOpdForm({ ...opdForm, treatmentPlan: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Prescription Medicine</label>
                    <input
                      value={opdForm.medicineName}
                      onChange={(e) => setOpdForm({ ...opdForm, medicineName: e.target.value })}
                      placeholder="e.g. Paracetamol 500mg"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Dosage</label>
                    <input
                      value={opdForm.dosage}
                      onChange={(e) => setOpdForm({ ...opdForm, dosage: e.target.value })}
                      placeholder="1 tab BD"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Order Lab Test</label>
                    <input
                      value={opdForm.labOrder}
                      onChange={(e) => setOpdForm({ ...opdForm, labOrder: e.target.value })}
                      placeholder="e.g. CBC, Lipid Profile"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Follow-Up Date</label>
                    <input
                      type="date"
                      value={opdForm.followUpDate}
                      onChange={(e) => setOpdForm({ ...opdForm, followUpDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>
                <button type="submit" className="w-full py-2.5 rounded-xl bg-navy-900 text-white font-bold">
                  Approve & Save OPD Record
                </button>
              </form>
            ) : (
              <p className="text-xs text-slate-500">Click "Enter OPD Notes" on any patient in the queue to enter diagnosis, prescription, and lab orders.</p>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
