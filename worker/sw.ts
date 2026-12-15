import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';

declare const self: any;

const STATIC_CACHE = 'vtc-static-v3';
const IMG_CACHE = 'vtc-img-v3';
const PAGES_CACHE = 'vtc-pages-v3';
const API_CACHE = 'vtc-api-v3';
const ALLOWED_CACHES = [STATIC_CACHE, IMG_CACHE, PAGES_CACHE, API_CACHE];
const CACHEABLE_PAGES = [
  '/',
  '/gallery',
  '/login-select',
  '/offline',
  '/student/dashboard',
  '/teacher/dashboard',
  '/admin/dashboard',
];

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

function isAllowedApiGet(pathname: string): boolean {
  if (pathname === '/api/attendance') return true;
  if (pathname === '/api/marks') return true;
  if (pathname === '/api/students') return true;
  if (pathname === '/api/teachers') return true;
  if (pathname === '/api/admission-enquiry') return true;
  if (pathname === '/api/reviews' || pathname === '/api/reviews/pending') return true;
  if (pathname === '/api/gallery') return true;
  if (pathname === '/api/settings/upi') return true;
  if (
    (pathname === '/api/fees' || pathname.startsWith('/api/fees/')) &&
    !pathname.startsWith('/api/fees/receipt/') &&
    !pathname.startsWith('/api/fees/notify-payment') &&
    !pathname.startsWith('/api/fees/remind')
  ) {
    return true;
  }
  return false;
}

async function fetchWithTimeout(request: Request, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function trimCache(cacheName: string, maxEntries: number) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxEntries) {
    const removeCount = keys.length - maxEntries;
    for (let i = 0; i < removeCount; i += 1) {
      await cache.delete(keys[i]);
    }
  }
}

// Force activate service worker immediately on install and precache /offline
self.addEventListener('install', (event: any) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(PAGES_CACHE).then((cache) => cache.add('/offline').catch(() => {}))
  );
});

self.addEventListener('activate', (event: any) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => !ALLOWED_CACHES.includes(k) && !k.startsWith('workbox-precache'))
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

// Clear API cache on logout or user switch
self.addEventListener('message', (event: any) => {
  if (event?.data?.type === 'CLEAR_API_CACHE') {
    event.waitUntil(caches.delete(API_CACHE));
  }
});

// Read-only offline caching strategies
self.addEventListener('fetch', (event: any) => {
  const request: Request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // 1. /_next/static/* (hashed, immutable) -> cache-first
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const net = await fetch(request);
        if (net && net.status === 200) {
          cache.put(request, net.clone());
        }
        return net;
      })
    );
    return;
  }

  // 2. Images and fonts under / and /_next/image -> stale-while-revalidate (max 60)
  const isImageOrFont =
    url.pathname.startsWith('/_next/image') ||
    /\.(?:png|jpg|jpeg|svg|webp|ico|woff2?|ttf|otf)$/i.test(url.pathname);
  if (isImageOrFont) {
    event.respondWith(
      caches.open(IMG_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then(async (net) => {
            if (net && net.status === 200) {
              await cache.put(request, net.clone());
              await trimCache(IMG_CACHE, 60);
            }
            return net;
          })
          .catch(() => null);
        return cached || (await networkPromise) || Response.error();
      })
    );
    return;
  }

  // 3. API GET allowlist -> network-first (10s timeout), cache 200 JSON, X-Served-From: cache on fallback
  if (url.pathname.startsWith('/api/')) {
    if (!isAllowedApiGet(url.pathname)) return;
    event.respondWith(
      caches.open(API_CACHE).then(async (cache) => {
        try {
          const net = await fetchWithTimeout(request, 10000);
          const ct = net.headers.get('content-type') || '';
          if (net.status === 200 && ct.includes('application/json')) {
            await cache.put(request, net.clone());
          }
          return net;
        } catch {
          const cached = await cache.match(request);
          if (cached) {
            const headers = new Headers(cached.headers);
            headers.set('X-Served-From', 'cache');
            return new Response(cached.body, {
              status: cached.status,
              statusText: cached.statusText,
              headers,
            });
          }
          return new Response(JSON.stringify({ error: 'Offline', offline: true }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' },
          });
        }
      })
    );
    return;
  }

  // 4. Navigation requests -> network-first (15s timeout), cache app shell & public routes by pathname, fallback to /offline
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.open(PAGES_CACHE).then(async (cache) => {
        try {
          const net = await fetchWithTimeout(request, 15000);
          if (net && net.status === 200 && CACHEABLE_PAGES.includes(url.pathname)) {
            await cache.put(url.pathname, net.clone());
          }
          return net;
        } catch {
          const cached = (await cache.match(url.pathname)) || (await cache.match(request));
          if (cached) return cached;
          const offlinePage = await cache.match('/offline');
          return (
            offlinePage ||
            new Response('Offline. Please reconnect.', {
              status: 503,
              headers: { 'Content-Type': 'text/plain' },
            })
          );
        }
      })
    );
  }
});

// Listen for push events
self.addEventListener('push', (event: any) => {
  let title = 'Vinayak Tuition Classes';
  let body = 'You have a new update';
  let url = '/';
  let tag = `vtc-${Date.now()}`;

  if (event?.data) {
    try {
      const data = event.data.json();
      if (data?.title) title = String(data.title);
      if (data?.body) body = String(data.body);
      if (data?.url) url = String(data.url);
      if (data?.tag) tag = String(data.tag);
    } catch {
      try {
        const txt = event.data.text();
        if (txt && txt.trim()) body = txt.trim();
      } catch {}
    }
  }

  let iconUrl = '/logo.png';
  let badgeUrl = '/badge-96.png';

  try {
    if (self.location?.origin) {
      iconUrl = new URL('/logo.png', self.location.origin).href;
      badgeUrl = new URL('/badge-96.png', self.location.origin).href;
    }
  } catch {}

  const options: any = {
    body,
    icon: iconUrl,
    badge: badgeUrl,
    vibrate: [200, 100, 200],
    tag,
    renotify: true,
    silent: false,
    requireInteraction: false,
    timestamp: Date.now(),
    data: {
      url,
    },
  };

  event.waitUntil(
    (async () => {
      await self.registration.showNotification(title, options);
      try {
        if (self.navigator && 'setAppBadge' in self.navigator) {
          await self.navigator.setAppBadge();
        }
      } catch {}
      try {
        const windowClients = await self.clients.matchAll({
          type: 'window',
          includeUncontrolled: true,
        });
        for (const client of windowClients) {
          client.postMessage({ type: 'PUSH_RECEIVED', title, body, url });
        }
      } catch {}
    })()
  );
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
    (async () => {
      try {
        if (self.navigator && 'clearAppBadge' in self.navigator) {
          await self.navigator.clearAppBadge();
        }
      } catch {}
      const windowClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of windowClients) {
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }
      const openClient = windowClients.find((client: any) => 'navigate' in client && 'focus' in client);
      if (openClient) {
        return openClient.navigate(urlToOpen).then((c: any) => c?.focus() || openClient.focus());
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(urlToOpen);
      }
    })()
  );
});
