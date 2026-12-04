import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Stethoscope, MapPin, Sparkles, AlertTriangle, ShieldCheck, Activity, HeartPulse,
  Brain, Bone, Baby, FlaskConical, Pill, Ambulance, ArrowRight, CheckCircle2, Star
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const STATS = [
  { label: 'Specialist Categories', value: '20+', note: 'AI-Ranked Discovery' },
  { label: 'Hospital & Care Roles', value: '7', note: 'Unified Ecosystem' },
  { label: 'Emergency Helpline', value: '112', note: 'GPS SOS Ready' },
  { label: 'AI Languages', value: 'EN / தமிழ்', note: 'Bilingual Guidance' },
];

const DEPARTMENTS = [
  { name: 'Cardiology', desc: 'Heart care, ECG monitoring & interventional consultation.', icon: HeartPulse },
  { name: 'Neurology', desc: 'Stroke care, migraine & neurological evaluation.', icon: Brain },
  { name: 'Orthopedics', desc: 'Joint care, trauma & sports rehabilitation.', icon: Bone },
  { name: 'Pediatrics', desc: 'Child wellness, growth & vaccination tracking.', icon: Baby },
  { name: 'Diagnostics & Lab', desc: 'Pathology, imaging & AI lab report explanations.', icon: FlaskConical },
  { name: '24/7 Emergency', desc: 'Instant GPS SOS, triage & ambulance coordination.', icon: Ambulance },
];

