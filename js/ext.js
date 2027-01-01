/* ============================ UPDATE: PENYIMPANAN & PENGHITUNG TAMBAHAN ============================
   Dipakai misi + upgrade Bobi. Data disimpan di kunci terpisah, jadi format simpan lama tidak berubah. */
const EXT_KEY = 'lutio_rust_ext_v1';
state.ext = { stats: {}, claimed: {}, notified: {}, dog: { eye: 0, spd: 0, ref: 0, alr: 0 } };
(function () {
  try {
    const raw = Simpan.getItem(EXT_KEY); if (!raw) return;
    const d = JSON.parse(raw);
    if (d.stats && typeof d.stats === 'object') state.ext.stats = d.stats;
    if (d.claimed && typeof d.claimed === 'object') state.ext.claimed = d.claimed;
    if (d.notified && typeof d.notified === 'object') state.ext.notified = d.notified;
    if (d.dog && typeof d.dog === 'object') ['eye', 'spd', 'ref', 'alr'].forEach(k => { const v = d.dog[k]; if (typeof v === 'number') state.ext.dog[k] = clamp(Math.floor(v), 0, 10); });
  } catch (_) {}
})();
function saveExt() { try { Simpan.setItem(EXT_KEY, JSON.stringify(state.ext)); } catch (_) {} }
function bump(key, n) { const s = state.ext.stats; s[key] = (s[key] || 0) + (n == null ? 1 : n); }
const stat = key => state.ext.stats[key] || 0;

/* simpan tambahan ikut setiap save() lama */
(function () { const _save = save; save = function () { _save(); saveExt(); }; })();

/* penghitung aksi pemain (membungkus fungsi lama, perilaku aslinya tetap dijalankan) */
(function () {
  const _plant = plantAt;
  plantAt = function (i, p, sp) { const had = p.cropId; _plant(i, p, sp); if (!had && p.cropId) bump('planted'); };
  const _act = actOnPlot;
  actOnPlot = function (i, isTap) {
    const p = plotsOfLoc()[i], w0 = p && p.watered, c0 = p && p.cropId;
    _act(i, isTap);
    if (p && p.unlocked && c0 && !w0 && p.watered && p.cropId === c0) bump('watered');
  };
  const _harv = harvestPlot;
  harvestPlot = function (p, idx) {
    const cid = p.cropId, mid = p.mutation, sz = p.sizeTier || 0, c0 = state.coins;
    _harv(p, idx);
    if (!cid) return;
    bump('harvested'); bump('crop_' + cid); if (mid) { bump('mutHarv'); bump('mut_' + mid); }
    if (sz >= 1) bump('bigHarv'); if (sz === 2) bump('giantHarv');
    const gain = state.coins - c0; if (gain > 0) bump('earned', gain);
  };
  const _catch = catchPest;
  catchPest = function (pest, byDog) { _catch(pest, byDog); bump('pests'); if (byDog) bump('dogPests'); };
  const _feed = feedDog;
  feedDog = function (secs, cost) { const c0 = state.coins; _feed(secs, cost); if (state.coins < c0) bump('feeds'); };
  const wb = $('btnWaterAll'), wo = wb.onclick;
  wb.onclick = function (e) {
    const cnt = () => plotsOfLoc().filter(p => p.unlocked && p.cropId && !p.watered).length, b = cnt();
    wo.call(this, e); const a = cnt(); if (b > a) bump('watered', b - a);
  };
})();
