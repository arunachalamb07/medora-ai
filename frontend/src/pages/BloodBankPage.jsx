import React, { useEffect, useState } from 'react';
import { Droplet, Phone } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

const GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function BloodBankPage() {
  const [banks, setBanks] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState('O+');
  const [disclaimer, setDisclaimer] = useState('');
  const [type, setType] = useState('Emergency Blood Request');
  const [hospital, setHospital] = useState('');
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/clinical/blood-bank').then((r) => {
      setBanks(r.data.bloodBanks || []);
      setDisclaimer(r.data.disclaimer || '');
    });
  }, []);

  const submitRequest = async (e) => {
    e.preventDefault();
    await api.post('/clinical/blood-bank/request', { type, bloodGroup: selectedGroup, hospital, phone, units: 1 });
    setMsg(`${type} for ${selectedGroup} logged (Demo Registry). Please also contact the blood bank phone directly.`);
  };

  return (
    <DashboardLayout title="Blood Bank & Donor Registry" subtitle="Search blood groups (A/B/AB/O +/-), register donations & emergency requests">
      <div className="space-y-6">
        {disclaimer && <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">{disclaimer}</div>}

        <div className="flex flex-wrap gap-2">
          {GROUPS.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGroup(g)}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold border ${
                selectedGroup === g ? 'bg-red-600 text-white border-red-600' : 'bg-white border-slate-200 text-navy-900'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            {banks.map((b) => (
              <div key={b._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-navy-900 flex items-center gap-1.5">
                    <Droplet className="w-4 h-4 text-red-600" /> {b.bankName}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 font-bold">
                    {selectedGroup}: {b.stock?.[selectedGroup] || 'Verify directly'}
                  </span>
                </div>
                <p className="text-slate-600">{b.address}</p>
                <p className="text-navy-900 font-semibold flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {b.phone}</p>
              </div>
            ))}
          </div>

          <form onSubmit={submitRequest} className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-3 text-xs h-fit">
            <h3 className="text-sm font-bold text-navy-900">Blood Donation / Emergency Request</h3>
            <select value={type} onChange={(e) => setType(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white">
              <option>Emergency Blood Request</option>
              <option>Voluntary Blood Donation Registration</option>
            </select>
            <input required value={hospital} onChange={(e) => setHospital(e.target.value)} placeholder="Hospital / City" className="w-full px-3 py-2.5 rounded-xl border border-slate-200" />
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Contact Phone" className="w-full px-3 py-2.5 rounded-xl border border-slate-200" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-red-600 text-white font-bold">Submit {selectedGroup} Request</button>
            {msg && <p className="text-emerald-700 font-semibold">{msg}</p>}
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
