/* UPDATE v20: air di kaca (jalur dari Rust, animasi di compositor), tombol update, loading sampai game siap */
(function () {
  'use strict';
  /* ---------- air mengenai layar ----------
     Semua gerak hanya transform/opacity lewat Web Animations: tetap mulus walau game sedang berat. */
  const kaca = document.createElement('div'); kaca.id = 'air'; document.body.appendChild(kaca);
  const acak = (a, b) => a + Math.random() * (b - a), N = 24;
  function tetes(i) {
    const e = LutioCore, seed = acak(0, 6.3), amp = acak(5, 11), L = innerHeight * acak(0.3, 0.75), r = acak(8, 13);
    const titik = Array.from({ length: N + 1 }, (_, k) => [e.core_air_x(k / N, seed) * amp, e.core_air_y(k / N) * L]);
    const x0 = titik[0][0], d = document.createElement('div');
    d.className = 'tetesan'; d.style.left = ((i * 11.3 + acak(0, 7)) % 96 + 2) + '%'; d.style.top = acak(-4, 45) + '%';
    const jalur = titik.map(([x, y], k) => (k ? 'L' : 'M') + (x + 20).toFixed(1) + ' ' + y.toFixed(1)).join('');
    d.innerHTML = `<div class="buka" style="height:${L}px"><svg width="40" height="${L}"><path d="${jalur}" stroke-width="${r * 0.45}"/></svg></div><b style="width:${r}px;height:${r * 1.25}px"></b><i style="left:${x0 + 20 - r}px;width:${r * 2}px;height:${r * 2}px;top:${-r}px"></i>`;
    kaca.appendChild(d);
    const opsi = { duration: acak(4200, 7500), delay: -acak(0, 4000), iterations: Infinity };
    const gerak = (fx, awal) => [{ offset: 0, ...awal }, ...titik.map(([x, y], k) => ({ offset: 0.12 + 0.78 * k / N, ...fx(x, y) })), { offset: 1, ...fx(...titik[N]), opacity: 0 }];
    const [buka, b, cipr] = d.children, kepala = (x, y, s) => `translate3d(${x + 20 - r / 2}px,${y - r * 0.6}px,0) scale(${s})`;
    b.animate(gerak((x, y) => ({ transform: kepala(x, y, 1), opacity: 1 }), { transform: kepala(x0, 0, 2), opacity: 0 }), opsi);
    buka.animate(gerak((x, y) => ({ transform: `translate3d(0,${y - L}px,0)`, opacity: 1 }), { transform: `translate3d(0,${-L}px,0)`, opacity: 1 }), opsi);
    buka.firstChild.animate(gerak((x, y) => ({ transform: `translate3d(0,${L - y}px,0)` }), { transform: `translate3d(0,${L}px,0)` }), opsi);
    cipr.animate([{ offset: 0, transform: 'scale(.3)', opacity: 0.9 }, { offset: 0.12, transform: 'scale(1.8)', opacity: 0 }, { offset: 1, transform: 'scale(1.8)', opacity: 0 }], opsi);
  }
  setInterval(() => {
    const hujan = !!document.querySelector('#wx .rain.on');
    if (hujan && !kaca.firstChild) for (let i = 0; i < 8; i++) tetes(i);
    else if (!hujan && kaca.firstChild) kaca.textContent = '';
  }, 600);

  /* ---------- tombol update saat sedang bermain ---------- */
  const tbl = document.createElement('button'); tbl.id = 'updateBtn'; tbl.textContent = 'Update tersedia'; document.body.appendChild(tbl);
  tbl.onclick = () => { save(); tbl.textContent = 'Memuat update…'; tbl.disabled = true; location.reload(); };
  async function cek() {
    const lama = localStorage.getItem('lfr_tag');
    if (document.hidden || !navigator.onLine || !lama) return;
    try {
      const h = await fetch('./index.html', { method: 'HEAD', cache: 'no-store' });
      const tag = h.ok && (h.headers.get('etag') || h.headers.get('last-modified') || '').replace('W/', '');
      if (tag && tag !== lama) tbl.className = 'on';
    } catch (_) { }
  }
  setInterval(cek, 90000); setTimeout(cek, 5000); document.addEventListener('visibilitychange', cek); addEventListener('online', cek);

  /* ---------- tutup loading hanya setelah gambar 3D siap dan stabil ---------- */
  const layar = document.getElementById('loading');
  if (!layar) return;
  (async () => {
    const teks = document.getElementById('muatTeks'); if (teks) teks.textContent = 'Menyiapkan gambar 3D… (' + String(self.LF_CACHE).replace('lutio-rust-', '') + ')';
    try { if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, camera), new Promise(ok => setTimeout(ok, 6000))]); } catch (_) { }
    let lancar = 0, lalu = performance.now(); const mulai = lalu;
    (function tunggu(now) {
      lancar = now - lalu < 60 ? lancar + 1 : 0; lalu = now;
      if (lancar < 30 && now - mulai < 9000) return requestAnimationFrame(tunggu);
      layar.style.setProperty('--p', 1); layar.classList.add('selesai'); setTimeout(() => layar.remove(), 450);
    })(lalu);
  })();
})();
