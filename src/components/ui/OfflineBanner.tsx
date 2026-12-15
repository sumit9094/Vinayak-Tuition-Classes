'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function OfflineBanner() {
  const { language } = useLanguage();
  const isGj = language === 'GJ';
  const [state, setState] = useState<'hidden' | 'offline' | 'back-online'>('hidden');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const updateOnline = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (!navigator.onLine) {
        setState('offline');
      } else {
        setState((prev) => {
          if (prev === 'offline') {
            timerRef.current = setTimeout(() => setState('hidden'), 2000);
            return 'back-online';
          }
          return 'hidden';
        });
      }
    };

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setState('offline');
    }

    window.addEventListener('offline', updateOnline);
    window.addEventListener('online', updateOnline);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      window.removeEventListener('offline', updateOnline);
      window.removeEventListener('online', updateOnline);
    };
  }, []);

  if (state === 'hidden') return null;

  const isOffline = state === 'offline';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`w-full px-3 py-1.5 text-center text-xs font-bold flex items-center justify-center gap-1.5 ${
        isOffline
          ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-b border-amber-500/25'
          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-b border-emerald-500/25'
      }`}
    >
      {isOffline ? <WifiOff className="w-3.5 h-3.5 shrink-0" /> : <Wifi className="w-3.5 h-3.5 shrink-0" />}
      <span>
        {isOffline
          ? (isGj ? 'તમે ઑફલાઇન છો. સાચવેલો ડેટા બતાવી રહ્યા છીએ.' : "You're offline. Showing saved data.")
          : (isGj ? 'ફરી ઑનલાઇન ✓' : 'Back online ✓')}
      </span>
    </div>
  );
}
