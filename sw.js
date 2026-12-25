/* Clandestine service worker: keeps the app working offline. */
var SHELL = 'clandestine-shell-v25';
var RUNTIME = 'clandestine-runtime-v1';
var FILES = ['./', 'index.html', 'app/shell.js', 'manifest.webmanifest', 'icon-v2-180.png', 'icon-v2-192.png', 'icon-v2-512.png'];
var VENDOR = ['vendor/jszip.min.js', 'vendor/pdf.js', 'vendor/pdf.worker.js', 'vendor/epub.min.js'];
var CDN_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'api.fontshare.com', 'cdn.fontshare.com'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SHELL).then(function (c) {
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })).then(function () {
      /* reading libraries are kept on the phone so books open offline; a missing one must not break install */
      return Promise.all(VENDOR.map(function (f) { return c.add(new Request(f, { cache: 'reload' })).catch(function () {}); }));
    });
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== SHELL && k !== RUNTIME; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});
function sameOrigin(r) { try { return new URL(r.url).origin === self.location.origin; } catch (e) { return false; } }
function swr(cacheName, req, matchOpts) {
  return caches.open(cacheName).then(function (cache) {
    return cache.match(req, matchOpts).then(function (hit) {
      var net = fetch(req, sameOrigin(req) ? { cache: 'no-cache' } : undefined).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    });
  });
}
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin === self.location.origin) {
    if (req.mode === 'navigate') {
      e.respondWith(swr(SHELL, new Request('index.html'), { ignoreSearch: true }));
    } else {
      e.respondWith(swr(SHELL, req, { ignoreSearch: true }));
    }
  } else if (CDN_HOSTS.indexOf(url.hostname) >= 0) {
    e.respondWith(swr(RUNTIME, req));
  }
});
