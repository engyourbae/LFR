/* UPDATE v13: MODE RINGAN. Pemandangan diam, kebun/Bobi/hama/hujan/petir tetap bergerak. Bawaan: aktif di HP. */
(function () {
  'use strict';
  let on = coarse;
  try { const v = localStorage.getItem('lfr_ringan'); if (v !== null) on = v === '1'; } catch (_) { }

  const box = document.getElementById('gfxBox'), btn = document.querySelector('[data-fps]');
  if (btn && box) {
    btn.insertAdjacentHTML('afterend', `<button class="btn" data-ringan style="width:100%;margin-top:8px">Mode ringan: ${on ? 'AKTIF' : 'mati'} (ketuk, game dimuat ulang)</button>`);
    box.addEventListener('click', e => {
      if (!e.target.closest('[data-ringan]')) return;
      try { localStorage.setItem('lfr_ringan', on ? '0' : '1'); } catch (_) { }
      save(); location.reload();
    }, true);
  }
  if (!on) return;

  /* air: satu gambar diam bergaris gelombang, tanpa hitungan cahaya */
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), grad = g.createLinearGradient(0, 0, 256, 256); grad.addColorStop(0, '#2f9fc9'); grad.addColorStop(1, '#2179ab');
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(220,245,255,.38)'; g.lineWidth = 1.5; g.lineCap = 'round';
  [[40, 70, 100], [110, 128, 110], [60, 190, 90]].forEach(([x, y, l]) => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 7, x + l, y); g.stroke(); });
  const water = new T.MeshBasicMaterial({ map: canvasTexture(c) });
  function canvasTexture(cv) { const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; }
  scene.traverse(o => { if (o.material === waterMat) o.material = water; });
  ripples.forEach(r => { r.visible = false; });

  /* hiasan kecil (rumput, kerikil, bunga, kunang-kunang, debu cahaya) disembunyikan */
  const own = new Set(); [rain, MC.g].forEach(r => r.traverse(o => own.add(o)));
  function thin(root) {
    root.traverse(o => {
      if (own.has(o)) return;
      if (o.isPoints && !o.material.map) o.visible = false;
      else if (o.isInstancedMesh && o.geometry !== BOX) {
        const geo = o.geometry; if (!geo.boundingSphere) geo.computeBoundingSphere();
        if (geo.boundingSphere.radius < 0.45) o.visible = false;
      }
    });
  }
  thin(scene); fireflies.visible = false;

  /* gerakan hiasan berhenti; lampu & warna malam tetap mengikuti waktu */
  updateWorld = function () {
    const dark = clamp(DAYSTATE.night + env.storm * 0.5 + env.rain * 0.1, 0, 1);
    updateLamps(0, dark);
    water.color.setScalar(1 - dark * 0.7);
    fireflies.visible = false;
  };
  function still(G, api) {
    if (G) { thin(G); G.traverse(o => { if (o.isPoints) o.visible = false; }); }   // salju/tetesan diam di udara tampak aneh
    const u = api && api.update; if (!u || api.still) return;
    let acc = 1; api.still = true;
    api.update = dt => { acc += dt; if (acc < 0.5) return; acc = 0; u(0, 10); };
  }
  Object.keys(LFMaps.MAPS).forEach(id => {
    const d = LFMaps.MAPS[id], build = d.build;
    d.build = function (G, H) { const api = build.call(this, G, H) || {}; still(G, api); return api; };
  });
  const now = LFMaps.active(); if (now) still(now.G, now.api);

  /* bayangan matahari diganti bayangan bulat murah di bawah Bobi */
  const day = updateDay;
  updateDay = function (dt) { day(dt); sun.castShadow = false; moon.castShadow = false; };
  const blob = new T.Mesh(new T.CircleGeometry(0.55, 16).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.28, depthWrite: false }));
  blob.position.y = 0.03 / 1.6; dogM.g.add(blob);
})();
