/* ============================================================================
   Chill-In Customer Service Worker (scope: /, skips ALL /admin* routes)
   - Caches public static assets & approved public menu GET reads only.
   - NEVER caches private orders, auth tokens, financial data, POST/RPC calls,
     or any /admin* route (handled separately by /admin/sw.js).
   ============================================================================ */

const STATIC_CACHE = 'chillin-customer-static-v3';
const MENU_CACHE = 'chillin-customer-menu-v2';

const PRECACHE_URLS = [
  '/manifest.webmanifest',
  '/images/customer-icon-192.png',
  '/images/customer-icon-512.png',
  '/images/customer-icon-maskable-192.png',
  '/images/customer-icon-maskable-512.png',
  '/images/customer-apple-touch-icon.png',
  '/images/logo.jpg',
  '/sounds/chillin-order-ringtone.wav',
];

const STATIC_EXT_RE = /\.(?:js|css|png|jpe?g|webp|svg|ico|woff2?|wav|mp3|json|webmanifest)$/i;
const PUBLIC_MENU_TABLES = [
  '/rest/v1/categories',
  '/rest/v1/public_menu_items',
  '/rest/v1/public_menu_variants',
  '/rest/v1/menu_addons',
  '/rest/v1/public_store_settings',
];

function isPublicMenuGet(url) {
  return PUBLIC_MENU_TABLES.some((t) => url.pathname.startsWith(t));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) =>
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
            .filter(
              (k) =>
                k.startsWith('chillin-customer-') &&
                k !== STATIC_CACHE &&
                k !== MENU_CACHE
            )
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // STRICT ISOLATION: Never touch /admin* routes (owned by /admin/sw.js)
  if (url.origin === self.location.origin && url.pathname.startsWith('/admin')) {
    return;
  }

  // Network-first cache strictly for approved PUBLIC menu reads
  if (url.origin !== self.location.origin) {
    if (url.hostname.includes('supabase.co') && isPublicMenuGet(url)) {
      event.respondWith(
        fetch(req)
          .then((res) => {
            if (res && res.status === 200) {
              const copy = res.clone();
              caches.open(MENU_CACHE).then((c) => c.put(req, copy)).catch(() => {});
            }
            return res;
          })
          .catch(() => caches.match(req))
      );
    }
    return;
  }

  // Never cache HTML navigations or /order/ token responses
  if (req.mode === 'navigate' || url.pathname.startsWith('/order/')) return;
  if (!STATIC_EXT_RE.test(url.pathname)) return;

  // Same-origin static assets: cache-first with background refresh
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(STATIC_CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});

self.addEventListener('push', (event) => {
  let payload = {
    title: 'Chill-In Order Update',
    body: 'Check your live order status.',
    url: '/',
    tag: 'chillin-customer-order',
  };
  if (event.data) {
    try {
      payload = { ...payload, ...event.data.json() };
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }
  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/images/customer-icon-192.png',
      badge: '/images/customer-icon-maskable-192.png',
      tag: payload.tag || 'chillin-customer-order',
      renotify: true,
      data: { url: payload.url || '/' },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (!client.url.includes('/admin') && 'focus' in client) {
          client.navigate(target).catch(() => {});
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(target);
      return undefined;
    })
  );
});
