import React, { useEffect, useState } from 'react';
import { Video, Mic, MicOff, VideoOff, PhoneOff, FileText } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function TelemedicinePage() {
  const { appMode } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);

  useEffect(() => {
    api.get(`/clinical/appointments?mode=${appMode}`).then((r) => {
      setAppointments((r.data.appointments || []).filter((a) => a.consultationType === 'Online' || a.meetingLink));
    });
  }, [appMode]);

  return (
    <DashboardLayout title="Telemedicine Video Consultation" subtitle="Appointment-verified remote consultations & digital notes (Demo Consultation UI)">
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-sm font-bold text-navy-900">Online Consultation Appointments</h2>
          {appointments.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-xs text-slate-500 border border-slate-200">
              No online appointments scheduled yet. Book an "Online Telemedicine" slot in Appointment Booking.
            </div>
          ) : (
            appointments.map((apt) => (
              <div key={apt._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 space-y-2 text-xs">
                <p className="font-bold text-sm text-navy-900">{apt.doctorName}</p>
                <p className="text-slate-500">{apt.department} • {apt.date} at {apt.slot}</p>
                <button
                  onClick={() => setActiveRoom(apt)}
                  className="w-full py-2 rounded-xl bg-navy-900 text-white font-bold flex items-center justify-center gap-1.5"
                >
                  <Video className="w-4 h-4 text-medcyan-400" /> Join Consultation Room
                </button>
              </div>
            ))
          )}
        </div>

        <div className="lg:col-span-7 bg-navy-950 text-white rounded-3xl p-6 shadow-xl flex flex-col justify-between min-h-[380px]">
          <div className="flex items-center justify-between">
            <div>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                DEMO CONSULTATION INTERFACE
              </span>
              <h3 className="text-lg font-bold mt-1">{activeRoom ? `Room: ${activeRoom.meetingLink || activeRoom.tokenNumber}` : 'Select an Appointment to Start Video'}</h3>
            </div>
          </div>

          <div className="my-6 flex-1 rounded-2xl bg-navy-900 border border-navy-800 flex items-center justify-center p-6 text-center">
            {activeRoom ? (
              <div className="space-y-2">
                <div className="w-20 h-20 rounded-full bg-medcyan-500/20 border-2 border-medcyan-400 mx-auto flex items-center justify-center">
                  <Video className="w-8 h-8 text-medcyan-400" />
                </div>
                <p className="font-bold text-sm">Connected with {activeRoom.doctorName}</p>
                <p className="text-xs text-slate-400">Encrypted Demo Telemedicine Session • {activeRoom.symptoms}</p>
              </div>
            ) : (
              <p className="text-xs text-slate-400 flex items-center gap-2"><FileText className="w-4 h-4" /> Appointment-based meeting access protects patient privacy.</p>
            )}
          </div>

          <div className="flex items-center justify-center gap-3">
            <button onClick={() => setMicOn(!micOn)} className={`p-3 rounded-full ${micOn ? 'bg-white/10' : 'bg-red-600'}`}>
              {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </button>
            <button onClick={() => setCamOn(!camOn)} className={`p-3 rounded-full ${camOn ? 'bg-white/10' : 'bg-red-600'}`}>
              {camOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
            </button>
            {activeRoom && (
              <button onClick={() => setActiveRoom(null)} className="px-5 py-3 rounded-full bg-red-600 font-bold text-xs flex items-center gap-1.5">
                <PhoneOff className="w-4 h-4" /> End Call
              </button>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
