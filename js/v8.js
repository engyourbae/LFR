/* UPDATE v8: tanaman tetap tumbuh saat aplikasi di latar belakang / ditutup (dihitung dari selisih waktu) */
(function () {
  'use strict';
  const KEY = STORAGE_KEY + '_at';
  let away = false;
  function catchUp() {
    let at = 0; try { at = +Simpan.getItem(KEY) || 0; } catch (_) { }
    const sec = at ? Math.max(0, (Date.now() - at) / 1000) : 0;
    if (!sec) return;
    // simpanan lama belum punya cap waktu per petak: pakai cap waktu umum sekali saja
    LOCATIONS.forEach(loc => state.plotsByLoc[loc.id].forEach(p => { if (p.cropId && !p.at) p.at = Date.now() - sec * 1000; }));
    updateGrowth(0);
  }
  const _save = save;
  save = function () { if (away) return; _save(); try { Simpan.setItem(KEY, Date.now()); } catch (_) { } };
  function leave() { if (!away) { save(); away = true; } }
  function back() { if (away) { away = false; catchUp(); save(); } }
  document.addEventListener('visibilitychange', () => document.hidden ? leave() : back());
  addEventListener('pagehide', leave); addEventListener('pageshow', back);
  catchUp(); save();
})();
/* pemanasan shader petir & percikan saat memuat, supaya sambaran pertama tidak tersendat */
(function () {
  try {
    const g = makeBolt(new T.Vector3(0, 10, 0), new T.Vector3(0, 1, 0));
    const m = new T.Mesh(partGeo, new T.MeshBasicMaterial({ transparent: true }));
    scene.add(g, m); renderer.compile(scene, camera); scene.remove(g, m);
    g.children.forEach(o => { o.geometry.dispose(); boltMats.push(o.material); });
    partPool.push(m);
    const add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide };
    const r = new T.Mesh(new T.RingGeometry(0.9, 1, 8), new T.MeshBasicMaterial(add));
    const cg = new T.CylinderGeometry(1, 1, 1, 6, 1, true); cg.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(cg.attributes.position.count * 3), 3));
    const p = new T.Mesh(cg, new T.MeshBasicMaterial(Object.assign({ vertexColors: true, fog: false }, add)));
    scene.add(r, p); renderer.compile(scene, camera); scene.remove(r, p); window.__keepFx = [r, p];
  } catch (e) { console.warn('prewarm', e); }
})();
/* map lain: 1 lampu titik per map, benda kecil tanpa bayangan; awan digabung jadi 1 benda */
(function () {
  const trim = root => root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.castShadow) return;
    const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
    if (g.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z) < 0.3) o.castShadow = false;
  });
  Object.keys(LFMaps.MAPS).forEach(id => {
    const d = LFMaps.MAPS[id], build = d.build;
    d.build = function (G, H) {
      const api = build.call(this, G, H);
      const ls = []; G.traverse(o => { if (o.isPointLight) ls.push(o); });
      ls.slice(1).forEach(l => l.parent.remove(l));   // cahaya halo tetap menyala
      /* lampu yang tersisa ditaruh di atas tengah kebun (dulu tertinggal di lumbung / kabin di belakang) */
      if (ls[0] && id !== 'kristal') { G.add(ls[0]); ls[0].position.set(0, 4.6, 0.4); ls[0].distance = 18; ls[0].decay = 1.4; }
      trim(G); return api;
    };
  });
  const al = applyLocation;
  applyLocation = function () { al.apply(this, arguments); setTimeout(() => slots.forEach(s => trim(s.g)), 600); };
  slots.forEach(s => trim(s.g));

  const puffs = MC.g.children.slice(), P = [], N = [], C = [];
  puffs.forEach(m => {
    m.updateMatrix(); const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrix);
    const n = g.attributes.position.count, c = g.attributes.color;
    for (let i = 0; i < n; i++) {
      P.push(g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i));
      N.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i));
      C.push(c ? c.getX(i) : 1, c ? c.getY(i) : 1, c ? c.getZ(i) : 1);
    }
    g.dispose(); MC.g.remove(m);
  });
  const geo = new T.BufferGeometry();
  [['position', P], ['normal', N], ['color', C]].forEach(([k, a]) => geo.setAttribute(k, new T.Float32BufferAttribute(a, 3)));
  MC.g.add(new T.Mesh(geo, MC.mat));
})();
