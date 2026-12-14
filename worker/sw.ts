import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';

declare const self: any;

const SW_CACHE_VERSION = 'vtc-sw-v3';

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
  let body = '';
  let url = '/';

  if (event?.data) {
    try {
      const data = event.data.json();
      title = data.title || title;
      body = data.body || body;
      url = data.url || url;
    } catch (err) {
      try {
        body = event.data.text();
      } catch (e) {}
    }
  }

  let iconUrl = 'https://vinayak-tuition.vercel.app/logo.png';
  let badgeUrl = 'https://vinayak-tuition.vercel.app/badge.png';

  try {
    if (self.location?.origin) {
      iconUrl = new URL('/logo.png', self.location.origin).href;
      badgeUrl = new URL('/badge.png', self.location.origin).href;
    }
  } catch (e) {}

  const options: any = {
    body,
    icon: iconUrl,
    badge: badgeUrl,
    vibrate: [300, 100, 300, 100, 300],
    tag: 'vtc-' + Date.now(),
    timestamp: Date.now(),
    data: {
      url
    }
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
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
