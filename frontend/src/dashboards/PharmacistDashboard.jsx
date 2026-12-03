import React, { useEffect, useState } from 'react';
import { Pill, AlertTriangle, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import api from '../services/api';

export default function PharmacistDashboard() {
  const [items, setItems] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [orders, setOrders] = useState([]);

  const load = async () => {
    const { data } = await api.get('/clinical/pharmacy');
    setItems(data.items || []);
    setLowStock(data.lowStockAlerts || []);
    setOrders(data.orders || []);
  };

  useEffect(() => {
    load();
  }, []);

  const restock = async (id, current) => {
    await api.patch(`/clinical/pharmacy/items/${id}`, { stock: current + 50 });
    load();
  };

  const verifyOrder = async (id) => {
    await api.patch(`/clinical/pharmacy/orders/${id}`, { status: 'Dispensed' });
    load();
  };

  return (
    <DashboardLayout title="Pharmacist Console" subtitle="Batch & expiry inventory, prescription verification & dispensing (Demo Inventory)">
      <div className="space-y-6">
        <div className="grid sm:grid-cols-3 gap-4">
          <StatCard title="Catalogue Items" value={items.length} icon={Pill} accent="cyan" />
          <StatCard title="Low Stock Alerts" value={lowStock.length} icon={AlertTriangle} accent="red" />
          <StatCard title="Prescription Orders" value={orders.length} icon={CheckCircle2} accent="emerald" />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100">
          <h2 className="text-base font-bold text-navy-900 mb-4">Medicine Inventory & Batch Control</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase">
                  <th className="py-2 pr-3">Medicine</th>
                  <th className="py-2 pr-3">Batch</th>
                  <th className="py-2 pr-3">Expiry</th>
                  <th className="py-2 pr-3">Stock</th>
                  <th className="py-2 pr-3">Price</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => {
                  const isLow = item.stock <= item.lowStockThreshold;
                  return (
                    <tr key={item._id}>
                      <td className="py-2.5 pr-3 font-semibold text-navy-900">{item.name}</td>
                      <td className="py-2.5 pr-3 text-slate-600">{item.batchNumber}</td>
                      <td className="py-2.5 pr-3 text-slate-600">{item.expiryDate}</td>
                      <td className="py-2.5 pr-3">
                        <span className={`px-2 py-0.5 rounded-full font-bold ${isLow ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                          {item.stock} units
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 font-semibold">₹{item.price}</td>
                      <td className="py-2.5">
                        <button onClick={() => restock(item._id, item.stock)} className="px-2.5 py-1 rounded-lg bg-navy-900 text-white font-semibold hover:bg-navy-800">
                          +50 Restock
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card border border-slate-100">
          <h2 className="text-base font-bold text-navy-900 mb-3">Prescription Verification Queue</h2>
          {orders.length === 0 ? (
            <p className="text-xs text-slate-500">No pending patient orders. Patients can submit prescription orders from the Pharmacy page.</p>
          ) : (
            <div className="space-y-2">
              {orders.map((o) => (
                <div key={o._id} className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-navy-900">{o.patientName} — ₹{o.totalAmount}</p>
                    <p className="text-slate-500">{o.items.map((i) => `${i.name} x${i.quantity}`).join(', ')}</p>
                  </div>
                  <button
                    onClick={() => verifyOrder(o._id)}
                    className="px-3 py-1.5 rounded-lg bg-medteal-600 text-white font-bold"
                  >
                    {o.status === 'Dispensed' ? 'Dispensed ✓' : 'Verify & Dispense'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
