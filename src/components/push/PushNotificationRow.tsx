'use client';

import React from 'react';
import { Bell, Loader2 } from 'lucide-react';
import { usePushSubscription } from '@/hooks/usePushSubscription';

interface PushNotificationRowProps {
  isGj: boolean;
  variant?: 'row' | 'drawer';
}

export default function PushNotificationRow({ isGj, variant = 'row' }: PushNotificationRowProps) {
  const { status, busy, feedback, enable, disable } = usePushSubscription();

  const isOn = status === 'on';
  const isBlocked = status === 'blocked';
  const isUnsupported = status === 'unsupported';

  const handleToggle = async () => {
    if (busy || isUnsupported || status === 'loading') return;
    if (isOn) {
      await disable();
    } else {
      await enable();
    }
  };

  const statusText =
    status === 'loading'
      ? '...'
      : isUnsupported
        ? (isGj ? 'સપોર્ટેડ નથી' : 'Not supported')
        : isBlocked
          ? (isGj ? 'બ્રાઉઝર સેટિંગ્સમાં બ્લોક છે' : 'Blocked in browser settings')
          : isOn
            ? (isGj ? 'ચાલુ' : 'On')
            : (isGj ? 'બંધ' : 'Off');

  return (
    <div className={variant === 'drawer' ? 'px-3 py-2.5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60' : 'p-4'}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Bell className="w-4 h-4 text-[#8B5CF6] shrink-0" />
          <div className="min-w-0">
            <span className="text-xs font-black text-slate-900 dark:text-white block truncate">
              {isGj ? 'નોટિફિકેશન' : 'Notifications'}
            </span>
            <span
              className={`text-[11px] font-semibold block ${
                isOn
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : isBlocked
                    ? 'text-red-500'
                    : 'text-slate-400'
              }`}
            >
              {statusText}
            </span>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isOn}
          aria-label={isGj ? 'નોટિફિકેશન' : 'Notifications'}
          onClick={handleToggle}
          disabled={busy || isUnsupported || status === 'loading'}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus:outline-none disabled:opacity-50 ${
            isOn ? 'bg-[#8B5CF6]' : 'bg-slate-300 dark:bg-slate-700'
          }`}
        >
          <span
            className={`inline-flex h-5 w-5 transform items-center justify-center rounded-full bg-white shadow transition-transform ${
              isOn ? 'translate-x-6' : 'translate-x-1'
            }`}
          >
            {busy && <Loader2 className="w-3 h-3 text-[#8B5CF6] animate-spin" />}
          </span>
        </button>
      </div>

      {feedback && !feedback.ok && (
        <p className="mt-1.5 text-[11px] font-bold text-red-500">
          {isGj ? feedback.gj : feedback.en}
        </p>
      )}
    </div>
  );
}
