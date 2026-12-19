const CACHE_NAME = 'davirian-pwa-v2';
const CORE_ASSETS = [
  '/',
  '/torneios/',
  '/torneios/torneios.js',
  '/pelada/',
  '/pelada/pelada.js',
  '/manifest.webmanifest',
  '/assets/apple-touch-icon.png',
  '/assets/favicon-32x32.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) { return k !== CACHE_NAME; })
          .map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;

  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first para HTML e JSON (torneios/ranking sempre atualizados)
  var accept = event.request.headers.get('accept') || '';
  if (accept.indexOf('text/html') !== -1 || url.pathname.endsWith('.json')) {
    event.respondWith(
      fetch(event.request)
        .then(function (res) {
          if (res && res.status === 200) {
            var copy = res.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(event.request, copy);
            });
          }
          return res;
        })
        .catch(function () {
          return caches.match(event.request).then(function (cached) {
            return cached || caches.match('/');
          });
        })
    );
    return;
  }

  // Cache-first com fallback para rede em assets estaticos
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      return cached || fetch(event.request);
    })
  );
});
