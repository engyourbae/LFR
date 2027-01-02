/* Service worker (server dulu): saat online selalu mengambil file terbaru dari server,
   salinan di perangkat dipakai saat offline atau jaringan terlalu lambat. Revisi: 35 (v58) */
importScripts('./js/aset.js?v=58');
const CACHE_NAME = self.LF_CACHE;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.cache === 'reload' || req.cache === 'no-store') return;   // cek versi & unduhan: langsung ke server
  const kunci = url.origin + url.pathname;
  const cadangan = () => caches.open(CACHE_NAME).then((c) => c.match(kunci))
    .then((hit) => hit || caches.match(req, { ignoreSearch: true }));

  const server = fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => {   // no-cache: tanya server, hemat kuota bila tidak berubah
    if (res.status === 200) {
      const salin = res.clone();
      event.waitUntil(caches.open(CACHE_NAME).then((c) => c.put(kunci, salin)).catch(() => {}));
    }
    return res;
  });
  const batas = new Promise((ok) => setTimeout(ok, 4000)).then(cadangan).then((hit) => hit || server);

  event.respondWith(Promise.race([server, batas])
    .then((res) => (res.ok ? res : cadangan().then((hit) => hit || res)))
    .catch(() => cadangan().then((hit) => hit || Response.error())));
  event.waitUntil(server.catch(() => {}));
});
