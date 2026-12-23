/* UPDATE v15 (mode ringan): kolam tanpa ikan, awan & hujan hemat, lampu map lewat peta cahaya,
   sinar matahari, rumput berbunga lukisan diam, efek mutasi ringkas */
(function () {
  'use strict';
  let on = coarse;
  try { const v = localStorage.getItem('lfr_ringan'); if (v !== null) on = v === '1'; } catch (_) { }
  if (!on) return;
  window.LFR_RINGAN = true; document.documentElement.classList.add('ringan');
  const white = new T.Color('#ffffff');

  koi.forEach(k => { k.visible = false; });
  clouds.forEach((c, i) => { c.visible = i < 2; c.scale.multiplyScalar(0.65); });
  const uc = updateClouds; updateClouds = function (dt, t) { uc(dt, t); cloudMat.color.lerp(white, 0.4); };
  const ur = updateRain; updateRain = function (dt, t) { ur(dt, t); rainGeo.setDrawRange(0, Math.floor(rainGeo.drawRange.count / 4) * 2); };

  /* lampu map: semua titik cahaya (halo & PointLight) dipanggang ke peta cahaya */
  function collect(G) {
    const list = [], gone = [], p = new T.Vector3(); G.updateMatrixWorld(true);
    G.traverse(o => {
      const halo = o.isSprite && o.material.blending === T.AdditiveBlending && o.material.map === glowTex;
      if (o.isPointLight) gone.push(o);
      if (halo || o.isPointLight) { o.getWorldPosition(p); list.push({ x: p.x, z: p.z, color: (halo ? o.material.color : o.color).clone(), power: 16 }); }
    });
    gone.forEach(l => l.parent.remove(l));
    if (!list.length) list.push({ x: 0, z: 0, color: new T.Color('#9db8ff'), power: 30 });
    G.userData.glow = list;
  }
  Object.keys(LFMaps.MAPS).forEach(id => {
    const d = LFMaps.MAPS[id], build = d.build;
    d.build = function (G, H) { const api = build.call(this, G, H); collect(G); return api; };
  });

  /* rumput berbunga: satu gambar diam */
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const g = cv.getContext('2d');
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 1024, y = Math.random() * 1024;
    g.strokeStyle = i % 2 ? '#4f8a2a' : '#a5cf5c'; g.lineWidth = 3; g.beginPath();
    [-6, 0, 6].forEach(dx => { g.moveTo(x, y); g.lineTo(x + dx, y - 11); }); g.stroke();
    if (i % 3 === 0) { g.fillStyle = ['#ffffff', '#ffe27a', '#ffc4dc'][(i / 3) % 3]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 14 + Math.cos(k * 1.257) * 4, y + Math.sin(k * 1.257) * 4, 3, 0, 7); g.fill(); } g.fillStyle = '#f2a91e'; g.fillRect(x + 12.5, y - 1.5, 3, 3); }
  }
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  const decor = new T.Mesh(new T.PlaneGeometry(44, 44).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: tex, alphaTest: 0.5, roughness: 1 }));
  decor.position.y = 0.006; decor.userData.merged = true; scene.add(decor);   // ikut latar tersimpan

  /* bayangan bulat di bawah tanaman & cahaya mutasi */
  const shGeo = new T.CircleGeometry(0.42, 14).rotateX(-Math.PI / 2), shMat = new T.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.25, depthWrite: false });
  const bp = buildPlant;
  buildPlant = function (c, m, s, icon) {
    const pl = bp(c, m, s, icon);
    if (!icon) { const sh = new T.Mesh(shGeo, shMat); sh.position.y = 0.04; pl.g.add(sh); if (pl.glow) pl.glow.scale.set(2.1, 2.1, 1); }
    return pl;
  };
  slots.forEach(s => { if (s.plant) { s.g.remove(s.plant.g); s.plant = null; } s.key = ''; });

  const sinar = document.createElement('div'); sinar.id = 'sinar'; document.body.appendChild(sinar);
  const gold = new T.Color('#ffd08a'), cream = new T.Color('#fff0d2'), moss = new T.Color('#5f7a35');
  let shown = null, last = '';
  const ud = updateDay;
  updateDay = function (dt) {
    ud(dt);
    const a = LFMaps.active(), G = a ? a.G : null, night = DAYSTATE.night;
    if (G !== shown) { shown = G; if (G && !G.userData.glow) collect(G); LAMP_GLOW.bake(G ? G.userData.glow : LAMP_GLOW.base); }
    decor.visible = !a;
    const terang = Math.max(0, 1 - night * 1.4) * (1 - env.storm);
    sun.color.lerp(gold, 0.4 * terang); hemi.color.lerp(cream, 0.55 * terang); hemi.groundColor.lerp(moss, 0.5 * terang);
    renderer.toneMappingExposure = 1 - 0.14 * terang;
    sun.intensity *= 1 + 0.3 * terang;
    hemi.intensity = Math.max(hemi.intensity, 0.55 + 0.5 * night);   // malam tidak gelap gulita
    const v = (Math.max(0, 1 - night * 1.4) * (1 - env.storm * 0.8)).toFixed(1);   // lapisan sinar + tepi teduh
    if (v !== last) { last = v; sinar.style.opacity = v; }
  };
})();
