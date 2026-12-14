'use client';

import React, { useState } from 'react';
import { Bell, ChevronDown, ChevronUp, Copy, Send } from 'lucide-react';
import { usePushSubscription } from '@/hooks/usePushSubscription';

interface PushNotificationRowProps {
  isGj: boolean;
  variant?: 'row' | 'drawer';
}

export default function PushNotificationRow({ isGj, variant = 'row' }: PushNotificationRowProps) {
  const { status, busy, feedback, details, enable, sendTest } = usePushSubscription();
  const [testState, setTestState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [resultLabel, setResultLabel] = useState<string>('');
  const [showDetails, setShowDetails] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleEnable = async () => {
    await enable();
  };

  const handleSendTest = async () => {
    if (testState === 'sending' || status !== 'on') return;
    setTestState('sending');
    setResultLabel('');
    try {
      const res = await sendTest();
      const statusKeys = Object.entries(res.statuses || {})
        .map(([code, count]) => `${code}×${count}`)
        .join(', ');
      setResultLabel(
        `Sent ${res.sent}, Failed ${res.failed}${statusKeys ? ` (${statusKeys})` : res.ok ? '' : ` (HTTP ${res.httpStatus})`}`
      );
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

  const detailsText = [
    `permission: ${details.permission}`,
    `swController: ${details.swController ? 'yes' : 'no'}`,
    `swScope: ${details.swScope}`,
    `swState: ${details.swState}`,
    `browserSub: ${details.browserSub ? 'yes' : 'no'} (${details.endpointHost})`,
    `serverSaved: ${details.serverSaved ? 'yes' : 'no'} (count: ${details.serverCount})`,
    `displayMode: ${details.displayMode}`,
    `role: ${details.role}`,
  ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(detailsText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const isOn = status === 'on';
  const isBlocked = status === 'blocked';

  const statusLabel =
    status === 'loading'
      ? '...'
      : status === 'unsupported'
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
          {!isOn && (
            <button
              type="button"
              onClick={handleEnable}
              disabled={busy}
              className="px-2.5 py-1 rounded-lg bg-[#8B5CF6] text-white text-[11px] font-black shadow-[inset_0_1px_0_rgba(255,255,255,.35)] active:scale-95 transition-transform disabled:opacity-60"
            >
              {busy ? '...' : (isGj ? 'ચાલુ કરો' : 'Enable')}
            </button>
          )}
          <button
            type="button"
            onClick={handleSendTest}
            disabled={!isOn || testState === 'sending'}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-black text-slate-700 dark:text-slate-200 active:scale-95 transition-transform disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Send className="w-3 h-3 text-[#8B5CF6]" />
            {testLabel}
          </button>
        </div>
      </div>

      {!isOn && (
        <p className="mt-1 text-[11px] font-semibold text-slate-400">
          {isGj ? 'પહેલા નોટિફિકેશન ચાલુ કરો' : 'Turn on notifications first'}
        </p>
      )}

      {feedback && (
        <p className={`mt-1.5 text-[11px] font-bold ${feedback.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
          {isGj ? feedback.gj : feedback.en}
        </p>
      )}

      <div className="mt-2">
        <button
          type="button"
          onClick={() => setShowDetails((prev) => !prev)}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-[#8B5CF6]"
        >
          {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {isGj ? 'વિગતો' : 'Details'}
        </button>

        {showDetails && (
          <div className="mt-2 rounded-xl bg-slate-100/80 dark:bg-slate-800/70 p-2.5 text-[10px] font-mono text-slate-600 dark:text-slate-300 space-y-1">
            <pre className="whitespace-pre-wrap break-all leading-relaxed">{detailsText}</pre>
            <button
              type="button"
              onClick={handleCopy}
              className="mt-1 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-sans font-bold text-slate-700 dark:text-slate-200"
            >
              <Copy className="w-3 h-3" />
              {copied ? (isGj ? 'કોપી થયું ✓' : 'Copied ✓') : (isGj ? 'કોપી કરો' : 'Copy')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
