import React, { useEffect, useState } from 'react';
import { Pill, Search, ShoppingCart } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

export default function PharmacyPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [orderMsg, setOrderMsg] = useState('');

  const load = async (q = '') => {
    const { data } = await api.get('/clinical/pharmacy', { params: { search: q } });
    setItems(data.items || []);
  };

  useEffect(() => {
    load();
  }, []);

  const addToCart = (med) => {
    setCart((prev) => {
      const ex = prev.find((i) => i.medicineId === med._id);
      if (ex) return prev.map((i) => (i.medicineId === med._id ? { ...i, quantity: i.quantity + 1 } : i));
      return [...prev, { medicineId: med._id, name: med.name, price: med.price, quantity: 1 }];
    });
  };

  const placeOrder = async () => {
    if (!cart.length) return;
    await api.post('/clinical/pharmacy/orders', { items: cart, prescriptionId: 'RX-DEMO-01' });
    setOrderMsg('Order submitted for Pharmacist prescription verification (Demo Inventory).');
    setCart([]);
  };

  return (
    <DashboardLayout title="Hospital Pharmacy & Medicine Catalogue" subtitle="Prescription-verified dispensing & real-time stock (Demo Inventory)">
      <div className="space-y-6">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-wrap gap-3 items-center justify-between">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              load(search);
            }}
            className="flex gap-2 flex-1 max-w-md"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search medicine or generic salt..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <button type="submit" className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold">Search</button>
          </form>

          {cart.length > 0 && (
            <button onClick={placeOrder} className="px-4 py-2 rounded-xl bg-medteal-600 text-white text-xs font-bold flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" /> Submit Order ({cart.reduce((s, c) => s + c.quantity, 0)} items)
            </button>
          )}
        </div>

        {orderMsg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">{orderMsg}</div>}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((m) => (
            <div key={m._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 flex flex-col justify-between space-y-3 text-xs">
              <div>
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-cyan-50 text-medcyan-600 font-bold">{m.category}</span>
                  <span className={`font-bold ${m.stock <= m.lowStockThreshold ? 'text-red-600' : 'text-emerald-700'}`}>
                    {m.stock > 0 ? `${m.stock} in stock` : 'Out of Stock'}
                  </span>
                </div>
                <h3 className="font-bold text-sm text-navy-900 mt-2 flex items-center gap-1.5">
                  <Pill className="w-4 h-4 text-medcyan-600" /> {m.name}
                </h3>
                <p className="text-slate-500">Generic: {m.genericName}</p>
                <p className="text-slate-500 mt-1">Batch: {m.batchNumber} • Exp: {m.expiryDate}</p>
                {m.requiresPrescription && <p className="text-[11px] text-amber-700 font-semibold mt-1">Requires Verified Prescription</p>}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-base font-extrabold text-navy-900">₹{m.price}</span>
                <button onClick={() => addToCart(m)} className="px-3.5 py-2 rounded-xl bg-navy-900 text-white font-bold hover:bg-navy-800">
                  Add to Order
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
