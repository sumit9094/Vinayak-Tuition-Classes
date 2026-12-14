'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export type PushStatus = 'loading' | 'unsupported' | 'blocked' | 'off' | 'on';

const DEFAULT_VAPID_PUBLIC_KEY =
  'BMoGwGL1vbYPUVtZJuua1j0UISy8hFs3B_z24EFw16DBiUjeFFyGPyp77PyHAu9cDCJu2CADw7CmPdzmP-3yC1U';
const SAVED_UID_KEY = 'vtc_push_saved_uid';
const PUSH_EVENT = 'vtc-push-updated';

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function keysMatch(expected: Uint8Array, existing?: ArrayBuffer | null): boolean {
  if (!existing) return false;
  const existingBytes = new Uint8Array(existing);
  if (existingBytes.length !== expected.length) return false;
  for (let i = 0; i < expected.length; i += 1) {
    if (existingBytes[i] !== expected[i]) return false;
  }
  return true;
}

async function sha256Hex(input: string): Promise<string | undefined> {
  try {
    if (!window.crypto?.subtle) return undefined;
    const data = new TextEncoder().encode(input);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return undefined;
  }
}

function isPushBrowserSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

function checkIosHint(): boolean {
  if (typeof window === 'undefined') return false;
  const isIos = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const isStandalone =
    (window.navigator as any).standalone === true ||
    window.matchMedia('(display-mode: standalone)').matches;
  return isIos && !isStandalone && !isPushBrowserSupported();
}

async function subscribeAndSaveForUser(
  userId?: string
): Promise<{ ok: boolean; httpStatus?: number; subscription: PushSubscription | null; error?: string }> {
  if (!isPushBrowserSupported()) {
    return { ok: false, subscription: null, error: 'Unsupported browser' };
  }

  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || DEFAULT_VAPID_PUBLIC_KEY;
  if (!vapidPublicKey) {
    return { ok: false, subscription: null, error: 'Missing VAPID key' };
  }

  const reg = await navigator.serviceWorker.ready;
  const expectedKey = urlBase64ToUint8Array(vapidPublicKey);
  const applicationServerKey = expectedKey as unknown as BufferSource;

  let subscription = await reg.pushManager.getSubscription();

  if (subscription && !keysMatch(expectedKey, subscription.options?.applicationServerKey)) {
    try {
      await subscription.unsubscribe();
    } catch (err) {
      console.error('Failed to unsubscribe mismatched push subscription:', err);
    }
    subscription = null;
  }

  if (!subscription) {
    try {
      subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      });
    } catch (err: any) {
      if (err?.name === 'InvalidStateError' || err?.name === 'AbortError') {
        const stale = await reg.pushManager.getSubscription();
        if (stale) {
          await stale.unsubscribe().catch(() => {});
        }
        subscription = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey,
        });
      } else {
        throw err;
      }
    }
  }

  const applicationServerKeyHash = await sha256Hex(vapidPublicKey);
  const res = await fetch('/api/push/subscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      subscription: subscription.toJSON(),
      ...(applicationServerKeyHash ? { applicationServerKeyHash } : {}),
    }),
  });

  if (!res.ok) {
    return {
      ok: false,
      httpStatus: res.status,
      subscription,
      error: `HTTP ${res.status}`,
    };
  }

  if (userId) {
    try {
      localStorage.setItem(SAVED_UID_KEY, userId);
    } catch {}
  }

  return { ok: true, httpStatus: res.status, subscription };
}

export async function unsubscribeCurrentDevice(): Promise<void> {
  try {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub?.endpoint) {
      await fetch('/api/push/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ endpoint: sub.endpoint }),
      });
    }
    try {
      localStorage.removeItem(SAVED_UID_KEY);
    } catch {}
  } catch {
    // Ignore failures on logout
  }
}

