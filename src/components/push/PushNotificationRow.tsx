'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Bell, Send } from 'lucide-react';
import { isPushSupported, subscribeWithRepair } from '@/lib/pushClient';

interface PushNotificationRowProps {
  isGj: boolean;
  variant?: 'row' | 'drawer';
}

export default function PushNotificationRow({ isGj, variant = 'row' }: PushNotificationRowProps) {
  const [supported, setSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [hasSub, setHasSub] = useState(false);
  const [busy, setBusy] = useState(false);
  const [testState, setTestState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [failDetail, setFailDetail] = useState<string>('');
  const [showDeniedHint, setShowDeniedHint] = useState(false);

  const refreshState = useCallback(async () => {
    if (!isPushSupported()) {
      setSupported(false);
      return;
    }
    setSupported(true);
    const perm = Notification.permission;
    setPermission(perm);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      setHasSub(Boolean(sub));
    } catch {
      setHasSub(false);
    }
  }, []);

  useEffect(() => {
    refreshState();
  }, [refreshState]);

  const handleEnable = async () => {
    if (!supported || busy) return;
    if (Notification.permission === 'denied') {
      setShowDeniedHint(true);
      return;
    }
    setBusy(true);
    setShowDeniedHint(false);
    try {
      const perm = Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission();
      setPermission(perm);
      if (perm === 'granted') {
        const res = await subscribeWithRepair();
        setHasSub(Boolean(res.subscription));
      } else if (perm === 'denied') {
        setShowDeniedHint(true);
      }
    } catch (err) {
      console.error('Enable notifications error:', err);
    } finally {
      setBusy(false);
    }
  };

  const handleSendTest = async () => {
    if (testState === 'sending') return;
    setTestState('sending');
    setFailDetail('');
    try {
      await subscribeWithRepair();
      const res = await fetch('/api/push/test', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (res.ok && (data.sent ?? 0) > 0) {
        setTestState('sent');
      } else {
        const codes = data?.statuses ? Object.keys(data.statuses).filter((c) => c !== '201') : [];
        const reason = codes.length > 0 ? codes.join(',') : (!res.ok ? String(res.status) : '0 sub');
        setFailDetail(reason);
        setTestState('failed');
      }
    } catch {
      setFailDetail('network');
      setTestState('failed');
    }
    setTimeout(() => {
      setTestState('idle');
      setFailDetail('');
    }, 4000);
  };

  const isOn = supported && permission === 'granted' && hasSub;
  const isBlocked = supported && permission === 'denied';

  const statusLabel = !supported
    ? (isGj ? 'બંધ' : 'Off')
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
      : testState === 'sent'
        ? (isGj ? 'મોકલ્યું ✓' : 'Sent ✓')
        : testState === 'failed'
          ? `${isGj ? 'નિષ્ફળ' : 'Failed'}${failDetail ? ` (${failDetail})` : ''}`
          : (isGj ? 'ટેસ્ટ મોકલો' : 'Send test');

  return (
    <div className={variant === 'drawer' ? 'px-3 py-2.5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60' : 'p-4'}>
      <div className="flex items-center justify-between gap-2">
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
          {!isOn && supported && (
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

      {showDeniedHint && (
        <p className="mt-2 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
          {isGj
            ? 'બ્રાઉઝરની સાઇટ સેટિંગ્સમાં નોટિફિકેશન ચાલુ કરો'
            : "Allow notifications in your browser's site settings"}
        </p>
      )}
    </div>
  );
}
