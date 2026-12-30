/* Card2Phone service worker — cache versionado, .mp3 sempre da rede */
var CACHE = 'card2phone-v1';
var SHELL = [
  './',
  'index.html',
  'assets/icon-hd-512.png',
  'assets/icon-hd-180.png',
  'assets/background_dark@2x.webp',
  'assets/navigation_bar@2x.webp',
  'assets/card2phone_navigation_title@2x.webp',
  'assets/C2P_setup_icon.webp',
  'assets/Home Icon@2x.webp',
  'assets/Settings Icon@2x.webp',
  'assets/More Magic Icon@2x.webp'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  /* sons nunca entram no cache (bypass .mp3) */
  if (/\.mp3$/i.test(url.pathname)) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then(function (r) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put('index.html', copy); });
        return r;
      }).catch(function () { return caches.match('index.html'); })
    );
    return;
  }
  /* assets: cache-first, guardando o que for baixado (lazy) */
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (r) {
        if (r && r.ok) {
          var copy = r.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return r;
      });
    })
  );
});
