import React, { useEffect, useState } from 'react';
import { FlaskConical, Download } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { downloadLabReportPDF } from '../utils/pdfGenerator';
import api from '../services/api';

const TEST_TYPES = ['Blood Test', 'Urine Test', 'ECG', 'X-Ray', 'CT Scan', 'MRI', 'Ultrasound'];

export default function LaboratoryPage() {
  const { appMode } = useAuth();
  const [tests, setTests] = useState([]);
  const [testCategory, setTestCategory] = useState('Blood Test');
  const [testName, setTestName] = useState('Complete Blood Count (CBC)');
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().slice(0, 10));

  const load = async () => {
    const { data } = await api.get(`/clinical/labs?mode=${appMode}`);
    setTests(data.labTests || []);
  };

  useEffect(() => {
    load();
  }, [appMode]);

  const bookTest = async (e) => {
    e.preventDefault();
    await api.post('/clinical/labs', { testCategory, testName, bookingDate });
    load();
  };

  return (
    <DashboardLayout title="Laboratory & Diagnostic Booking" subtitle="Book Blood, Urine, ECG, X-Ray, CT, MRI & Ultrasound tests">
      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={bookTest} className="lg:col-span-4 bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-3 text-xs h-fit">
          <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-medcyan-600" /> Book Diagnostic Test
          </h2>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Test Category</label>
            <select value={testCategory} onChange={(e) => setTestCategory(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white">
              {TEST_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Test Name</label>
            <input required value={testName} onChange={(e) => setTestName(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Preferred Date</label>
            <input type="date" value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-navy-900 text-white font-bold">Book Lab Slot</button>
        </form>

        <div className="lg:col-span-8 space-y-4">
          {tests.map((t) => (
            <div key={t._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 text-[11px] font-bold">{t.testCategory}</span>
                  <h3 className="font-bold text-navy-900 text-sm">{t.testName}</h3>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Sample: <strong>{t.sampleStatus}</strong> • Review: <strong>{t.doctorReviewStatus}</strong> • Date: {t.bookingDate}
                </p>
              </div>
              <button onClick={() => downloadLabReportPDF(t)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" /> Report PDF
              </button>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
