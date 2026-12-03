import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'cyan', badge }) {
  const accentMap = {
    cyan: 'from-medcyan-500/15 to-medteal-500/10 text-medcyan-600 border-medcyan-200/60',
    navy: 'from-navy-900/10 to-navy-700/5 text-navy-800 border-navy-200/60',
    red: 'from-red-500/15 to-rose-500/10 text-red-600 border-red-200/60',
    emerald: 'from-emerald-500/15 to-teal-500/10 text-emerald-600 border-emerald-200/60',
    amber: 'from-amber-500/15 to-orange-500/10 text-amber-600 border-amber-200/60',
  };

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 flex items-start justify-between gap-4"
    >
      <div>
        <div className="flex items-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          {badge && (
            <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-slate-100 text-slate-600">
              {badge}
            </span>
          )}
        </div>
        <h3 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1.5">{value}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br border flex items-center justify-center shrink-0 ${accentMap[accent] || accentMap.cyan}`}>
          <Icon className="w-6 h-6" />
        </div>
      )}
    </motion.div>
  );
}
