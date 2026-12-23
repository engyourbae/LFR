/* UPDATE v5: pengaturan grafik. Resolusi hanya berubah sendiri bila pemain memilih Otomatis. */
(function () {
  const P = window.LFPerf || { base: renderer.getPixelRatio(), ratio: renderer.getPixelRatio() };
  const dpr = window.devicePixelRatio || 1, start = P.base;
  const MODES = {
    tinggi: ['Tinggi', 'Paling tajam, lebih boros baterai', Math.min(dpr, 2), 2],
    sedang: ['Sedang', 'Seimbang untuk kebanyakan HP', Math.min(dpr, 1.5), 3],
    rendah: ['Rendah', 'Paling ringan, gambar agak lembut', Math.min(dpr, 1), 4],
    auto: ['Otomatis', 'Resolusi turun sendiri saat game berat', start, 2]
  };
  let mode = 'auto', autoMin = 0.75;
  try { const s = localStorage.getItem('lfr_gfx'); if (MODES[s]) mode = s; } catch (_) { }
  /* selain Otomatis: batas bawah = resolusi pilihan, jadi pengatur lama tidak bisa menurunkannya */
  Object.defineProperty(P, 'minRatio', { get: () => mode === 'auto' ? autoMin : P.ratio, set: v => { if (mode === 'auto') autoMin = v; } });

  const btn = document.createElement('button'), box = document.createElement('div');
  btn.className = 'btn'; btn.id = 'gfxBtn'; btn.textContent = 'Atur grafik';
  box.id = 'gfxBox'; box.hidden = true;
  /* satu baris tombol di kiri atas: tidak ikut terpotong header di layar sempit */
  const tools = document.createElement('div'); tools.id = 'tools';
  const map = $('mapToggle'); if (map) tools.appendChild(map);
  tools.appendChild(btn); document.body.append(tools, box);
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (k === 'm' && map) map.click(); else if (k === 'g') btn.click(); else if (k === 'escape') box.hidden = true; });
  btn.title = 'Atur grafik (G)'; if (map) map.title = 'Sembunyikan atau tampilkan peta (M)';

  try { const f = +localStorage.getItem('lfr_fps'); P.max = [30, 60, 120].includes(f) ? f : (coarse ? 30 : 60); } catch (_) { P.max = coarse ? 30 : 60; }
  function apply(m) {
    mode = m; autoMin = 0.75;
    const r = MODES[m][2];
    P.base = P.ratio = r; P.shadowN = MODES[m][3];
    renderer.setPixelRatio(r); resize(); renderer.shadowMap.needsUpdate = true;
    try { localStorage.setItem('lfr_gfx', m); } catch (_) { }
    box.innerHTML = '<div class="modal"><div class="mh"><h3 class="display">Atur grafik</h3><button class="x" aria-label="Tutup">✕</button></div>' + Object.entries(MODES).map(([k, v]) => `<button data-m="${k}" class="${k === m ? 'on' : ''}" aria-pressed="${k === m}">${v[0]}<small>${v[1]}</small></button>`).join('') + '</div>';
    box.firstChild.insertAdjacentHTML('beforeend', `<button class="btn" data-fps style="width:100%;margin-top:8px">Batas FPS: ${P.max || 60} (ketuk untuk ${P.max === 30 ? 60 : P.max === 60 ? 120 : 30}) · 30 = HP lebih adem</button>`);
  }
  btn.onclick = () => { box.hidden = !box.hidden; };
  box.onclick = e => { if (e.target.closest('[data-fps]')) { P.max = P.max === 30 ? 60 : P.max === 60 ? 120 : 30; try { localStorage.setItem('lfr_fps', P.max); } catch (_) { } apply(mode); return; } if (e.target === box || e.target.closest('.x')) { box.hidden = true; return; } const b = e.target.closest('[data-m]'); if (b) { apply(b.dataset.m); showToast('Grafik: ' + MODES[mode][0], 'sparkle'); box.hidden = true; } };
  document.addEventListener('pointerdown', e => { if (!box.hidden && !box.contains(e.target) && e.target !== btn) box.hidden = true; });
  apply(mode);
})();
