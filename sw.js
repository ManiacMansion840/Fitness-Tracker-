const CACHE = 'foodtracker-v2';
const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './sw.js',
  './js/app.js',
  './js/db.js',
  './js/nutrition.js',
  './js/off.js',
  './js/scanner.js',
  './js/vision.js',
  './js/dish.js',
  './js/fooddb.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// network-first: Updates kommen durch; bei Netzwerkfehlern greift der Cache.
// Wichtig: niemals undefined antworten (das wuerde die Seite "tot" aussehen lassen).
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  let sameOrigin = false;
  try {
    sameOrigin = new URL(e.request.url).origin === self.location.origin;
  } catch (err) { /* ignorieren */ }
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && res.ok && (sameOrigin || res.type === 'cors')) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(e.request).then((cached) => {
          if (cached) return cached;
          if (e.request.mode === 'navigate') {
            return caches.match('./index.html').then(
              (shell) => shell || new Response('<h1>offline</h1>', { status: 504, headers: { 'Content-Type': 'text/html' } })
            );
          }
          return new Response('offline', { status: 504 });
        })
      )
  );
});
