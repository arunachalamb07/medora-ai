import React from 'react';
import { Link } from 'react-router-dom';
import { PhoneCall, Mail, MapPin, Shield } from 'lucide-react';
import MedoraLogo from './MedoraLogo';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4">
          <MedoraLogo darkText={false} />
          <p className="text-sm text-slate-400 leading-relaxed">
            Next-generation intelligent healthcare ecosystem connecting patients, doctors, hospitals, labs, pharmacies, and rapid emergency response.
          </p>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-900 border border-navy-700 text-xs text-cyan-300">
            <Shield className="w-3.5 h-3.5" /> Privacy-First & Role-Secured Architecture
          </div>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4">Core Modules</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/find-doctors" className="hover:text-medcyan-400 transition">Find & Compare Doctors</Link></li>
            <li><Link to="/find-hospitals" className="hover:text-medcyan-400 transition">GPS Nearby Hospitals</Link></li>
            <li><Link to="/ai-assistant" className="hover:text-medcyan-400 transition">MEDORA AI Assistant</Link></li>
            <li><Link to="/ai-report-analyzer" className="hover:text-medcyan-400 transition">AI Medical Report Analyzer</Link></li>
            <li><Link to="/emergency-sos" className="text-red-400 hover:text-red-300 transition">Emergency SOS (India 112)</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4">Hospital Network</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/appointments" className="hover:text-medcyan-400 transition">Appointments & OPD Queue</Link></li>
            <li><Link to="/laboratory" className="hover:text-medcyan-400 transition">Laboratory & Diagnostics</Link></li>
            <li><Link to="/pharmacy" className="hover:text-medcyan-400 transition">Pharmacy Management</Link></li>
            <li><Link to="/blood-bank" className="hover:text-medcyan-400 transition">Blood Bank Registry</Link></li>
            <li><Link to="/telemedicine" className="hover:text-medcyan-400 transition">Telemedicine Consultation</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4">Contact & Safety</h4>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-red-400 shrink-0" />
              <span>National Emergency (India): <strong className="text-white">112</strong></span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-medcyan-400 shrink-0" />
              <span>support@medora-ai.demo</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-medteal-400 shrink-0 mt-0.5" />
              <span>Medora HealthTech Innovation Hub, Chennai, Tamil Nadu, India</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-navy-800/80 py-4 px-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} MEDORA AI Ecosystem. Prototype Demo Mode uses clearly labeled synthetic data and does not replace qualified medical professionals.
      </div>
    </footer>
  );
}
