import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';

declare const self: any;

const SW_CACHE_VERSION = 'vtc-sw-v4';
const DEFAULT_VAPID_PUBLIC_KEY =
  'BMoGwGL1vbYPUVtZJuua1j0UISy8hFs3B_z24EFw16DBiUjeFFyGPyp77PyHAu9cDCJu2CADw7CmPdzmP-3yC1U';

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// Force activate service worker immediately on install
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event: any) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith('vtc-sw-') && k !== SW_CACHE_VERSION)
          .map((k) => caches.delete(k))
      );
      await self.clients.claim();
    })()
  );
});

// Clean old precaches and precache only static icons/manifest (never app JS/CSS/HTML)
cleanupOutdatedCaches();
const safeManifest = (self.__WB_MANIFEST || []).filter((entry: any) => {
  const url = typeof entry === 'string' ? entry : entry?.url || '';
  return (
    !url.includes('/_next/static') &&
    !url.endsWith('.js') &&
    !url.endsWith('.css') &&
    !url.endsWith('.html')
  );
});
precacheAndRoute(safeManifest);

// Listen for push events
self.addEventListener('push', (event: any) => {
  let title = 'Vinayak Tuition Classes';
  let body = 'You have a new update';
  let url = '/';
  let tag = 'vtc-update';

  if (event?.data) {
    try {
      const data = event.data.json();
      if (data?.title) title = String(data.title);
      if (data?.body) body = String(data.body);
      if (data?.url) url = String(data.url);
      if (data?.tag) tag = String(data.tag);
      else if (data?.url) tag = `vtc-${String(data.url)}`;
    } catch {
      try {
        const txt = event.data.text();
        if (txt && txt.trim()) body = txt.trim();
      } catch {}
    }
  }

  let iconUrl = '/logo.png';
  let badgeUrl = '/badge.png';

  try {
    if (self.location?.origin) {
      iconUrl = new URL('/logo.png', self.location.origin).href;
      badgeUrl = new URL('/badge.png', self.location.origin).href;
    }
  } catch {}

  const options: any = {
    body,
    icon: iconUrl,
    badge: badgeUrl,
    vibrate: [200, 100, 200],
    tag,
    renotify: true,
    requireInteraction: false,
    timestamp: Date.now(),
    data: {
      url,
    },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// Re-subscribe automatically if the browser rotates push keys
self.addEventListener('pushsubscriptionchange', (event: any) => {
  event.waitUntil(
    (async () => {
      try {
        const appKey =
          event?.oldSubscription?.options?.applicationServerKey ||
          urlBase64ToUint8Array(DEFAULT_VAPID_PUBLIC_KEY);
        const newSub = await self.registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: appKey,
        });
        await fetch('/api/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ subscription: newSub.toJSON() }),
        });
      } catch {}
    })()
  );
});

// Handle notification click events
self.addEventListener('notificationclick', (event: any) => {
  event.notification.close();

  const urlToOpen = new URL(event.notification.data?.url || '/', self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients: any[]) => {
      // 1. If exact matching tab is open, focus it
      for (const client of windowClients) {
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }
      // 2. Handle "app already open" case: navigate existing open tab to new deep link & focus
      const openClient = windowClients.find((client: any) => 'navigate' in client && 'focus' in client);
      if (openClient) {
        return openClient.navigate(urlToOpen).then((c: any) => c?.focus() || openClient.focus());
      }
      // 3. Fallback: Open a fresh window tab
      if (self.clients.openWindow) {
        return self.clients.openWindow(urlToOpen);
      }
    })
  );
});
