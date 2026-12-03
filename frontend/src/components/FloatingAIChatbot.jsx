import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Mic, MicOff, Sparkles, AlertTriangle, Globe } from 'lucide-react';
import api from '../services/api';

const SUGGESTIONS_EN = [
  'Which doctor should I see for chest discomfort?',
  'Explain what HbA1c means in simple terms',
  'How does MEDORA AI Report Analyzer work?',
];

const SUGGESTIONS_TA = [
  'இதய ஆரோக்கியத்திற்கு எந்த மருத்துவரை அணுக வேண்டும்?',
  'சர்க்கரை மற்றும் தைராய்டு அறிக்கையை எவ்வாறு புரிந்துகொள்வது?',
  'அவசர நிலைக்கு எவ்வாறு SOS பயன்படுத்துவது?',
];

export default function FloatingAIChatbot() {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState('en');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hello! I am MEDORA AI ASSISTANT. Ask me about medical terms, hospital departments, doctor specialties, or preventive health in English or Tamil (தமிழ்).',
      disclaimer: 'AI health education only — does not replace a qualified doctor.',
    },
  ]);

  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    const userMsg = { role: 'user', content: text };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/ai/assistant', {
        message: text,
        language,
        history: nextHistory.slice(-6),
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          isEmergency: data.isEmergency,
          suggestedDepartment: data.suggestedDepartment,
          disclaimer: data.disclaimer,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            language === 'ta'
              ? 'தற்போது சேவையகத்துடன் இணைக்க முடியவில்லை. அவசர நிலை என்றால் உடனடியாக 112-ஐ அழைக்கவும்.'
              : 'Unable to reach MEDORA AI server right now. For urgent medical concerns, please consult a doctor or dial 112.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = language === 'ta' ? 'ta-IN' : 'en-IN';
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
    };
    recognition.start();
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            transition={{ duration: 0.22 }}
            className="mb-3 w-[350px] sm:w-[400px] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[560px]"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-navy-900 via-navy-800 to-medcyan-600 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-medcyan-400" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">MEDORA AI ASSISTANT</h4>
                  <p className="text-[11px] text-cyan-200">Bilingual Health Guidance (EN / தமிழ்)</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
                  className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1"
                  title="Switch English / Tamil"
                >
                  <Globe className="w-3.5 h-3.5" />
                  {language === 'en' ? 'EN' : 'தமிழ்'}
                </button>
                <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-white/15">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Safety Banner */}
            <div className="bg-amber-50 border-b border-amber-100 px-3 py-1.5 text-[11px] text-amber-800 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
              <span>Educational info only. Does not diagnose or replace a doctor. Emergency: 112.</span>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50/70">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-navy-900 text-white rounded-br-sm'
                        : m.isEmergency
                        ? 'bg-red-50 border border-red-200 text-red-900 rounded-bl-sm'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-sm'
                    }`}
                  >
                    <p className="whitespace-pre-line">{m.content}</p>
                    {m.suggestedDepartment && (
                      <span className="inline-block mt-2 px-2 py-0.5 rounded-md bg-cyan-50 text-medcyan-600 text-[11px] font-semibold">
                        Suggested Dept: {m.suggestedDepartment}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-xs text-slate-500 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-medcyan-500 animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-medcyan-500 animate-bounce [animation-delay:0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-medcyan-500 animate-bounce [animation-delay:0.3s]" />
                  </div>
                </div>
              )}
              <div ref={scrollRef} />
            </div>

            {/* Suggested Questions */}
            <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto">
              {(language === 'ta' ? SUGGESTIONS_TA : SUGGESTIONS_EN).map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-cyan-50 hover:text-medcyan-600 text-[11px] text-slate-700 transition"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
            >
              {(window.SpeechRecognition || window.webkitSpeechRecognition) && (
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  className={`p-2 rounded-xl border transition ${
                    listening ? 'bg-red-50 border-red-300 text-red-600' : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                  title="Voice Input"
                >
                  {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={language === 'ta' ? 'தமிழில் கேள்வி கேளுங்கள்...' : 'Ask about health, doctors, reports...'}
                className="flex-1 text-sm px-3 py-2 rounded-xl bg-slate-100 focus:bg-white focus:outline-none focus:ring-2 focus:ring-medcyan-500"
              />
              <button
                type="submit"
                disabled={loading}
                className="p-2.5 rounded-xl bg-navy-900 text-white hover:bg-navy-800 disabled:opacity-50 transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(!open)}
        className="w-14 h-14 rounded-full bg-gradient-to-br from-navy-900 via-navy-800 to-medcyan-500 text-white shadow-xl shadow-cyan-500/25 flex items-center justify-center relative"
        aria-label="Open MEDORA AI Assistant"
      >
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
        {!open && <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-medteal-400 border-2 border-white" />}
      </motion.button>
    </div>
  );
}
