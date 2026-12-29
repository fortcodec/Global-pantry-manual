const CACHE_NAME = 'global-pantry-shell-v1';
const DATA_CACHE = 'global-pantry-data-v1';
const IMAGE_CACHE = 'global-pantry-images-v1';

const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/data/recipes.json',
  '/data/tribes/igbo.json',
  '/data/tribes/hausa.json',
  '/data/tribes/yoruba.json',
  '/data/tribes/itsekiri.json',
  '/data/tribes/etsako.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(APP_SHELL).catch(() => Promise.resolve());
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const validCaches = [CACHE_NAME, DATA_CACHE, IMAGE_CACHE];
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => !validCaches.includes(key))
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

async function staleWhileRevalidateData(request) {
  const cache = await caches.open(DATA_CACHE);
  const cachedResponse = await cache.match(request);

  const networkPromise = fetch(request, { cache: 'no-store' })
    .then(async (response) => {
      if (response && response.ok) {
        const cloned = response.clone();
        const prevVersion = cachedResponse
          ? (await cachedResponse.clone().json().catch(() => null))?.version
          : null;
        const nextVersion = (await response.clone().json().catch(() => null))?.version;

        await cache.put(request, cloned);

        if (prevVersion && nextVersion && prevVersion !== nextVersion) {
          const clients = await self.clients.matchAll({ includeUncontrolled: true });
          clients.forEach((client) => {
            client.postMessage({ type: 'RECIPES_UPDATE_AVAILABLE', version: nextVersion });
          });
        }
      }
      return response;
    })
    .catch(() => cachedResponse);

  return cachedResponse || networkPromise;
}

async function cacheFirstImage(request) {
  const cache = await caches.open(IMAGE_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response && response.ok) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    return new Response('', { status: 404, statusText: 'Image unavailable offline' });
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Stale-while-revalidate for recipes.json
  if (url.pathname.endsWith('/data/recipes.json')) {
    event.respondWith(staleWhileRevalidateData(request));
    return;
  }

  // Cache-first for local and visited ingredient/recipe images
  if (
    request.destination === 'image' ||
    url.pathname.startsWith('/images/') ||
    /\.(png|jpe?g|webp|svg|gif)$/i.test(url.pathname)
  ) {
    event.respondWith(cacheFirstImage(request));
    return;
  }

  // App shell / navigation fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Default network-first with cache fallback for same-origin static assets
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
  }
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
