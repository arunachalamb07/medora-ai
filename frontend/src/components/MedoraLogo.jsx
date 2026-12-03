import React from 'react';

export default function MedoraLogo({ darkText = true, size = 'md' }) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className={`${iconSize} relative flex items-center justify-center rounded-xl bg-gradient-to-br from-navy-900 via-navy-800 to-medcyan-600 shadow-glow p-1.5`}>
        <svg viewBox="0 0 36 36" fill="none" className="w-full h-full">
          <path
            d="M18 4C10.268 4 4 10.268 4 18s6.268 14 14 14 14-6.268 14-14S25.732 4 18 4z"
            stroke="#22D3EE"
            strokeWidth="1.5"
            strokeOpacity="0.45"
          />
          <path
            d="M15.5 9h5v6.5H27v5h-6.5V27h-5v-6.5H9v-5h6.5V9z"
            fill="url(#medGrad)"
          />
          <path
            d="M7 18h5l2.5-4.5 3.5 9 3-5.5 2 1h6"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient id="medGrad" x1="9" y1="9" x2="27" y2="27" gradientUnits="userSpaceOnUse">
              <stop stopColor="#22D3EE" />
              <stop offset="1" stopColor="#14B8A6" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div className="leading-tight">
        <span className={`font-display font-extrabold tracking-tight ${textSize} ${darkText ? 'text-navy-900' : 'text-white'}`}>
          MEDORA <span className="text-medcyan-500">AI</span>
        </span>
        <span className={`block text-[10px] font-semibold uppercase tracking-widest ${darkText ? 'text-slate-500' : 'text-cyan-200/80'}`}>
          Intelligent Care
        </span>
      </div>
    </div>
  );
}
