// A small service worker so ScamEye opens and works offline.
// It only stores ScamEye's own files. Messages are never stored.
const CACHE = "scameye-phone-v1";
const FILES = [
  "./",
  "./index.html",
  "./app.js",
  "./phone.css",
  "./manifest.webmanifest",
  "../popup.css",
  "../rules.js",
  "../icons/icon32.png",
  "../icons/icon192.png",
  "../icons/icon512.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.addAll(FILES); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Network first (so updates show up), cached copy when offline.
// A shared message arrives as ?text=..., so look up the page without it.
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request).catch(function () {
      return caches.match(event.request, { ignoreSearch: true });
    })
  );
});
