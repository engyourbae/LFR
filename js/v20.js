/* UPDATE v20: air di kaca (jalur dari Rust, animasi di compositor), tombol update, loading sampai game siap */
(function () {
  'use strict';
  /* ---------- air mengenai layar ----------
     Semua gerak hanya transform/opacity lewat Web Animations: tetap mulus walau game sedang berat. */
  const kaca = document.createElement('div'); kaca.id = 'air'; document.body.appendChild(kaca);
  const acak = (a, b) => a + Math.random() * (b - a), N = 24;
  function butiran(x, px, py, r) {   // tetes bening: tepi atas gelap, cahaya terkumpul di bawah, kilap kecil
    const ry = r * acak(1, 1.25);
    x.save(); x.shadowColor = 'rgba(0,20,40,.35)'; x.shadowBlur = r * 0.5; x.shadowOffsetY = r * 0.35;
    const g = x.createLinearGradient(0, py - ry, 0, py + ry);
    g.addColorStop(0, 'rgba(15,35,55,.38)'); g.addColorStop(0.45, 'rgba(140,175,200,.08)'); g.addColorStop(1, 'rgba(255,255,255,.5)');
    x.fillStyle = g; x.beginPath(); x.ellipse(px, py, r, ry, 0, 0, 6.3); x.fill(); x.restore();
    x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(px - r * 0.35, py - ry * 0.42, Math.max(0.6, r * 0.2), 0, 6.3); x.fill();
  }
  function embun() {   // digambar sekali saja, tidak membebani tiap frame
    const c = document.createElement('canvas'), d = Math.min(devicePixelRatio, 2); c.className = 'embun';
    c.width = innerWidth * d; c.height = innerHeight * d; const x = c.getContext('2d'); x.scale(d, d);
    for (let i = 0; i < 90; i++) butiran(x, acak(0, innerWidth), acak(0, innerHeight), i < 78 ? acak(0.9, 2.6) : acak(3.5, 6.5));
    return c;
  }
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
    if (hujan && !kaca.firstChild) { kaca.appendChild(embun()); for (let i = 0; i < 6; i++) tetes(i); }
    else if (!hujan && kaca.firstChild) kaca.textContent = '';
  }, 600);

  /* ---------- popup update saat sedang bermain ---------- */
  const tbl = document.createElement('div'); tbl.id = 'updatePop';
  tbl.innerHTML = '<div><h3>Update tersedia</h3><p>Progres kebunmu tetap tersimpan.</p><button class="ya">Update sekarang</button><button class="nanti">Nanti</button></div>';
  document.body.appendChild(tbl);
  let tunda = 0;
  tbl.querySelector('.ya').onclick = e => { save(); e.target.textContent = 'Memuat update…'; e.target.disabled = true; location.reload(); };
  tbl.querySelector('.nanti').onclick = () => { tbl.className = ''; tunda = Date.now() + 600000; };
  /* kabar setelah update terpasang diam-diam (game dibuka setelah repositori berubah) */
  (function kabar() {
    if (document.getElementById('loading')) return setTimeout(kabar, 1000);
    const v = String(self.LF_CACHE).replace('lutio-rust-', '');
    if (localStorage.getItem('lf_versi') === v) return;
    if (state.level > 1) {
      const k = document.createElement('div'); k.id = 'updatePop'; k.className = 'on';
      k.innerHTML = `<div><h3>Game diperbarui ke ${v}</h3><p>Progres kebunmu tetap tersimpan.</p><button class="ya">Oke</button></div>`;
      k.querySelector('button').onclick = () => k.remove(); document.body.appendChild(k);
    }
    localStorage.setItem('lf_versi', v);
  })();
  async function cek() {
    if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
    if (document.hidden || !navigator.onLine) return;
    try {
      const t = await (await fetch('./js/aset.js?cek=' + Date.now(), { cache: 'no-store' })).text();
      const n = s => +(String(s).match(/v(\d+)/) || [0, 0])[1];
      if (n(t.match(/LF_CACHE = '([^']+)'/)[1]) > n(self.LF_CACHE) && Date.now() > tunda && !document.querySelector('.modal-backdrop.open') && !document.getElementById('loading')) tbl.className = 'on';
    } catch (_) { }
  }
  setInterval(cek, 45000); setTimeout(cek, 5000); document.addEventListener('visibilitychange', cek); addEventListener('online', cek);

  /* ---------- tutup loading hanya setelah gambar 3D siap dan stabil ---------- */
  const layar = document.getElementById('loading');
  if (!layar) return;
  (async () => {
    const teks = document.getElementById('muatTeks'); if (teks) teks.textContent = 'Menyiapkan gambar 3D…';
    try { if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, camera), new Promise(ok => setTimeout(ok, 6000))]); } catch (_) { }
    // gambar semua ikon benih sekarang (tersimpan di iconCache), agar menu Benih & Shop langsung tampil
    for (let i = 0; i < CROPS.length; i++) {
      if (teks) teks.textContent = 'Menggambar benih ' + (i + 1) + '/' + CROPS.length + '…';
      await new Promise(ok => setTimeout(ok, 0));
      const p = Math.max(+layar.style.getPropertyValue('--p') || 0, 0.9 + 0.09 * i / CROPS.length), persen = document.getElementById('muatPersen');
      layar.style.setProperty('--p', p.toFixed(3)); if (persen) persen.textContent = Math.round(p * 100) + '%';
      const url = iconURL(CROPS[i].id, null, 0, 'plant');
      if (url) { const im = new Image(); im.src = url; if (im.decode) await im.decode().catch(() => {}); }
    }
    let lancar = 0, lalu = performance.now(); const mulai = lalu;
    (function tunggu(now) {
      lancar = now - lalu < 60 ? lancar + 1 : 0; lalu = now;
      if (lancar < 30 && now - mulai < 9000) return requestAnimationFrame(tunggu);
      layar.style.setProperty('--p', 1); const pr = document.getElementById('muatPersen'); if (pr) pr.textContent = '100%'; layar.classList.add('selesai'); setTimeout(() => layar.remove(), 450);
    })(lalu);
  })();
})();
