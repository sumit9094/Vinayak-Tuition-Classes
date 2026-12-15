'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { isOfflineNow, offlineWriteMsg } from '@/lib/offlineWriteGuard';

export type PushStatus = 'loading' | 'unsupported' | 'blocked' | 'off' | 'on';

export interface PushDiagnostics {
  permission: string;
  swController: boolean;
  swScope: string;
  swState: string;
  browserSub: boolean;
  endpointHost: string;
  serverSaved: boolean;
  serverCount: number;
  displayMode: 'standalone' | 'browser';
  role: string;
}

export interface EnableFeedback {
  ok: boolean;
  en: string;
  gj: string;
}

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

function getDisplayMode(): 'standalone' | 'browser' {
  if (typeof window === 'undefined') return 'browser';
  const isStandalone =
    (window.navigator as any).standalone === true ||
    window.matchMedia('(display-mode: standalone)').matches;
  return isStandalone ? 'standalone' : 'browser';
}

function checkIosHint(): boolean {
  if (typeof window === 'undefined') return false;
  const isIos = /iPhone|iPad|iPod/.test(navigator.userAgent);
  return isIos && getDisplayMode() !== 'standalone' && !isPushBrowserSupported();
}

async function waitForServiceWorkerReady(timeoutMs = 5000): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    let reg = await navigator.serviceWorker.getRegistration('/');
    if (!reg) {
      reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    }
    const readyReg = await Promise.race<ServiceWorkerRegistration | null>([
      navigator.serviceWorker.ready,
      new Promise<ServiceWorkerRegistration | null>((resolve) => {
        timer = setTimeout(() => resolve(reg || null), timeoutMs);
      }),
    ]);
    return readyReg;
  } catch (err) {
    console.error('Service worker registration error:', err);
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function fetchServerSavedStatus(): Promise<{ saved: boolean; count: number }> {
  try {
    const res = await fetch('/api/push/me', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });
    if (!res.ok) return { saved: false, count: 0 };
    const data = await res.json().catch(() => ({}));
    return {
      saved: Boolean(data?.saved),
      count: Number(data?.count ?? 0),
    };
  } catch {
    return { saved: false, count: 0 };
  }
}

