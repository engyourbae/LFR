importScripts('./js/aset.js');
const CACHE_NAME = self.LF_CACHE, ASSETS = self.LF_ASSETS;


const simpan = async (cache, lewatiYangAda) => {
  // unduh semua dulu; cache baru diganti bila semuanya berhasil (versi tidak tercampur)
  const hasil = await Promise.all(ASSETS.map(async (a) => { if (lewatiYangAda && await cache.match(a)) return null; const r = await fetch(a, { cache: 'reload' }); if (!r.ok) throw new Error(a); return [a, r]; }));
  await Promise.all(hasil.filter(Boolean).map(([a, r]) => cache.put(a, r)));
};

self.addEventListener('install', (event) => {
  // Pemasangan pertama: data diunduh oleh layar loading (js/simpan.js). Pembaruan: diunduh otomatis di sini.
  event.waitUntil(caches.keys().then((keys) => keys.some((k) => k.startsWith('lutio-rust-') && k !== CACHE_NAME)
    ? caches.open(CACHE_NAME).then((c) => simpan(c, true)) : null));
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
