export const DEFAULT_VAPID_PUBLIC_KEY =
  'BMoGwGL1vbYPUVtZJuua1j0UISy8hFs3B_z24EFw16DBiUjeFFyGPyp77PyHAu9cDCJu2CADw7CmPdzmP-3yC1U';

export function urlBase64ToUint8Array(base64String: string): Uint8Array {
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

export function isPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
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

export async function subscribeWithRepair(
  registration?: ServiceWorkerRegistration
): Promise<{ ok: boolean; subscription: PushSubscription | null }> {
  if (!isPushSupported()) {
    return { ok: false, subscription: null };
  }

  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || DEFAULT_VAPID_PUBLIC_KEY;
  if (!vapidPublicKey) {
    console.error('VAPID public key is missing.');
    return { ok: false, subscription: null };
  }

  const reg = registration || (await navigator.serviceWorker.ready);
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
  const subJson = subscription.toJSON();

  const res = await fetch('/api/push/subscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...subJson,
      ...(applicationServerKeyHash ? { applicationServerKeyHash } : {}),
    }),
  });

  return { ok: res.ok, subscription };
}
