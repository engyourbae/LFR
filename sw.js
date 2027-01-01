/* Service worker: hanya menyajikan file dari cache. Semua unduhan (pertama maupun pembaruan)
   dikerjakan layar loading (js/simpan.js), jadi tidak ada unduhan di belakang layar saat bermain. */
importScripts('./js/aset.js');
const CACHE_NAME = self.LF_CACHE;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.cache === 'reload' || req.cache === 'no-store') return;   // cek versi & unduhan: langsung ke server
  event.respondWith(caches.open(CACHE_NAME).then((c) => c.match(req, { ignoreSearch: true }))
    .then((hit) => hit || fetch(req).catch(() => caches.match(req, { ignoreSearch: true }))));   // cache lama hanya saat offline
});
