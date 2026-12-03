import React, { useEffect, useState } from 'react';
import { CreditCard, Download } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { downloadInvoicePDF } from '../utils/pdfGenerator';
import api from '../services/api';

export default function BillingPage() {
  const { appMode } = useAuth();
  const [bills, setBills] = useState([]);

  const load = async () => {
    const { data } = await api.get(`/clinical/bills?mode=${appMode}`);
    setBills(data.bills || []);
  };

  useEffect(() => {
    load();
  }, [appMode]);

  const paySimulated = async (id) => {
    await api.patch(`/clinical/bills/${id}`, { paymentStatus: 'Paid (Simulated)' });
    load();
  };

  return (
    <DashboardLayout title="Hospital Billing & Invoices" subtitle="Consultation, lab, pharmacy, room & surgery invoices with downloadable PDF">
      <div className="space-y-4">
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
          Simulated Payment Notice: Payments executed in Demo Mode are clearly marked as "Paid (Simulated)" and do not charge real cards/UPI.
        </div>

        {bills.map((b) => (
          <div key={b._id} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-navy-900 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-medcyan-600" /> {b.invoiceNumber}
                </h3>
                <p className="text-xs text-slate-500">Patient: {b.patientName} • Date: {b.date}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-slate-100 text-navy-900 text-xs font-bold">{b.paymentStatus}</span>
                <button onClick={() => downloadInvoicePDF(b)} className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold flex items-center gap-1">
                  <Download className="w-3.5 h-3.5" /> PDF
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs bg-slate-50 p-3 rounded-xl">
              <div>Consultation: <strong>₹{b.breakdown?.consultation || 0}</strong></div>
              <div>Lab Tests: <strong>₹{b.breakdown?.laboratory || 0}</strong></div>
              <div>Pharmacy: <strong>₹{b.breakdown?.pharmacy || 0}</strong></div>
              <div>Room: <strong>₹{b.breakdown?.roomCharges || 0}</strong></div>
              <div>Surgery: <strong>₹{b.breakdown?.surgery || 0}</strong></div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-lg font-extrabold text-navy-900">Total: ₹{b.totalAmount}</span>
              {b.paymentStatus === 'Pending' && (
                <button onClick={() => paySimulated(b._id)} className="px-4 py-2 rounded-xl bg-medteal-600 text-white text-xs font-bold">
                  Complete Simulated Payment
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
