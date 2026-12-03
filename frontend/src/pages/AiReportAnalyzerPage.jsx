import React, { useState } from 'react';
import { Upload, FileSearch, AlertTriangle, Sparkles, CheckCircle2, Share2, Globe } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const SAMPLE_REPORT_TEXT = `MEDORA SYNTHETIC DEMO LAB REPORT
Patient: Demo Sample (Age 34, Male)
Hemoglobin: 13.8 g/dL
WBC: 7400 cells/uL
Platelets: 2.3 lakhs/uL
Fasting Blood Sugar: 112 mg/dL
HbA1c: 6.1 %
Total Cholesterol: 215 mg/dL
LDL Cholesterol: 132 mg/dL
HDL Cholesterol: 44 mg/dL
Triglycerides: 145 mg/dL
TSH: 2.8 mIU/L
Serum Creatinine: 0.95 mg/dL`;

export default function AiReportAnalyzerPage() {
  const { isAuthenticated } = useAuth();
  const [reportType, setReportType] = useState('CBC / Lipid / Metabolic Panel');
  const [language, setLanguage] = useState('en');
  const [reportText, setReportText] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [sharedMsg, setSharedMsg] = useState('');

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSharedMsg('');
    try {
      const formData = new FormData();
      formData.append('reportType', reportType);
      formData.append('language', language);
      formData.append('reportText', reportText);
      if (file) formData.append('reportFile', file);

      const { data } = await api.post('/ai/analyze-report', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setAnalysis(data);
    } catch {
      // handled
    } finally {
      setLoading(false);
    }
  };

  const shareWithDoctor = async () => {
    if (!isAuthenticated) {
      setSharedMsg('Please sign in to securely share analyzed reports with your doctor.');
      return;
    }
    try {
      await api.post('/clinical/records', {
        visitType: 'UploadedDocument',
        department: 'AI Report Review',
        chiefComplaint: `${reportType} — AI Explained`,
        diagnosis: 'Pending Qualified Doctor Review',
        treatmentPlan: analysis?.summaryEn || '',
      });
      setSharedMsg('Report summary securely attached to your Medical Records for doctor review.');
    } catch {
      setSharedMsg('Could not attach report right now.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <div className="bg-navy-950 text-white py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-medcyan-400">OCR + Clinical Terminology Engine</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">AI Medical Report Analyzer</h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Upload Blood/CBC, Lipid, Thyroid, Blood Sugar, or Urine reports. Highlights values outside reference ranges and translates terminology into simple English and Tamil.
            </p>
          </div>
          <button
            onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
            className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-xs font-bold flex items-center gap-2"
          >
            <Globe className="w-4 h-4 text-medcyan-400" />
            Explanation Language: {language === 'en' ? 'English' : 'தமிழ் (Tamil)'}
          </button>
        </div>
      </div>

      <div className="max-w-6xl w-full mx-auto px-4 py-8 grid lg:grid-cols-12 gap-6 flex-1">
        {/* Upload & Input */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>
              Safety Guardrail: AI does NOT diagnose diseases or prescribe treatments. Unclear values are never guessed. Always consult your treating physician.
            </span>
          </div>

          <form onSubmit={handleAnalyze} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Report Category</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white"
              >
                <option>CBC / Lipid / Metabolic Panel</option>
                <option>Blood Test / Complete Blood Count (CBC)</option>
                <option>Lipid Profile</option>
                <option>Thyroid Function (TSH, T3, T4)</option>
                <option>Blood Sugar / HbA1c</option>
                <option>Urine Routine Report</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Upload Report Image or Text File (OCR Supported)</label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-medcyan-500 rounded-2xl p-5 cursor-pointer bg-slate-50 transition">
                <Upload className="w-6 h-6 text-medcyan-600 mb-1.5" />
                <span className="font-semibold text-navy-900">{file ? file.name : 'Click to upload PNG, JPG, or TXT report'}</span>
                <input type="file" accept="image/*,.txt,.pdf" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
              </label>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-bold text-slate-700">Or Paste Report Text / Values</label>
                <button
                  type="button"
                  onClick={() => setReportText(SAMPLE_REPORT_TEXT)}
                  className="text-medcyan-600 font-bold hover:underline"
                >
                  Load Synthetic Sample
                </button>
              </div>
              <textarea
                rows={7}
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                placeholder="Paste lab test lines like: Hemoglobin: 11.2 g/dL, TSH: 5.4 mIU/L..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-mono text-[11px]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-navy-900 to-medcyan-600 text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <FileSearch className="w-4 h-4" />
              {loading ? 'Extracting & Analyzing...' : 'Analyze Report Safely'}
            </button>
          </form>
        </div>

        {/* Visualization & Explanation */}
        <div className="lg:col-span-7 space-y-5">
          {!analysis ? (
            <div className="bg-white rounded-2xl p-10 shadow-card border border-slate-100 text-center space-y-3">
              <Sparkles className="w-10 h-10 text-medcyan-500 mx-auto" />
              <h2 className="text-lg font-bold text-navy-900">Structured Report Dashboard</h2>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Click "Load Synthetic Sample" on the left and run analysis to see biomarker extraction, reference range flags, interactive graphs, Tamil/English explanations, and doctor discussion questions.
              </p>
            </div>
          ) : (
            <>
              <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-navy-900">Structured Analysis Summary</h2>
                    <p className="text-xs text-slate-500">
                      {analysis.parameters?.length || 0} parameters identified • {analysis.outOfRangeCount || 0} outside stated range
                    </p>
                  </div>
                  <button
                    onClick={shareWithDoctor}
                    className="px-3.5 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Share with Doctor
                  </button>
                </div>

                {sharedMsg && <p className="text-xs text-emerald-700 bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">{sharedMsg}</p>}

                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="font-bold text-navy-900 mb-1">English Explanation</p>
                    <p className="text-slate-700 leading-relaxed">{analysis.summaryEn}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-cyan-50/60 border border-cyan-100">
                    <p className="font-bold text-navy-900 mb-1">தமிழ் விளக்கம் (Tamil)</p>
                    <p className="text-slate-700 leading-relaxed">{analysis.summaryTa}</p>
                  </div>
                </div>

                {analysis.parameters?.length > 0 && (
                  <div className="h-56 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analysis.parameters}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Bar dataKey="value" name="Measured Value" fill="#06B6D4" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {analysis.parameters?.length > 0 && (
                <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 overflow-x-auto">
                  <h3 className="text-sm font-bold text-navy-900 mb-3">Extracted Biomarkers & Reference Ranges</h3>
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 uppercase">
                        <th className="py-2 pr-3">Test</th>
                        <th className="py-2 pr-3">Value</th>
                        <th className="py-2 pr-3">Reference Range</th>
                        <th className="py-2 pr-3">Status</th>
                        <th className="py-2">Plain-Language Meaning</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {analysis.parameters.map((p) => (
                        <tr key={p.name}>
                          <td className="py-2.5 pr-3 font-bold text-navy-900">{p.name}</td>
                          <td className="py-2.5 pr-3 font-semibold">{p.value} {p.unit}</td>
                          <td className="py-2.5 pr-3 text-slate-500">{p.referenceRange}</td>
                          <td className="py-2.5 pr-3">
                            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                              p.status === 'Normal' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="py-2.5 text-slate-600">{language === 'ta' ? p.explanationTa : p.explanationEn}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-3">
                <h3 className="text-sm font-bold text-navy-900">Suggested Questions to Ask Your Doctor</h3>
                <ul className="space-y-2 text-xs text-slate-700">
                  {(analysis.questionsForDoctor || []).map((q, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-medcyan-600 shrink-0 mt-0.5" /> {q}
                    </li>
                  ))}
                </ul>
                <p className="text-[11px] text-amber-800 bg-amber-50 p-3 rounded-xl border border-amber-200">{analysis.limitations}</p>
              </div>
            </>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
