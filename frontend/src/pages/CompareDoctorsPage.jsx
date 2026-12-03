import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Star, Trash2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

export default function CompareDoctorsPage() {
  const { compareList, toggleCompareDoctor } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="max-w-6xl w-full mx-auto px-4 py-8 flex-1 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Link to="/find-doctors" className="inline-flex items-center gap-1.5 text-xs font-semibold text-medcyan-600 hover:underline">
              <ArrowLeft className="w-4 h-4" /> Add / Modify Doctors
            </Link>
            <h1 className="text-2xl font-extrabold text-navy-900 mt-1">Compare Doctors (Up to 3)</h1>
          </div>
        </div>

        {compareList.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 space-y-3">
            <p className="text-sm text-slate-600">Select up to 3 doctors from Find Doctors using the compare icon.</p>
            <Link to="/find-doctors" className="inline-block px-5 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold">
              Browse Doctors
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="p-4 font-bold text-slate-500 uppercase w-44">Criteria</th>
                  {compareList.map((d) => (
                    <th key={d._id} className="p-4 min-w-[220px]">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-navy-900">{d.name}</span>
                        <button onClick={() => toggleCompareDoctor(d)} className="text-slate-400 hover:text-red-500">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <span className="text-[11px] text-medcyan-600 font-semibold">{d.specialization}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-4 font-semibold text-slate-600">Profile Type</td>
                  {compareList.map((d) => (
                    <td key={d._id} className="p-4">{d.isDemoProfile ? 'Fictional Demo Profile' : 'Verified Live Doctor'}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600">Qualifications</td>
                  {compareList.map((d) => <td key={d._id} className="p-4">{d.qualifications}</td>)}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600">Experience</td>
                  {compareList.map((d) => <td key={d._id} className="p-4 font-bold text-navy-900">{d.experienceYears} years</td>)}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600">Patient Rating</td>
                  {compareList.map((d) => (
                    <td key={d._id} className="p-4 flex items-center gap-1 font-bold">
                      <Star className="w-4 h-4 text-amber-400 fill-current" /> {d.rating} ({d.reviewCount})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600">Consultation Fee</td>
                  {compareList.map((d) => <td key={d._id} className="p-4 font-bold text-medteal-600">₹{d.consultationFee}</td>)}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600">Hospital</td>
                  {compareList.map((d) => <td key={d._id} className="p-4">{d.hospitalAffiliation}</td>)}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600">Online / Teleconsult</td>
                  {compareList.map((d) => <td key={d._id} className="p-4">{d.onlineConsultation ? 'Available' : 'Hospital Only'}</td>)}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600">Credentials</td>
                  {compareList.map((d) => (
                    <td key={d._id} className="p-4">
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <ShieldCheck className="w-4 h-4" /> {d.registrationNumber}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4" />
                  {compareList.map((d) => (
                    <td key={d._id} className="p-4">
                      <button
                        onClick={() => navigate(`/appointments?doctorId=${d._id}`)}
                        className="w-full py-2 rounded-xl bg-navy-900 text-white font-bold"
                      >
                        Book Appointment
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
