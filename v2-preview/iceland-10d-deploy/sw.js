/* Travel Agent Suite — Lightweight PWA Service Worker (Offline Resilience) */
const CACHE_VER = 'travel-h5-core-v4';
const TILE_CACHE = 'travel-h5-tiles-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './data.js',
  './engine.js',
  './manifest.json',
  './vendor/leaflet.css',
  './vendor/leaflet.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_VER)
      .then((c) => c.addAll(CORE_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_VER && k !== TILE_CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Runtime cache for map raster tiles (Amap for CN, ArcGIS/OSM for international)
  if (url.hostname.includes('autonavi.com') || url.hostname.includes('arcgisonline.com') || url.hostname.includes('openstreetmap.org')) {
    e.respondWith(
      caches.open(TILE_CACHE).then((cache) =>
        cache.match(req).then((hit) => {
          if (hit) return hit;
          return fetch(req).then((res) => {
            if (res && res.ok) cache.put(req, res.clone());
            return res;
          }).catch(() => hit || new Response('', { status: 503 }));
        })
      )
    );
    return;
  }

  // Never cache live weather API responses
  if (url.hostname.includes('open-meteo.com')) return;

  // Same-origin static assets: Stale-While-Revalidate (instant offline open + fresh online update)
  if (url.origin === self.location.origin) {
    e.respondWith(
      caches.open(CACHE_VER).then((cache) =>
        cache.match(req).then((cached) => {
          const net = fetch(req).then((res) => {
            if (res && res.ok) cache.put(req, res.clone());
            return res;
          }).catch(() => cached);
          return cached || net;
        })
      )
    );
  }
});
