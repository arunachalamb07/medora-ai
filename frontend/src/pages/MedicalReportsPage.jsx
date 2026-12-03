import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Sparkles } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { downloadLabReportPDF } from '../utils/pdfGenerator';
import api from '../services/api';

export default function MedicalReportsPage() {
  const { appMode } = useAuth();
  const [labs, setLabs] = useState([]);

  useEffect(() => {
    api.get(`/clinical/labs?mode=${appMode}`).then((r) => setLabs(r.data.labTests || [])).catch(() => {});
  }, [appMode]);

  return (
    <DashboardLayout title="Medical & Diagnostic Reports" subtitle="Downloadable digital lab reports with reference ranges and AI explanation">
      <div className="space-y-4">
        <div className="flex justify-end">
          <Link to="/ai-report-analyzer" className="px-4 py-2 rounded-xl bg-gradient-to-r from-navy-900 to-medcyan-600 text-white text-xs font-bold flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" /> Explain Any Report with AI
          </Link>
        </div>
        {labs.map((t) => (
          <div key={t._id} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-navy-900 text-sm">{t.testName}</h3>
                <p className="text-xs text-slate-500">{t.testCategory} • Date: {t.bookingDate} • Doctor Review: {t.doctorReviewStatus}</p>
              </div>
              <button onClick={() => downloadLabReportPDF(t)} className="px-3 py-1.5 rounded-xl bg-navy-900 text-white text-xs font-bold flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" /> Download PDF
              </button>
            </div>
            {t.results?.length > 0 && (
              <div className="grid sm:grid-cols-3 gap-2 text-xs">
                {t.results.map((r, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="font-bold text-navy-900">{r.parameter}</p>
                    <p className="text-medcyan-600 font-extrabold">{r.value} {r.unit}</p>
                    <p className="text-[11px] text-slate-500">Ref: {r.referenceRange} ({r.status})</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
