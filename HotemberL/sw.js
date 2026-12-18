// =============================================================================
// Bếp Mèo Dịu Dàng — Production PWA Service Worker (Sprint 5)
// Strategies:
//   - Network-Only: /api/* and third-party payment endpoints (never cache auth/save/payments)
//   - Stale-While-Revalidate: index.html, manifest.json, daily_feed.json, assets/market3d/play.html, JSON data
//   - Cache-First: static images, SVGs, CSS, JS, fonts under ./assets/
// =============================================================================

const CACHE_VERSION = 'v5-market-four-stages';
const SHELL_CACHE = `bep-meo-shell-${CACHE_VERSION}`;
const RUNTIME_CACHE = `bep-meo-runtime-${CACHE_VERSION}`;

const MARKET_SCRIPTS = ['engine','catalog','mobile','viewer','lanes','weather','play']
  .map(name => './assets/market3d/' + name + '.js');
const CORE_PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './assets/market3d/play.html',
  ...MARKET_SCRIPTS,
  './assets/ui/pwa_icon.svg',
];

// Optional files that may be generated dynamically by CI (e.g. GitHub Actions daily feed)
const OPTIONAL_PRECACHE_URLS = [
  './daily_feed.json',
];

const SWR_PATHS = new Set([
  '/',
  '/index.html',
  '/manifest.json',
  '/daily_feed.json',
  '/assets/market3d/play.html',
]);

const STATIC_ASSET_RE = /\.(?:svg|png|jpe?g|webp|gif|ico|woff2?|ttf|css|js|mp3|ogg|wav)$/i;

function isApiOrPaymentRequest(url) {
  if (url.pathname.startsWith('/api/')) return true;
  const host = url.hostname.toLowerCase();
  if (
    host.includes('paypal.com') ||
    host.includes('payos.vn') ||
    host.includes('sepay.vn') ||
    host.includes('vietqr.io')
  ) {
    return true;
  }
  return false;
}

function isSwrTarget(request, url) {
  if (request.mode === 'navigate') return true;
  if (SWR_PATHS.has(url.pathname)) return true;
  // Handle subpath deployments (e.g., /HotemberL/index.html or /game/daily_feed.json)
  if (/(?:^|\/)(?:index\.html|manifest\.json|daily_feed\.json|play\.html)$/.test(url.pathname)) {
    return true;
  }
  if (url.pathname.endsWith('.json')) return true;
  return false;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      await Promise.allSettled(
        CORE_PRECACHE_URLS.map(async (assetUrl) => {
          try {
            const req = new Request(assetUrl, { cache: 'reload' });
            const res = await fetch(req);
            if (res.ok) await cache.put(assetUrl, res);
          } catch {
            // Allow install to continue even if one asset is momentarily unavailable
          }
        }),
      );
      await Promise.allSettled(
        OPTIONAL_PRECACHE_URLS.map(async (assetUrl) => {
          try {
            const res = await fetch(assetUrl);
            if (res.ok) await cache.put(assetUrl, res);
          } catch {
            // Optional file not yet present; will be cached on first runtime fetch
          }
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== SHELL_CACHE && key !== RUNTIME_CACHE)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

async function staleWhileRevalidate(request, cacheName, ignoreSearch = false) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, { ignoreSearch });

  const networkPromise = fetch(request)
    .then(async (response) => {
      if (response && response.ok && (response.type === 'basic' || response.type === 'cors')) {
        await cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => null);

  if (cached) {
    return cached;
  }

  const fresh = await networkPromise;
  if (fresh) {
    return fresh;
  }

  // Offline navigation fallback to cached app shell
  if (request.mode === 'navigate') {
    const fallback = await cache.match('./index.html', { ignoreSearch: true });
    if (fallback) return fallback;
  }

  return new Response('Offline — Bếp Mèo chưa tải được tài nguyên này.', {
    status: 503,
    statusText: 'Service Unavailable',
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) {
    return cached;
  }

  try {
    const response = await fetch(request);
    if (response && response.ok && (response.type === 'basic' || response.type === 'cors')) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    return new Response('', { status: 504, statusText: 'Offline' });
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Never cache backend APIs or payment providers
  if (isApiOrPaymentRequest(url)) return;

  // Only handle same-origin resources in SW caches (let external CDNs like Babylon.js use browser HTTP cache or network)
  if (url.origin !== self.location.origin) return;

  // Bypass SW cache for media Range requests and videos (avoid 206 Partial Content cache errors)
  if (request.headers.has('range') || /\.(?:mp4|webm|mov)$/i.test(url.pathname)) return;

  if (isSwrTarget(request, url)) {
    const ignoreSearch = /(?:^|\/)daily_feed\.json$/i.test(url.pathname) || request.mode === 'navigate';
    event.respondWith(staleWhileRevalidate(request, SHELL_CACHE, ignoreSearch));
    return;
  }

  if (MARKET_SCRIPTS.some(path => url.pathname.endsWith(path.slice(1)))) {
    event.respondWith(cacheFirst(request, SHELL_CACHE));
    return;
  }

  if (STATIC_ASSET_RE.test(url.pathname) || url.pathname.includes('/assets/')) {
    event.respondWith(cacheFirst(request, RUNTIME_CACHE));
    return;
  }

  event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
});

self.addEventListener('message', (event) => {
  if (!event.data || typeof event.data !== 'object') return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      caches.keys().then((keys) => Promise.all(keys.map((key) => caches.delete(key)))),
    );
  }
});
