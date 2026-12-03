import React, { useEffect, useState } from 'react';
import { Navigation, MapPin } from 'lucide-react';
import Navbar from '../components/Navbar';
import HealthcareMap from '../maps/HealthcareMap';
import { useGeolocation } from '../hooks/useGeolocation';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function GpsMapPage() {
  const { appMode } = useAuth();
  const { location, requestGPS, searchManualLocation, error } = useGeolocation();
  const [facilities, setFacilities] = useState([]);
  const [category, setCategory] = useState('All');
  const [manual, setManual] = useState('');

  useEffect(() => {
    const params = {
      category,
      mode: appMode,
      ...(location ? { lat: location.lat, lng: location.lng } : {}),
    };
    api.get('/directory/hospitals', { params }).then((r) => setFacilities(r.data.facilities || [])).catch(() => {});
  }, [category, location, appMode]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="max-w-7xl w-full mx-auto px-4 py-6 flex-1 space-y-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-extrabold text-navy-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-medcyan-600" /> Interactive Healthcare GPS Map
            </h1>
            <p className="text-xs text-slate-500">OpenStreetMap live view of nearby hospitals, pharmacies, laboratories, clinics & blood banks.</p>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <button onClick={requestGPS} className="px-3.5 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 text-medcyan-400" /> Locate Me (GPS)
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                searchManualLocation(manual);
              }}
              className="flex gap-1.5"
            >
              <input
                value={manual}
                onChange={(e) => setManual(e.target.value)}
                placeholder="City / area search..."
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
              />
              <button type="submit" className="px-3 py-1.5 rounded-xl bg-medcyan-600 text-white text-xs font-bold">Go</button>
            </form>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white font-semibold"
            >
              {['All', 'Multi-Specialty', 'Government', 'Emergency', 'Clinic', 'Pharmacy', 'Laboratory', 'Blood Bank'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {error && <p className="text-xs text-amber-700 bg-amber-50 px-4 py-2 rounded-xl border border-amber-200">{error}</p>}

        <HealthcareMap userLocation={location} facilities={facilities} height="560px" />
      </div>
    </div>
  );
}
