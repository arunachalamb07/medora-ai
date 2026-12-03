import React, { useEffect, useState } from 'react';
import { FileText, Download, Upload } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { downloadDischargePDF } from '../utils/pdfGenerator';
import api from '../services/api';

export default function MedicalHistoryPage() {
  const { user, appMode } = useAuth();
  const [records, setRecords] = useState([]);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState('');

  const load = async () => {
    const { data } = await api.get(`/clinical/records?mode=${appMode}`);
    setRecords(data.records || []);
  };

  useEffect(() => {
    load();
  }, [appMode]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    const fd = new FormData();
    fd.append('title', title || file.name);
    fd.append('document', file);
    await api.post('/clinical/records/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setMsg('Medical document uploaded securely to your digital health record.');
    setTitle('');
    setFile(null);
    load();
  };

  return (
    <DashboardLayout title="Digital Health Records & Medical History" subtitle="OPD/IPD timeline, allergies, surgeries, family history & secure document vault">
      <div className="space-y-6">
        <div className="grid md:grid-cols-3 gap-4 text-xs">
          <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-100">
            <h3 className="font-bold text-navy-900 mb-2">Allergies & Conditions</h3>
            <p className="text-slate-600">Allergies: {(user?.allergies || ['None recorded']).join(', ')}</p>
            <p className="text-slate-600 mt-1">Conditions: {(user?.existingConditions || ['None recorded']).join(', ')}</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-100">
            <h3 className="font-bold text-navy-900 mb-2">Previous Surgeries & Family History</h3>
            <p className="text-slate-600">Surgeries: {(user?.previousSurgeries || []).map((s) => `${s.procedure} (${s.year})`).join(', ') || 'None'}</p>
            <p className="text-slate-600 mt-1">Family: {(user?.familyHistory || []).map((f) => `${f.relation}: ${f.condition}`).join(', ') || 'None'}</p>
          </div>
          <form onSubmit={handleUpload} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 space-y-2">
            <h3 className="font-bold text-navy-900 flex items-center gap-1.5"><Upload className="w-4 h-4 text-medcyan-600" /> Upload Medical Document</h3>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Document title" className="w-full px-3 py-1.5 rounded-lg border border-slate-200" />
            <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} className="w-full text-[11px]" />
            <button type="submit" className="w-full py-2 rounded-lg bg-navy-900 text-white font-bold">Upload Securely</button>
            {msg && <p className="text-emerald-700 font-semibold">{msg}</p>}
          </form>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
          <h2 className="text-base font-bold text-navy-900 flex items-center gap-2"><FileText className="w-5 h-5 text-medcyan-600" /> Clinical Timeline</h2>
          <div className="space-y-3">
            {records.map((r) => (
              <div key={r._id} className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-navy-900 text-medcyan-400 font-bold">{r.visitType}</span>
                    <span className="font-bold text-sm text-navy-900">{r.chiefComplaint || r.diagnosis}</span>
                  </div>
                  <p className="text-slate-600">Doctor: {r.doctorName || 'Patient Upload'} • Dept: {r.department}</p>
                  {r.diagnosis && <p className="text-slate-700">Diagnosis: <strong>{r.diagnosis}</strong></p>}
                  {r.treatmentPlan && <p className="text-slate-500">Plan: {r.treatmentPlan}</p>}
                </div>
                <button
                  onClick={() => downloadDischargePDF(r)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-navy-900 hover:bg-slate-50 flex items-center gap-1.5 shrink-0"
                >
                  <Download className="w-3.5 h-3.5" /> Summary PDF
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
