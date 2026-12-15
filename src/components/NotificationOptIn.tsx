'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { usePushSubscription } from '@/hooks/usePushSubscription';

interface ForegroundBanner {
  title: string;
  body: string;
  url: string;
}

export default function NotificationOptIn() {
  const { user } = useAuth();
  const { sync } = usePushSubscription();
  const [banner, setBanner] = useState<ForegroundBanner | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (user?._id) {
      sync();
    }
  }, [user?._id, sync]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    const clearBadge = () => {
      try {
        if ('clearAppBadge' in navigator) {
          (navigator as any).clearAppBadge().catch(() => {});
        }
      } catch {}
    };

    clearBadge();
    window.addEventListener('focus', clearBadge);

    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch((err) => {
      console.error('SW register failed:', err);
    });

    const hadController = Boolean(navigator.serviceWorker.controller);
    const onControllerChange = () => {
      if (!hadController) return;
      try {
        if (sessionStorage.getItem('vtc_sw_reloaded') === '1') return;
        sessionStorage.setItem('vtc_sw_reloaded', '1');
      } catch {}
      window.location.reload();
    };

    const onSwMessage = (event: MessageEvent) => {
      if (event.data?.type === 'PUSH_RECEIVED') {
        setBanner({
          title: String(event.data.title || 'Vinayak Tuition Classes'),
          body: String(event.data.body || ''),
          url: String(event.data.url || '/'),
        });
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setBanner(null), 5000);
      }
    };

    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
    navigator.serviceWorker.addEventListener('message', onSwMessage);

    return () => {
      window.removeEventListener('focus', clearBadge);
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      navigator.serviceWorker.removeEventListener('message', onSwMessage);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!banner) return null;

  return (
    <div className="fixed top-3 inset-x-3 sm:left-auto sm:right-4 sm:w-96 z-[200] glass rounded-2xl p-3.5 shadow-xl border border-[#8B5CF6]/30 flex items-start justify-between gap-3 text-left">
      <Link href={banner.url} onClick={() => setBanner(null)} className="flex items-start gap-2.5 min-w-0 flex-1">
        <div className="p-2 rounded-xl bg-[#8B5CF6] text-white shrink-0">
          <Bell className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-black text-slate-900 dark:text-white truncate">{banner.title}</p>
          {banner.body && (
            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 line-clamp-2 mt-0.5">
              {banner.body}
            </p>
          )}
        </div>
      </Link>
      <button
        type="button"
        onClick={() => setBanner(null)}
        aria-label="Close notification"
        className="p-1 rounded-lg text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
