import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function NotificationsPage() {
  const { notifications: liveNotifications } = useAuth();
  const [serverNotifications, setServerNotifications] = useState([]);

  useEffect(() => {
    api.get('/clinical/community').then((r) => setServerNotifications(r.data.notifications || []));
  }, []);

  const combined = [...liveNotifications, ...serverNotifications];

  return (
    <DashboardLayout title="Real-Time Notification Center" subtitle="Socket.IO live clinical alerts, appointment tokens & SOS dispatches">
      <div className="space-y-3">
        {combined.map((n, idx) => (
          <div key={n._id || idx} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex items-start gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${n.type === 'emergency' || n.type === 'alert' ? 'bg-red-100 text-red-600' : 'bg-cyan-50 text-medcyan-600'}`}>
              <Bell className="w-4 h-4" />
            </div>
            <div className="text-xs">
              <p className="font-bold text-sm text-navy-900">{n.title}</p>
              <p className="text-slate-600 mt-0.5">{n.message}</p>
              <p className="text-[11px] text-slate-400 mt-1">{n.createdAt ? new Date(n.createdAt).toLocaleString() : 'Just now'}</p>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
