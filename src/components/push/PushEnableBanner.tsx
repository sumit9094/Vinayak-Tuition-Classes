'use client';

import React, { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { usePushSubscription } from '@/hooks/usePushSubscription';

const DISMISS_KEY = 'vtc_push_banner_dismissed_until';
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

export default function PushEnableBanner({ isGj }: { isGj: boolean }) {
  const { status, busy, feedback, isIosSafariHint, enable } = usePushSubscription();
  const [dismissed, setDismissed] = useState(true);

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
    await enable();
  };

  const isOn = status === 'on';
  const showBanner = (!isOn && !dismissed && status !== 'loading') || Boolean(feedback && !feedback.ok);

  if (!showBanner) return null;

  return (
    <div className="rounded-2xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/5 dark:bg-[#8B5CF6]/10 p-3 space-y-2 text-left">
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-xl bg-[#8B5CF6]/15 text-[#8B5CF6] shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-snug">
            {status === 'blocked'
              ? (isGj
                  ? 'બ્રાઉઝરની સાઇટ સેટિંગ્સમાં નોટિફિકેશન ચાલુ કરો.'
                  : "Allow notifications in your browser's site settings.")
              : status === 'unsupported' && isIosSafariHint
                ? (isGj
                    ? 'નોટિફિકેશન માટે આ સાઇટ હોમ સ્ક્રીન પર ઉમેરો.'
                    : 'Add this site to Home Screen to get notifications.')
                : (isGj
                    ? 'હાજરી, ગુણ અને ફી વિશે અપડેટ મેળવવા નોટિફિકેશન ચાલુ કરો.'
                    : 'Turn on notifications to get updates about attendance, marks and fees.')}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {!isOn && status !== 'blocked' && status !== 'unsupported' && (
            <button
              type="button"
              onClick={handleEnable}
              disabled={busy}
              className="px-3 py-1.5 rounded-xl bg-[#8B5CF6] text-white text-xs font-black shadow-[inset_0_1px_0_rgba(255,255,255,.35)] active:scale-95 transition-transform disabled:opacity-60"
            >
              {busy ? '...' : (isGj ? 'ચાલુ કરો' : 'Enable')}
            </button>
          )}
          <button
            type="button"
            onClick={handleDismiss}
            aria-label={isGj ? 'બંધ કરો' : 'Dismiss'}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {feedback && !feedback.ok && (
        <p className="text-[11px] font-bold text-red-500">
          {isGj ? feedback.gj : feedback.en}
        </p>
      )}
    </div>
  );
}
