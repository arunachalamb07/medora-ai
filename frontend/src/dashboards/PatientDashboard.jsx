import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, FileText, Pill, Bell, PhoneCall, Activity, ArrowRight, HeartPulse } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import { VitalsTrendChart } from '../charts/HealthCharts';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function PatientDashboard() {
  const { user, appMode } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [labs, setLabs] = useState([]);
  const [vitals, setVitals] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [a, r, rem, l, v] = await Promise.all([
          api.get(`/clinical/appointments?mode=${appMode}`),
          api.get(`/clinical/records?mode=${appMode}`),
          api.get('/clinical/reminders'),
          api.get(`/clinical/labs?mode=${appMode}`),
          api.get('/clinical/vitals'),
        ]);
        setAppointments(a.data.appointments || []);
        setRecords(r.data.records || []);
        setReminders(rem.data.reminders || []);
        setLabs(l.data.labTests || []);
        setVitals(v.data.series || []);
      } catch {
        // handled cleanly
      }
    };
    load();
  }, [appMode]);

  const upcoming = appointments.filter((a) => !['Completed', 'Cancelled'].includes(a.status));
  const previous = appointments.filter((a) => a.status === 'Completed');
  const prescriptions = records.flatMap((r) => r.prescriptions || []);

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name}`}
      subtitle={`Patient ID: ${user?.uniquePatientId || 'Assigned on Registration'} • Blood Group: ${user?.bloodGroup || 'Unknown'}`}
    >
      <div className="space-y-6">
        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Upcoming Appointments" value={upcoming.length} subtitle="Active OPD / Telehealth" icon={Calendar} accent="cyan" />
          <StatCard title="Active Prescriptions" value={prescriptions.length} subtitle="Doctor-approved medicines" icon={Pill} accent="emerald" />
          <StatCard title="Medical Reports" value={labs.length + records.length} subtitle="Lab & clinical records" icon={FileText} accent="navy" />
          <StatCard title="Medicine Reminders" value={reminders.length} subtitle="Daily dose schedules" icon={Bell} accent="amber" />
        </div>

        {/* Health Vitals & Emergency Contact */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-card border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
                  <HeartPulse className="w-5 h-5 text-medcyan-600" /> Health Monitoring Trends
                </h2>
                <p className="text-xs text-slate-500">Clearly labeled simulated readings in Demo Mode</p>
              </div>
              <Link to="/patient-monitoring" className="text-xs font-semibold text-medcyan-600 hover:underline flex items-center gap-1">
                Full Monitor <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <VitalsTrendChart data={vitals} />
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-5">
            <div>
              <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-red-600" /> Emergency Contacts
              </h2>
              <div className="mt-3 space-y-2">
                {(user?.emergencyContacts?.length ? user.emergencyContacts : [{ name: 'National Emergency', relation: 'India Helpline', phone: '112' }]).map((c, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-red-50/70 border border-red-100 text-xs">
                    <p className="font-bold text-navy-900">{c.name} ({c.relation})</p>
                    <p className="text-red-700 font-semibold mt-0.5">{c.phone}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-navy-900">Recommended Follow-ups</h3>
              <div className="mt-2 space-y-2">
                {appointments.filter((a) => a.followUpDate).slice(0, 2).map((a) => (
                  <div key={a._id} className="p-3 rounded-xl bg-cyan-50/70 border border-cyan-100 text-xs">
                    <p className="font-semibold text-navy-900">{a.doctorName} ({a.department})</p>
                    <p className="text-medcyan-600 font-medium">Follow-up: {a.followUpDate}</p>
                  </div>
                ))}
              </div>
            </div>

            <Link to="/ai-report-analyzer" className="block w-full text-center py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800 transition">
              Analyze Lab Report with AI
            </Link>
          </div>
        </div>

        {/* Appointments & Prescriptions */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-navy-900">Upcoming & Previous Consultations</h2>
              <Link to="/appointments" className="text-xs font-semibold text-medcyan-600 hover:underline">Book New</Link>
            </div>
            <div className="space-y-3">
              {[...upcoming, ...previous].slice(0, 4).map((apt) => (
                <div key={apt._id} className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-navy-900">{apt.doctorName}</p>
                    <p className="text-xs text-slate-500">{apt.department} • {apt.date} at {apt.slot}</p>
                    <p className="text-[11px] font-semibold text-medcyan-600 mt-0.5">Token: {apt.tokenNumber} • Queue #{apt.queueNumber}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">{apt.status}</span>
                </div>
              ))}
              {appointments.length === 0 && <p className="text-xs text-slate-500">No appointments yet in this mode.</p>}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-navy-900">Active Prescriptions & Reminders</h2>
              <Link to="/medicine-reminders" className="text-xs font-semibold text-medcyan-600 hover:underline">View Schedule</Link>
            </div>
            <div className="space-y-3">
              {reminders.slice(0, 4).map((r) => (
                <div key={r._id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-navy-900">{r.medicineName}</p>
                    <p className="text-xs text-slate-600">{r.dosage}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {[r.schedule?.morning && 'Morning', r.schedule?.afternoon && 'Afternoon', r.schedule?.night && 'Night'].filter(Boolean).join(' • ')}
                    </p>
                  </div>
                  <div className="text-right text-xs">
                    <span className="text-emerald-700 font-bold">{r.takenCount} taken</span>
                    <p className="text-slate-400 text-[11px]">{r.missedCount} missed</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
