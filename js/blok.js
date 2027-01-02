/* Blok Panen: puzzle 8x8. Dibuat saat dibuka, dibuang saat ditutup; render 3D dijeda selama main. */
window.bukaBlok = function () {
  if (document.getElementById('blok')) return;
  const N = 8, BENTUK = ['0', '0,1', '0,8', '0,1,2', '0,8,16', '0,1,8', '0,1,9', '0,8,9', '1,8,9', '0,1,8,9', '0,1,2,3', '0,8,16,24', '0,1,2,9', '0,8,16,17'].map(s => s.split(',').map(Number));
  const pic = CROPS.filter(c => !c.grade).slice(0, 5).map(c => iconURL(c.id, null, 0, 'item'));
  const asli = renderer.render; renderer.render = () => {};
  const grid = Array(N * N).fill(-1); let tangan = [], pilih = 0, garis = 0, koin = 0, berlian = 0, pesan = '';
  const el = document.createElement('div'); el.id = 'blok';
  el.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#2c4a2b;color:#fff;display:flex;gap:16px;align-items:center;justify-content:center;font-weight:700';
  document.body.appendChild(el);
  const sel = (v, s) => `width:${s};height:${s};border-radius:6px;background:${v < 0 ? 'rgba(255,255,255,.12)' : '#fff4d6'} ${v < 0 || !pic[v] ? '' : `url(${pic[v]}) center/85% no-repeat`}`;
  const muat = (b, p) => b.every(o => { const r = (p / N | 0) + (o >> 3), c = p % N + (o & 7); return r < N && c < N && grid[r * N + c] < 0; });
  const isi = () => { tangan = [0, 1, 2].map(() => ({ b: BENTUK[Math.random() * BENTUK.length | 0], v: Math.random() * pic.length | 0 })); pilih = 0; };
  const buntu = () => !tangan.some(t => t && grid.some((_, p) => muat(t.b, p)));
  function gambar() {
    const papan = grid.map((v, p) => `<div data-p="${p}" style="${sel(v, '100%')}"></div>`).join('');
    const kartu = tangan.map((t, i) => `<div data-t="${i}" style="display:grid;grid-template:repeat(4,16px)/repeat(4,16px);gap:2px;padding:8px;border-radius:10px;border:3px solid ${i === pilih ? '#ffd24a' : 'transparent'}">${t ? t.b.map(o => `<i style="grid-area:${(o >> 3) + 1}/${(o & 7) + 1};${sel(t.v, '16px')}"></i>`).join('') : ''}</div>`).join('');
    el.innerHTML = `<div style="width:min(92vh,56vw);aspect-ratio:1;display:grid;grid-template:repeat(8,1fr)/repeat(8,1fr);gap:3px">${papan}</div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:4px"><div>+${koin} koin, +${berlian} berlian</div><div>${pesan || 'Pilih blok, lalu ketuk petak'}</div>${kartu}
      <button data-x style="font:inherit;padding:10px 24px;border:0;border-radius:99px;background:#ffd24a;color:#3a2a00">Tutup</button></div>`;
  }
  el.onclick = e => {
    const d = e.target.closest('[data-p],[data-t],[data-x]'); if (!d) return;
    if (d.dataset.x !== undefined) { renderer.render = asli; el.remove(); save(); updateHud(); return; }
    if (d.dataset.t !== undefined) { if (tangan[+d.dataset.t]) pilih = +d.dataset.t; return gambar(); }
    const t = tangan[pilih], p = +d.dataset.p; if (!t || !muat(t.b, p)) return;
    t.b.forEach(o => { grid[p + (o >> 3) * N + (o & 7)] = t.v; });
    const hapus = new Set(); let baris = 0;
    for (let a = 0; a < N; a++) [Array.from({ length: N }, (_, k) => a * N + k), Array.from({ length: N }, (_, k) => k * N + a)].forEach(l => { if (l.every(i => grid[i] >= 0)) { baris++; l.forEach(i => hapus.add(i)); } });
    hapus.forEach(i => { grid[i] = -1; });
    if (baris) {
      const k = baris * baris * 250, b = ((garis + baris) / 5 | 0) - (garis / 5 | 0);
      garis += baris; koin += k; berlian += b; state.coins += k; state.diamonds += b; save();
    }
    tangan[pilih] = null;
    if (tangan.every(x => !x)) isi(); else pilih = tangan.findIndex(Boolean);
    pesan = buntu() ? 'Papan penuh. Tutup untuk main lagi.' : '';
    gambar();
  };
  isi(); gambar();
};