export function usePushSubscription() {
  const { user } = useAuth();
  const [status, setStatus] = useState<PushStatus>('loading');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isIosSafariHint, setIsIosSafariHint] = useState(false);

  const getStatus = useCallback(async (): Promise<Exclude<PushStatus, 'loading'>> => {
    setIsIosSafariHint(checkIosHint());
    if (!isPushBrowserSupported()) {
      return 'unsupported';
    }
    const perm = Notification.permission;
    if (perm === 'denied') {
      return 'blocked';
    }
    if (perm !== 'granted') {
      return 'off';
    }
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (!sub) return 'off';
      if (user?._id) {
        try {
          const savedUid = localStorage.getItem(SAVED_UID_KEY);
          if (savedUid && savedUid !== user._id) {
            return 'off';
          }
        } catch {}
      }
      return 'on';
    } catch {
      return 'off';
    }
  }, [user?._id]);

  const refreshStatus = useCallback(async () => {
    const next = await getStatus();
    setStatus(next);
    return next;
  }, [getStatus]);

  const sync = useCallback(async () => {
    if (!user?._id || !isPushBrowserSupported()) {
      await refreshStatus();
      return { ok: false };
    }
    if (Notification.permission !== 'granted') {
      await refreshStatus();
      return { ok: false };
    }
    try {
      const result = await subscribeAndSaveForUser(user._id);
      if (!result.ok) {
        setError(result.error || 'Failed to sync');
      } else {
        setError(null);
      }
      await refreshStatus();
      window.dispatchEvent(new Event(PUSH_EVENT));
      return result;
    } catch (err: any) {
      setError(err?.message || 'Sync error');
      await refreshStatus();
      return { ok: false };
    }
  }, [user?._id, refreshStatus]);

  const enable = useCallback(async (): Promise<{ ok: boolean; httpStatus?: number; error?: string }> => {
    if (!isPushBrowserSupported()) {
      setStatus('unsupported');
      return { ok: false, error: 'unsupported' };
    }
    if (Notification.permission === 'denied') {
      setStatus('blocked');
      return { ok: false, error: 'blocked' };
    }
    setBusy(true);
    setError(null);
    try {
      await navigator.serviceWorker.ready;
      const perm =
        Notification.permission === 'granted'
          ? 'granted'
          : await Notification.requestPermission();
      if (perm === 'denied') {
        setStatus('blocked');
        return { ok: false, error: 'blocked' };
      }
      if (perm !== 'granted') {
        setStatus('off');
        return { ok: false, error: 'dismissed' };
      }
      const res = await subscribeAndSaveForUser(user?._id);
      if (!res.ok) {
        setError(res.error || `HTTP ${res.httpStatus || 500}`);
        await refreshStatus();
        return { ok: false, httpStatus: res.httpStatus, error: res.error };
      }
      setStatus('on');
      window.dispatchEvent(new Event(PUSH_EVENT));
      return { ok: true, httpStatus: res.httpStatus };
    } catch (err: any) {
      const msg = err?.message || 'Subscribe failed';
      setError(msg);
      await refreshStatus();
      return { ok: false, error: msg };
    } finally {
      setBusy(false);
    }
  }, [user?._id, refreshStatus]);

  const sendTest = useCallback(async () => {
    if (user?._id) {
      await sync();
    }
    const res = await fetch('/api/push/test', {
      method: 'POST',
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    return {
      ok: res.ok && (data.sent ?? 0) > 0,
      httpStatus: res.status,
      subscriptions: Number(data.subscriptions ?? 0),
      sent: Number(data.sent ?? 0),
      failed: Number(data.failed ?? 0),
      statuses: (data.statuses || {}) as Record<string, number>,
    };
  }, [user?._id, sync]);

  useEffect(() => {
    refreshStatus();
    const onUpdate = () => {
      refreshStatus();
    };
    window.addEventListener(PUSH_EVENT, onUpdate);
    return () => window.removeEventListener(PUSH_EVENT, onUpdate);
  }, [refreshStatus]);

  return {
    status,
    busy,
    error,
    isIosSafariHint,
    getStatus,
    enable,
    sync,
    sendTest,
  };
}
