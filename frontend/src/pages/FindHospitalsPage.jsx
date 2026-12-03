import React, { useEffect, useState } from 'react';
import { MapPin, Navigation, Phone, Search, AlertCircle, Building2, ExternalLink } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HealthcareMap from '../maps/HealthcareMap';
import { useGeolocation } from '../hooks/useGeolocation';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const CATEGORIES = [
  'All', 'Multi-Specialty', 'Government', 'Private', 'Emergency',
  'Clinic', 'Pharmacy', 'Laboratory', 'Blood Bank', 'Diagnostic Center',
];

export default function FindHospitalsPage() {
  const { appMode } = useAuth();
  const { location, status: gpsStatus, error: gpsError, requestGPS, searchManualLocation } = useGeolocation();
  const [manualQuery, setManualQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [facilities, setFacilities] = useState([]);
  const [osmLiveCount, setOsmLiveCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadFacilities = async () => {
    setLoading(true);
    try {
      const params = {
        category,
        search,
        emergencyOnly,
        mode: appMode,
        ...(location ? { lat: location.lat, lng: location.lng } : {}),
      };
      const { data } = await api.get('/directory/hospitals', { params });
      setFacilities(data.facilities || []);
      setOsmLiveCount(data.osmLiveCount || 0);
    } catch {
      setFacilities([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFacilities();
  }, [category, emergencyOnly, location, appMode]);

  const handleManualSearch = async (e) => {
    e.preventDefault();
    await searchManualLocation(manualQuery);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <div className="bg-navy-950 text-white py-10 px-4">
        <div className="max-w-7xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-medcyan-400">OpenStreetMap + Browser Geolocation</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">GPS Nearby Healthcare & Hospital Discovery</h1>
          <p className="text-xs text-slate-300 max-w-2xl">
            We never assume or hardcode your location. Grant browser GPS permission or enter any city/locality manually to discover nearby hospitals, clinics, pharmacies, labs, and blood banks.
          </p>

          <div className="flex flex-wrap gap-3 items-center pt-1">
            <button
              onClick={requestGPS}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-medcyan-500 to-medteal-500 text-navy-950 font-bold text-xs flex items-center gap-2"
            >
              <Navigation className="w-4 h-4" />
              {gpsStatus === 'requesting' ? 'Detecting GPS...' : location && !location.isManual ? 'GPS Location Active ✓' : 'Detect My Current GPS Location'}
            </button>

            <form onSubmit={handleManualSearch} className="flex gap-2 flex-1 max-w-md">
              <input
                value={manualQuery}
                onChange={(e) => setManualQuery(e.target.value)}
                placeholder="Manual location search (e.g. Madurai, Bengaluru)"
                className="flex-1 px-3.5 py-2 rounded-xl bg-white text-slate-900 text-xs"
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold">
                Set Area
              </button>
            </form>
          </div>

          {gpsError && (
            <div className="p-3 rounded-xl bg-amber-500/20 border border-amber-400/40 text-xs text-amber-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" /> {gpsError}
            </div>
          )}

          {location && (
            <p className="text-xs text-cyan-300">
              Active Coordinates: <strong>{location.lat.toFixed(4)}, {location.lng.toFixed(4)}</strong> ({location.label})
              {osmLiveCount > 0 && ` • Loaded ${osmLiveCount} real OpenStreetMap facilities within 5 km`}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto px-4 py-6 space-y-6 flex-1">
        {/* Filter Bar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap gap-2 items-center">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c === 'All' ? 'All Healthcare Categories' : c}</option>
              ))}
            </select>
            <button
              onClick={() => setEmergencyOnly(!emergencyOnly)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border ${emergencyOnly ? 'bg-red-600 text-white border-red-600' : 'border-slate-200 text-slate-700'}`}
            >
              24/7 Emergency Only
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadFacilities();
            }}
            className="flex gap-2"
          >
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by hospital name..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <button type="submit" className="px-3 py-1.5 rounded-xl bg-navy-900 text-white text-xs font-semibold">Search</button>
          </form>
        </div>

        {/* Interactive Map */}
        <HealthcareMap userLocation={location} facilities={facilities} height="380px" />

        {/* Facility Cards */}
        {loading ? (
          <div className="text-center py-8 text-sm text-slate-500">Searching nearby facilities...</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {facilities.map((h) => (
              <div key={h._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-navy-900 text-medcyan-400 text-[10px] font-bold uppercase">
                      {h.category}
                    </span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${h.source === 'OpenStreetMap' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                      {h.source === 'OpenStreetMap' ? 'Live OSM POI' : 'Demo Directory'}
                    </span>
                  </div>
                  <h3 className="font-bold text-navy-900 text-sm flex items-start gap-1.5">
                    <Building2 className="w-4 h-4 text-medcyan-600 shrink-0 mt-0.5" /> {h.name}
                  </h3>
                  <p className="text-xs text-slate-600 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" /> {h.address}
                  </p>
                  <p className="text-xs text-slate-600 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" /> {h.phone}
                  </p>
                  {h.distanceKm !== null && h.distanceKm !== undefined && (
                    <p className="text-xs font-bold text-medteal-600">{h.distanceKm} km away</p>
                  )}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {h.emergencyAvailable && <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 text-[10px] font-bold">Emergency Ready</span>}
                    {h.icuAvailable && <span className="px-2 py-0.5 rounded bg-cyan-50 text-medcyan-600 text-[10px] font-bold">ICU Available</span>}
                  </div>
                  <p className="text-[11px] text-slate-400 italic">{h.bedSummary?.note}</p>
                </div>

                <a
                  href={`https://www.openstreetmap.org/directions?from=${location?.lat || ''},${location?.lng || ''}&to=${h.gps.lat},${h.gps.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-navy-900 flex items-center justify-center gap-1.5"
                >
                  Directions on OpenStreetMap <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
