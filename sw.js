const CACHE_NAME = 'lutio-rust-v19';
const ASSETS = [
  './', './index.html', './manifest.json', './css/style.css', './css/extras.css', './css/shop.css', './css/maps.css', './css/v1.css', './css/v2.css', './css/v3.css', './css/v4.css', './css/v5.css', './css/v6.css',
  './js/boot.js', './js/config.js', './js/audio.js', './js/icons.js', './js/ui.js', './js/engine.js', './js/crops.js', './js/crops2.js',
  './js/world.js', './js/plots.js', './js/effects.js', './js/creatures.js', './js/mutcloud.js', './js/screen.js', './js/game.js', './js/ext.js', './js/grades.js', './js/missions.js', './js/bobiup.js', './js/shop.js', './js/maps.js', './js/map_ladang.js', './js/map_pantai.js', './js/map_salju.js', './js/map_kristal.js', './js/prismatic.js', './js/perf.js', './js/v1.js', './js/v2.js', './js/v3.js', './js/v4.js', './js/v5.js', './js/v7.js', './js/v11.js', './js/v12.js', './js/v13.js', './js/v14.js', './js/v15.js', './js/v16.js', './js/v8.js', './js/v9.js', './js/v10.js', './css/v10.css', './js/rust_bridge.js', './wasm/lutio_core.wasm',
  './vendor/three.min.js', './assets/favicon.svg', './assets/icon-192.png', './assets/icon-512.png', './assets/og-image.jpg'
];

const simpan = async (cache) => {
  // unduh semua dulu; cache baru diganti bila semuanya berhasil (versi tidak tercampur)
  const hasil = await Promise.all(ASSETS.map(async (a) => { const r = await fetch(a, { cache: 'reload' }); if (!r.ok) throw new Error(a); return [a, r]; }));
  await Promise.all(hasil.map(([a, r]) => cache.put(a, r)));
};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then(simpan));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('lutio-rust-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

// Cache dulu: cepat dan hemat data. File yang belum ada diambil dari server.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  event.respondWith(caches.open(CACHE_NAME).then((c) => c.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req))));
});

// Cek versi: satu permintaan kecil (HEAD). GitHub Pages memberi ETag baru setiap deploy.
let sibuk = false;
self.addEventListener('message', (event) => {
  if (event.data !== 'cek' || sibuk) return;
  sibuk = true;
  event.waitUntil((async () => {
    const c = await caches.open(CACHE_NAME), lama = await c.match('./index.html');
    const baru = await fetch('./index.html', { method: 'HEAD', cache: 'no-store' });
    const tag = (r) => r && (r.headers.get('etag') || r.headers.get('last-modified'));
    if (baru.ok && tag(baru) && tag(lama) && tag(baru).replace('W/', '') !== tag(lama).replace('W/', '')) {
      await simpan(c);
      (await self.clients.matchAll()).forEach((k) => k.postMessage('versi-baru'));
    }
  })().catch(() => {}).finally(() => { sibuk = false; }));
});
