const CACHE_VERSION = 'isb-v23-2026-08-20-scripture-search-pagination';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const API_CACHE = `${CACHE_VERSION}-api`;
const ALL_CACHES = [STATIC_CACHE, API_CACHE];

const APP_SHELL = ['/', '/manifest.json', '/icon.svg', '/icon-192.png', '/icon-512.png'];

const PRECACHE_API = [
  '/api/books',
  '/api/name-replacements',
  '/api/name-pronunciations',
  '/api/default-layout',
  '/api/notifications/broadcasts',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(STATIC_CACHE).then((cache) =>
        Promise.all(APP_SHELL.map((url) => cache.add(url).catch(() => {})))
      ),
      caches.open(API_CACHE).then((cache) =>
        Promise.all(PRECACHE_API.map((url) => cache.add(url).catch(() => {})))
      ),
    ]).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => !ALL_CACHES.includes(key)).map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim()).then(() =>
      self.clients.matchAll({ type: 'window' }).then((clients) => {
        for (const client of clients) {
          client.postMessage({ type: 'SW_ACTIVATED', cache: CACHE_VERSION });
        }
      })
    )
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('push', (event) => {
  if (!event.data) return;
  let data;
  try {
    data = event.data.json();
  } catch (e) {
    data = { title: 'Israelite Study Bible', body: event.data.text() };
  }
  const options = {
    body: data.body || '',
    icon: data.icon || '/icon-192.png',
    badge: '/icon-192.png',
    data: { url: data.url || '/notifications' },
    vibrate: [200, 100, 200],
    tag: data.tag || 'isb-notification',
    renotify: true,
  };
  event.waitUntil(
    self.registration.showNotification(data.title || 'Israelite Study Bible', options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || '/notifications';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});

// API path classifiers ------------------------------------------------------

// Explicit allowlist of public, read-only endpoints that are safe to cache for
// offline use. Anything not on this list goes straight to the network so we
// never cache per-user / per-session data on shared devices.
const CACHEABLE_API_EXACT = new Set([
  '/api/books',
  '/api/name-replacements',
  '/api/name-pronunciations',
  '/api/default-layout',
  '/api/notifications/broadcasts',
  '/api/history',
  '/api/push/vapid-key',
]);

const CACHEABLE_API_PATTERNS = [
  /^\/api\/books\/\d+$/,
  /^\/api\/books\/\d+\/introduction$/,
  /^\/api\/books\/\d+\/chapters\/\d+$/,
  /^\/api\/verses(\/search)?$/,
  /^\/api\/verses\/\d+$/,
  /^\/api\/strongs\/[^/]+$/,                     // /api/strongs/:n  (NOT batch / translate / gesenius / greek-lexicon)
  /^\/api\/strongs\/search\/[^/]+$/,
  /^\/api\/strongs\/verses\/[^/]+$/,
  /^\/api\/cross-references\/\d+\/\d+$/,         // chapter-level read only (excludes /generate*, /add, /:idx)
  /^\/api\/dictionary(\/.+)?$/,
  /^\/api\/crudens(\/.+)?$/,
];

function isCacheableApi(pathname) {
  if (!pathname.startsWith('/api/')) return false;
  if (CACHEABLE_API_EXACT.has(pathname)) return true;
  for (const re of CACHEABLE_API_PATTERNS) {
    if (re.test(pathname)) return true;
  }
  return false;
}

// Small "index" endpoints where freshness matters (e.g. the canon book list,
// so newly added books appear immediately). Served network-first: always try
// the network when online, fall back to cache only when offline.
const NETWORK_FIRST_API_EXACT = new Set([
  '/api/books',
  '/api/strongs/chapter',
  '/api/strongs/source',
]);

const NETWORK_FIRST_API_PATTERNS = [
  /^\/api\/strongs\/[^/]+\/study-summaries$/,
];

function isNetworkFirstApi(pathname) {
  return NETWORK_FIRST_API_EXACT.has(pathname) ||
    NETWORK_FIRST_API_PATTERNS.some((pattern) => pattern.test(pathname));
}

// Network-first: try the network and update the cache; fall back to the cached
// copy only when the network is unavailable (offline).
function networkFirst(request, cacheName) {
  return caches.open(cacheName).then((cache) =>
    fetch(request)
      .then((response) => {
        if (response && response.ok && response.type !== 'opaque') {
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      })
      .catch(() =>
        cache.match(request).then(
          (cached) =>
            cached ||
            new Response(
              JSON.stringify({
                offline: true,
                message: 'You are offline and this content has not been cached yet.',
              }),
              { status: 503, headers: { 'Content-Type': 'application/json' } }
            )
        )
      )
  );
}

// Stale-while-revalidate: return cache immediately if present, refresh in the
// background. Falls back to network on cold cache. Falls back to cache-only
// when offline.
function staleWhileRevalidate(request, cacheName) {
  return caches.open(cacheName).then((cache) =>
    cache.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok && response.type !== 'opaque') {
            cache.put(request, response.clone()).catch(() => {});
          }
          return response;
        })
        .catch(() => null);

      if (cached) {
        // Serve the cached response right away; refresh in the background.
        networkFetch.catch(() => {});
        return cached;
      }
      return networkFetch.then((response) => {
        if (response) return response;
        return new Response(
          JSON.stringify({
            offline: true,
            message: 'You are offline and this content has not been cached yet.',
          }),
          { status: 503, headers: { 'Content-Type': 'application/json' } }
        );
      });
    })
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigations: network-first so users get fresh HTML, fall back to the
  // cached SPA shell so any route still boots offline (wouter handles the
  // routing client-side and the cached API data hydrates the page).
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone)).catch(() => {});
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then(
            (cached) => cached || caches.match('/') || Response.error()
          )
        )
    );
    return;
  }

  // Cacheable Bible / study API.
  if (url.pathname.startsWith('/api/')) {
    if (isNetworkFirstApi(url.pathname)) {
      // Freshness-sensitive index endpoints: always prefer the network so new
      // content (e.g. newly added books) shows up immediately when online.
      event.respondWith(networkFirst(request, API_CACHE));
    } else if (isCacheableApi(url.pathname)) {
      event.respondWith(staleWhileRevalidate(request, API_CACHE));
    }
    // else: let the request go to the network normally.
    return;
  }

  // Static assets & verse-background images: stale-while-revalidate too, so
  // they keep working offline once seen.
  event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
});
