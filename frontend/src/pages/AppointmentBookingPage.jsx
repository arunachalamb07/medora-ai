import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Calendar, Clock, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function AppointmentBookingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { appMode } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState(searchParams.get('doctorId') || '');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [slot, setSlot] = useState(searchParams.get('slot') || '10:30 AM');
  const [consultationType, setConsultationType] = useState(searchParams.get('type') || 'Hospital');
  const [symptoms, setSymptoms] = useState('');
  const [booked, setBooked] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/directory/doctors?mode=${appMode}`).then((r) => {
      const list = r.data.doctors || [];
      setDoctors(list);
      if (!doctorId && list.length > 0) setDoctorId(list[0]._id);
    });
  }, [appMode]);

  const selectedDoc = doctors.find((d) => d._id === doctorId);

  const handleBook = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/clinical/appointments', {
        doctorId,
        date,
        slot,
        consultationType,
        symptoms,
      });
      setBooked(data.appointment);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed.');
    }
  };

  return (
    <DashboardLayout title="Appointment Booking" subtitle="Book hospital OPD or online telemedicine consultations with instant digital token">
      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleBook} className="lg:col-span-7 bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4 text-xs">
          <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-medcyan-600" /> Schedule Consultation
          </h2>

          {error && <div className="p-3 rounded-xl bg-red-50 text-red-700">{error}</div>}

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Select Specialist Doctor</label>
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white"
            >
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} — {d.specialization} (₹{d.consultationFee})
                </option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Time Slot</label>
              <select value={slot} onChange={(e) => setSlot(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white">
                {(selectedDoc?.appointmentSlots || [{ time: '09:30 AM' }, { time: '10:30 AM' }, { time: '02:00 PM' }, { time: '04:00 PM' }]).map((s) => (
                  <option key={s.time} value={s.time}>{s.time}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Consultation Mode</label>
              <select value={consultationType} onChange={(e) => setConsultationType(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white">
                <option value="Hospital">Hospital OPD Visit</option>
                <option value="Online">Online Telemedicine</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Reason / Symptoms for Doctor</label>
            <textarea
              rows={3}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Briefly describe symptoms or follow-up reason..."
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
            />
          </div>

          <button type="submit" className="w-full py-3 rounded-xl bg-navy-900 text-white font-bold text-sm hover:bg-navy-800">
            Confirm & Generate Digital Token
          </button>
        </form>

        <div className="lg:col-span-5 space-y-4">
          {booked ? (
            <div className="bg-white rounded-2xl p-6 shadow-card border-2 border-emerald-400 space-y-3">
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5" /> Appointment Confirmed!
              </div>
              <div className="p-4 rounded-xl bg-navy-950 text-white text-center space-y-1">
                <p className="text-xs text-cyan-300 uppercase font-bold">Digital Appointment Token</p>
                <p className="text-3xl font-extrabold">{booked.tokenNumber}</p>
                <p className="text-xs text-slate-300">Queue #{booked.queueNumber} • Est. Wait: ~{booked.estimatedWaitMinutes} mins</p>
              </div>
              <p className="text-xs text-slate-600">
                <strong>{booked.doctorName}</strong> ({booked.department}) on <strong>{booked.date}</strong> at <strong>{booked.slot}</strong>.
              </p>
              <button onClick={() => navigate('/queue-management')} className="w-full py-2 rounded-xl bg-medcyan-600 text-white text-xs font-bold">
                View Live Queue Tracker →
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-2 text-xs text-slate-600">
              <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-medcyan-600" /> Queue Transparency
              </h3>
              <p>Estimated waiting times are computed dynamically from the actual queue count for your selected doctor and date.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
