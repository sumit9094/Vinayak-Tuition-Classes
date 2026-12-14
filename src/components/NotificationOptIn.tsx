'use client';

import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { usePushSubscription } from '@/hooks/usePushSubscription';

export default function NotificationOptIn() {
  const { user } = useAuth();
  const { sync } = usePushSubscription();

  useEffect(() => {
    if (user?._id) {
      sync();
    }
  }, [user?._id, sync]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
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
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  return null;
}
