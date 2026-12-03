import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Star, MapPin, Clock, Languages, Video, Calendar, ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HealthcareMap from '../maps/HealthcareMap';
import api from '../services/api';

export default function DoctorProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);

  useEffect(() => {
    api.get(`/directory/doctors/${id}`).then((res) => setDoctor(res.data.doctor)).catch(() => {});
  }, [id]);

  if (!doctor) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-sm text-slate-500">Loading doctor profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="max-w-5xl w-full mx-auto px-4 py-8 space-y-6 flex-1">
        <Link to="/find-doctors" className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Doctor Discovery
        </Link>

        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-slate-100 grid md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-3">
            <img src={doctor.photo} alt={doctor.name} className="w-36 h-36 rounded-3xl object-cover border border-slate-200 mx-auto" />
          </div>
          <div className="md:col-span-6 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold text-navy-900">{doctor.name}</h1>
              {doctor.verifiedCredentials && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-50 text-medcyan-600 text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" /> {doctor.verificationNote}
                </span>
              )}
            </div>
            <p className="text-sm font-bold text-medcyan-600">{doctor.specialization} • {doctor.subSpecialization}</p>
            <p className="text-xs text-slate-600">{doctor.qualifications} • Reg No: <strong>{doctor.registrationNumber}</strong></p>
            <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-700">
              <span className="flex items-center gap-1"><Star className="w-4 h-4 text-amber-400 fill-current" /> {doctor.rating} ({doctor.reviewCount} reviews)</span>
              <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-medcyan-600" /> {doctor.experienceYears} Years Exp</span>
              <span className="flex items-center gap-1"><Languages className="w-4 h-4 text-medteal-600" /> {doctor.languages?.join(', ')}</span>
            </div>
          </div>
          <div className="md:col-span-3 space-y-2.5 text-center md:text-right">
            <p className="text-xs text-slate-500">Consultation Fee</p>
            <p className="text-2xl font-extrabold text-navy-900">₹{doctor.consultationFee}</p>
            <button
              onClick={() => navigate(`/appointments?doctorId=${doctor._id}`)}
              className="w-full py-2.5 px-4 rounded-xl bg-navy-900 text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Calendar className="w-4 h-4" /> Book Appointment
            </button>
            {doctor.onlineConsultation && (
              <button
                onClick={() => navigate(`/appointments?doctorId=${doctor._id}&type=Online`)}
                className="w-full py-2 px-4 rounded-xl border border-medcyan-500 text-medcyan-600 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Video className="w-4 h-4" /> Request Teleconsultation
              </button>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
            <h2 className="text-base font-bold text-navy-900">Hospital & Timings</h2>
            <p className="text-xs text-slate-700 font-semibold">{doctor.hospitalAffiliation}</p>
            <p className="text-xs text-slate-500 flex items-center gap-1.5"><MapPin className="w-4 h-4 text-medcyan-600" /> {doctor.hospitalAddress}</p>
            <p className="text-xs text-slate-600">Available Timings: <strong>{doctor.availableTimings}</strong></p>

            <div>
              <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">Available Slots</h3>
              <div className="flex flex-wrap gap-2">
                {(doctor.appointmentSlots || []).map((s) => (
                  <button
                    key={s.time}
                    disabled={!s.available}
                    onClick={() => navigate(`/appointments?doctorId=${doctor._id}&slot=${encodeURIComponent(s.time)}`)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                      s.available ? 'border-medcyan-500 text-navy-900 hover:bg-cyan-50' : 'border-slate-200 text-slate-400 line-through'
                    }`}
                  >
                    {s.time}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-3">
            <h2 className="text-base font-bold text-navy-900">Hospital GPS Location</h2>
            <HealthcareMap
              facilities={[{ _id: doctor._id, name: doctor.hospitalAffiliation, category: 'Hospital', address: doctor.hospitalAddress, gps: doctor.gps }]}
              height="240px"
            />
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
