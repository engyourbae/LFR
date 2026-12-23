const CACHE_NAME = 'lutio-rust-v18';
const ASSETS = [
  './', './index.html', './manifest.json', './css/style.css', './css/extras.css', './css/shop.css', './css/maps.css', './css/v1.css', './css/v2.css', './css/v3.css', './css/v4.css', './css/v5.css', './css/v6.css',
  './js/boot.js', './js/config.js', './js/audio.js', './js/icons.js', './js/ui.js', './js/engine.js', './js/crops.js', './js/crops2.js',
  './js/world.js', './js/plots.js', './js/effects.js', './js/creatures.js', './js/mutcloud.js', './js/screen.js', './js/game.js', './js/ext.js', './js/grades.js', './js/missions.js', './js/bobiup.js', './js/shop.js', './js/maps.js', './js/map_ladang.js', './js/map_pantai.js', './js/map_salju.js', './js/map_kristal.js', './js/prismatic.js', './js/perf.js', './js/v1.js', './js/v2.js', './js/v3.js', './js/v4.js', './js/v5.js', './js/v7.js', './js/v11.js', './js/v12.js', './js/v13.js', './js/v14.js', './js/v15.js', './js/v8.js', './js/v9.js', './js/v10.js', './css/v10.css', './js/rust_bridge.js', './wasm/lutio_core.wasm',
  './vendor/three.min.js', './assets/favicon.svg', './assets/icon-192.png', './assets/icon-512.png', './assets/og-image.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => Promise.all(ASSETS.map((a) => cache.add(a).catch(() => {}))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('lutio-rust-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

// Network-first: selalu ambil versi terbaru, cache hanya untuk offline
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  event.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok && new URL(req.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
  );
});
