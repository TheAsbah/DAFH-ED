/* Nobatgy app (DAFH ED): keeps the app shell (this page and its icons) so the app opens instantly and can say "no internet".
   The ED pages themselves always come live from Google, never from this cache. */
var CACHE = 'dafh-ed-v10';
var SHELL = ['./', './index.html', './manifest.webmanifest', './app-icon-192.png', './app-icon-512.png',
             './app-maskable-192.png', './app-maskable-512.png', './app-apple-180.png', './app-favicon-32.png', './install.html',
             './nobatgy-splash.svg', './nobatgy-splash-en.svg', './asbah-logo-white.svg'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;   // Google pages: straight to the network
  if (/\.mp4$/.test(new URL(req.url).pathname) || req.headers.has('range')) return;      // videos: let the browser stream them
  e.respondWith(fetch(req).then(function (res) {                                          // network first: updates show at once
    var copy = res.clone();
    caches.open(CACHE).then(function (c) { c.put(req, copy); });
    return res;
  }).catch(function () {
    return caches.match(req).then(function (r) { return r || caches.match('./index.html'); });
  }));
});
