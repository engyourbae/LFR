/* UPDATE v8: tanaman tetap tumbuh saat aplikasi di latar belakang / ditutup (dihitung dari selisih waktu) */
(function () {
  'use strict';
  const KEY = STORAGE_KEY + '_at';
  let away = false;
  function catchUp() {
    let at = 0; try { at = +localStorage.getItem(KEY) || 0; } catch (_) { }
    const sec = at ? Math.max(0, (Date.now() - at) / 1000) : 0;
    if (!sec) return;
    LOCATIONS.forEach(loc => state.plotsByLoc[loc.id].forEach(p => {
      if (p.unlocked && p.cropId) p.growth += sec * loc.speedMult * (p.watered ? 1.65 : 1);
    }));
  }
  const _save = save;
  save = function () { if (away) return; _save(); try { localStorage.setItem(KEY, Date.now()); } catch (_) { } };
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
  } catch (e) { console.warn('prewarm', e); }
})();
