/* ============================================================================
   Chill-In Admin Service Worker (scoped strictly to /admin/)
   - Caches static application assets ONLY.
   - NEVER caches Supabase API responses, auth tokens, customer records,
     financial data, or HTML navigations.
   - Handles app updates (SKIP_WAITING) and standards-compliant Web Push.
   ============================================================================ */

const CACHE_NAME = 'chillin-admin-static-v4';

const PRECACHE_URLS = [
  '/admin-manifest.webmanifest',
  '/images/admin-icon-192.png',
  '/images/admin-icon-512.png',
  '/images/admin-icon-maskable-192.png',
  '/images/admin-icon-maskable-512.png',
  '/images/admin-apple-touch-icon.png',
  '/images/logo.jpg',
  '/sounds/chillin-order-ringtone.wav',
];

const STATIC_EXT_RE = /\.(?:js|css|png|jpe?g|webp|svg|ico|woff2?|wav|mp3|json|webmanifest)$/i;

function isSensitiveOrDynamic(url) {
  // Never cache cross-origin APIs (Supabase REST/Auth/Realtime/Storage/Functions)
  if (url.origin !== self.location.origin) return true;
  const p = url.pathname.toLowerCase();
  if (
    p.includes('/rest/') ||
    p.includes('/auth/') ||
    p.includes('/realtime/') ||
    p.includes('/storage/') ||
    p.includes('/functions/') ||
    p.startsWith('/api/')
  ) {
    return true;
  }
  return false;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(PRECACHE_URLS.map((u) => cache.add(u)))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('chillin-admin-static-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept or cache API/auth/financial/private responses or HTML navigations
  if (isSensitiveOrDynamic(url)) return;
  if (req.mode === 'navigate') return;

  // Cache only same-origin static assets
  if (!STATIC_EXT_RE.test(url.pathname)) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});

// Background Web Push notification handler
self.addEventListener('push', (event) => {
  let payload = {
    title: 'Chill-In New Order',
    body: 'A new order has arrived.',
    url: '/admin/orders',
    tag: 'chillin-new-order',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/images/admin-icon-192.png',
      badge: '/images/admin-icon-maskable-192.png',
      sound: '/sounds/chillin-order-ringtone.wav',
      tag: payload.tag || 'chillin-new-order',
      renotify: true,
      requireInteraction: true,
      vibrate: [500, 150, 500, 150, 500, 150, 800],
      actions: [{ action: 'open', title: 'Open Orders' }],
      data: { url: payload.url || '/admin/orders' },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/admin/orders';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url.includes('/admin') && 'focus' in client) {
          client.navigate(targetUrl).catch(() => {});
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
