/* ============================ UPDATE v1 ============================
   File tambahan (dimuat paling akhir). Kode lama TIDAK diubah: semua lewat pembungkus fungsi (pola yang sama dengan shop.js / maps.js).

   1. RINGAN & TIDAK PANAS (tampilan & grafik tetap sama)
      - Bayangan: matahari & bulan dihitung bergantian sesuai yang menyala (siang tidak lagi menggambar bayangan bulan, malam tidak menggambar bayangan matahari).
      - Lampu: lampu yang belum menyala (siang) dikeluarkan dari hitungan shader, jadi tiap piksel tidak menghitung 7-10 lampu yang gelap.
      - Benda diam (pagar, pohon, rumah, batu, dll) digabung jadi sedikit mesh per bahan: ribuan draw-call turun jadi puluhan. Benda yang bergerak dikenali otomatis dan tidak digabung.
      - HP: saat dibiarkan tanpa sentuhan 5 detik, render turun ke 30 FPS dan naik lagi 60 FPS begitu disentuh.
      - Saat menu (Tas, Pameran, dll) terbuka, 3D berhenti dirender (tertutup menu), waktu game tetap berjalan.
   2. DUNIA TERPISAH: hanya 1 dunia yang ada di scene. Pindah dunia = layar jeda, dunia lama dilepas, dunia baru dibangun, shader dipanaskan, baru dibuka.
   3. TAS / PAMERAN: gambar dimuat malas (hanya yang terlihat), tanpa animasi (lihat css/v1.css).
   4. LADANG: lampu malam tambahan. PANTAI: payung & pohon kelapa tidak lagi menutupi petak.
   5. RNG benih: lebih mudah, ada pity (makin lama tidak dapat, makin besar peluang). */
