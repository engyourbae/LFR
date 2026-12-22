/* ============================ UPDATE: PENCAPAIAN BOBI (4 STAT, MAKS LEVEL 10) ============================
   Kejelian Mata: Bobi mengendus harta karun. Kecepatan: gerak lebih cepat. Refleks: tangkapan ganda + bonus koin.
   Kewaspadaan: pakan lebih lama + Bobi bangun sendiri saat hama muncul. Semua efek 0 di level 0 (perilaku lama tidak berubah). */
const DOGUP = [
  { k: 'eye', name: 'Kejelian Mata', ic: 'sparkle', base: 120 },
  { k: 'spd', name: 'Kecepatan', ic: 'bolt', base: 100 },
  { k: 'ref', name: 'Refleks', ic: 'star', base: 140 },
  { k: 'alr', name: 'Kewaspadaan', ic: 'bug', base: 110 }
];
const DOG_ESS = [0, 0, 0, 0, 1, 1, 2, 2, 3, 4], DOG_DIA = [0, 0, 0, 0, 0, 0, 0, 1, 2, 3];
const dlv = k => state.ext.dog[k] || 0;
const eyeChance = l => l > 0 ? 0.08 + 0.04 * l : 0;
function dogFx(k, l) {
  if (!l) return 'Belum ada efek';
  if (k === 'eye') return `Menemukan harta di tiap titik patroli: ${pct(eyeChance(l))}`;
  if (k === 'spd') return `Gerak Bobi ×${(1 + 0.07 * l).toFixed(2)} lebih cepat`;
  if (k === 'ref') return `Tangkapan ganda ${6 * l}% • bonus +${3 * l} koin per hama`;
  return `Pakan +${6 * l}% lebih lama • bangun siaga ${8 * l}%`;
}
function dogCost(d, l) { return { c: Math.round(d.base * Math.pow(1.55, l) / 10) * 10, e: DOG_ESS[l], d: DOG_DIA[l] }; }
function dogRank(t) { return t >= 40 ? 'Bobi Dewa' : t >= 32 ? 'Anjing Legendaris' : t >= 22 ? 'Pawang Kebun' : t >= 12 ? 'Penjaga Setia' : t >= 4 ? 'Penjaga Muda' : 'Anak Anjing'; }
function renderDogUp() {
  const el = $('dogUp'); if (!el) return;
  const tot = lvlTotalDog();
  let h = `<div class="dup-head"><span>${ic('star', 16)} Peringkat: <b>${dogRank(tot)}</b></span><span>Total Lv <b>${tot}/40</b></span></div><div class="dup-grid">`;
  DOGUP.forEach(d => {
    const l = dlv(d.k), max = l >= 10;
    h += `<div class="dup-card${max ? ' max' : ''}"><div class="dup-t">${ic(d.ic, 22)}<b>${d.name}</b><em>Lv ${l}/10</em></div>` +
      `<div class="pips">${Array.from({ length: 10 }, (_, i) => `<i${i < l ? ' class="on"' : ''}></i>`).join('')}</div><p class="dup-fx">${dogFx(d.k, l)}</p>`;
    if (max) h += '<small class="dup-max">Level maksimal</small>';
    else {
      const c = dogCost(d, l), okC = state.coins >= c.c, okE = state.essence >= c.e, okD = state.diamonds >= c.d, can = okC && okE && okD;
      h += `<p class="dup-nx">Lv ${l + 1}: ${dogFx(d.k, l + 1)}</p><div class="dup-cost"><span class="rw${okC ? '' : ' lack'}">${ic('coin', 13)}${nf(c.c)}</span>` +
        (c.e ? `<span class="rw${okE ? '' : ' lack'}">${ic('flask', 13)}${c.e}</span>` : '') + (c.d ? `<span class="rw${okD ? '' : ' lack'}">${ic('gem', 13)}${c.d}</span>` : '') +
        `</div><button class="btn mini ${can ? 'btn-amber' : ''}" ${can ? '' : 'disabled'} onclick="upgradeDog('${d.k}')">Upgrade</button>`;
    }
    h += '</div>';
  });
  h += '</div>';
  if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; }
}
function upgradeDog(k) {
  ensureAudio(); const d = DOGUP.find(x => x.k === k), l = dlv(k); if (!d || l >= 10) return;
  const c = dogCost(d, l);
  if (state.coins < c.c || state.essence < c.e || state.diamonds < c.d) return showToast('Koin, esens, atau berlian belum cukup untuk upgrade Bobi');
  state.coins -= c.c; state.essence -= c.e; state.diamonds -= c.d; state.ext.dog[k] = l + 1;
  sfxBark(); sfxCoin(); state.dog.jump = 0.45;
  if (l + 1 === 10) showBanner(`${d.name} Bobi Maksimal!`, 'PENCAPAIAN BOBI', '#ffd24a', d.ic); else showToast(`${d.name} Bobi naik ke Lv ${l + 1}!`);
  save(); updateHud(); renderDogUp();
}
(function () {
  const _rdm = renderDogModal; renderDogModal = function () { _rdm(); renderDogUp(); };

  /* Kecepatan + Kejelian Mata: membungkus updateDog */
  const _ud = updateDog;
  updateDog = function (dt, t) {
    const d = state.dog, sl = dlv('spd'), p0 = d.patrol, w0 = d.wait || 0;
    if (sl > 0) { _ud(dt * (1 + 0.07 * sl), t); if (p0 > 0) d.patrol = Math.max(0, p0 - dt); } else _ud(dt, t);   // sisa patroli tetap berkurang normal
    const w1 = d.wait || 0;
    if (d.patrol > 0 && w1 > w0 + 0.4) sniff();                                                                  // baru tiba di titik patroli
  };
  function sniff() {
    const lv = dlv('eye'); if (!lv || Math.random() >= eyeChance(lv)) return;
    const d = state.dog, r = Math.random(); let msg;
    if (lv >= 6 && r < 0.06) { state.diamonds += 1; msg = 'Bobi mengendus sebuah berlian! +1 berlian'; }
    else if (lv >= 3 && r < 0.22) { state.essence += 1; msg = 'Bobi menemukan esens! +1 esens'; }
    else { const c = Math.round(rand(30, 60) * (1 + 0.4 * lv)); state.coins += c; msg = `Bobi menemukan harta karun! +${c} koin`; }
    bump('treasures'); if (d.jump <= 0) d.jump = 0.45; sfxBark(); sfxCoin(); burst(new T.Vector3(d.x, 0.6, d.z), '#ffe27a', 10, 3, 1.2, 8);
    showToast(msg, 'dog'); save(); updateHud();
  }

  /* Refleks: bonus koin + tangkapan ganda */
  let dbl = false; const _cp = catchPest;
  catchPest = function (pest, byDog) {
    _cp(pest, byDog); if (!byDog || dbl) return;
    const lv = dlv('ref'); if (!lv) return;
    state.coins += 3 * lv;
    if (state.pests.length && Math.random() < 0.06 * lv) {
      const d = state.dog; let near = null, best = 1e9;
      state.pests.forEach(p => { const dd = Math.hypot(p.g.position.x - d.x, p.g.position.z - d.z); if (dd < best) { best = dd; near = p; } });
      if (near) { dbl = true; _cp(near, true); dbl = false; showToast('Refleks Bobi! Tangkapan ganda', 'dog'); }
    }
  };

  /* Kewaspadaan: bangun sendiri saat hama muncul + pakan lebih lama */
  const _sp = spawnPest;
  spawnPest = function () {
    const n0 = state.pests.length; _sp(); const lv = dlv('alr');
    if (lv > 0 && state.pests.length > n0 && state.dog.patrol <= 0 && Math.random() < 0.08 * lv) { state.dog.patrol += 6 + lv; sfxBark(); showToast('Bobi waspada, terbangun menjaga kebun!', 'dog'); }
  };
  const _fd = feedDog;
  feedDog = function (secs, cost) { _fd(Math.round(secs * (1 + 0.06 * dlv('alr'))), cost); };
})();
