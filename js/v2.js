/* UPDATE v2: petir berjeda, mutasi saat siap panen, blur menu, render menu bertahap */
(function () {
  'use strict';
  /* 1. Antrean petir: satu sambaran per jeda, tidak pernah serentak */
  const GAP = 1.4;
  let wait = 0, lastZap = -9, clock = 0;
  const _strike = strikeAt;
  strikeAt = function (tg) { lastZap = clock; return _strike(tg); };
  processStrikes = function (dt) {
    clock += dt; wait -= dt;
    for (const s of pendingStrikes) s.t -= dt;
    if (wait > 0 || clock - lastZap < GAP || bolts.length > 1) return;
    while (pendingStrikes.length) {
      const k = pendingStrikes.findIndex(s => s.t <= 0); if (k < 0) return;
      const s = pendingStrikes.splice(k, 1)[0];
      if (s.loc !== state.locId) continue;
      const p = plotsOfLoc()[s.i]; if (!p || !p.cropId) continue;
      if (s.grant) {                      // tanaman siap panen: mutasi baru muncul tepat saat tersambar
        if (p.cropId !== s.cid || p.mutation || p.growth < getCrop(p.cropId).dur) continue;
        p.mutation = s.mut; save();
      }
      const sp = plotPos(s.i, getLoc().plots);
      wait = GAP;
      strikeAt({ x: sp.x, z: sp.z, y: 0.8, slot: s.i, mut: s.mut, sz: s.sz });
      return;
    }
  };
  /* petir badai menunggu bila baru saja ada sambaran */
  const _storm = doLightning;
  doLightning = function () { if (clock - lastZap >= GAP && !pendingStrikes.length) _storm(); };

  /* 2. Tanaman siap panen bisa bermutasi lalu tersambar (dicek jarang, hampir tanpa beban) */
  const CHANCE = { 'Badai Petir': 0.45, 'Hujan': 0.25 };
  function pickMutation() {
    const w = tierWeights(pillarLuck()); let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return MUTATIONS[i].id; }
    return MUTATIONS[0].id;
  }
  setInterval(() => {
    if (document.hidden || document.body.classList.contains('bp-main') || document.body.classList.contains('menu-open') || pendingStrikes.some(s => s.grant)) return;
    if (Math.random() >= (CHANCE[state.weather] || 0.08)) return;
    const plots = plotsOfLoc(), n = getLoc().plots, ripe = [];
    plots.forEach((p, i) => { if (i < n && p.unlocked && p.cropId && !p.mutation && p.growth >= getCrop(p.cropId).dur) ripe.push(i); });
    if (!ripe.length) return;
    const i = ripe[Math.floor(Math.random() * ripe.length)], p = plots[i];
    pendingStrikes.push({ t: 0.3, loc: state.locId, i, cid: p.cropId, mut: pickMutation(), sz: p.sizeTier, grant: true });
  }, 12000);

  /* 3. Latar diburamkan selama menu terbuka (3D sudah berhenti, jadi blur cuma dihitung sekali) */
  const modals = [...document.querySelectorAll('.modal-backdrop')];
  const sync = () => document.body.classList.toggle('menu-open', modals.some(m => m.classList.contains('open')));
  const mo = new MutationObserver(sync);
  modals.forEach(m => mo.observe(m, { attributes: true, attributeFilter: ['class'] }));

  /* 4. Isi menu dipasang bertahap: 8 kartu dulu, sisanya menyusul 4 per langkah */
  function chunk(grid) {
    if (grid.dataset.ck) return; grid.dataset.ck = 1;
    const scroller = grid.closest('.modal');
    if (grid.children.length <= 8 || (scroller && scroller.scrollTop > 40)) return;   // sedang digulir: jangan lompat
    const rest = [...grid.children].slice(8); rest.forEach(el => el.remove());
    (function next() {
      if (!grid.isConnected) return;
      rest.splice(0, 4).forEach(el => grid.appendChild(el));
      if (rest.length) setTimeout(next, 32);
    })();
  }
  modals.forEach(m => new MutationObserver(() => m.querySelectorAll('.bag-list, .collect, [class*="-grid"]').forEach(chunk)).observe(m, { childList: true, subtree: true }));
})();
