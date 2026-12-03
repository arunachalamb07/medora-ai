import React, { useEffect, useState } from 'react';
import { Ambulance, AlertTriangle, Navigation } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import HealthcareMap from '../maps/HealthcareMap';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const STATUS_FLOW = [
  'Request Created',
  'Request Accepted',
  'Ambulance Assigned',
  'Ambulance En Route',
  'Patient Picked Up',
  'Hospital Reached',
];

export default function AmbulanceDashboard() {
  const { socket, appMode } = useAuth();
  const [emergencies, setEmergencies] = useState([]);

  const load = async () => {
    const { data } = await api.get(`/clinical/emergencies?mode=${appMode}`);
    setEmergencies(data.emergencies || []);
  };

  useEffect(() => {
    load();
    if (socket) {
      socket.on('sos_alert', load);
      socket.on('sos_status_update', load);
      return () => {
        socket.off('sos_alert', load);
        socket.off('sos_status_update', load);
      };
    }
  }, [socket, appMode]);

  const updateStage = async (sos, nextStatus) => {
    const stepMove = {
      lat: (sos.ambulanceLocation?.lat || sos.gps.lat) * 0.65 + sos.gps.lat * 0.35,
      lng: (sos.ambulanceLocation?.lng || sos.gps.lng) * 0.65 + sos.gps.lng * 0.35,
    };
    await api.patch(`/clinical/emergencies/${sos._id}`, {
      status: nextStatus,
      ambulanceLocation: stepMove,
    });
    load();
  };

  const active = emergencies[0];

  return (
    <DashboardLayout title="Ambulance & Emergency Dispatch Console" subtitle="Real-time SOS coordination & clearly labeled simulated unit tracking">
      <div className="space-y-6">
        <div className="grid sm:grid-cols-3 gap-4">
          <StatCard title="Active SOS Requests" value={emergencies.filter((e) => e.status !== 'Hospital Reached').length} icon={AlertTriangle} accent="red" />
          <StatCard title="Total Dispatches" value={emergencies.length} icon={Ambulance} accent="navy" />
          <StatCard title="India Emergency" value="112" subtitle="National Helpline" icon={Navigation} accent="cyan" />
        </div>

        {active && (
          <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-navy-900">
                Live Dispatch Map — {active.patientName} ({active.trackingMode === 'simulated' ? 'Simulated Tracking Mode' : 'Live Telemetry'})
              </h2>
              <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold">{active.status}</span>
            </div>
            <HealthcareMap
              userLocation={{ lat: active.gps.lat, lng: active.gps.lng, label: `SOS: ${active.patientName}` }}
              ambulanceLocation={active.ambulanceLocation}
              height="320px"
            />
          </div>
        )}

        <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-4">
          <h2 className="text-base font-bold text-navy-900">Incoming Emergency Requests</h2>
          {emergencies.length === 0 ? (
            <p className="text-xs text-slate-500">No active SOS requests yet. Trigger one from the Emergency SOS page to test live dispatch.</p>
          ) : (
            <div className="space-y-4">
              {emergencies.map((sos) => (
                <div key={sos._id} className="p-4 rounded-xl border border-red-200 bg-red-50/30 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-navy-900">{sos.patientName} • {sos.phone}</p>
                      <p className="text-xs text-slate-600">
                        Target: {sos.targetHospital} • Unit: {sos.ambulanceUnit} ({sos.trackingMode})
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-navy-900 text-white text-xs font-bold">{sos.status}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {STATUS_FLOW.map((st) => (
                      <button
                        key={st}
                        onClick={() => updateStage(sos, st)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                          sos.status === st ? 'bg-red-600 text-white border-red-600' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
