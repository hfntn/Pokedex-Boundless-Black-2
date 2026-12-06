const CACHE = "bb2-pokedex-v2";
self.addEventListener("install", event => event.waitUntil(
  caches.open(CACHE).then(cache => cache.addAll([
    "./", "./index.html", "./style.css", "./app.js", "./manifest.webmanifest", "./data/encounters.json"
  ]))
));
self.addEventListener("fetch", event => {
  if (new URL(event.request.url).origin === location.origin) {
    event.respondWith(caches.match(event.request).then(response => response || fetch(event.request)));
  }
});
