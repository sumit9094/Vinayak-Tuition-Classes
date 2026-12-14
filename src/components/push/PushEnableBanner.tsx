'use client';

import React, { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { usePushSubscription } from '@/hooks/usePushSubscription';

const DISMISS_KEY = 'vtc_push_banner_dismissed_until';
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

export default function PushEnableBanner({ isGj }: { isGj: boolean }) {
  const { status, busy, error, isIosSafariHint, enable } = usePushSubscription();
  const [dismissed, setDismissed] = useState(true);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    try {
      const until = Number(localStorage.getItem(DISMISS_KEY) || '0');
      setDismissed(Date.now() < until);
    } catch {
      setDismissed(false);
    }
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now() + THREE_DAYS_MS));
    } catch {}
  };

  const handleEnable = async () => {
    const res = await enable();
    if (res.ok) {
      setToast(true);
      setTimeout(() => setToast(false), 2500);
    }
  };

  return (
    <>
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-black shadow-lg"
        >
          {isGj ? 'નોટિફિકેશન ચાલુ ✓' : 'Notifications on ✓'}
        </div>
      )}

      {status === 'off' && !dismissed && (
        <div className="rounded-2xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/5 dark:bg-[#8B5CF6]/10 p-3 flex items-center justify-between gap-2.5 text-left">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-[#8B5CF6]/15 text-[#8B5CF6] shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-snug">
                {isGj
                  ? 'હાજરી, ગુણ અને ફી વિશે અપડેટ મેળવવા નોટિફિકેશન ચાલુ કરો.'
                  : 'Turn on notifications to get updates about attendance, marks and fees.'}
              </p>
              {error && (
                <p className="text-[11px] font-bold text-red-500 mt-0.5">{error}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleEnable}
              disabled={busy}
              className="px-3 py-1.5 rounded-xl bg-[#8B5CF6] text-white text-xs font-black shadow-[inset_0_1px_0_rgba(255,255,255,.35)] active:scale-95 transition-transform disabled:opacity-60"
            >
              {isGj ? 'ચાલુ કરો' : 'Enable'}
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label={isGj ? 'બંધ કરો' : 'Dismiss'}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {status === 'blocked' && (
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 px-3.5 py-2.5 flex items-center gap-2 text-left">
          <Bell className="w-4 h-4 text-amber-500 shrink-0" />
          <p className="text-xs font-bold text-amber-700 dark:text-amber-300">
            {isGj
              ? 'બ્રાઉઝરની સાઇટ સેટિંગ્સમાં નોટિફિકેશન ચાલુ કરો.'
              : "Allow notifications in your browser's site settings."}
          </p>
        </div>
      )}

      {status === 'unsupported' && isIosSafariHint && (
        <div className="rounded-2xl border border-blue-500/25 bg-blue-500/5 px-3.5 py-2.5 flex items-center gap-2 text-left">
          <Bell className="w-4 h-4 text-blue-500 shrink-0" />
          <p className="text-xs font-bold text-blue-700 dark:text-blue-300">
            {isGj
              ? 'નોટિફિકેશન માટે આ સાઇટ હોમ સ્ક્રીન પર ઉમેરો.'
              : 'Add this site to Home Screen to get notifications.'}
          </p>
        </div>
      )}
    </>
  );
}
