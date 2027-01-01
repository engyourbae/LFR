/* Simpanan SQLite (file database disimpan di IndexedDB), lalu memuat skrip game berurutan.
   localStorage dipakai sebagai cermin cadangan, agar data tidak hilang bila aplikasi ditutup mendadak. */
(async function () {
  const GAME = ['config', 'audio', 'icons', 'ui', 'engine', 'crops', 'crops2', 'world', 'plots', 'effects', 'creatures', 'mutcloud', 'screen', 'game', 'ext', 'grades', 'missions', 'bobiup', 'shop', 'maps', 'map_ladang', 'map_pantai', 'map_salju', 'map_kristal', 'prismatic', 'perf', 'v1', 'v2', 'v3', 'v4', 'v5', 'v7', 'v8', 'v9', 'v10', 'v11', 'v12', 'v13', 'v14', 'v15', 'v16', 'v17', 'rust_bridge', 'v18', 'v19'];
  let db = null, jadwal = 0;
  const idb = () => new Promise((ok, no) => { const r = indexedDB.open('lfr', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const tulisDisk = async () => { clearTimeout(jadwal); jadwal = 0; try { (await idb()).transaction('f', 'readwrite').objectStore('f').put(db.export(), 'db'); } catch (e) { console.warn(e); } };
  const nanti = () => { if (!jadwal) jadwal = setTimeout(tulisDisk, 3000); };
  window.Simpan = {
    getItem(k) { if (!db) return localStorage.getItem(k); const r = db.exec('SELECT v FROM kv WHERE k=?', [k]); return r.length ? r[0].values[0][0] : null; },
    setItem(k, v) { try { localStorage.setItem(k, v); } catch (_) { } if (db) { db.run('INSERT OR REPLACE INTO kv VALUES(?,?)', [k, String(v)]); nanti(); } },
    removeItem(k) { localStorage.removeItem(k); if (db) { db.run('DELETE FROM kv WHERE k=?', [k]); nanti(); } }
  };
  const layar = document.getElementById('loading'), teks = document.getElementById('muatTeks'), tips = document.getElementById('muatTips');
  const maju = (p, t) => { if (layar) layar.style.setProperty('--p', p.toFixed(3)); if (teks && t) teks.textContent = t; };
  const TIPS = ['Siram lagi saat air habis: tumbuhnya 2x lebih cepat.', 'Pupuk memotong 35% sisa waktu.', 'Map Kilat paling cepat untuk grinding.', 'Tanaman berumur panjang memberi berlian.', 'Bobi menjaga kebun dari hama.'];
  let n = Math.floor(Math.random() * TIPS.length);
  const ganti = () => { if (tips) tips.textContent = TIPS[n++ % TIPS.length]; }; ganti(); setInterval(ganti, 2500);
  try {   // unduh semua data di awal agar bisa dimainkan offline
    const cache = await caches.open(self.LF_CACHE);
    const ada = await Promise.all(self.LF_ASSETS.map(a => cache.match(a)));
    const kurang = self.LF_ASSETS.filter((_, i) => !ada[i]);
    let i = 0, selesai = 0, gagal = 0;
    const pekerja = async () => { while (i < kurang.length) { const a = kurang[i++];
      try { const r = await fetch(a, { cache: 'reload' }); if (!r.ok) throw 0; await cache.put(a, r); } catch (_) { gagal++; }
      maju(++selesai / kurang.length * 0.7, 'Mengunduh data kebun ' + Math.round(selesai / kurang.length * 100) + '%'); } };
    await Promise.all([pekerja(), pekerja(), pekerja(), pekerja()]);
    if (gagal) console.warn(gagal + ' file belum terunduh, dicoba lagi saat dibuka berikutnya');
    else if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  } catch (e) { console.warn('Unduh offline tidak tersedia:', e); }
  maju(0.72, 'Menyiapkan kebun…');
  try {
    const SQL = await initSqlJs({ locateFile: f => './vendor/' + f });
    const lama = await new Promise(async ok => { try { const q = (await idb()).transaction('f').objectStore('f').get('db'); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); } catch (_) { ok(null); } });
    db = new SQL.Database(lama || undefined);
    db.run('CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT)');
    const cermin = Object.keys(localStorage);
    if (cermin.length) cermin.forEach(k => db.run('INSERT OR REPLACE INTO kv VALUES(?,?)', [k, localStorage.getItem(k)]));
    else { const r = db.exec('SELECT k,v FROM kv'); if (r.length) r[0].values.forEach(([k, v]) => localStorage.setItem(k, v)); }
    nanti();
    addEventListener('pagehide', tulisDisk);
    document.addEventListener('visibilitychange', () => { if (document.hidden) tulisDisk(); });
  } catch (e) { db = null; console.warn('SQLite tidak aktif:', e); }
  try {   // modul Rust dimuat lewat fetch agar dilayani service worker saat offline
    const r = await fetch('./wasm/lutio_core.wasm');
    if (!r.ok) throw new Error('HTTP ' + r.status);
    window.LutioCore = (await WebAssembly.instantiate(await r.arrayBuffer(), {})).instance.exports;
  } catch (e) { return bootFail('Modul Rust gagal dimuat: ' + e.message); }
  let jadi = 0;
  GAME.forEach(n => { const s = document.createElement('script'); s.src = './js/' + n + '.js'; s.async = false; s.onload = () => maju(0.72 + ++jadi / GAME.length * 0.28); document.body.appendChild(s); });
})();
