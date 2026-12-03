import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Star, MapPin, ShieldCheck, ArrowLeftRight, Sparkles, Navigation } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useGeolocation } from '../hooks/useGeolocation';
import api from '../services/api';

const CATEGORIES = [
  'All', 'Cardiologist', 'Neurologist', 'Dermatologist', 'Orthopedic Specialist', 'Pediatrician',
  'Gynecologist', 'Oncologist', 'ENT Specialist', 'Ophthalmologist', 'Gastroenterologist',
  'Pulmonologist', 'Psychiatrist', 'General Physician', 'Dentist', 'Endocrinologist',
  'Urologist', 'Nephrologist', 'Emergency Medicine Specialist', 'Physiotherapist', 'Radiologist',
];

export default function FindDoctorsPage() {
  const { appMode, compareList, toggleCompareDoctor } = useAuth();
  const { location, requestGPS, status: gpsStatus } = useGeolocation();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('All');
  const [condition, setCondition] = useState('');
  const [sortBy, setSortBy] = useState('best_match');
  const [availableToday, setAvailableToday] = useState(false);
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [hospitalOnly, setHospitalOnly] = useState(false);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = {
        specialization,
        condition,
        search,
        sortBy,
        availableToday,
        onlineOnly,
        hospitalOnly,
        mode: appMode,
        ...(location ? { lat: location.lat, lng: location.lng } : {}),
      };
      const { data } = await api.get('/directory/doctors', { params });
      setDoctors(data.doctors || []);
    } catch {
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [specialization, sortBy, availableToday, onlineOnly, hospitalOnly, location, appMode]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <div className="bg-navy-950 text-white py-10 px-4">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-medcyan-400">AI Doctor Recommendation Engine</span>
              <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">Find & Compare Verified Specialists</h1>
              <p className="text-xs text-slate-300 mt-1">
                Ranked transparently by specialization, verified qualifications, experience, reviews, availability, fee, and distance. Demo profiles are clearly marked.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={requestGPS}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold flex items-center gap-2"
              >
                <Navigation className="w-4 h-4 text-medcyan-400" />
                {gpsStatus === 'granted' ? 'GPS Active' : 'Use My GPS for Distance'}
              </button>
              {compareList.length > 0 && (
                <Link
                  to="/compare-doctors"
                  className="px-4 py-2 rounded-xl bg-medcyan-500 text-navy-950 text-xs font-bold flex items-center gap-1.5"
                >
                  <ArrowLeftRight className="w-4 h-4" /> Compare ({compareList.length}/3)
                </Link>
              )}
            </div>
          </div>

          {/* Search & Condition Match */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchDoctors();
            }}
            className="grid sm:grid-cols-12 gap-3 pt-2"
          >
            <div className="sm:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search doctor name, hospital, or specialty..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white text-slate-900 text-sm"
              />
            </div>
            <div className="sm:col-span-4">
              <input
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                placeholder="Condition / symptom (e.g. Hypertension, Migraine)"
                className="w-full px-4 py-2.5 rounded-xl bg-white text-slate-900 text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-medcyan-500 to-medteal-500 text-navy-950 font-bold text-sm">
                Rank Best Matches
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Filters */}
      <div className="max-w-7xl w-full mx-auto px-4 py-6 space-y-6 flex-1">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-wrap items-center gap-3 justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c === 'All' ? 'All 20 Specialties' : c}</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="best_match">Sort: Best Match (AI Engine)</option>
              <option value="experience">Most Experienced</option>
              <option value="rating">Highest Rated</option>
              <option value="nearest">Nearest Doctor (GPS)</option>
              <option value="fee_low">Lowest Consultation Fee</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <button
              onClick={() => setAvailableToday(!availableToday)}
              className={`px-3 py-1.5 rounded-full font-semibold border ${availableToday ? 'bg-navy-900 text-white border-navy-900' : 'bg-slate-50 text-slate-700 border-slate-200'}`}
            >
              Available Today
            </button>
            <button
              onClick={() => setOnlineOnly(!onlineOnly)}
              className={`px-3 py-1.5 rounded-full font-semibold border ${onlineOnly ? 'bg-medcyan-600 text-white border-medcyan-600' : 'bg-slate-50 text-slate-700 border-slate-200'}`}
            >
              Online Consultation
            </button>
            <button
              onClick={() => setHospitalOnly(!hospitalOnly)}
              className={`px-3 py-1.5 rounded-full font-semibold border ${hospitalOnly ? 'bg-medteal-600 text-white border-medteal-600' : 'bg-slate-50 text-slate-700 border-slate-200'}`}
            >
              Hospital-Based
            </button>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-72 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : doctors.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
            <p className="text-sm font-semibold text-navy-900">
              {appMode === 'real'
                ? 'No verified live doctors registered in Real Integration Mode yet. Switch to Demo Mode to explore the 20 fictional demo specialists.'
                : 'No doctors match your current filter criteria.'}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doc) => {
              const isCompared = compareList.some((d) => d._id === doc._id);
              return (
                <div key={doc._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start gap-3.5">
                      <img src={doc.photo} alt={doc.name} className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-bold text-navy-900 text-sm truncate">{doc.name}</h3>
                          {doc.verifiedCredentials && <ShieldCheck className="w-4 h-4 text-medcyan-600 shrink-0" />}
                        </div>
                        <p className="text-xs font-bold text-medcyan-600">{doc.specialization}</p>
                        <p className="text-[11px] text-slate-500 truncate">{doc.qualifications}</p>
                        {doc.isDemoProfile && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-semibold">
                            Fictional Demo Profile
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Transparent Recommendation Explanation */}
                    <div className="p-2.5 rounded-xl bg-cyan-50/70 border border-cyan-100 text-[11px] text-navy-800 flex items-start gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-medcyan-600 shrink-0 mt-0.5" />
                      <span>{doc.recommendationExplanation}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 rounded-xl p-2.5 text-xs">
                      <div>
                        <p className="font-bold text-navy-900">{doc.experienceYears} yrs</p>
                        <p className="text-[10px] text-slate-500">Experience</p>
                      </div>
                      <div>
                        <p className="font-bold text-navy-900 flex items-center justify-center gap-0.5">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-current" /> {doc.rating}
                        </p>
                        <p className="text-[10px] text-slate-500">{doc.reviewCount} reviews</p>
                      </div>
                      <div>
                        <p className="font-bold text-navy-900">₹{doc.consultationFee}</p>
                        <p className="text-[10px] text-slate-500">Fee</p>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 space-y-1">
                      <p className="flex items-center gap-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{doc.hospitalAffiliation}</span>
                      </p>
                      {doc.distanceKm !== null && doc.distanceKm !== undefined && (
                        <p className="text-[11px] font-semibold text-medteal-600">{doc.distanceKm} km from your location</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <Link
                      to={`/doctors/${doc._id}`}
                      className="flex-1 text-center py-2 rounded-xl border border-slate-200 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                    >
                      View Profile
                    </Link>
                    <button
                      onClick={() => navigate(`/appointments?doctorId=${doc._id}`)}
                      className="flex-1 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800"
                    >
                      Book Slot
                    </button>
                    <button
                      onClick={() => toggleCompareDoctor(doc)}
                      title="Compare Doctor"
                      className={`p-2 rounded-xl border text-xs ${isCompared ? 'bg-medcyan-500 text-white border-medcyan-500' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
