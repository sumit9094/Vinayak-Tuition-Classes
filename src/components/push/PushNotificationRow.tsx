'use client';

import React, { useState } from 'react';
import { Bell, Send } from 'lucide-react';
import { usePushSubscription } from '@/hooks/usePushSubscription';

interface PushNotificationRowProps {
  isGj: boolean;
  variant?: 'row' | 'drawer';
}

export default function PushNotificationRow({ isGj, variant = 'row' }: PushNotificationRowProps) {
  const { status, busy, error, isIosSafariHint, enable, sendTest } = usePushSubscription();
  const [testState, setTestState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [resultLabel, setResultLabel] = useState<string>('');
  const [toast, setToast] = useState(false);

  const handleEnable = async () => {
    const res = await enable();
    if (res.ok) {
      setToast(true);
      setTimeout(() => setToast(false), 2500);
    }
  };

  const handleSendTest = async () => {
    if (testState === 'sending') return;
    setTestState('sending');
    setResultLabel('');
    try {
      const res = await sendTest();
      const statusKeys = Object.entries(res.statuses || {})
        .map(([code, count]) => `${code}×${count}`)
        .join(', ');
      if (res.ok) {
        setResultLabel(
          `Sent ${res.sent}, Failed ${res.failed}${statusKeys ? ` (${statusKeys})` : ''}`
        );
      } else {
        setResultLabel(
          `Sent ${res.sent}, Failed ${res.failed}${statusKeys ? ` (${statusKeys})` : ` (HTTP ${res.httpStatus})`}`
        );
      }
      setTestState('done');
    } catch {
      setResultLabel('Failed (network)');
      setTestState('done');
    }
    setTimeout(() => {
      setTestState('idle');
      setResultLabel('');
    }, 4000);
  };

  const isOn = status === 'on';
  const isBlocked = status === 'blocked';

  const statusLabel =
    status === 'unsupported'
      ? (isGj ? 'અસમર્થિત' : 'Off')
      : isBlocked
        ? (isGj ? 'બ્લોક' : 'Blocked')
        : isOn
          ? (isGj ? 'ચાલુ' : 'On')
          : (isGj ? 'બંધ' : 'Off');

  const statusClass = isOn
    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
    : isBlocked
      ? 'bg-red-500/10 text-red-500'
      : 'bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400';

  const testLabel =
    testState === 'sending'
      ? '...'
      : testState === 'done' && resultLabel
        ? resultLabel
        : (isGj ? 'ટેસ્ટ મોકલો' : 'Send test');

  return (
    <div className={variant === 'drawer' ? 'px-3 py-2.5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60' : 'p-4'}>
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-black shadow-lg"
        >
          {isGj ? 'નોટિફિકેશન ચાલુ ✓' : 'Notifications on ✓'}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <Bell className="w-4 h-4 text-[#8B5CF6] shrink-0" />
          <span className="text-xs font-black text-slate-900 dark:text-white truncate">
            {isGj ? 'નોટિફિકેશન' : 'Notifications'}
          </span>
          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 ${statusClass}`}>
            {statusLabel}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!isOn && status !== 'unsupported' && !isBlocked && (
            <button
              type="button"
              onClick={handleEnable}
              disabled={busy}
              className="px-2.5 py-1 rounded-lg bg-[#8B5CF6] text-white text-[11px] font-black shadow-[inset_0_1px_0_rgba(255,255,255,.35)] active:scale-95 transition-transform disabled:opacity-60"
            >
              {isGj ? 'ચાલુ કરો' : 'Enable'}
            </button>
          )}
          {isOn && (
            <button
              type="button"
              onClick={handleSendTest}
              disabled={testState === 'sending'}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-black text-slate-700 dark:text-slate-200 active:scale-95 transition-transform disabled:opacity-60"
            >
              <Send className="w-3 h-3 text-[#8B5CF6]" />
              {testLabel}
            </button>
          )}
        </div>
      </div>

      {isBlocked && (
        <p className="mt-2 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
          {isGj
            ? 'બ્રાઉઝરની સાઇટ સેટિંગ્સમાં નોટિફિકેશન ચાલુ કરો.'
            : "Allow notifications in your browser's site settings."}
        </p>
      )}

      {status === 'unsupported' && isIosSafariHint && (
        <p className="mt-2 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
          {isGj
            ? 'નોટિફિકેશન માટે આ સાઇટ હોમ સ્ક્રીન પર ઉમેરો.'
            : 'Add this site to Home Screen to get notifications.'}
        </p>
      )}

      {error && (
        <p className="mt-1.5 text-[11px] font-bold text-red-500">{error}</p>
      )}
    </div>
  );
}
