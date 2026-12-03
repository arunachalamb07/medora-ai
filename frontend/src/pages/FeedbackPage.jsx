import React, { useEffect, useState } from 'react';
import { Star, MessageSquare } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

export default function FeedbackPage() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [targetType, setTargetType] = useState('Hospital');
  const [targetName, setTargetName] = useState('Medora Apex Multispecialty Hospital (Demo)');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const load = async () => {
    const { data } = await api.get('/clinical/community');
    setFeedbacks(data.feedbacks || []);
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    await api.post('/clinical/feedback', { targetType, targetName, rating, comment });
    setComment('');
    load();
  };

  return (
    <DashboardLayout title="Patient Feedback & Ratings" subtitle="Verified consultation feedback for hospitals and doctors">
      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={submit} className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-card border border-slate-100 space-y-3 text-xs h-fit">
          <h2 className="text-base font-bold text-navy-900 flex items-center gap-2"><MessageSquare className="w-5 h-5 text-medcyan-600" /> Share Feedback</h2>
          <select value={targetType} onChange={(e) => setTargetType(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white">
            <option>Hospital</option>
            <option>Doctor</option>
            <option>Telemedicine</option>
          </select>
          <input value={targetName} onChange={(e) => setTargetName(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200" />
          <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white">
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
          </select>
          <textarea required rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Your honest experience..." className="w-full px-3 py-2.5 rounded-xl border border-slate-200" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-navy-900 text-white font-bold">Submit Feedback</button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {feedbacks.map((f) => (
            <div key={f._id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <p className="font-bold text-sm text-navy-900">{f.targetName}</p>
                <span className="flex items-center gap-1 text-amber-500 font-bold"><Star className="w-3.5 h-3.5 fill-current" /> {f.rating}/5</span>
              </div>
              <p className="text-slate-600">{f.comment}</p>
              <p className="text-[11px] text-slate-400">By {f.patientName} • {f.date}</p>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
