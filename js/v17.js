/* UPDATE v17: pupuk, hadiah grinding, peluang benih & mutasi, layar rapi */
(function () {
  'use strict';
  /* simpanan lama: samakan persentase tumbuh dengan durasi baru (sekali saja) */
  if (!Simpan.getItem('lfr_dur17')) {
    LOCATIONS.forEach(l => state.plotsByLoc[l.id].forEach(p => { if (p.cropId) { const c = getCrop(p.cropId); p.growth = Math.min(1, p.growth / DUR_LAMA[c.id]) * c.dur; } }));
    Simpan.setItem('lfr_dur17', '1'); save();
  }

  /* benih spesial: peluang jauh lebih besar, panen tanaman lama lebih hoki, maksimal 30 panen pasti dapat */
  Object.assign(GRADES.rahasia, { chance: 0.12 }); Object.assign(GRADES.legend, { chance: 0.05 });
  Object.assign(GRADES.mythic, { chance: 0.02 }); Object.assign(GRADES.dewa, { chance: 0.007 });
  let bonusLama = 1;
  rollSecret = function (L) {
    const e = state.ext || (state.ext = {}), n = (e.pity17 = (+Simpan.getItem('lfr_pity') || 0) + 1);
    const k = (1 + L * 0.25) * (1 + n * 0.04) * bonusLama, r = Math.random();
    const sisa = g => CROPS.filter(c => c.secret && gradeOf(c) === g && !state.secrets.includes(c.id));
    let acc = 0, dapat = null;
    for (const g of ['dewa', 'mythic', 'legend', 'rahasia']) { acc += GRADES[g].chance * k; if (r < acc && sisa(g).length) { dapat = sisa(g); break; } }
    if (!dapat && n >= 30) dapat = ['rahasia', 'legend', 'mythic', 'dewa'].map(sisa).find(a => a.length) || null;
    Simpan.setItem('lfr_pity', dapat ? 0 : n);
    return dapat ? (LAST_FOUND = dapat[Math.floor(Math.random() * dapat.length)].id) : null;
  };
  const _mc = mutChance; mutChance = (a, b, L) => Math.min(0.85, _mc(a, b, L) * 1.6);

  /* hadiah panen: berlian dari panen + bonus tiap 25 panen */
  const _hp = harvestPlot;
  harvestPlot = function (p, i) {
    const c = getCrop(p.cropId), jam = c.dur / 3600, lv = state.level;
    bonusLama = 1 + Math.min(2, jam / 4);
    _hp(p, i);
    bonusLama = 1;
    let d = jam >= 1 ? Math.ceil(jam) + 1 : (Math.random() < 0.5 ? 1 : 0);
    d += (state.level - lv) * 4;
    const n = (+Simpan.getItem('lfr_panen') || 0) + 1; Simpan.setItem('lfr_panen', n);
    if (n % 15 === 0) { state.coins += 750; d += 10; showToast('Bonus rajin: +750 koin, +10 berlian', 'sparkle'); }
    state.diamonds += d; save(); updateHud();
  };

  /* pupuk: potong 35% sisa waktu, sekali per tanaman */
  const biaya = c => Math.max(15, Math.round(c.coin * 0.15));
  function pupuk() {
    let n = 0, total = 0, kurang = false;
    plotsOfLoc().forEach(p => {
      if (!p.unlocked || !p.cropId || p.pupuk) return;
      const c = getCrop(p.cropId); if (p.growth >= c.dur) return;
      const h = biaya(c); if (state.coins < h) { kurang = true; return; }
      state.coins -= h; total += h; p.growth += (c.dur - p.growth) * 0.35; p.pupuk = true; n++;
    });
    if (n) { sfxCoin(); save(); updateHud(); }
    showToast(n ? `Pupuk untuk ${n} tanaman (-${total} koin)` : kurang ? 'Koin belum cukup untuk pupuk' : 'Tidak ada tanaman yang perlu dipupuk');
  }
  const tombol = (id, teks, aksi) => { const b = document.createElement('button'); b.className = 'btn'; b.id = id; b.textContent = teks; b.onclick = aksi; return b; };
  const alat = $('tools') || document.body;
  alat.appendChild(tombol('pupukBtn', 'Beri pupuk', pupuk));
  const rapi = tombol('rapiBtn', '', () => { const r = document.body.classList.toggle('rapi'); Simpan.setItem('lfr_rapi', r ? '1' : '0'); tulis(); });
  const tulis = () => { rapi.textContent = document.body.classList.contains('rapi') ? 'Tampilkan menu' : 'Sembunyikan menu'; };
  document.body.classList.toggle('rapi', Simpan.getItem('lfr_rapi') === '1'); tulis(); document.body.appendChild(rapi);

  /* sisa waktu tanaman: tampil saat petak disentuh */
  const _act = actOnPlot;
  actOnPlot = function (i, tap) {
    const p = plotsOfLoc()[i];
    if (tap && p && p.cropId && p.watered) { const c = getCrop(p.cropId); if (p.growth < c.dur) showToast(`${c.name}: matang ±${fmtT((c.dur - p.growth) / (getLoc().speedMult * 2))}, air habis ${fmtT(p.wet || 0)}`); }
    _act(i, tap);
  };
})();
