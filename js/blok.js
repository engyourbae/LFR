/* Blok Panen: halaman terpisah. Masuk & keluar lewat layar loading (seperti pindah peta).
   Selama main: kebun 3D tidak digambar, disembunyikan total, dan memori grafisnya dilepas. */
(function () {
'use strict';
let sibuk = false;
const bingkai = () => new Promise(ok => requestAnimationFrame(ok));
const tunggu = ms => new Promise(ok => setTimeout(ok, ms));
async function transisi(nama, ket, isi) {
  const f = document.getElementById('worldFade');
  if (sibuk) return;
  sibuk = true;
  try {
    if (f) {
      f.querySelector('.wf-name').textContent = nama; f.querySelector('.wf-sub').textContent = ket;
      f.style.zIndex = 10000; f.classList.remove('out'); f.classList.add('on'); await tunggu(320);
    }
    await isi();
  } catch (e) { console.error(e); }
  if (f) {
    f.classList.add('out'); f.classList.remove('on'); await tunggu(360);
    f.style.zIndex = ''; f.querySelector('.wf-sub').textContent = 'Menyiapkan dunia…';
  }
  sibuk = false;
}
window.bukaBlok = function () {
  if (document.getElementById('blok')) return;
  transisi('Blok Panen', 'Menyiapkan dunia…', async () => { buatBlok(); await tunggu(400); await bingkai(); });
};
/* lepas gambar kebun dari GPU selama Block Blast */
function lepasKebun() {
  renderer.setSize(2, 2, false);
  scene.traverse(o => { if (o.isLight && o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } });
}
/* siapkan lagi di balik loading; tirai baru dibuka setelah gambar stabil */
async function siapkanKebun() {
  const P = window.LFPerf;
  if (P) { P.ratio = P.base; P.shadowN = 2; renderer.setPixelRatio(P.base); }
  resize(); renderer.shadowMap.needsUpdate = true;
  try { if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, camera), tunggu(4000)]); } catch (e) {}
  const mulai = performance.now(); let lalu = mulai, lancar = 0;
  while (lancar < 20 && performance.now() - mulai < 5000) {
    await bingkai(); const kini = performance.now(); lancar = kini - lalu < 50 ? lancar + 1 : 0; lalu = kini;
  }
}
/* Blok Panen tampil di daftar peta, seperti kebun lain */
const _rail = renderLocRail;
renderLocRail = function () {
  _rail();
  const b = document.createElement('button'); b.className = 'loc-btn'; b.id = 'petaBlok';
  b.innerHTML = 'Blok Panen<small>susun balok 8x8</small>';
  b.onclick = () => { ensureAudio(); window.bukaBlok(); };
  document.getElementById('locRail').appendChild(b);
};
renderLocRail();
function buatBlok() {
  if (document.getElementById('blok')) return;
  const N = 8, BENTUK = ['0', '01', '0.1', '012', '0.1.2', '01.1', '01.0', '0.01', '1.01', '01.01', '0123', '0.1.2.3', '012.1', '01.12', '12.01', '012.0.0', '012..', '012.012']
    .map(s => s.split('.').flatMap((b, r) => [...b].map(c => [r, +c]))).filter(b => b.length);
  const WARNA = ['#ff6b5e', '#ffb52e', '#55c95a', '#45a7ff', '#b477ff'], KATA = ['Bagus!', 'Keren!', 'Savage!', 'Maniac!', 'Legendary!', 'Sempurna!'];
  const pic = CROPS.filter(c => !c.grade).slice(0, 5).map(c => iconURL(c.id, null, 0, 'item'));
  /* kebun berhenti total (loop game + gambar latar); hanya pertumbuhan tanaman yang dihitung tiap detik */
  window.KARTU_AKTIF = true; document.body.classList.add('bp-main'); lepasKebun();
  let lalu = Date.now(); const hitung = () => { const kini = Date.now(); updateGrowth((kini - lalu) / 1000); lalu = kini; }, jam = setInterval(hitung, 1000);
  // suara alam dimatikan; hanya musik yang lanjut. updateAudio memulihkannya saat Block Blast ditutup
  if (AU.ctx) {
    const kini = AU.ctx.currentTime;
    [AU.rainG, AU.windG, AU.cricG].forEach(n => { n.gain.cancelScheduledValues(kini); n.gain.setTargetAtTime(0, kini, 0.08); });
    AU.music.gain.setTargetAtTime(0.5, kini, 0.3);
  }
  const musik = setInterval(() => { if (!document.hidden) mainMusik(0.25); }, 250);
  let grid, tangan, skor, runtun, garis = 0, seret = -1, sasar = null, rekor = 0;
  try { rekor = +localStorage.getItem('lf_blok_rekor') || 0; } catch (e) {}
  const el = document.createElement('div'); el.id = 'blok';
  el.innerHTML = `<style>body.bp-main>:not(#blok):not(#worldFade){display:none!important}
  #blok{position:fixed;inset:0;z-index:9999;background:radial-gradient(#3d6b3a,#1b2f1c);color:#fff;display:flex;gap:18px;align-items:center;justify-content:center;font-weight:800;touch-action:none;user-select:none;overflow:hidden}
  #blok .bp-papan{width:min(90vh,56vw);flex:none;box-sizing:border-box;aspect-ratio:1;display:grid;grid-template:repeat(8,1fr)/repeat(8,1fr);gap:3px;padding:6px;border-radius:14px;background:#122214;box-shadow:0 8px 0 #0a150c}
  #blok .bp-s{border-radius:7px;background:#21391f}
  #blok .bp-b{background:var(--p) center/165% no-repeat,var(--w);box-shadow:inset 0 4px 0 rgba(255,255,255,.5),inset 4px 0 0 rgba(255,255,255,.22),inset -4px 0 0 rgba(0,0,0,.18),inset 0 -6px 0 rgba(0,0,0,.34)}
  #blok .bp-hantu{opacity:.85}#blok .bp-tolak{opacity:.35}#blok .bp-akan{filter:brightness(1.5)}
  #blok .bp-sisi{display:flex;flex-direction:column;align-items:center;gap:1.5vh;width:170px;max-height:100%}
  #blok .bp-kartu{display:grid;grid-template:repeat(4,3.8vh)/repeat(4,3.8vh);gap:2px;padding:1.2vh 14px;border-radius:12px;border:2px solid rgba(255,255,255,.15)}
  #blok button{font:inherit;padding:1.5vh 22px;border:0;border-radius:99px;background:#ffd24a;color:#3a2a00}
  #blok .bp-kata{position:absolute;left:0;right:0;top:38%;text-align:center;font-size:46px;color:#ffe55c;text-shadow:0 4px 0 #a3420a;pointer-events:none}
  #blok .bp-3d{position:absolute;left:0;right:0;top:32%;z-index:5;text-align:center;pointer-events:none;font-family:Fredoka,sans-serif;line-height:1.1}
  #blok .bp-3d b{display:block;font-size:min(13vw,19vh);letter-spacing:3px;-webkit-text-stroke:1px #fff}#blok .bp-3d small{display:block;color:#fff;text-shadow:0 2px 0 #000,0 4px 8px #000;font-size:min(5vw,7vh);letter-spacing:6px}
  #blok .bp-serpih{position:fixed;width:10px;height:10px;border-radius:3px;pointer-events:none}
  #blok .bp-kalah{position:absolute;inset:0;background:rgba(0,0,0,.72);display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;font-size:24px}</style>
  <div class="bp-papan"></div><div class="bp-sisi"><div class="bp-nilai"></div><div class="bp-baki"></div><button data-x>Kembali ke kebun</button></div>`;
  document.body.appendChild(el);
  const papan = el.querySelector('.bp-papan'), baki = el.querySelector('.bp-baki');
  const sel = Array.from({ length: N * N }, () => papan.appendChild(document.createElement('div')));
  /* suara lembut: gelombang sinus, awal halus, sedikit gema */
  let ac = null, keluar = null;
  function siap() {   // memakai audio game, tidak membuat mesin suara kedua
    ensureAudio(); ac = AU.ctx;
    if (keluar || !ac) return;
    keluar = ac.createBiquadFilter(); keluar.type = 'lowpass'; keluar.frequency.value = 7000;
    const gema = ac.createDelay(), ulang = ac.createGain(), pelan = ac.createGain();
    gema.delayTime.value = 0.11; ulang.gain.value = 0.25; pelan.gain.value = 0.3;
    keluar.connect(ac.destination); keluar.connect(gema); gema.connect(ulang); ulang.connect(gema); gema.connect(pelan); pelan.connect(ac.destination);
  }
  let bising = null;
  function nada(f, t, d, keras = 0.16, ke) {
    try {
      if (!el.isConnected) return; siap();
      const m = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(f, m); if (ke) o.frequency.exponentialRampToValueAtTime(ke, m + d * 0.6);
      g.gain.setValueAtTime(0.001, m); g.gain.linearRampToValueAtTime(keras, m + 0.006); g.gain.exponentialRampToValueAtTime(0.001, m + d);
      o.connect(g); g.connect(keluar); o.start(m); o.stop(m + d);
    } catch (e) {}
  }
  function derau(t, d, f, keras) {   // serpihan renyah, satu buffer dipakai ulang
    try {
      if (!el.isConnected) return; siap();
      if (!bising || bising.sampleRate !== ac.sampleRate) { bising = ac.createBuffer(1, ac.sampleRate / 2 | 0, ac.sampleRate); const a = bising.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
      const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), m = ac.currentTime + t;
      s.buffer = bising; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = 1.2;
      g.gain.setValueAtTime(keras, m); g.gain.exponentialRampToValueAtTime(0.001, m + d);
      s.connect(fl); fl.connect(g); g.connect(keluar); s.start(m); s.stop(m + d);
    } catch (e) {}
  }
  function pecahSuara(jumlah) {   // "pop" gelembung beruntun + gemerincing kaca + dentum lembut
    nada(150, 0, 0.22, 0.25, 55);
    for (let i = 0; i < Math.min(12, jumlah); i++) { const t = i * 0.028, f = 380 + i * 55 + Math.random() * 60; nada(f, t, 0.09, 0.13, f * 2.3); derau(t, 0.05, 2600 + Math.random() * 1600, 0.12); }
    [1568, 2093, 2637, 3136].forEach((f, i) => nada(f, 0.08 + i * 0.05, 0.45, 0.04));
  }
  const cat = (d, v, cls) => { d.className = cls; if (v >= 0) { d.style.setProperty('--w', WARNA[v]); d.style.setProperty('--p', pic[v] ? `url(${pic[v]})` : 'none'); } };
  const lukis = () => sel.forEach((d, i) => cat(d, grid[i], grid[i] < 0 ? 'bp-s' : 'bp-s bp-b'));
  const muat = (b, r, c) => b.every(([y, x]) => r + y >= 0 && r + y < N && c + x >= 0 && c + x < N && grid[(r + y) * N + c + x] < 0);
  const garisPenuh = (g) => { const h = []; for (let a = 0; a < N; a++) for (const l of [[...Array(N).keys()].map(k => a * N + k), [...Array(N).keys()].map(k => k * N + a)]) if (l.every(i => g[i] >= 0)) h.push(l); return h; };
  function info() {
    el.querySelector('.bp-nilai').innerHTML = `<div style="font-size:7vh;line-height:1.1;text-align:center">${skor}</div><div style="opacity:.7">Rekor ${rekor}</div>`;
    baki.innerHTML = tangan.map((t, i) => `<div class="bp-kartu" data-t="${i}">${t ? t.b.map(([y, x]) => `<i class="bp-b" style="grid-area:${y + 1}/${x + 1};border-radius:5px;--w:${WARNA[t.v]};--p:url(${pic[t.v]})"></i>`).join('') : ''}</div>`).join('');
  }
  // santai: hanya balok yang masih muat, dan cukup sering yang bisa memecahkan baris
  const tempat = b => grid.map((_, i) => [i / N | 0, i % N]).filter(([r, c]) => muat(b, r, c));
  const bisaPecah = b => tempat(b).some(([r, c]) => { const g = grid.slice(); b.forEach(([y, x]) => { g[(r + y) * N + c + x] = 0; }); return garisPenuh(g).length; });
  const pilih = a => a[Math.random() * a.length | 0];
  const isi = () => {
    const cocok = BENTUK.filter(b => tempat(b).length), pecahan = cocok.filter(bisaPecah);
    // balok pertama pasti muat; dua lainnya kadang acak penuh, jadi tetap bisa kalah
    tangan = [0, 1, 2].map(n => ({ b: pilih(pecahan.length && Math.random() < 0.6 ? pecahan : cocok.length && (n === 0 || Math.random() < 0.75) ? cocok : BENTUK), v: Math.random() * pic.length | 0 }));
    // bantuan ringan: kadang beri balok penuntas, jadi papan bisa habis kalau ditaruh di tempat yang tepat
    const tuntas = cocok.filter(b => tempat(b).some(([r, c]) => { const g = grid.slice(); b.forEach(([y, x]) => { g[(r + y) * N + c + x] = 0; }); const kena = new Set(garisPenuh(g).flat()); return kena.size && g.every((v, k) => v < 0 || kena.has(k)); }));
    if (tuntas.length && Math.random() < 0.5) tangan[0].b = pilih(tuntas);
    else if (grid.every(v => v < 0) && Math.random() < 0.12) tangan[0].b = tangan[1].b = BENTUK.find(b => b.length === 4 && b.every(p => p[0] === 0));   // dua balok panjang = satu baris penuh
  };
  function mulai() { grid = Array(N * N).fill(-1); skor = 0; runtun = 0; isi(); lukis(); info(); }
  let pos = null;   // posisi bayangan terakhir
  // balok melayang mengikuti jari (transform saja); papan digambar ulang hanya saat sasaran berubah
  let angkat = null, geo = null;
  function pegang(e) {
    lepas(); sasar = null; lukis();
    const t = tangan[seret], a = sel[0].getBoundingClientRect(), dx = sel[1].getBoundingClientRect().x - a.x, dy = sel[N].getBoundingClientRect().y - a.y;
    const h = Math.max(...t.b.map(p => p[0])) + 1, w = Math.max(...t.b.map(p => p[1])) + 1;
    geo = { x: a.x, y: a.y, dx, dy, w, h, naik: e.pointerType === 'mouse' ? 0 : dy * 1.2 };
    angkat = el.appendChild(document.createElement('div'));
    angkat.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;will-change:transform';
    t.b.forEach(([y, x]) => { const d = angkat.appendChild(document.createElement('div')); cat(d, t.v, 'bp-b'); d.style.cssText += `;position:absolute;border-radius:7px;left:${x * dx}px;top:${y * dy}px;width:${a.width}px;height:${a.height}px`; });
    arah(e);
  }
  function lepas() { if (angkat) angkat.remove(); angkat = null; }
  function arah(e) {
    const t = tangan[seret]; if (!t || !angkat) return;
    const px = e.clientX - geo.w * geo.dx / 2, py = e.clientY - geo.h * geo.dy / 2 - geo.naik;
    angkat.style.transform = `translate3d(${px}px,${py}px,0)`;
    const c = (px - geo.x) / geo.dx, r = (py - geo.y) / geo.dy;
    // magnet lembut ke petak kosong terdekat; sasaran lama dipertahankan agar tidak berkedip
    let baru = null, dekat = 0.95;
    for (const y of [Math.floor(r), Math.ceil(r)]) for (const x of [Math.floor(c), Math.ceil(c)]) {
      const j = Math.hypot(y - r, x - c) - (sasar && sasar[0] === y && sasar[1] === x ? 0.18 : 0);
      if (j < dekat && muat(t.b, y, x)) { dekat = j; baru = [y, x]; }
    }
    if (String(baru) === String(sasar)) return;
    sasar = baru; lukis(); if (!baru) return;
    const coba = grid.slice();
    t.b.forEach(([y, x]) => { const k = (baru[0] + y) * N + baru[1] + x; coba[k] = t.v; cat(sel[k], t.v, 'bp-s bp-b bp-hantu'); });
    garisPenuh(coba).forEach(l => l.forEach(k => sel[k].classList.add('bp-akan')));
  }
  function pecah(k, tunda) {
    const q = sel[k].getBoundingClientRect(), w = WARNA[grid[k]];
    sel[k].animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(0) rotate(90deg)' }], { duration: 320, delay: tunda, fill: 'backwards' });
    for (let n = 0; n < 2; n++) {
      const s = document.createElement('i'); s.className = 'bp-serpih'; s.style.cssText = `left:${q.x + q.width / 2}px;top:${q.y + q.height / 2}px;background:${w}`; el.appendChild(s);
      s.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${rand(-60, 60)}px,${rand(-40, 80)}px) rotate(220deg)`, opacity: 0 }], { duration: 550, delay: tunda + 100, fill: 'both' }).onfinish = () => s.remove();
    }
  }
  function seru(teks) {
    const d = document.createElement('div'); d.className = 'bp-kata'; d.textContent = teks; el.appendChild(d);
    d.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.2)', opacity: 1, offset: 0.3 }, { transform: 'scale(1)', opacity: 1, offset: 0.75 }, { transform: 'translateY(-50px)', opacity: 0 }], 1100).onfinish = () => d.remove();
  }
  function seru3d(teks, i) {   // tipografi 3D: lapisan bayangan jadi tebal huruf, masuk sambil berputar
    el.querySelectorAll('.bp-3d').forEach(x => x.remove());
    const [muka, sisi] = [['#fff06a', '#b8510a'], ['#ff8df0', '#7a1470'], ['#8ffbff', '#0b5c91']][i];
    const d = document.createElement('div'); d.className = 'bp-3d';
    d.style.cssText = `color:${muka};text-shadow:${Array.from({ length: 10 }, (_, k) => `0 ${k + 1}px 0 ${sisi}`).join(',')},0 18px 18px rgba(0,0,0,.55)`;
    d.innerHTML = `<b>${teks}</b><small>PECAH SEMUA</small>`; el.appendChild(d);
    const p = 'perspective(600px) ';
    d.animate([{ transform: p + 'rotateX(85deg) scale(.2)', opacity: 0 }, { transform: p + 'rotateX(-18deg) scale(1.25)', opacity: 1, offset: 0.2 },
      { transform: p + 'rotateX(14deg) rotateY(-14deg) scale(1)', opacity: 1, offset: 0.4 }, { transform: p + 'rotateX(14deg) rotateY(14deg) scale(1.05)', opacity: 1, offset: 0.82 },
      { transform: p + 'translateY(-60px) scale(1.3)', opacity: 0 }], 2200).onfinish = () => d.remove();
  }
  function kilau() {   // dua cincin cahaya dari tengah papan (hanya transform + opacity, ringan)
    const q = papan.getBoundingClientRect();
    ['#ffe55c', '#7ff6ff'].forEach((w, i) => {
      const d = document.createElement('i'); d.className = 'bp-serpih';
      d.style.cssText = `left:${q.x}px;top:${q.y}px;width:${q.width}px;height:${q.height}px;border-radius:50%;border:8px solid ${w};box-sizing:border-box`;
      el.appendChild(d);
      d.animate([{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 750, delay: 150 + i * 180, fill: 'both' }).onfinish = () => d.remove();
    });
  }
  function taruh() {
    const t = tangan[seret], [r, c] = sasar, baru = t.b.map(([y, x]) => (r + y) * N + c + x);
    baru.forEach(k => { grid[k] = t.v; }); tangan[seret] = null; skor += baru.length * 10; lukis();
    baru.forEach(k => sel[k].animate([{ transform: 'translateY(-14px) scale(1.15)' }, { transform: 'scale(1.08,.86)' }, { transform: 'none' }], 220));
    nada(240, 0, 0.12, 0.2, 120); derau(0, 0.035, 1800, 0.08);
    const L = garisPenuh(grid), n = L.length;
    if (n) {
      const kena = [...new Set(L.flat())];
      kena.forEach((k, i) => pecah(k, i * 18)); kena.forEach(k => { grid[k] = -1; });
      const bersih = grid.every(v => v < 0);   // tidak ada balok lain tersisa
      if (bersih) runtun++;
      const b = ((garis + n) / 10 | 0) - (garis / 10 | 0); garis += n;
      skor += n * n * 100 + (bersih ? 1000 * runtun : 0); state.coins += n * n * 100; state.diamonds += b; save();
      setTimeout(lukis, kena.length * 18 + 320);
      if (bersih) { seru3d(['SAVAGE!', 'MANIAC!', 'LEGENDARY!'][Math.min(2, runtun - 1)], Math.min(2, runtun - 1)); kilau(); } else seru('+' + n * n * 100);
      pecahSuara(kena.length);
      if (bersih) [1047, 1319, 1568, 2093].forEach((f, i) => nada(f, 0.4 + i * 0.09, 0.4, 0.09));
    }
    if (tangan.every(x => !x)) isi();
    if (skor > rekor) { rekor = skor; try { localStorage.setItem('lf_blok_rekor', rekor); } catch (e) {} }
    info();
    const bisa = tangan.some(p => p && tempat(p.b).length);
    if (!bisa) setTimeout(() => {
      const d = document.createElement('div'); d.className = 'bp-kalah'; d.innerHTML = `<div>Kalah, ruang habis</div><div>Skor ${skor}</div><button data-u>Main lagi</button>`; el.appendChild(d);
      [392, 311, 233].forEach((f, i) => nada(f, i * 0.18, 0.4, 0.09));
    }, 700);
  }
  el.onclick = e => {
    if (e.target.dataset.x !== undefined) transisi(getLoc().name, 'Menyiapkan dunia…', async () => {
      clearInterval(jam); clearInterval(musik); hitung(); if (keluar) keluar.disconnect(); keluar = null; el.remove();
      window.KARTU_AKTIF = false; document.body.classList.remove('bp-main'); updateHud();
      await siapkanKebun();
    });
    else if (e.target.dataset.u !== undefined) { el.querySelector('.bp-kalah').remove(); mulai(); }
  };
  el.onpointerdown = e => { const d = e.target.closest('[data-t]'); if (!d || !tangan[+d.dataset.t]) return; seret = +d.dataset.t; pos = null; el.setPointerCapture(e.pointerId); d.style.borderColor = '#ffd24a'; nada(660, 0, 0.07, 0.08); pegang(e); };
  el.onpointermove = e => { if (seret >= 0) arah(e); };
  el.onpointerup = el.onpointercancel = e => { if (seret < 0) return; if (e.type === 'pointerup') arah(e); lepas(); if (sasar && e.type === 'pointerup') taruh(); else { lukis(); info(); } seret = -1; sasar = null; };
  mulai();
}
})();
