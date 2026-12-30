const CACHE_NAME = 'alabraj-telecom-v1.2.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './privacy.html',
  './css/style.css',
  './js/config.js',
  './js/products.js',
  './js/app.js',
  './manifest.json',
  './assets/images/icon-192.png',
  './assets/images/icon-512.png',
  './assets/images/hero-electronics.jpg',
  './assets/images/hero-wholesale.jpg',
  './assets/images/prod-phone.jpg',
  './assets/images/prod-phone-pro.jpg',
  './assets/images/prod-phone-display.jpg',
  './assets/images/prod-headphones.jpg',
  './assets/images/prod-headphones-blue.jpg',
  './assets/images/prod-headphones-black.jpg',
  './assets/images/prod-watch.jpg',
  './assets/images/prod-watch-obsidian.jpg',
  './assets/images/prod-watch-blue.jpg',
  './assets/images/prod-bundle-tech.jpg',
  './assets/images/prod-wholesale-pack.jpg',
  './assets/images/prod-travel-case.jpg',
  './assets/videos/phones-showcase.webm',
  './assets/videos/audio-showcase.webm',
  './assets/videos/watches-showcase.webm',
  './assets/videos/bundles-showcase.webm'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
