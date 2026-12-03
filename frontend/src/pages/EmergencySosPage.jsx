import React, { useEffect, useState } from 'react';
import { AlertTriangle, PhoneCall, Navigation, Ambulance, ShieldAlert, CheckCircle2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HealthcareMap from '../maps/HealthcareMap';
import { useGeolocation } from '../hooks/useGeolocation';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const STATUS_STEPS = [
  'Request Created',
  'Request Accepted',
  'Ambulance Assigned',
  'Ambulance En Route',
  'Patient Picked Up',
  'Hospital Reached',
];

export default function EmergencySosPage() {
  const { user, socket } = useAuth();
  const { location, requestGPS, searchManualLocation, error: gpsError } = useGeolocation();

  const [form, setForm] = useState({
    patientName: user?.name || '',
    phone: user?.phone || '',
    emergencyContactName: user?.emergencyContacts?.[0]?.name || '',
    emergencyContactPhone: user?.emergencyContacts?.[0]?.phone || '',
    severity: 'Critical',
    trackingMode: 'simulated',
  });
  const [manualCity, setManualCity] = useState('');
  const [activeSOS, setActiveSOS] = useState(null);
  const [nearbyHospitals, setNearbyHospitals] = useState([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!socket) return;
    const handler = (updated) => {
      if (activeSOS && updated._id === activeSOS._id) {
        setActiveSOS(updated);
      }
    };
    socket.on('sos_status_update', handler);
    return () => socket.off('sos_status_update', handler);
  }, [socket, activeSOS]);

  const handleActivateSOS = async (e) => {
    e.preventDefault();
    if (!location) {
      requestGPS();
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/clinical/emergencies/sos', {
        patientName: form.patientName || 'Emergency Patient',
        phone: form.phone || 'Not provided',
        emergencyContact: { name: form.emergencyContactName, phone: form.emergencyContactPhone },
        gps: { lat: location.lat, lng: location.lng, accuracy: location.accuracy },
        severity: form.severity,
        trackingMode: form.trackingMode,
      });
      setActiveSOS(data.sos);
      setNearbyHospitals(data.nearbyEmergencyHospitals || []);
      setDisclaimer(data.disclaimer);
    } catch {
      // handled
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Critical Emergency Banner */}
      <div className="bg-red-700 text-white py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-bold">
              <ShieldAlert className="w-4 h-4" /> EMERGENCY MEDICAL RESPONSE
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">MEDORA Emergency SOS & Ambulance Coordination</h1>
            <p className="text-xs text-red-100 max-w-2xl">
              Disclaimer: For real life-threatening emergencies in India, call <strong>112</strong> immediately. Simulated ambulance tracking is for prototype demonstration and never claims a real ambulance dispatch unless connected to a live EMS feed.
            </p>
          </div>
          <a
            href="tel:112"
            className="shrink-0 px-6 py-4 rounded-2xl bg-white text-red-700 font-extrabold text-base shadow-xl flex items-center gap-2 hover:bg-red-50 transition"
          >
            <PhoneCall className="w-5 h-5" /> Call India 112 Now
          </a>
        </div>
      </div>

      <div className="max-w-6xl w-full mx-auto px-4 py-8 grid lg:grid-cols-12 gap-6 flex-1">
        {/* Left: GPS & SOS Request Form */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl p-6 shadow-card border border-red-100 space-y-4">
            <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
              <Navigation className="w-5 h-5 text-red-600" /> Step 1: Confirm Your GPS Location
            </h2>
            <button
              type="button"
              onClick={requestGPS}
              className="w-full py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold flex items-center justify-center gap-2"
            >
              <Navigation className="w-4 h-4 text-medcyan-400" />
              {location ? `GPS Acquired (${location.lat.toFixed(4)}, ${location.lng.toFixed(4)})` : 'Request Browser GPS Permission'}
            </button>

            <div className="flex gap-2">
              <input
                value={manualCity}
                onChange={(e) => setManualCity(e.target.value)}
                placeholder="Or enter location manually if GPS denied"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <button
                type="button"
                onClick={() => searchManualLocation(manualCity)}
                className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-navy-900"
              >
                Locate
              </button>
            </div>
            {gpsError && <p className="text-xs text-amber-700">{gpsError}</p>}

            <form onSubmit={handleActivateSOS} className="space-y-3 pt-2 border-t border-slate-100 text-xs">
              <h3 className="font-bold text-navy-900 text-sm">Step 2: Emergency Details</h3>
              <input
                required
                value={form.patientName}
                onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                placeholder="Patient Full Name"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
              />
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Patient / Caller Phone Number"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={form.emergencyContactName}
                  onChange={(e) => setForm({ ...form, emergencyContactName: e.target.value })}
                  placeholder="Emergency Contact Name"
                  className="px-3 py-2.5 rounded-xl border border-slate-200"
                />
                <input
                  value={form.emergencyContactPhone}
                  onChange={(e) => setForm({ ...form, emergencyContactPhone: e.target.value })}
                  placeholder="Contact Phone"
                  className="px-3 py-2.5 rounded-xl border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={form.severity}
                  onChange={(e) => setForm({ ...form, severity: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="Critical">Critical Emergency</option>
                  <option value="High">High Urgency</option>
                  <option value="Moderate">Moderate</option>
                </select>
                <select
                  value={form.trackingMode}
                  onChange={(e) => setForm({ ...form, trackingMode: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="simulated">Simulated Demo Tracking</option>
                  <option value="real">Real EMS Integration Only</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting || !location}
                className="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg"
              >
                <AlertTriangle className="w-4 h-4" />
                {!location ? 'Detect GPS First to Activate SOS' : submitting ? 'Transmitting SOS...' : 'ACTIVATE EMERGENCY SOS'}
              </button>
            </form>
          </div>
        </div>

        {/* Right: Map, Ambulance Status & Nearby Emergency Hospitals */}
        <div className="lg:col-span-7 space-y-5">
          <HealthcareMap
            userLocation={location}
            facilities={nearbyHospitals}
            ambulanceLocation={activeSOS?.trackingMode === 'simulated' ? activeSOS.ambulanceLocation : null}
            height="340px"
          />

          {activeSOS && (
            <div className="bg-white rounded-2xl p-6 shadow-card border border-red-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                    {activeSOS.trackingMode === 'simulated' ? 'DEMO SIMULATED AMBULANCE TRACKING' : 'REAL EMS DISPATCH REQUESTED'}
                  </span>
                  <h3 className="text-lg font-extrabold text-navy-900 mt-1">SOS Request #{activeSOS._id.slice(-6)}</h3>
                  <p className="text-xs text-slate-600">
                    Unit: <strong>{activeSOS.ambulanceUnit}</strong> • Nearest Hospital: <strong>{activeSOS.targetHospital}</strong>
                  </p>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-bold">{activeSOS.status}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {STATUS_STEPS.map((st) => {
                  const done = STATUS_STEPS.indexOf(activeSOS.status) >= STATUS_STEPS.indexOf(st);
                  return (
                    <div
                      key={st}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${
                        done ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-400'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> {st}
                    </div>
                  );
                })}
              </div>

              {disclaimer && <p className="text-[11px] text-red-700 bg-red-50 p-3 rounded-xl border border-red-100">{disclaimer}</p>}
            </div>
          )}

          {nearbyHospitals.length > 0 && (
            <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 space-y-3">
              <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                <Ambulance className="w-4 h-4 text-red-600" /> Nearest Emergency-Ready Hospitals
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {nearbyHospitals.map((h) => (
                  <div key={h._id} className="p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                    <p className="font-bold text-navy-900">{h.name}</p>
                    <p className="text-slate-500">{h.address}</p>
                    <p className="font-bold text-medteal-600">{h.distanceKm} km away • {h.phone}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