(function () {
  'use strict';
  window.LF_VERSION = 1;
  const P = window.LFPerf || { cap: 60, ratio: 1, minRatio: 0.75 };
  const noMerge = /[?&]nomerge/.test(location.search);
  const LF1 = window.LF1 = { version: 1, merged: 0, busy: false, dbg: {} };

  /* ====================================================================== 1. LAMPU & BAYANGAN ====================================================================== */
  let mapLights = [], gS = null, gM = null, gLamp = null, gMap = null, frozen = false, modalOpen = false, modalT = 0, framesSince = 0;
  const lampLights = LAMPS.map(l => l.light);
  function setVis(list, v) { for (let i = 0; i < list.length; i++) list[i].visible = v; }
  function gate() {
    const sOn = sun.intensity > 0.01, mOn = moon.intensity > 0.01;
    if (sOn !== gS) { gS = sOn; sun.shadow.autoUpdate = sOn; renderer.shadowMap.needsUpdate = true; }
    if (mOn !== gM) { gM = mOn; moon.shadow.autoUpdate = mOn; renderer.shadowMap.needsUpdate = true; }
    const lamp = lampLights.some(l => l.intensity > 0.01); if (lamp !== gLamp) { gLamp = lamp; setVis(lampLights, lamp); }
    const mp = mapLights.some(l => l.intensity > 0.01); if (mp !== gMap) { gMap = mp; setVis(mapLights, mp); }
  }
  function lightCombos(fn) {   // jalankan fn untuk tiap kombinasi lampu (siang / malam / malam+petir)
        [[0, 0], [1, 1]].forEach(c => { setVis(lampLights, !!c[0]); setVis(mapLights, !!c[1]); fn(); });
    gLamp = gMap = null; gate();
  }
  function precompileSync() { try { lightCombos(() => renderer.compile(scene, camera)); } catch (e) { console.warn('precompile', e); } }
  async function precompileAsync() {
    for (const c of [[0, 0], [1, 1]]) {
      setVis(lampLights, !!c[0]); setVis(mapLights, !!c[1]);
      try { if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, camera), new Promise(r => setTimeout(r, 1800))]); else renderer.compile(scene, camera); } catch (e) { }
    }
    gLamp = gMap = null; gate();
  }

  /* ====================================================================== 2. FPS, MENU, RENDER ====================================================================== */
  let lastAct = performance.now(), guardUntil = 0;
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach(ev => addEventListener(ev, () => { lastAct = performance.now(); }, { capture: true, passive: true }));
  const _render = renderer.render;
  renderer.render = function (s, c) {
    const now = performance.now();
    if (now - modalT > 120) { modalT = now; const mo = !!document.querySelector('.modal-backdrop.open'); if (mo !== modalOpen) { modalOpen = mo; if (!mo) renderer.shadowMap.needsUpdate = true; } }
    const idle = coarse && now - lastAct > 5000;
    const cap = modalOpen ? 10 : idle ? Math.min(20, P.max || 60) : (P.max || 60);
    if (modalOpen || frozen) { P.minRatio = P.ratio; guardUntil = now + 2500; }
    else if (now > guardUntil) P.minRatio = Math.min(P.base, coarse ? 1 : 0.75);   // pengatur resolusi lama jangan salah mengira FPS rendah
    if (P.cap !== cap) P.cap = cap;
    if (frozen || modalOpen) return;
    gate(); framesSince++;
    _render.call(renderer, s, c);
  };

  /* petak di luar jumlah petak dunia ini dilepas dari scene (tidak ikut hitung matriks) */
  (function () {
    const _up = updatePlots;
    updatePlots = function (dt, t) {
      _up(dt, t);
      const n = getLoc().plots;
      for (let i = 0; i < slots.length; i++) { const g = slots[i].g, on = i < n; if (on && !g.parent) scene.add(g); else if (!on && g.parent) g.parent.remove(g); }
    };
  })();

  /* ====================================================================== 3. GABUNG BENDA DIAM ====================================================================== */
  const SAMPLES = [{ t: 2.3, n: 0, w: 0.15, s: 0, r: 0 }, { t: 7.9, n: 1, w: 1, s: 1, r: 1 }, { t: 15.4, n: 0.5, w: 0.5, s: 0.5, r: 0.5 }, { t: 31.7, n: 0.2, w: 0.8, s: 0, r: 0 }];
  const _v = new T.Vector3(), _n = new T.Vector3(), _m4 = new T.Matrix4(), _nm = new T.Matrix3();
  const visChain = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  function mergeStatic(roots, host, sampler) {
    if (noMerge) return 0;
    let made = 0;
    try {
      scene.updateMatrixWorld(true);
      const cands = [];
      roots.forEach(r => r.traverse(o => {
        if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.children.length) return;
        const m = o.material, g = o.geometry;
        if (!m || Array.isArray(m) || !m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) return;
        if (m.transparent || !m.visible || m.alphaTest > 0 || m.wireframe || m.normalMap || m.bumpMap || m.aoMap || m.emissiveMap || m.envMap || m.roughnessMap || m.metalnessMap || m.alphaMap || m.displacementMap) return;
        if (!g || !g.attributes.position || !g.attributes.normal || (m.map && !g.attributes.uv)) return;
        if (g.morphAttributes && Object.keys(g.morphAttributes).length) return;
        if (g.attributes.color && g.attributes.color.itemSize !== 3) return;
        if (o.userData && Object.keys(o.userData).length) return;
        if (o.onBeforeRender !== T.Object3D.prototype.onBeforeRender || !visChain(o)) return;
        cands.push(o);
      }));
      if (cands.length < 2) return 0;
      const snap = () => cands.map(o => { const m = o.material; return o.matrixWorld.elements.join(',') + '|' + visChain(o) + '|' + [m.color.getHex(), m.emissive.getHex(), m.emissiveIntensity, m.opacity, m.roughness, m.metalness].join(','); });
      const base = snap(), dyn = new Set(), dynMat = new Set();
      const sv = { w: env.wind, s: env.storm, r: env.rain, n: DAYSTATE.night, wm: DAYSTATE.warm };
      SAMPLES.forEach(S => {
        env.wind = S.w; env.storm = S.s; env.rain = S.r; DAYSTATE.night = S.n; DAYSTATE.warm = 0;
        try { sampler(S.t); } catch (e) { }
        scene.updateMatrixWorld(true);
        const cur = snap(); cur.forEach((s, i) => { if (s !== base[i]) { dyn.add(i); dynMat.add(cands[i].material); } });
      });
      env.wind = sv.w; env.storm = sv.s; env.rain = sv.r; DAYSTATE.night = sv.n; DAYSTATE.warm = sv.wm;
      scene.updateMatrixWorld(true);
      const groups = new Map();
      cands.forEach((o, i) => {
        if (dyn.has(i) || dynMat.has(o.material)) return;
        const m = o.material, g = o.geometry;
        const key = [m.type, m.roughness, m.metalness, m.emissive.getHex(), m.emissiveIntensity, m.map ? m.map.uuid : '-', m.side, m.flatShading, m.depthWrite, m.depthTest, m.polygonOffset, m.polygonOffsetFactor, o.castShadow, o.receiveShadow, o.renderOrder, o.frustumCulled, o.layers.mask, g.attributes.uv ? 1 : 0].join('|');
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(o);
      });
      const inv = new T.Matrix4().copy(host.matrixWorld).invert();
      groups.forEach(list => {
        if (list.length < 2) return;
        try {
          let nv = 0, ni = 0; const hasUV = !!list[0].geometry.attributes.uv;
          list.forEach(o => { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
          const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), uv = hasUV ? new Float32Array(nv * 2) : null, idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
          let vo = 0, io = 0;
          list.forEach(o => {
            const g = o.geometry, m = o.material, pa = g.attributes.position, na = g.attributes.normal, ca = g.attributes.color, ua = g.attributes.uv, cnt = pa.count;
            _m4.multiplyMatrices(inv, o.matrixWorld); _nm.getNormalMatrix(_m4); const flip = _m4.determinant() < 0;
            for (let i = 0; i < cnt; i++) {
              _v.fromBufferAttribute(pa, i).applyMatrix4(_m4); _n.fromBufferAttribute(na, i).applyMatrix3(_nm).normalize();
              const k = (vo + i) * 3; pos[k] = _v.x; pos[k + 1] = _v.y; pos[k + 2] = _v.z; nor[k] = _n.x; nor[k + 1] = _n.y; nor[k + 2] = _n.z;
              if (ca) { col[k] = ca.getX(i) * m.color.r; col[k + 1] = ca.getY(i) * m.color.g; col[k + 2] = ca.getZ(i) * m.color.b; } else { col[k] = m.color.r; col[k + 1] = m.color.g; col[k + 2] = m.color.b; }
              if (uv) { uv[(vo + i) * 2] = ua.getX(i); uv[(vo + i) * 2 + 1] = ua.getY(i); }
            }
            const c = g.index ? g.index.count : cnt;
            for (let i = 0; i < c; i += 3) {
              const a = g.index ? g.index.getX(i) : i, b = g.index ? g.index.getX(i + 1) : i + 1, d = g.index ? g.index.getX(i + 2) : i + 2;
              idx[io + i] = vo + a; idx[io + i + 1] = vo + (flip ? d : b); idx[io + i + 2] = vo + (flip ? b : d);
            }
            vo += cnt; io += c;
          });
          const geo = new T.BufferGeometry();
          geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
          if (uv) geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
          geo.setIndex(new T.BufferAttribute(idx, 1)); geo.computeBoundingSphere(); geo.computeBoundingBox();
          const first = list[0], mat = first.material.clone(); mat.color.setRGB(1, 1, 1); mat.vertexColors = true; mat.needsUpdate = true;
          const mesh = new T.Mesh(geo, mat);
          mesh.castShadow = first.castShadow; mesh.receiveShadow = first.receiveShadow; mesh.renderOrder = first.renderOrder; mesh.frustumCulled = first.frustumCulled; mesh.layers.mask = first.layers.mask;
          mesh.userData.merged = true; host.add(mesh);
          list.forEach(o => { if (o.parent) o.parent.remove(o); });
          made += list.length;
        } catch (e) { console.warn('merge group', e); }
      });
      LF1.merged += made;
    } catch (e) { console.warn('mergeStatic', e); }
    return made;
  }

  /* ---- dunia dasar (Utama / Kilat / Kaca / Bukit): digabung sekali saat memuat ---- */
  const keep = new Set([house, dogM.g, zz, strikeGlow, rain, fireflies, MC.g, sun.target, moon.target]);
  clouds.forEach(c => keep.add(c)); slots.forEach(s => keep.add(s.g));
  const isBaseObj = o => !o.isLight && !keep.has(o);
  const baseRoots = scene.children.filter(isBaseObj);
  mergeStatic(baseRoots, scene, t => updateWorld(0.016, t));
  mergeStatic([house], house, () => { });
  const baseObjs = scene.children.filter(isBaseObj);
  let detached = false;
  const detachBase = () => { baseObjs.forEach(o => { if (o.parent === scene) scene.remove(o); }); detached = true; };
  const attachBase = () => { baseObjs.forEach(o => { if (!o.parent) scene.add(o); }); detached = false; };
  LF1.baseCount = baseObjs.length;

  /* ====================================================================== 4. DUNIA TERPISAH + JEDA ====================================================================== */
  const fade = document.createElement('div'); fade.id = 'worldFade';
  fade.innerHTML = '<div class="wf-spin"></div><div class="wf-name"></div><div class="wf-sub">Menyiapkan dunia…</div>';
  document.body.appendChild(fade);
  let shown = state.locId, busy = false;
  function afterSwap() {
    const a = LFMaps.active();
    if (a && !detached) detachBase(); else if (!a && detached) attachBase();
    mapLights = []; if (a) a.G.traverse(o => { if (o.isPointLight) mapLights.push(o); });
    gLamp = gMap = null;
  }
  const _loc = applyLocation;
  applyLocation = function () {
    const want = state.locId;
    if (busy) { state.locId = shown; return; }
    if (want === shown) { _loc(); return; }
    busy = LF1.busy = true; frozen = true;
    state.locId = shown;                                   // dunia lama tetap "aktif" sampai layar tertutup
    const def = LOCATIONS.find(l => l.id === want);
    fade.querySelector('.wf-name').textContent = def ? def.name : '';
    fade.classList.remove('out'); fade.classList.add('on');
    setTimeout(() => {
      state.locId = want;
      try { _loc(); afterSwap(); } catch (e) { console.error(e); }
      shown = want; try { renderLocRail(); updateHud(); } catch (e) { }
      precompileAsync().then(() => {
        frozen = false; framesSince = 0; renderer.shadowMap.needsUpdate = true;
        const t0 = performance.now();
        const wait = () => {
          if (framesSince >= 6 && performance.now() - t0 > 380) {
            fade.classList.add('out'); fade.classList.remove('on');
            setTimeout(() => { busy = LF1.busy = false; }, 360);
          } else setTimeout(wait, 40);
        };
        wait();
      });
    }, 300);
  };
  /* ---- dunia peta: digabung saat dibangun ---- */
  function wrapBuild(id, extra) {
    const d = LFMaps.MAPS[id]; if (!d) return; const ob = d.build;
    d.build = function (G, H) {
      const api = ob.call(this, G, H) || {};
      try { if (extra) extra(G, H, api); } catch (e) { console.warn('extra ' + id, e); }
      if (api.update) mergeStatic([G], G, t => api.update(0.016, t));
      return api;
    };
  }

  /* ====================================================================== 5. PANTAI: PETAK TIDAK TERTUTUP ====================================================================== */
  const near = (a, b) => Math.abs(a - b) < 0.002;
  function relocate(G, obs, from, to) {
    const g = G.children.find(c => c.isGroup && near(c.position.x, from[0]) && near(c.position.z, from[1]) && near(c.position.y, 0));
    if (!g) return;
    g.position.x = to[0]; g.position.z = to[1];
    const o = obs.find(q => near(q[0], from[0]) && near(q[1], from[1])); if (o) { o[0] = to[0]; o[1] = to[1]; }
  }
  wrapBuild('pantai', (G, H, api) => {
    const o = api.obstacles;
    relocate(G, o, [-5.3, 4.5], [-8.3, 3.7]);      // payung
    relocate(G, o, [-1.6, 5.0], [8.4, 4.4]);
    relocate(G, o, [2.2, 4.4], [8.1, -0.7]);
    relocate(G, o, [-6.6, 5.1], [-9.7, 5.0]);      // kelapa depan
    relocate(G, o, [-3.7, 5.6], [9.8, 5.6]);
  });

  /* ====================================================================== 6. LADANG: LAMPU MALAM ====================================================================== */
  wrapBuild('ladang', (G, H, api) => {
    const NL = H.lights(), wood = M('#6a4a2b', { map: barkTex, roughness: 0.9 }), dark = M('#2c3035', { roughness: 0.6, metalness: 0.5 });
    const pts = [[-5.2, -4.85], [-1.75, -4.85], [1.75, -4.85], [5.2, -4.85], [-6.55, 0.9], [6.55, 2.1], [-6.5, 5.9], [6.5, 5.6]];
    pts.forEach(([a, b], i) => {
      const g = new T.Group(); g.position.set(a, 0, b); G.add(g);
      g.add(cyl(0.07, 0.1, 2.2, wood, 0, 1.1, 0, 6), box(0.62, 0.07, 0.07, wood, 0.28, 2.15, 0), box(0.3, 0.06, 0.3, dark, 0.56, 1.98, 0));
      const glass = new T.MeshStandardMaterial({ color: '#fff1cf', emissive: '#ffb458', emissiveIntensity: 0, roughness: 0.3 });
      g.add(box(0.22, 0.3, 0.22, glass, 0.56, 1.8, 0), box(0.3, 0.05, 0.3, dark, 0.56, 1.63, 0));
      const halo = H.glow('#ffc27a', 2.6, 0); halo.position.set(0.56, 1.8, 0); g.add(halo);
      const pool = new T.Mesh(new T.PlaneGeometry(6, 6), new T.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }));
      pool.rotation.x = -Math.PI / 2; pool.position.set(0.56, 0.03, 0); pool.renderOrder = 2; g.add(pool);
      NL.add({ halo, mat: glass, fl: 1, ph: i * 1.3 }); NL.add({ halo: pool, fl: 0 });
      api.obstacles.push([a, b, 0.25]);
    });
    [[-3.5, 2.7, -4.3], [3.5, 2.7, -4.3], [0, 2.9, 5.4]].forEach(([x, y, z], i) => {
      const L = new T.PointLight('#ffc27a', 0, 13, 1.7); L.position.set(x, y, z); G.add(L); NL.add({ light: L, base: 20, fl: 0.5, ph: i });
    });
    const ou = api.update; api.update = (dt, t) => { if (ou) ou(dt, t); NL.update(H.dark(), t); };
  });

  /* ====================================================================== 7. TAS / PAMERAN: GAMBAR MALAS ====================================================================== */
  hydrate = function (root) {
    const imgs = Array.from(root.querySelectorAll('img[data-c]')), q = [], pending = [];
    const keyOf = im => [im.dataset.c, im.dataset.m || '-', im.dataset.mode === 'plant' ? 0 : +im.dataset.s, im.dataset.mode].join('|');
    const apply = (im, u) => {
      if (!im.isConnected) return;
      if (u) { im.decoding = 'async'; im.src = u; } else { const f = document.createElement('div'); f.className = 'fallback'; f.style.background = getCrop(im.dataset.c).color; im.replaceWith(f); }
    };
    imgs.forEach(im => { const c = iconCache[keyOf(im)]; if (c !== undefined) apply(im, c); else pending.push(im); });
    if (!pending.length) return;
    let running = false;
    const pump = () => {
      running = false; const t0 = performance.now();
      while (q.length && performance.now() - t0 < 9) {
        const im = q.shift(); if (!im.isConnected || im.dataset.done) continue; im.dataset.done = 1;
        apply(im, iconURL(im.dataset.c, im.dataset.m || null, +im.dataset.s, im.dataset.mode));
      }
      if (q.length) { running = true; setTimeout(pump, 0); }
    };
    const enq = im => { q.push(im); if (!running) { running = true; setTimeout(pump, 0); } };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); enq(e.target); } }), { root: root.closest('.modal') || null, rootMargin: '240px 0px' });
      pending.forEach(im => io.observe(im));
    } else pending.forEach(enq);
  };
  /* siapkan gambar saat game menganggur / layar pindah dunia, supaya menu terbuka instan */
  setInterval(() => {
    if (document.hidden || modalOpen || busy || performance.now() - lastAct < 2500 || typeof iconURL !== 'function') return;
    const todo = [];
    CROPS.filter(isCropOpen).forEach(c => todo.push([c.id, null, 0, 'plant']));
    state.bag.forEach(it => todo.push([it.crop, it.mut || null, it.sz || 0, 'item']));
    for (const [c, m, s, mode] of todo) { if (iconCache[[c, m || '-', mode === 'plant' ? 0 : s, mode].join('|')] === undefined) { iconURL(c, m, s, mode); break; } }
  }, 450);

  /* ====================================================================== 8. RNG BENIH ====================================================================== */
  /* sebelumnya: rahasia 1.5% / legend 0.5% / mythic 0.15% / dewa 0.04% per panen (terlalu seret). Sekarang masih langka, tapi pasti bisa didapat. */
  Object.assign(GRADES.rahasia, { chance: 0.04 }); Object.assign(GRADES.legend, { chance: 0.015 });
  Object.assign(GRADES.mythic, { chance: 0.005 }); Object.assign(GRADES.dewa, { chance: 0.0015 });
  (function () {
    let raw = null; try { raw = JSON.parse(localStorage.getItem(EXT_KEY) || 'null'); } catch (_) { }
    state.ext.pity = raw && typeof raw.pity === 'number' ? raw.pity : 0;
    const _rs = rollSecret;
    rollSecret = function (L) {
      const r = _rs(L), e = state.ext;
      if (r) { e.pity = 0; return r; }
      e.pity = (e.pity || 0) + 1;
      /* pity lembut: lewat 25 panen tanpa temuan, peluang benih Rahasia naik pelan (maks +25%), jadi grinding selalu terasa maju */
      const extra = Math.min(0.25, Math.max(0, e.pity - 25) * 0.008);
      if (extra > 0 && Math.random() < extra) {
        const left = CROPS.filter(c => c.secret && gradeOf(c) === 'rahasia' && !state.secrets.includes(c.id));
        if (left.length) { e.pity = 0; return (LAST_FOUND = left[Math.floor(Math.random() * left.length)].id); }
      }
      return null;
    };
    const _st = renderStage;
    renderStage = function () {
      _st();
      const k = 1 + pillarLuck() * 0.25;
      document.querySelectorAll('#stageBody .odds .orow').forEach(r => {
        const s = r.querySelectorAll('span'); if (s.length >= 3 && /^Benih rahasia/i.test(s[0].textContent)) { s[1].textContent = pct(GRADES.rahasia.chance); s[2].textContent = pct(GRADES.rahasia.chance * k); }
      });
    };
  })();

  /* ====================================================================== MULAI ====================================================================== */
  afterSwap(); gate(); precompileSync();
  LF1.goto = id => { state.locId = id; applyLocation(); };
  LF1.info = () => ({ detached, mapLights: mapLights.length, baseObjs: baseObjs.length, merged: LF1.merged, shown, frozen, modalOpen });
})();
