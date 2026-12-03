import React, { useState } from 'react';
import { Sparkles, Send, Globe, AlertTriangle, Mic, MicOff } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';

export default function AiAssistantPage() {
  const [language, setLanguage] = useState('en');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Welcome to MEDORA AI ASSISTANT. I provide general medical terminology explanations, hospital department navigation, preventive health education, and appointment guidance in English and Tamil.',
    },
  ]);

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;
    const next = [...messages, { role: 'user', content: text }];
    setMessages(next);
    setInput('');
    setLoading(true);
    try {
      const { data } = await api.post('/ai/assistant', { message: text, language, history: next.slice(-8) });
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
    } finally {
      setLoading(false);
    }
  };

  const toggleVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const rec = new SpeechRecognition();
    rec.lang = language === 'ta' ? 'ta-IN' : 'en-IN';
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => setInput(e.results[0][0].transcript);
    rec.start();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="max-w-4xl w-full mx-auto px-4 py-8 flex-1 flex flex-col gap-4">
        <div className="bg-navy-950 text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-medcyan-500/20 border border-medcyan-400/30 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-medcyan-400" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold">MEDORA AI HEALTHCARE ASSISTANT</h1>
              <p className="text-xs text-cyan-200">Safe, bilingual (English / தமிழ்) health navigation & education</p>
            </div>
          </div>
          <button
            onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-2"
          >
            <Globe className="w-4 h-4 text-medcyan-400" /> {language === 'en' ? 'English' : 'தமிழ்'}
          </button>
        </div>

        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
          <span>MEDORA AI never replaces a qualified physician, never confirms a diagnosis, and never prescribes Rx drugs. In emergencies, dial 112.</span>
        </div>

        <div className="flex-1 bg-white rounded-2xl shadow-card border border-slate-200 flex flex-col overflow-hidden min-h-[440px]">
          <div className="flex-1 p-5 space-y-4 overflow-y-auto">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-navy-900 text-white'
                      : m.isEmergency
                      ? 'bg-red-50 border border-red-200 text-red-900'
                      : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  <p className="whitespace-pre-line">{m.content}</p>
                  {m.suggestedDepartment && (
                    <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-white text-medcyan-600 text-xs font-bold border border-cyan-200">
                      Recommended Dept: {m.suggestedDepartment}
                    </span>
                  )}
                </div>
              </div>
            ))}
            {loading && <p className="text-xs text-slate-500">MEDORA AI is thinking...</p>}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-4 border-t border-slate-200 flex items-center gap-2 bg-slate-50"
          >
            {(window.SpeechRecognition || window.webkitSpeechRecognition) && (
              <button
                type="button"
                onClick={toggleVoice}
                className={`p-2.5 rounded-xl border ${listening ? 'bg-red-50 border-red-300 text-red-600' : 'bg-white border-slate-200 text-slate-600'}`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            )}
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={language === 'ta' ? 'உங்கள் சுகாதார சந்தேகத்தை தமிழில் கேளுங்கள்...' : 'Ask about symptoms guidance, departments, lab terms, or preventive care...'}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
            />
            <button type="submit" disabled={loading} className="px-5 py-2.5 rounded-xl bg-navy-900 text-white font-bold text-sm flex items-center gap-1.5">
              <Send className="w-4 h-4" /> Send
            </button>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
}