export async function unsubscribeCurrentDevice(): Promise<void> {
  try {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    const reg = await waitForServiceWorkerReady(2000);
    const sub = reg ? await reg.pushManager.getSubscription() : null;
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
  const [feedback, setFeedback] = useState<EnableFeedback | null>(null);
  const [isIosSafariHint, setIsIosSafariHint] = useState(false);
  const [details, setDetails] = useState<PushDiagnostics>({
    permission: 'unknown',
    swController: false,
    swScope: 'none',
    swState: 'none',
    browserSub: false,
    endpointHost: 'none',
    serverSaved: false,
    serverCount: 0,
    displayMode: 'browser',
    role: 'guest',
  });
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showFeedback = useCallback((fb: EnableFeedback) => {
    setFeedback(fb);
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => {
      setFeedback(null);
    }, 6000);
  }, []);

  const clearFeedback = useCallback(() => {
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    setFeedback(null);
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const userRole = user
    ? user.type === 'student'
      ? 'student'
      : user.role || 'teacher'
    : 'guest';

  const getStatus = useCallback(async (): Promise<Exclude<PushStatus, 'loading'>> => {
    const displayMode = getDisplayMode();
    setIsIosSafariHint(checkIosHint());

    if (!isPushBrowserSupported()) {
      setDetails({
        permission: typeof Notification !== 'undefined' ? Notification.permission : 'unsupported',
        swController: false,
        swScope: 'none',
        swState: 'unsupported',
        browserSub: false,
        endpointHost: 'none',
        serverSaved: false,
        serverCount: 0,
        displayMode,
        role: userRole,
      });
      return 'unsupported';
    }

    const perm = Notification.permission;
    const reg = await waitForServiceWorkerReady(2000);
    const sub = reg ? await reg.pushManager.getSubscription().catch(() => null) : null;
    const serverInfo = user?._id ? await fetchServerSavedStatus() : { saved: false, count: 0 };

    let endpointHost = 'none';
    if (sub?.endpoint) {
      try {
        endpointHost = new URL(sub.endpoint).host;
      } catch {
        endpointHost = 'invalid';
      }
    }

    const swWorker = reg?.active || reg?.waiting || reg?.installing || null;

    setDetails({
      permission: perm,
      swController: Boolean(navigator.serviceWorker.controller),
      swScope: reg?.scope || 'none',
      swState: swWorker?.state || (reg ? 'registered' : 'not-ready'),
      browserSub: Boolean(sub),
      endpointHost,
      serverSaved: serverInfo.saved,
      serverCount: serverInfo.count,
      displayMode,
      role: userRole,
    });

    if (perm === 'denied') return 'blocked';
    if (perm === 'granted' && Boolean(sub) && serverInfo.saved) {
      return 'on';
    }
    return 'off';
  }, [user?._id, userRole]);

  const refreshStatus = useCallback(async () => {
    const next = await getStatus();
    setStatus(next);
    return next;
  }, [getStatus]);

  const postSubscriptionToServer = useCallback(
    async (sub: PushSubscription, vapidPublicKey: string) => {
      const applicationServerKeyHash = await sha256Hex(vapidPublicKey);
      const res = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          subscription: sub.toJSON(),
          ...(applicationServerKeyHash ? { applicationServerKeyHash } : {}),
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        return {
          ok: false,
          status: res.status,
          serverError: typeof body?.error === 'string' ? body.error : '',
        };
      }

      if (user?._id) {
        try {
          localStorage.setItem(SAVED_UID_KEY, user._id);
        } catch {}
      }

      return { ok: true, status: res.status, serverError: '' };
    },
    [user?._id]
  );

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
      const reg = await waitForServiceWorkerReady(5000);
      if (!reg) {
        await refreshStatus();
        return { ok: false };
      }

      const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || DEFAULT_VAPID_PUBLIC_KEY;
      const expectedKey = urlBase64ToUint8Array(vapidPublicKey);
      const applicationServerKey = expectedKey as unknown as BufferSource;

      let sub = await reg.pushManager.getSubscription();
      if (sub && !keysMatch(expectedKey, sub.options?.applicationServerKey)) {
        await sub.unsubscribe().catch(() => {});
        sub = null;
      }
      if (!sub) {
        try {
          sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
        } catch (err: any) {
          if (err?.name === 'InvalidStateError' || err?.name === 'AbortError') {
            const stale = await reg.pushManager.getSubscription();
            if (stale) await stale.unsubscribe().catch(() => {});
            sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
          } else {
            throw err;
          }
        }
      }

      const saveRes = await postSubscriptionToServer(sub, vapidPublicKey);
      await refreshStatus();
      window.dispatchEvent(new Event(PUSH_EVENT));
      return { ok: saveRes.ok };
    } catch {
      await refreshStatus();
      return { ok: false };
    }
  }, [user?._id, refreshStatus, postSubscriptionToServer]);

  const enable = useCallback(async (): Promise<EnableFeedback> => {
    clearFeedback();

    if (isOfflineNow()) {
      const fb: EnableFeedback = {
        ok: false,
        en: offlineWriteMsg(false),
        gj: offlineWriteMsg(true),
      };
      showFeedback(fb);
      return fb;
    }

    // Step 1: Browser support
    if (!isPushBrowserSupported()) {
      setStatus('unsupported');
      const fb: EnableFeedback = {
        ok: false,
        en: 'This browser does not support notifications. On iPhone, add the site to the Home Screen.',
        gj: 'આ બ્રાઉઝર નોટિફિકેશન સપોર્ટ કરતું નથી. iPhone પર આ સાઇટ હોમ સ્ક્રીન પર ઉમેરો.',
      };
      showFeedback(fb);
      return fb;
    }

    setBusy(true);
    try {
      // Step 2: Notification permission
      let perm: NotificationPermission = Notification.permission;
      if (perm !== 'granted') {
        perm = await Notification.requestPermission();
      }
      if (perm === 'denied') {
        setStatus('blocked');
        const fb: EnableFeedback = {
          ok: false,
          en: "Blocked. Allow notifications in the browser's site settings.",
          gj: 'બ્લોક છે. બ્રાઉઝરની સાઇટ સેટિંગ્સમાં નોટિફિકેશન ચાલુ કરો.',
        };
        showFeedback(fb);
        await refreshStatus();
        return fb;
      }
      if (perm === 'default') {
        setStatus('off');
        const fb: EnableFeedback = {
          ok: false,
          en: 'Permission was not given. Tap Enable again and choose Allow.',
          gj: 'પરવાનગી આપવામાં આવી નથી. ફરીથી ચાલુ કરો દબાવો અને Allow પસંદ કરો.',
        };
        showFeedback(fb);
        await refreshStatus();
        return fb;
      }

      // Step 3: Service worker active (up to 5s)
      const reg = await waitForServiceWorkerReady(5000);
      if (!reg) {
        const fb: EnableFeedback = {
          ok: false,
          en: 'App is still loading. Close and reopen the app, then try again.',
          gj: 'એપ હજુ લોડ થઈ રહી છે. એપ બંધ કરીને ફરી ખોલો અને પ્રયાસ કરો.',
        };
        showFeedback(fb);
        await refreshStatus();
        return fb;
      }

      // Step 4: Existing subscription or pushManager.subscribe
      const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || DEFAULT_VAPID_PUBLIC_KEY;
      const expectedKey = urlBase64ToUint8Array(vapidPublicKey);
      const applicationServerKey = expectedKey as unknown as BufferSource;

      let sub = await reg.pushManager.getSubscription();
      if (sub && !keysMatch(expectedKey, sub.options?.applicationServerKey)) {
        await sub.unsubscribe().catch(() => {});
        sub = null;
      }

      if (!sub) {
        try {
          sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey,
          });
        } catch (err: any) {
          if (err?.name === 'InvalidStateError' || err?.name === 'AbortError') {
            try {
              const stale = await reg.pushManager.getSubscription();
              if (stale) await stale.unsubscribe().catch(() => {});
              sub = await reg.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey,
              });
            } catch (retryErr: any) {
              const errName = retryErr?.name || 'SubscribeError';
              const fb: EnableFeedback = {
                ok: false,
                en: `Subscribe failed (${errName}). Try again.`,
                gj: `સબ્સ્ક્રાઇબ નિષ્ફળ (${errName}). ફરી પ્રયાસ કરો.`,
              };
              showFeedback(fb);
              await refreshStatus();
              return fb;
            }
          } else {
            const errName = err?.name || 'SubscribeError';
            const fb: EnableFeedback = {
              ok: false,
              en: `Subscribe failed (${errName}).`,
              gj: `સબ્સ્ક્રાઇબ નિષ્ફળ (${errName}).`,
            };
            showFeedback(fb);
            await refreshStatus();
            return fb;
          }
        }
      }

      // Step 5: Save to server
      const saveRes = await postSubscriptionToServer(sub, vapidPublicKey);
      if (!saveRes.ok) {
        const fb: EnableFeedback =
          saveRes.status === 401
            ? {
                ok: false,
                en: 'Login expired, please log in again (401).',
                gj: 'લૉગિન સમાપ્ત થયું છે, ફરીથી લૉગિન કરો (401).',
              }
            : {
                ok: false,
                en: `Server error (${saveRes.status})${saveRes.serverError ? `: ${saveRes.serverError}` : ''}`,
                gj: `સર્વર ભૂલ (${saveRes.status})${saveRes.serverError ? `: ${saveRes.serverError}` : ''}`,
              };
        showFeedback(fb);
        await refreshStatus();
        return fb;
      }

      // Step 6: Server-truth re-check
      await refreshStatus();
      window.dispatchEvent(new Event(PUSH_EVENT));

      const fb: EnableFeedback = {
        ok: true,
        en: 'Notifications on ✓',
        gj: 'નોટિફિકેશન ચાલુ ✓',
      };
      showFeedback(fb);
      return fb;
    } finally {
      setBusy(false);
    }
  }, [clearFeedback, showFeedback, refreshStatus, postSubscriptionToServer]);

  const disable = useCallback(async (): Promise<void> => {
    clearFeedback();
    if (isOfflineNow()) {
      showFeedback({
        ok: false,
        en: offlineWriteMsg(false),
        gj: offlineWriteMsg(true),
      });
      return;
    }
    setBusy(true);
    try {
      if (isPushBrowserSupported()) {
        const reg = await waitForServiceWorkerReady(3000);
        const sub = reg ? await reg.pushManager.getSubscription() : null;
        if (sub?.endpoint) {
          await fetch('/api/push/unsubscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ endpoint: sub.endpoint }),
          }).catch(() => {});
          await sub.unsubscribe().catch(() => {});
        }
      }
      try {
        localStorage.removeItem(SAVED_UID_KEY);
      } catch {}
      await refreshStatus();
      window.dispatchEvent(new Event(PUSH_EVENT));
    } finally {
      setBusy(false);
    }
  }, [clearFeedback, refreshStatus]);

  useEffect(() => {
    refreshStatus();

    const onUpdate = () => {
      refreshStatus();
    };
    const onFocus = () => {
      refreshStatus();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshStatus();
      }
    };

    window.addEventListener(PUSH_EVENT, onUpdate);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener(PUSH_EVENT, onUpdate);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [refreshStatus]);

  return {
    status,
    busy,
    feedback,
    isIosSafariHint,
    details,
    getStatus,
    enable,
    disable,
    sync,
  };
}
