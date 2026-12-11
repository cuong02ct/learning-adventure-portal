// Learning Adventure service worker (PWA offline cache)
const CACHE_VERSION = "learning-adventure-v12-20261211";
const PRECACHE = [
  "./",
  "index.html",
  "subjects/chemistry.html",
  "subjects/physics.html",
  "subjects/biology.html",
  "subjects/geography.html",
  "subjects/history.html",
  "subjects/math.html",
  "assets/manifest.webmanifest",
  "assets/store/icon-192.png",
  "assets/store/icon-512.png",
  "assets/store/icon-maskable-512.png",
  "assets/store/icon-1024.png",
  "assets/store/apple-touch-icon-180.png"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_VERSION).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Firebase/fonts: network only
  e.respondWith(
    fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match("index.html")))
  );
});
