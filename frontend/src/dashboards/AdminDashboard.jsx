import React, { useEffect, useState } from 'react';
import { Users, Calendar, Stethoscope, BedDouble, AlertTriangle, FlaskConical, Pill, IndianRupee } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import { DepartmentBarChart, AppointmentTrendChart } from '../charts/HealthCharts';
import api from '../services/api';

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/clinical/admin/analytics').then((res) => setData(res.data)).catch(() => {});
  }, []);

  const k = data?.kpis || {};

  return (
    <DashboardLayout title="Hospital Admin Analytics Dashboard" subtitle="Unified operations, capacity, revenue & staff governance (Demo Analytics)">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Registered Patients" value={k.totalPatients ?? '-'} icon={Users} accent="navy" badge="Demo" />
          <StatCard title="Today's Appointments" value={k.todaysAppointments ?? '-'} icon={Calendar} accent="cyan" />
          <StatCard title="Active Doctors" value={k.activeDoctors ?? '-'} icon={Stethoscope} accent="emerald" />
          <StatCard title="Available Beds" value={k.availableBeds ?? '-'} subtitle={`${k.occupiedBeds ?? 0} occupied`} icon={BedDouble} accent="navy" />
          <StatCard title="Pending Consultations" value={k.pendingConsultations ?? '-'} icon={Calendar} accent="amber" />
          <StatCard title="Emergency SOS" value={k.emergencyRequests ?? 0} icon={AlertTriangle} accent="red" />
          <StatCard title="Lab Requests" value={k.labRequests ?? '-'} icon={FlaskConical} accent="cyan" />
          <StatCard title="Monthly Revenue (Demo)" value={`₹${((k.monthlyRevenueDemoINR || 0) / 100000).toFixed(1)}L`} subtitle={`${k.pharmacyLowStock ?? 0} low stock meds`} icon={IndianRupee} accent="emerald" />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100">
            <h2 className="text-base font-bold text-navy-900 mb-3">Department-Wise Patient Count</h2>
            <DepartmentBarChart data={data?.departmentStats || []} />
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100">
            <h2 className="text-base font-bold text-navy-900 mb-3">OPD vs Telemedicine Appointment Trends</h2>
            <AppointmentTrendChart data={data?.appointmentTrends || []} />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100">
          <h2 className="text-base font-bold text-navy-900 mb-4">Staff & User Access Directory</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase">
                  <th className="py-2.5 pr-4">Name</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5">Mode</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.users || []).map((u) => (
                  <tr key={u._id}>
                    <td className="py-2.5 pr-4 font-semibold text-navy-900">{u.name}</td>
                    <td className="py-2.5 pr-4 uppercase text-medcyan-600 font-bold">{u.role}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{u.email}</td>
                    <td className="py-2.5">{u.isDemo ? 'Demo' : 'Real'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
