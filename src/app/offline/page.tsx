'use client';

import React from 'react';
import { Phone, MessageCircle, RotateCw, WifiOff } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function OfflinePage() {
  const { language } = useLanguage();
  const isGj = language === 'GJ';

  return (
    <div className="min-h-[100dvh] app-bg flex items-center justify-center p-4">
      <div className="glass rounded-3xl p-6 w-full max-w-sm text-center space-y-4">
        <div className="flex flex-col items-center gap-2">
          <img src="/logo.png" alt="Vinayak Tuition Classes" className="w-14 h-14 object-contain rounded-2xl shadow-sm" />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-black">
            <WifiOff className="w-3.5 h-3.5" />
            <span>{isGj ? 'ઑફલાઇન' : 'Offline'}</span>
          </div>
        </div>

        <div className="space-y-1">
          <h1 className="text-lg font-black text-slate-900 dark:text-white">
            Vinayak Tuition Classes
          </h1>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            {isGj
              ? 'તમે ઑફલાઇન છો. આગળ વધવા ઇન્ટરનેટ જોડો.'
              : "You're offline. Reconnect to continue."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#8B5CF6] text-white text-sm font-black shadow-lg shadow-[#8B5CF6]/25 active:scale-[0.98] transition-transform"
        >
          <RotateCw className="w-4 h-4" />
          {isGj ? 'ફરી પ્રયાસ કરો' : 'Try again'}
        </button>

        <div className="flex items-center justify-center gap-3 pt-1">
          <a
            href="tel:+919228174188"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-xs font-bold text-slate-700 dark:text-slate-200"
          >
            <Phone className="w-3.5 h-3.5 text-[#8B5CF6]" />
            {isGj ? 'કૉલ કરો' : 'Call'}
          </a>
          <a
            href="https://wa.me/919228174188"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs font-bold text-emerald-700 dark:text-emerald-300"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
