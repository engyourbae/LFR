/* Simpanan SQLite (file database disimpan di IndexedDB), lalu memuat skrip game berurutan.
   localStorage dipakai sebagai cermin cadangan, agar data tidak hilang bila aplikasi ditutup mendadak. */
(async function () {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.LF_PASANG = e; dispatchEvent(new Event('lf-pasang')); });
  const GAME = ['config', 'audio', 'icons', 'ui', 'engine', 'crops', 'crops2', 'crops3', 'crops4', 'model2', 'world', 'plots', 'effects', 'creatures', 'mutcloud', 'screen', 'game', 'ext', 'grades', 'missions', 'bobiup', 'shop', 'maps', 'map_ladang', 'map_pantai', 'map_salju', 'map_kristal', 'map_sakura', 'map_gurun', 'prismatic', 'perf', 'v1', 'v2', 'v3', 'v4', 'v5', 'v7', 'v8', 'v9', 'v10', 'v11', 'v12', 'v13', 'v14', 'v15', 'v16', 'v17', 'rust_bridge', 'v18', 'v21', 'v22', 'v20', 'v23', 'blok', 'tas'];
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
  const ver = document.getElementById('muatVer'); if (ver) ver.textContent = String(self.LF_CACHE).replace('lutio-rust-', '');
  const maju = (p, t) => { p = Math.max(p, +(layar && layar.style.getPropertyValue('--p')) || 0); const persen = document.getElementById('muatPersen'); if (persen) persen.textContent = Math.round(p * 100) + '%'; if (layar) layar.style.setProperty('--p', p.toFixed(3)); if (teks && t) teks.textContent = t; };
  const TIPS = ['Siram lagi saat air habis: tumbuhnya 2x lebih cepat.', 'Pupuk memotong 35% sisa waktu.', 'Map Kilat paling cepat untuk grinding.', 'Tanaman berumur panjang memberi berlian.', 'Bobi menjaga kebun dari hama.'];
  let n = Math.floor(Math.random() * TIPS.length);
  const ganti = () => { if (tips) tips.textContent = TIPS[n++ % TIPS.length]; }; ganti(); setInterval(ganti, 2500);
  try {   // unduh data (pertama kali atau ada pembaruan) di sini, sebelum game dimulai
    const nomor = n => +(String(n).match(/v(\d+)/) || [0, 0])[1];
    const henti = new AbortController(), batas = setTimeout(() => henti.abort(), 4000);
    let nama = self.LF_CACHE, daftar = self.LF_ASSETS, baru = false;
    try {   // update hanya bila nomor versi di server LEBIH BESAR
      const t = await (await fetch('./js/aset.js?cek=' + Date.now(), { cache: 'no-store', signal: henti.signal })).text();
      const jauh = t.match(/LF_CACHE = '([^']+)'/)[1];
      if (nomor(jauh) > nomor(nama)) { baru = true; nama = jauh; daftar = t.slice(t.indexOf('LF_ASSETS')).match(/'[^']+'/g).map(x => x.slice(1, -1)); }
    } catch (_) { }   // offline: pakai data yang sudah ada
    clearTimeout(batas);
    const cache = await caches.open(nama);
    const ada = baru ? [] : await Promise.all(daftar.map(a => cache.match(a)));
    const kurang = daftar.filter((_, i) => !ada[i]), hasil = [];
    let i = 0, selesai = 0, gagal = 0;
    const pekerja = async () => { while (i < kurang.length) { const a = kurang[i++];
      try { const r = await fetch(a + '?u=' + nomor(nama), { cache: 'reload' }); if (!r.ok) throw 0; hasil.push([a, new Response(await r.blob(), { headers: r.headers })]); } catch (_) { gagal++; }
      maju(++selesai / kurang.length * 0.7, (baru ? 'Memasang pembaruan ' : 'Mengunduh data kebun ') + Math.round(selesai / kurang.length * 100) + '%'); } };
    await Promise.all([pekerja(), pekerja(), pekerja(), pekerja()]);
    if (gagal && baru) console.warn('Pembaruan belum lengkap, memakai versi lama dulu');
    else {
      for (const [a, r] of hasil) {
        if (nama !== self.LF_CACHE) await (await caches.open(self.LF_CACHE)).put(a, r.clone());
        await cache.put(a, r);
      }
      if (!gagal) {
        for (const k of await caches.keys()) if (k.startsWith('lutio-rust-') && k !== nama && k !== self.LF_CACHE) await caches.delete(k);
        if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
        if (baru) { location.reload(); return; }
      }
    }
  } catch (e) { console.warn('Unduh offline tidak tersedia:', e); }
  maju(0.72, 'Menyiapkan kebun…');
  try {
    const SQL = await initSqlJs({ locateFile: f => './vendor/' + f });
    const lama = await new Promise(async ok => { try { const q = (await idb()).transaction('f').objectStore('f').get('db'); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); } catch (_) { ok(null); } });
    db = new SQL.Database(lama || undefined);
    db.run('CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT)');
    // hanya data game ini: origin github.io dipakai bersama proyek lain
    db.run("DELETE FROM kv WHERE k NOT GLOB 'lf_*' AND k NOT GLOB 'lfr_*' AND k NOT GLOB 'lutio_rust_*'");
    db.run('VACUUM');
    const cermin = Object.keys(localStorage).filter(k => /^(lf_|lfr_|lutio_rust_)/.test(k));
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
  GAME.forEach(n => { const s = document.createElement('script'); s.src = './js/' + n + '.js'; s.async = false; s.onload = () => maju(0.72 + ++jadi / GAME.length * 0.18); document.body.appendChild(s); });
})();
