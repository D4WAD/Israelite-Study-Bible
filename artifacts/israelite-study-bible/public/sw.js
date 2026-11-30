const CACHE_VERSION = 'isb-v32-2026-11-30-clerk-sign-in';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const API_CACHE = `${CACHE_VERSION}-api`;
// v2 intentionally drops the previous oversized whole-book/entry package.
const OFFLINE_CACHE = 'isb-offline-library-v2';
const OFFLINE_META_URL = '/__offline-library-meta__';
const OFFLINE_PACK_MARKER_PREFIX = '/__offline-library-pack__?url=';
const ALL_CACHES = [STATIC_CACHE, API_CACHE, OFFLINE_CACHE];

const APP_SHELL = ['/', '/manifest.json', '/icon.svg', '/icon-192.png', '/icon-512.png'];

const PRECACHE_API = [
  '/api/books',
  '/api/name-replacements',
  '/api/name-pronunciations',
  '/api/default-layout',
  '/api/premium-panels',
  '/api/notifications/broadcasts',
];

// Saving HTML alone is not enough to reopen an installed app offline: its
// fingerprinted production scripts and styles must be saved in the same cache.
async function cacheAppShell() {
  const cache = await caches.open(STATIC_CACHE);
  const response = await fetch(new Request('/', { cache: 'reload' }));
  if (!response.ok) throw new Error('Could not download the app shell.');
  const html = await response.clone().text();
  const assets = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
    .map((match) => new URL(match[1], self.location.origin))
    .filter((url) => url.origin === self.location.origin &&
      /\.(?:js|css)$/.test(url.pathname))
    .map((url) => url.pathname + url.search);
  // A failed required bundle must not replace a working older service worker.
  await cache.addAll([...new Set(assets)]);
  const visited = new Set();
  async function cacheDependencies(path) {
    if (visited.has(path) || !new URL(path, self.location.origin).pathname.endsWith('.js')) return;
    visited.add(path);
    const bundle = await cache.match(path);
    if (!bundle) return;
    const code = await bundle.text();
    // Vite may split dynamically imported features into additional chunks.
    const imports = [...code.matchAll(/(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)["']([^"']+\.js(?:\?[^"']*)?)["']/g)];
    for (const match of imports) {
      const url = new URL(match[1], new URL(path, self.location.origin));
      if (url.origin !== self.location.origin || !url.pathname.startsWith('/assets/')) continue;
      const dependency = url.pathname + url.search;
      if (!await cache.match(dependency)) await cache.add(dependency);
      await cacheDependencies(dependency);
    }
  }
  await Promise.all(assets.map(cacheDependencies));
  await cache.put('/', response);
  await Promise.all(APP_SHELL.filter((url) => url !== '/')
    .map((url) => cache.add(url).catch(() => {})));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      cacheAppShell(),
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
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (data.type === 'OFFLINE_LIBRARY_START') {
    event.waitUntil(startOfflineDownload(data, event.source));
  } else if (data.type === 'OFFLINE_LIBRARY_CANCEL') {
    if (activeOfflineDownload) activeOfflineDownload.cancelled = true;
  } else if (data.type === 'OFFLINE_LIBRARY_REMOVE') {
    event.waitUntil(removeOfflineLibrary(data, event.source));
  } else if (data.type === 'OFFLINE_LIBRARY_STATUS') {
    event.waitUntil(readOfflineMeta().then((meta) =>
      broadcastOfflineMessage({
        type: 'OFFLINE_LIBRARY_STATUS', requestId: data.requestId, ...meta,
      }, event.source)
    ));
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
    renotify: data.renotify !== false,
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
  '/api/premium-panels',
  '/api/notifications/broadcasts',
  '/api/history',
  '/api/offline-library/manifest',
  '/api/strongs/source',
  '/api/strongs/chapter',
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
  /^\/api\/strongs\/[^/]+\/(verses|usage)$/,
  /^\/api\/cross-references\/\d+\/\d+$/,         // chapter-level read only (excludes /generate*, /add, /:idx)
  /^\/api\/dictionary(\/.+)?$/,
  /^\/api\/crudens(\/.+)?$/,
  /^\/api\/page-content-public\/[^/]+$/,
];

function isCacheableApi(pathname) {
  if (!pathname.startsWith('/api/')) return false;
  if (CACHEABLE_API_EXACT.has(pathname)) return true;
  for (const re of CACHEABLE_API_PATTERNS) {
    if (re.test(pathname)) return true;
  }
  return false;
}

async function fetchWithTimeout(request) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

// Small "index" endpoints where freshness matters (e.g. the canon book list,
// so newly added books appear immediately). Served network-first: always try
// the network when online, fall back to cache only when offline.
const NETWORK_FIRST_API_EXACT = new Set([
  '/api/books',
  '/api/premium-panels',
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
    fetchWithTimeout(request)
      .then((response) => {
        if (response.status >= 500) throw new Error('Server temporarily unavailable');
        if (response && response.ok && response.type !== 'opaque') {
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      })
      .catch(() =>
        cache.match(request)
          .then((cached) => cached || caches.open(OFFLINE_CACHE).then((offline) => offline.match(request)))
          .then(
          (cached) => cached ||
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

      return (cached
        ? Promise.resolve(cached)
        : caches.open(OFFLINE_CACHE).then((offline) => offline.match(request))
      ).then((available) => {
      if (available) {
        // Serve the cached response right away; refresh in the background.
        networkFetch.catch(() => {});
        return available;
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
      });
    })
  );
}

// Explicit maximum public offline library -----------------------------------
// Package responses live separately from incidental browsing caches, so
// "remove" does not erase normal stale-while-revalidate data.
let activeOfflineDownload = null;

async function broadcastOfflineMessage(message, source) {
  if (source && source.postMessage) source.postMessage(message);
  const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const client of clients) {
    if (!source || client.id !== source.id) client.postMessage(message);
  }
}

async function readOfflineMeta() {
  const cache = await caches.open(OFFLINE_CACHE);
  const response = await cache.match(OFFLINE_META_URL);
  if (!response) return { state: 'not-installed', completed: 0, total: 0, failed: 0 };
  try {
    const meta = await response.json();
    // If the worker was terminated between requests, its waitUntil task is no
    // longer active. Surface the durable cached portion as resumable.
    if (meta.state === 'downloading' && !activeOfflineDownload) {
      return { ...meta, state: 'partial' };
    }
    return meta;
  } catch {
    return { state: 'partial', completed: 0, total: 0, failed: 0 };
  }
}

async function writeOfflineMeta(meta) {
  const cache = await caches.open(OFFLINE_CACHE);
  await cache.put(
    OFFLINE_META_URL,
    new Response(JSON.stringify(meta), { headers: { 'Content-Type': 'application/json' } })
  );
}

async function getOfflineManifest() {
  const request = new Request('/api/offline-library/manifest');
  try {
    const response = await fetch(request);
    if (!response.ok) throw new Error(`Manifest request failed (${response.status})`);
    await (await caches.open(OFFLINE_CACHE)).put(request, response.clone());
    return await response.json();
  } catch (error) {
    const cached = await (await caches.open(OFFLINE_CACHE)).match(request);
    if (!cached) throw error;
    return cached.json();
  }
}

async function startOfflineDownload(data, source) {
  if (activeOfflineDownload) {
    await broadcastOfflineMessage({
      type: 'OFFLINE_LIBRARY_RESULT',
      requestId: data.requestId,
      ok: false,
      error: 'An offline library download is already running.',
    }, source);
    return;
  }

  const token = { cancelled: false };
  activeOfflineDownload = token;
  try {
    const manifest = await getOfflineManifest();
    const jobs = [
      ...(manifest.packs || []).map((url) => ({ type: 'pack', url })),
      ...[...new Set(data.assetUrls || [])].map((url) => ({ type: 'asset', url })),
    ];
    const cache = await caches.open(OFFLINE_CACHE);
    let nextIndex = 0;
    let completed = 0;
    let failed = 0;
    const startedAt = new Date().toISOString();

    await writeOfflineMeta({
      state: 'downloading', completed, failed, total: jobs.length, totalItems: manifest.itemCount || 0,
      revision: manifest.revision, startedAt,
    });
    await broadcastOfflineMessage({
      type: 'OFFLINE_LIBRARY_PROGRESS', requestId: data.requestId,
      state: 'downloading', completed, failed, total: jobs.length, totalItems: manifest.itemCount || 0,
    }, source);

    async function worker() {
      while (!token.cancelled) {
        const index = nextIndex++;
        if (index >= jobs.length) return;
        const job = jobs[index];
        const marker = new Request(`${OFFLINE_PACK_MARKER_PREFIX}${encodeURIComponent(job.url)}`);
        const existing = data.refreshExisting ? null : await cache.match(job.type === 'pack' ? marker : new Request(job.url));
        if (!existing) {
          try {
            const response = await fetch(new Request(job.url, { credentials: 'same-origin' }));
            if (!response.ok || response.type === 'opaque') {
              failed++;
            } else if (job.type === 'asset') {
              await cache.put(new Request(job.url), response);
            } else {
              const payload = await response.json();
              if (!Array.isArray(payload.items) || !payload.items.length) {
                throw new Error('The server returned an empty offline pack.');
              }
              const items = payload.items;
              const seen = new Set();
              for (const item of items) {
                // Packs may only populate the public API allowlist, never
                // account data, auth callbacks, or another site's responses.
                const itemUrl = item && typeof item.url === 'string'
                  ? new URL(item.url, self.location.origin) : null;
                if (!itemUrl || itemUrl.origin !== self.location.origin ||
                    !isCacheableApi(itemUrl.pathname) ||
                    itemUrl.pathname === '/api/strongs/chapter' && !itemUrl.search ||
                    seen.has(item.url)) continue;
                seen.add(item.url);
                await cache.put(
                  new Request(item.url),
                  new Response(JSON.stringify(item.body), {
                    headers: { 'Content-Type': 'application/json' },
                  })
                );
              }
              if (!seen.size) throw new Error('No public study content was found in this pack.');
              await cache.put(marker, new Response(JSON.stringify({ complete: true, items: seen.size })));
            }
          } catch {
            failed++;
          }
        }
        completed++;
        if (completed % 5 === 0 || completed === jobs.length) {
          const meta = {
            state: 'downloading', completed, failed, total: jobs.length, totalItems: manifest.itemCount || 0,
            revision: manifest.revision, startedAt,
          };
          await writeOfflineMeta(meta);
          await broadcastOfflineMessage({
            type: 'OFFLINE_LIBRARY_PROGRESS', requestId: data.requestId, ...meta,
          }, source);
        }
      }
    }

    await Promise.all(Array.from({ length: 3 }, () => worker()));
    const state = token.cancelled ? 'partial' : (failed ? 'installed-with-errors' : 'installed');
    const meta = {
      state, completed, failed, total: jobs.length, totalItems: manifest.itemCount || 0, revision: manifest.revision,
      startedAt, finishedAt: new Date().toISOString(),
    };
    await writeOfflineMeta(meta);
    await broadcastOfflineMessage({
      type: 'OFFLINE_LIBRARY_RESULT', requestId: data.requestId,
      ok: !token.cancelled, cancelled: token.cancelled, ...meta,
    }, source);
  } catch (error) {
    const meta = {
      ...(await readOfflineMeta()),
      state: 'error',
      error: error instanceof Error ? error.message : 'Offline download failed.',
    };
    await writeOfflineMeta(meta);
    await broadcastOfflineMessage({
      type: 'OFFLINE_LIBRARY_RESULT', requestId: data.requestId, ok: false, ...meta,
    }, source);
  } finally {
    activeOfflineDownload = null;
  }
}

async function removeOfflineLibrary(data, source) {
  // Do not race an in-flight cache.put with deletion and recreate a supposedly
  // removed library. The manager disables Remove while a download is active.
  if (activeOfflineDownload) return;
  await caches.delete(OFFLINE_CACHE);
  await broadcastOfflineMessage({
    type: 'OFFLINE_LIBRARY_RESULT', requestId: data.requestId,
    ok: true, state: 'not-installed', completed: 0, failed: 0, total: 0,
  }, source);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Clerk routes contain sign-in callbacks and must never be cached as shell.
  if (url.pathname.startsWith('/sign-in') || url.pathname.startsWith('/sign-up')) return;
  // Authentication navigations must never be stored as app-shell HTML.
  if (url.pathname.startsWith('/api/')) {
    if (isNetworkFirstApi(url.pathname)) {
      event.respondWith(networkFirst(request, API_CACHE));
    } else if (isCacheableApi(url.pathname)) {
      event.respondWith(staleWhileRevalidate(request, API_CACHE));
    }
    return;
  }

  // Navigations: network-first so users get fresh HTML, fall back to the
  // cached SPA shell so any route still boots offline (wouter handles the
  // routing client-side and the cached API data hydrates the page).
  if (request.mode === 'navigate') {
    event.respondWith(
      fetchWithTimeout(request)
        .then((response) => {
          if (response.status >= 500) throw new Error('Server temporarily unavailable');
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone)).catch(() => {});
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then(async (cached) =>
            cached || await caches.match('/') || Response.error()
          )
        )
    );
    return;
  }

  // Static assets & verse-background images: stale-while-revalidate too, so
  // they keep working offline once seen.
  event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
});
