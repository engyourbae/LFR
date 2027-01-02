/* Blok Panen: seret blok 8x8. Dibuat saat dibuka, dibuang saat ditutup; render 3D dijeda selama main. */
window.bukaBlok = function () {
  if (document.getElementById('blok')) return;
  const N = 8, BENTUK = ['0', '01', '0.1', '012', '0.1.2', '01.1', '01.0', '0.01', '1.01', '01.01', '0123', '0.1.2.3', '012.1', '01.12', '12.01', '012.012.012', '012.0.0', '012..', '012.012']
    .map(s => s.split('.').flatMap((b, r) => [...b].map(c => [r, +c]))).filter(b => b.length);
  const WARNA = ['#ff6b5e', '#ffb52e', '#55c95a', '#45a7ff', '#b477ff'], KATA = ['Bagus!', 'Keren!', 'Savage!', 'Maniac!', 'Legendary!', 'Sempurna!'];
  const pic = CROPS.filter(c => !c.grade).slice(0, 5).map(c => iconURL(c.id, null, 0, 'item'));
  /* kebun berhenti total (loop game + gambar latar); hanya pertumbuhan tanaman yang dihitung tiap detik */
  window.KARTU_AKTIF = true; document.body.classList.add('bp-main');
  let lalu = Date.now(); const hitung = () => { const kini = Date.now(); updateGrowth((kini - lalu) / 1000); lalu = kini; }, jam = setInterval(hitung, 1000);
  let grid, tangan, skor, runtun, garis = 0, seret = -1, sasar = null, rekor = 0;
  try { rekor = +localStorage.getItem('lf_blok_rekor') || 0; } catch (e) {}
  const el = document.createElement('div'); el.id = 'blok';
  el.innerHTML = `<style>body.bp-main>:not(#blok){visibility:hidden!important}body.bp-main>:not(#blok) *{animation-play-state:paused!important;visibility:hidden!important}
  #blok{position:fixed;inset:0;z-index:9999;background:radial-gradient(#3d6b3a,#1b2f1c);color:#fff;display:flex;gap:18px;align-items:center;justify-content:center;font-weight:800;touch-action:none;user-select:none;overflow:hidden}
  #blok .bp-papan{width:min(90vh,56vw);flex:none;box-sizing:border-box;aspect-ratio:1;display:grid;grid-template:repeat(8,1fr)/repeat(8,1fr);gap:3px;padding:6px;border-radius:14px;background:#122214;box-shadow:0 8px 0 #0a150c}
  #blok .bp-s{border-radius:7px;background:#21391f}
  #blok .bp-b{background:var(--p) center/165% no-repeat,var(--w);box-shadow:inset 0 4px 0 rgba(255,255,255,.5),inset 4px 0 0 rgba(255,255,255,.22),inset -4px 0 0 rgba(0,0,0,.18),inset 0 -6px 0 rgba(0,0,0,.34)}
  #blok .bp-hantu{opacity:.85}#blok .bp-tolak{opacity:.35}#blok .bp-akan{filter:brightness(1.5)}
  #blok .bp-sisi{display:flex;flex-direction:column;align-items:center;gap:1.5vh;width:170px;max-height:100%}
  #blok .bp-kartu{display:grid;grid-template:repeat(4,3.8vh)/repeat(4,3.8vh);gap:2px;padding:1.2vh 14px;border-radius:12px;border:2px solid rgba(255,255,255,.15)}
  #blok button{font:inherit;padding:1.5vh 22px;border:0;border-radius:99px;background:#ffd24a;color:#3a2a00}
  #blok .bp-kata{position:absolute;left:0;right:0;top:38%;text-align:center;font-size:46px;color:#ffe55c;text-shadow:0 4px 0 #a3420a;pointer-events:none}
  #blok .bp-serpih{position:fixed;width:10px;height:10px;border-radius:3px;pointer-events:none}
  #blok .bp-kalah{position:absolute;inset:0;background:rgba(0,0,0,.72);display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;font-size:24px}</style>
  <div class="bp-papan"></div><div class="bp-sisi"><div class="bp-nilai"></div><div class="bp-baki"></div><button data-x>Tutup</button></div>`;
  document.body.appendChild(el);
  const papan = el.querySelector('.bp-papan'), baki = el.querySelector('.bp-baki');
  const sel = Array.from({ length: N * N }, () => papan.appendChild(document.createElement('div')));
  /* suara lembut: gelombang sinus, awal halus, sedikit gema */
  let ac = null, keluar = null;
  function siap() {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    if (keluar) return;
    keluar = ac.createBiquadFilter(); keluar.type = 'lowpass'; keluar.frequency.value = 3200;
    const gema = ac.createDelay(), ulang = ac.createGain(), pelan = ac.createGain();
    gema.delayTime.value = 0.11; ulang.gain.value = 0.25; pelan.gain.value = 0.3;
    keluar.connect(ac.destination); keluar.connect(gema); gema.connect(ulang); ulang.connect(gema); gema.connect(pelan); pelan.connect(ac.destination);
  }
  function nada(f, t, d, jenis, ke) {
    try {
      siap();
      const m = ac.currentTime + t;
      [[1, 0.16], [2, 0.035]].forEach(([kali, keras]) => {   // nada dasar + oktaf tipis, seperti marimba
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f * kali, m); if (ke) o.frequency.exponentialRampToValueAtTime(ke * kali, m + d);
        g.gain.setValueAtTime(0.001, m); g.gain.linearRampToValueAtTime(keras, m + 0.015); g.gain.exponentialRampToValueAtTime(0.001, m + d * (kali > 1 ? 0.9 : 1.6));
        o.connect(g); g.connect(keluar); o.start(m); o.stop(m + d * 1.7);
      });
    } catch (e) {}
  }
  function desir() {   // hembusan halus saat pecah
    try {
      siap();
      const n = ac.sampleRate * 0.35 | 0, buf = ac.createBuffer(1, n, ac.sampleRate), data = buf.getChannelData(0);
      for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
      const src = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), m = ac.currentTime;
      src.buffer = buf; fl.type = 'bandpass'; fl.Q.value = 0.8; fl.frequency.setValueAtTime(500, m); fl.frequency.exponentialRampToValueAtTime(2400, m + 0.35);
      g.gain.value = 0.09; src.connect(fl); fl.connect(g); g.connect(keluar); src.start(m);
    } catch (e) {}
  }
  const cat = (d, v, cls) => { d.className = cls; if (v >= 0) { d.style.setProperty('--w', WARNA[v]); d.style.setProperty('--p', pic[v] ? `url(${pic[v]})` : 'none'); } };
  const lukis = () => sel.forEach((d, i) => cat(d, grid[i], grid[i] < 0 ? 'bp-s' : 'bp-s bp-b'));
  const muat = (b, r, c) => b.every(([y, x]) => r + y >= 0 && r + y < N && c + x >= 0 && c + x < N && grid[(r + y) * N + c + x] < 0);
  const garisPenuh = (g) => { const h = []; for (let a = 0; a < N; a++) for (const l of [[...Array(N).keys()].map(k => a * N + k), [...Array(N).keys()].map(k => k * N + a)]) if (l.every(i => g[i] >= 0)) h.push(l); return h; };
  function info() {
    el.querySelector('.bp-nilai').innerHTML = `<div style="font-size:7vh;line-height:1.1;text-align:center">${skor}</div><div style="opacity:.7">Rekor ${rekor}</div>`;
    baki.innerHTML = tangan.map((t, i) => `<div class="bp-kartu" data-t="${i}">${t ? t.b.map(([y, x]) => `<i class="bp-b" style="grid-area:${y + 1}/${x + 1};border-radius:5px;--w:${WARNA[t.v]};--p:url(${pic[t.v]})"></i>`).join('') : ''}</div>`).join('');
  }
  const isi = () => { tangan = [0, 1, 2].map(() => ({ b: BENTUK[Math.random() * BENTUK.length | 0], v: Math.random() * pic.length | 0 })); };
  function mulai() { grid = Array(N * N).fill(-1); skor = 0; runtun = 0; isi(); lukis(); info(); }
  let pos = null;   // posisi bayangan terakhir
  function arah(e) {
    const t = tangan[seret], d = document.elementFromPoint(e.clientX, e.clientY - 35); if (!t || d === papan) return;   // celah antar petak: biarkan
    const i = sel.indexOf(d), h = Math.max(...t.b.map(p => p[0])) + 1, w = Math.max(...t.b.map(p => p[1])) + 1;
    if (i >= 0) pos = [Math.max(0, Math.min(N - h, (i / N | 0) - (h - 1 >> 1))), Math.max(0, Math.min(N - w, i % N - (w - 1 >> 1)))];
    lukis(); sasar = null; if (!pos) return;
    const [r, c] = pos, bisa = i >= 0 && muat(t.b, r, c), coba = grid.slice();
    // tidak bisa ditaruh: balok tetap terlihat, hanya transparan
    t.b.forEach(([y, x]) => { const k = (r + y) * N + c + x; coba[k] = t.v; cat(sel[k], t.v, 'bp-s bp-b ' + (bisa ? 'bp-hantu' : 'bp-tolak')); });
    if (!bisa) return;
    sasar = pos;
    garisPenuh(coba).forEach(l => l.forEach(k => sel[k].classList.add('bp-akan')));
  }
  function pecah(k, tunda) {
    const q = sel[k].getBoundingClientRect(), w = WARNA[grid[k]];
    sel[k].animate([{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: 'scale(1.25)', filter: 'brightness(2.5)' }, { transform: 'scale(0) rotate(90deg)' }], { duration: 320, delay: tunda, fill: 'backwards' });
    for (let n = 0; n < 2; n++) {
      const s = document.createElement('i'); s.className = 'bp-serpih'; s.style.cssText = `left:${q.x + q.width / 2}px;top:${q.y + q.height / 2}px;background:${w}`; el.appendChild(s);
      s.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${rand(-60, 60)}px,${rand(-40, 80)}px) rotate(220deg)`, opacity: 0 }], { duration: 550, delay: tunda + 100, fill: 'both' }).onfinish = () => s.remove();
    }
  }
  function seru(teks) {
    const d = document.createElement('div'); d.className = 'bp-kata'; d.textContent = teks; el.appendChild(d);
    d.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.2)', opacity: 1, offset: 0.3 }, { transform: 'scale(1)', opacity: 1, offset: 0.75 }, { transform: 'translateY(-50px)', opacity: 0 }], 1100).onfinish = () => d.remove();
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
    nada(260, 0, 0.1, 0, 150);
    const L = garisPenuh(grid), n = L.length;
    if (n) {
      const kena = [...new Set(L.flat())];
      kena.forEach((k, i) => pecah(k, i * 18)); kena.forEach(k => { grid[k] = -1; });
      const bersih = grid.every(v => v < 0);   // tidak ada balok lain tersisa
      if (bersih) runtun++;
      const b = ((garis + n) / 5 | 0) - (garis / 5 | 0); garis += n;
      skor += n * n * 100 + (bersih ? 1000 * runtun : 0); state.coins += n * n * 250; state.diamonds += b; save();
      setTimeout(lukis, kena.length * 18 + 320);
      if (bersih) { seru(['Savage!', 'Maniac!', 'Legendary!'][Math.min(2, runtun - 1)] + ' CLEAR!'); kilau(); } else seru('+' + n * n * 100);
      [523, 659, 784, 1047, 1319].slice(0, 1 + Math.min(4, n)).forEach((f, i) => nada(f, i * 0.07, 0.22));
      desir();
      if (bersih) [1047, 1319, 1568, 2093].forEach((f, i) => nada(f, 0.4 + i * 0.09, 0.3));
    }
    if (tangan.every(x => !x)) isi();
    if (skor > rekor) { rekor = skor; try { localStorage.setItem('lf_blok_rekor', rekor); } catch (e) {} }
    info();
    const bisa = tangan.some(p => p && grid.some((_, i) => muat(p.b, i / N | 0, i % N)));
    if (!bisa) setTimeout(() => {
      const d = document.createElement('div'); d.className = 'bp-kalah'; d.innerHTML = `<div>Kalah, ruang habis</div><div>Skor ${skor}</div><button data-u>Main lagi</button>`; el.appendChild(d);
      [392, 311, 233].forEach((f, i) => nada(f, i * 0.18, 0.3));
    }, 700);
  }
  el.onclick = e => {
    if (e.target.dataset.x !== undefined) { clearInterval(jam); hitung(); window.KARTU_AKTIF = false; document.body.classList.remove('bp-main'); if (ac) ac.close(); ac = keluar = null; el.remove(); updateHud(); }
    else if (e.target.dataset.u !== undefined) { el.querySelector('.bp-kalah').remove(); mulai(); }
  };
  el.onpointerdown = e => { const d = e.target.closest('[data-t]'); if (!d || !tangan[+d.dataset.t]) return; seret = +d.dataset.t; pos = null; el.setPointerCapture(e.pointerId); d.style.borderColor = '#ffd24a'; nada(587, 0, 0.07); };
  el.onpointermove = e => { if (seret >= 0) arah(e); };
  el.onpointerup = el.onpointercancel = e => { if (seret < 0) return; if (e.type === 'pointerup') arah(e); if (sasar && e.type === 'pointerup') taruh(); else { lukis(); info(); } seret = -1; sasar = null; };
  mulai();
};
