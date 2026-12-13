const CACHE_NAME = "giftlove-v0-2-0";
const APP_ASSETS = [
  "/",
  "/index.html",
  "/styles.css",
  "/src/main.js",
  "/src/data.js",
  "/src/instagram-demo.js",
  "/src/instagram.js",
  "/public/demo-media/memory-1.jpg",
  "/public/demo-media/memory-2.jpg",
  "/public/demo-media/memory-3.jpg",
  "/public/demo-media/memory-4.jpg",
  "/public/demo-media/memory-5.jpg",
  "/public/demo-media/memory-6.jpg",
  "/src/storage.js",
  "/src/export.js",
  "/public/manifest.webmanifest",
  "/public/icon.svg"
];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS)));
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
    }
    return response;
  }).catch(() => caches.match("/index.html"))));
});
