import React, { useEffect, useState } from 'react';
import { Syringe, CheckCircle2, Clock } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

export default function VaccinationPage() {
  const [vaccinations, setVaccinations] = useState([]);

  useEffect(() => {
    api.get('/clinical/reminders').then((r) => setVaccinations(r.data.vaccinations || []));
  }, []);

  return (
    <DashboardLayout title="Vaccination History & Schedule" subtitle="Immunization records and upcoming booster reminders">
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {vaccinations.map((v) => (
          <div key={v._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <Syringe className="w-5 h-5 text-medcyan-600" />
              <span className={`px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1 ${v.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                {v.status === 'Completed' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                {v.status}
              </span>
            </div>
            <h3 className="text-sm font-bold text-navy-900">{v.vaccine}</h3>
            <p className="text-slate-500">Center: {v.center}</p>
            {v.date && <p className="text-slate-600">Administered: <strong>{v.date}</strong></p>}
            <p className="text-medcyan-600 font-semibold">Next Due: {v.nextDue}</p>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
