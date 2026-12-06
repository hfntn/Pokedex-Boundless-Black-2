const CACHE = "bb2-pokedex-v3";
self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([
    "./", "./index.html", "./style.css", "./app.js", "./manifest.webmanifest", "./data/encounters.json"
  ])));
});
self.addEventListener("activate", event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim())
));
self.addEventListener("fetch", event => {
  if (new URL(event.request.url).origin === location.origin) {
    event.respondWith(caches.match(event.request).then(response => response || fetch(event.request)));
  }
});
