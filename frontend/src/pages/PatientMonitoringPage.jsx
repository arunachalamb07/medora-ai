import React, { useEffect, useState } from 'react';
import { Activity, AlertTriangle, PlusCircle } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { VitalsTrendChart } from '../charts/HealthCharts';
import api from '../services/api';

export default function PatientMonitoringPage() {
  const [series, setSeries] = useState([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [form, setForm] = useState({ heartRate: 76, systolic: 122, diastolic: 80, spo2: 98, temp: 98.5, glucose: 98 });
  const [alertMsg, setAlertMsg] = useState('');

  const load = async () => {
    const { data } = await api.get('/clinical/vitals');
    setSeries(data.series || []);
    setDisclaimer(data.disclaimer);
  };

  useEffect(() => {
    load();
  }, []);

  const submitManualReading = async (e) => {
    e.preventDefault();
    const { data } = await api.post('/clinical/vitals', { ...form, isSimulated: false });
    setAlertMsg(
      data.abnormal
        ? '⚠️ Abnormal vital threshold detected! Doctor notification has been dispatched.'
        : 'Measured vital reading saved to monitoring history.'
    );
    load();
  };

  const latest = series[series.length - 1] || {};

  return (
    <DashboardLayout title="Live Patient Health Monitoring" subtitle="Heart rate, BP, SpO2, Temperature, Blood Glucose & Abnormal Alert Workflow">
      <div className="space-y-6">
        {disclaimer && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" /> {disclaimer}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          {[
            ['Heart Rate', `${latest.heartRate ?? '-'} bpm`],
            ['Blood Pressure', `${latest.systolic ?? '-'}/${latest.diastolic ?? '-'}`],
            ['SpO2', `${latest.spo2 ?? '-'}%`],
            ['Temperature', `${latest.temp ?? '-'} °F`],
            ['Glucose', `${latest.glucose ?? '-'} mg/dL`],
          ].map(([k, v]) => (
            <div key={k} className="bg-white rounded-2xl p-4 shadow-card border border-slate-100">
              <p className="text-[11px] font-semibold uppercase text-slate-500">{k}</p>
              <p className="text-xl font-extrabold text-navy-900 mt-1">{v}</p>
              <span className="text-[10px] text-medcyan-600 font-semibold">{latest.isSimulated ? 'Simulated Demo' : 'Measured Entry'}</span>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white rounded-2xl p-6 shadow-card border border-slate-100">
            <h2 className="text-base font-bold text-navy-900 flex items-center gap-2 mb-3">
              <Activity className="w-5 h-5 text-medcyan-600" /> Vitals Trend Chart
            </h2>
            <VitalsTrendChart data={series} />
          </div>

          <form onSubmit={submitManualReading} className="lg:col-span-4 bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-navy-900 flex items-center gap-1.5">
              <PlusCircle className="w-4 h-4 text-medcyan-600" /> Enter Device / Measured Reading
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <label>HR (bpm)<input type="number" value={form.heartRate} onChange={(e) => setForm({ ...form, heartRate: e.target.value })} className="w-full mt-1 px-2.5 py-2 rounded-lg border border-slate-200" /></label>
              <label>SpO2 (%)<input type="number" value={form.spo2} onChange={(e) => setForm({ ...form, spo2: e.target.value })} className="w-full mt-1 px-2.5 py-2 rounded-lg border border-slate-200" /></label>
              <label>Systolic<input type="number" value={form.systolic} onChange={(e) => setForm({ ...form, systolic: e.target.value })} className="w-full mt-1 px-2.5 py-2 rounded-lg border border-slate-200" /></label>
              <label>Diastolic<input type="number" value={form.diastolic} onChange={(e) => setForm({ ...form, diastolic: e.target.value })} className="w-full mt-1 px-2.5 py-2 rounded-lg border border-slate-200" /></label>
              <label>Temp (°F)<input type="number" step="0.1" value={form.temp} onChange={(e) => setForm({ ...form, temp: e.target.value })} className="w-full mt-1 px-2.5 py-2 rounded-lg border border-slate-200" /></label>
              <label>Glucose<input type="number" value={form.glucose} onChange={(e) => setForm({ ...form, glucose: e.target.value })} className="w-full mt-1 px-2.5 py-2 rounded-lg border border-slate-200" /></label>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-navy-900 text-white font-bold">Record Vital Reading</button>
            {alertMsg && <p className="text-xs font-semibold text-amber-800 bg-amber-50 p-2.5 rounded-xl">{alertMsg}</p>}
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
