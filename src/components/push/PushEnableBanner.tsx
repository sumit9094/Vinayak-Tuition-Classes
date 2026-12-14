'use client';

import React, { useEffect, useState } from 'react';
import { Bell, Send, X } from 'lucide-react';
import { usePushSubscription } from '@/hooks/usePushSubscription';

const DISMISS_KEY = 'vtc_push_banner_dismissed_until';
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

export default function PushEnableBanner({ isGj }: { isGj: boolean }) {
  const { status, busy, feedback, isIosSafariHint, enable, sendTest } = usePushSubscription();
  const [dismissed, setDismissed] = useState(true);
  const [testState, setTestState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [testLabel, setTestLabel] = useState<string>('');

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

  const handleSendTest = async () => {
    if (testState === 'sending' || status !== 'on') return;
    setTestState('sending');
    setTestLabel('');
    try {
      const res = await sendTest();
      const statusKeys = Object.entries(res.statuses || {})
        .map(([code, count]) => `${code}×${count}`)
        .join(', ');
      setTestLabel(
        `Sent ${res.sent}, Failed ${res.failed}${statusKeys ? ` (${statusKeys})` : res.ok ? '' : ` (HTTP ${res.httpStatus})`}`
      );
      setTestState('done');
    } catch {
      setTestLabel('Failed (network)');
      setTestState('done');
    }
    setTimeout(() => {
      setTestState('idle');
      setTestLabel('');
    }, 4000);
  };

  const isOn = status === 'on';
  const showBanner = (!isOn && !dismissed && status !== 'loading') || Boolean(feedback);

  if (!showBanner) return null;

  return (
    <div className="rounded-2xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/5 dark:bg-[#8B5CF6]/10 p-3 space-y-2 text-left">
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="p-2 rounded-xl bg-[#8B5CF6]/15 text-[#8B5CF6] shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div className="min-w-0">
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
            {!isOn && (
              <p className="mt-0.5 text-[11px] font-semibold text-slate-400">
                {isGj ? 'પહેલા નોટિફિકેશન ચાલુ કરો' : 'Turn on notifications first'}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label={isGj ? 'બંધ કરો' : 'Dismiss'}
          className="p-1 rounded-lg text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {!isOn && (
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
          onClick={handleSendTest}
          disabled={!isOn || testState === 'sending'}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-black text-slate-700 dark:text-slate-200 active:scale-95 transition-transform disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Send className="w-3.5 h-3.5 text-[#8B5CF6]" />
          {testState === 'sending'
            ? '...'
            : testState === 'done' && testLabel
              ? testLabel
              : (isGj ? 'ટેસ્ટ મોકલો' : 'Send test')}
        </button>
      </div>

      {feedback && (
        <p className={`text-[11px] font-bold ${feedback.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
          {isGj ? feedback.gj : feedback.en}
        </p>
      )}
    </div>
  );
}