const DEMO_TESTIMONIALS = [
  {
    name: 'Aarav K. (Demo Testimonial)',
    role: 'Cardiology OPD Patient',
    quote: 'The AI recommendation engine explained why a nearby cardiologist matched my checkup needs, and the digital token saved me an hour of waiting.',
  },
  {
    name: 'Meenakshi R. (Demo Testimonial)',
    role: 'Parent — Pediatrics',
    quote: 'Uploading my child’s blood report to the AI Report Analyzer gave clear Tamil explanations and smart questions to ask our pediatrician.',
  },
  {
    name: 'Dr. S. Nathan (Demo Testimonial)',
    role: 'Internal Medicine',
    quote: 'Having OPD queues, lab orders, pharmacy stock, and patient consent logs in one unified console transforms daily clinical coordination.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white">
        {/* Animated Healthcare Background Glows */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.22, 0.35, 0.22] }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-medcyan-500/30 blur-3xl"
          />
          <motion.div
            animate={{ scale: [1.1, 0.95, 1.1], opacity: [0.18, 0.3, 0.18] }}
            transition={{ duration: 10, repeat: Infinity }}
            className="absolute bottom-0 right-0 w-[30rem] h-[30rem] rounded-full bg-medteal-500/25 blur-3xl"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-cyan-400/30 text-cyan-200 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-medcyan-400" />
              AI-Powered Connected Healthcare Platform • Demo & Real Integration Ready
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.12] tracking-tight">
              Your Health. Our Intelligence.{' '}
              <span className="bg-gradient-to-r from-medcyan-400 to-medteal-400 bg-clip-text text-transparent">
                One Connected Healthcare Ecosystem.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Discover expert doctors, access smarter healthcare, monitor your health, and get emergency assistance through one intelligent platform.
            </p>

            {/* 4 Required Hero CTA Buttons */}
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/find-doctors"
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-medcyan-500 to-medteal-500 hover:from-medcyan-400 hover:to-medteal-400 text-navy-950 font-bold text-sm shadow-glow flex items-center gap-2 transition"
              >
                <Stethoscope className="w-4 h-4" /> Find Best Doctors
              </Link>
              <Link
                to="/find-hospitals"
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm flex items-center gap-2 transition"
              >
                <MapPin className="w-4 h-4 text-medcyan-400" /> Explore Nearby Hospitals
              </Link>
              <Link
                to="/ai-assistant"
                className="px-5 py-3 rounded-xl bg-white text-navy-900 hover:bg-cyan-50 font-bold text-sm flex items-center gap-2 transition"
              >
                <Sparkles className="w-4 h-4 text-medcyan-600" /> AI Health Assistant
              </Link>
              <Link
                to="/emergency-sos"
                className="relative px-5 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg sos-pulse transition"
              >
                <AlertTriangle className="w-4 h-4" /> Emergency SOS
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="pt-4 flex flex-wrap items-center gap-5 text-xs text-slate-300">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-medteal-400" /> Role-Based Access Control</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-medteal-400" /> OpenStreetMap Live GPS</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-medteal-400" /> Consent-Driven Records</span>
            </div>
          </motion.div>

          {/* Modern 3D-Style Medical Illustration Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="glass-dark rounded-3xl p-6 shadow-2xl space-y-5 relative">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-cyan-300 font-semibold">MEDORA Intelligence Hub</p>
                  <h3 className="text-lg font-bold text-white">Live Ecosystem Overview</h3>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Online
                </span>
              </div>

              {/* Custom 3D-feel Medical SVG Illustration */}
              <div className="rounded-2xl bg-gradient-to-br from-navy-800 to-navy-950 p-5 border border-cyan-500/20 flex items-center justify-between gap-4">
                <svg viewBox="0 0 180 120" className="w-44 h-28 shrink-0">
                  <defs>
                    <linearGradient id="pulseG" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#22D3EE" />
                      <stop offset="100%" stopColor="#14B8A6" />
                    </linearGradient>
                  </defs>
                  <rect x="8" y="10" width="164" height="100" rx="16" fill="#0C2146" stroke="#22D3EE" strokeOpacity="0.3" />
                  <path
                    d="M22 66 H50 L62 34 L76 88 L90 48 L102 66 H158"
                    fill="none"
                    stroke="url(#pulseG)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="136" cy="30" r="10" fill="#22D3EE" fillOpacity="0.2" stroke="#22D3EE" />
                  <path d="M136 25 V35 M131 30 H141" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <div className="space-y-2 text-xs">
                  <div className="bg-white/10 rounded-lg px-3 py-2">
                    <p className="text-slate-400">Simulated Vitals Preview</p>
                    <p className="text-white font-bold text-sm">74 bpm • 98% SpO2</p>
                  </div>
                  <div className="bg-white/10 rounded-lg px-3 py-2">
                    <p className="text-slate-400">AI Safety Guardrail</p>
                    <p className="text-cyan-300 font-semibold">Verified Clinical Guidance</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <Link to="/ai-report-analyzer" className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition">
                  <FlaskConical className="w-5 h-5 text-medcyan-400 mb-1.5" />
                  <p className="font-semibold text-white">AI Report Analyzer</p>
                  <p className="text-slate-400">OCR + Reference Ranges</p>
                </Link>
                <Link to="/telemedicine" className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition">
                  <Activity className="w-5 h-5 text-medteal-400 mb-1.5" />
                  <p className="font-semibold text-white">OPD, IPD & Telehealth</p>
                  <p className="text-slate-400">Real-Time Token Queue</p>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ANIMATED HEALTH STATISTICS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10 w-full">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map((s) => (
            <motion.div
              key={s.label}
              whileHover={{ y: -3 }}
              className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 text-center"
            >
              <p className="text-2xl sm:text-3xl font-extrabold text-navy-900">{s.value}</p>
              <p className="text-sm font-semibold text-slate-700 mt-1">{s.label}</p>
              <p className="text-xs text-medcyan-600 font-medium mt-0.5">{s.note}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURED MEDICAL DEPARTMENTS */}
      <section id="treatments" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-medcyan-600">Clinical Specialties</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1">Featured Medical Departments</h2>
          </div>
          <Link to="/find-doctors" className="text-sm font-semibold text-medcyan-600 hover:text-navy-900 flex items-center gap-1">
            Browse all 20 specialist categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {DEPARTMENTS.map((dept) => {
            const Icon = dept.icon;
            return (
              <motion.div
                key={dept.name}
                whileHover={{ y: -4 }}
                className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 hover:border-medcyan-200 transition"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-navy-900 to-medcyan-600 text-white flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-navy-900">{dept.name}</h3>
                <p className="text-sm text-slate-600 mt-1.5">{dept.desc}</p>
                <Link to="/find-doctors" className="inline-flex items-center gap-1 text-xs font-bold text-medcyan-600 mt-4 hover:underline">
                  Find Specialists <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-slate-50 border-y border-slate-200/70 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-medteal-600">Unified Care Workflow</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1">How MEDORA AI Connects Every Step</h2>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'GPS & AI Discovery', desc: 'Grant browser GPS (or search manually) to find nearby hospitals and AI-ranked specialists.' },
              { step: '02', title: 'Book & Track Queue', desc: 'Get a digital OPD token, real-time waiting queue number, or online teleconsultation link.' },
              { step: '03', title: 'Unified Clinical Care', desc: 'Doctors, nurses, labs, and pharmacies coordinate with consent-controlled digital records.' },
              { step: '04', title: 'AI Insights & SOS', desc: 'Understand lab reports in English/Tamil and trigger 1-tap GPS Emergency SOS anytime.' },
            ].map((item) => (
              <div key={item.step} className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-sm">
                <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-navy-900 text-medcyan-400">{item.step}</span>
                <h3 className="text-base font-bold text-navy-900 mt-4">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DEMO TESTIMONIALS & ABOUT */}
      <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600">Clearly Labeled Demo Data</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1">Patient & Clinician Perspectives (Demo)</h2>
          </div>
          <div className="flex gap-2">
            <Link to="/login" className="px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold">
              Try 6-Role Demo Login
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {DEMO_TESTIMONIALS.map((t) => (
            <div key={t.name} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-slate-700 italic leading-relaxed">"{t.quote}"</p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100">
                <p className="text-sm font-bold text-navy-900">{t.name}</p>
                <p className="text-xs text-slate-500">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
