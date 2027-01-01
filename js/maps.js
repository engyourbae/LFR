/* ============================ UPDATE: MAP BARU (INTI PENGELOLA) ============================
   File tambahan. Kode lama TIDAK diubah: semua lewat pembungkus fungsi yang sudah ada (pola yang sama dengan shop.js).
   - Hanya 1 map baru yang dirender: dunia dibangun saat masuk dan dibuang (dispose) saat keluar, jadi tetap ringan.
   - Selama berada di map baru, dunia lama (rumput, pagar, pohon, kolam, lampu, panggung) disembunyikan.
   - Setiap map = satu file (map_*.js) yang mendaftar lewat LFMaps.add({...}).
   Koordinat map memakai sistem "layar": a = kanan layar, b = ke arah pemain (makin besar makin ke bawah layar). */
window.LFMaps = (function () {
  const SQ2 = Math.SQRT2;
  const MAPS = {};
  const BASE = [];
  let active = null;
  const ORIG_PATROL = PATROL_SPOTS.map(p => p.slice());
  const ORIG_RIM = rimMat.color.clone(), ORIG_TILE_MAP = grassTileMat.map, ORIG_TILE_COL = grassTileMat.color.clone();
  const toW = (a, b) => ({ x: (a + b) / SQ2, z: (b - a) / SQ2 });
  const toL = (x, z) => ({ a: (x - z) / SQ2, b: (x + z) / SQ2 });
  const activeDef = () => (active ? active.def : null);

  /* ---------- dunia lama yang disembunyikan saat di map baru ---------- */
  (function snapshot() {
    const keep = new Set([house, dogM.g, zz, strikeGlow, rain, fireflies, MC.g, sun.target, moon.target]);
    clouds.forEach(c => keep.add(c)); slots.forEach(s => keep.add(s.g));
    scene.children.forEach(o => { if (!o.isLight && !keep.has(o)) BASE.push(o); });
  })();
  const hideBase = () => BASE.forEach(o => { o.visible = false; });
  const showBase = () => BASE.forEach(o => { if (o !== glassGroup && o !== rodGroup) o.visible = true; });

  /* ---------- pembantu untuk file map ---------- */
  const H = {
    SQ2, toW, toL,
    rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
    inst(geo, mat, n, place, shadow) {
      const im = new T.InstancedMesh(geo, mat, n), d = new T.Object3D();
      for (let i = 0; i < n; i++) { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); place(i, d, im); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.castShadow = !!shadow; im.receiveShadow = true; im.frustumCulled = false; return im;
    },
    glow(color, size, op) {
      const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: op || 0, depthWrite: false, blending: T.AdditiveBlending }));
      s.scale.set(size, size, 1); return s;
    },
    /* cahaya malam: lentera/api/kristal. intensitas mengikuti gelap (malam + badai) */
    lights() {
      const list = [];
      return {
        add(o) { list.push(Object.assign({ ph: Math.random() * 6, halo: null, mat: null, light: null, base: 20, fl: 1, mn: 0 }, o)); return o; },
        update(dark, t, always) {
          list.forEach(l => {
            const on = always ? 1 : smooth(0.18, 0.55, dark), f = 1 + (l.fl || 0) * (Math.sin(t * 9 + l.ph) * 0.08 + Math.sin(t * 23 + l.ph * 2) * 0.05);
            const k = Math.max(l.mn || 0, on);
            if (l.halo) l.halo.material.opacity = k * 0.85 * f;
            if (l.mat) l.mat.emissiveIntensity = k * 2.4 * f;
            if (l.light) l.light.intensity = k * l.base * f;
          });
        }
      };
    },
    /* partikel jatuh (salju / tetes air gua) dalam koordinat lokal */
    precip(o) {
      const n = o.n, pos = new Float32Array(n * 3), seed = [];
      for (let i = 0; i < n; i++) seed.push({ x: rand(-o.w, o.w), z: rand(-o.d0, o.d1), y: rand(0, o.top), s: rand(o.v0, o.v1), ph: rand(0, 6) });
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setDrawRange(0, 0);
      const mat = new T.PointsMaterial({ color: o.color, size: o.size, sizeAttenuation: false, transparent: true, opacity: o.opacity, depthWrite: false, map: glowTex, blending: o.add ? T.AdditiveBlending : T.NormalBlending });
      const pts = new T.Points(geo, mat); pts.frustumCulled = false;
      return {
        obj: pts,
        update(dt, amount, wind, t) {
          const vis = Math.floor(n * clamp(amount, 0, 1)); geo.setDrawRange(0, vis); if (!vis) return;
          for (let i = 0; i < vis; i++) {
            const s = seed[i]; s.y -= s.s * dt; s.x += (wind * o.drift + Math.sin(t * 0.8 + s.ph) * o.sway) * dt;
            if (s.y < 0) { s.y = o.top + rand(0, 1.5); s.x = rand(-o.w, o.w); s.z = rand(-o.d0, o.d1); }
            if (s.x > o.w) s.x = -o.w; else if (s.x < -o.w) s.x = o.w;
            pos[i * 3] = s.x; pos[i * 3 + 1] = s.y; pos[i * 3 + 2] = s.z;
          }
          geo.attributes.position.needsUpdate = true;
        }
      };
    },
    dark() { return clamp(DAYSTATE.night + env.storm * 0.5 + env.rain * 0.1, 0, 1); },
    tex: canvasTex
  };
  const SHARED_TEX = new Set([glowTex, grassTex, soilTex, sandTex, barkTex, plankTex, TEX.drop, TEX.check, TEX.lock, TEX.zz]);
  function disposeTree(root) {
    root.traverse(c => {
      if (c.geometry && c.geometry !== SPH && c.geometry !== BOX && c.geometry !== CYL) c.geometry.dispose();
      const ms = c.material ? (Array.isArray(c.material) ? c.material : [c.material]) : [];
      ms.forEach(m => { ['map', 'emissiveMap', 'alphaMap'].forEach(k => { if (m[k] && !SHARED_TEX.has(m[k])) m[k].dispose(); }); m.dispose(); });
    });
  }

  /* ---------- petak tambahan (map Ladang punya 40 petak): dibuat sekali saat dibutuhkan ---------- */
  function makeSlot(i) {
    const g = new T.Group(); scene.add(g);
    const rim = box(TILE + 0.12, 0.2, TILE + 0.12, rimMat, 0, 0.1, 0);
    const soil = box(TILE - 0.08, 0.08, TILE - 0.08, soilMat.clone(), 0, 0.2, 0);
    const locked = new T.Group();
    locked.add(box(TILE, 0.16, TILE, grassTileMat, 0, 0.08, 0));
    const rk = new T.Mesh(new T.DodecahedronGeometry(0.28, 0), stoneM); rk.position.set(-0.3, 0.26, -0.2); rk.scale.y = 0.7; rk.castShadow = true; locked.add(rk);
    const rk2 = new T.Mesh(new T.DodecahedronGeometry(0.16, 0), stoneM); rk2.position.set(0.4, 0.2, 0.3); locked.add(rk2);
    const root = new T.Mesh(new T.TorusGeometry(0.4, 0.06, 6, 14, 3.6), M('#6b4a2b')); root.rotation.set(Math.PI / 2 - 0.2, 0, i); root.position.y = 0.2; root.castShadow = true; locked.add(root);
    g.add(rim, soil, locked);
    const hit = new T.Mesh(BOX, new T.MeshBasicMaterial({ visible: false })); hit.scale.set(TILE, 1.6, TILE); hit.position.y = 0.8; hit.userData.slot = i; g.add(hit); hitMeshes.push(hit);
    const icon = makeSprite(TEX.drop, 0.5); icon.position.set(0, 2.0, 0); icon.visible = false; g.add(icon);
    const lockIcon = makeSprite(TEX.lock, 0.55); lockIcon.position.set(0, 0.8, 0); g.add(lockIcon);
    const cost = makeSprite(TEX.lock, 0.75); cost.position.set(0, 0.9, 0); cost.visible = false; g.add(cost);
    g.visible = false;
    slots.push({ g, rim, soil, locked, hit, icon, lockIcon, cost, plant: null, key: '', costTex: null, costVal: -1 });
  }
  function applySlotLayout(def) {
    slots.forEach((s, i) => {
      const on = i < def.plots, p = on ? plotPos(i, def.plots) : null;
      s.g.scale.setScalar(on ? (def.plotScale || 1) : 1);
      s.g.rotation.y = on ? (def.plotRot ? def.plotRot(i, p) : Math.PI / 4) : 0;
      s.key = '';
    });
  }
  function resetSlotLayout() { slots.forEach(s => { s.g.scale.setScalar(1); s.g.rotation.y = 0; s.key = ''; }); }

  /* ---------- masuk / keluar map ---------- */
  function enterMap(def) {
    const G = new T.Group(); G.rotation.y = Math.PI / 4; scene.add(G);
    const api = def.build(G, H) || {};
    active = { def, G, api, err: 0 };
    hideBase();
    while (slots.length < def.plots) makeSlot(slots.length);
    applySlotLayout(def);
    const tl = api.tile || {};
    rimMat.color.set(tl.rim || '#3d281a'); grassTileMat.map = tl.map || null; grassTileMat.color.set(tl.color || '#b9cf8e'); grassTileMat.needsUpdate = true;
    PATROL_SPOTS.length = 0; (api.patrol || []).forEach(p => { const w = toW(p[0], p[1]); PATROL_SPOTS.push([w.x, w.z]); });
    state.dog.spot = 0; state.dog.path = null; state.dog.x = dogRest.x; state.dog.z = dogRest.z; state.dog.wait = 0;
    const fx = $('mapFx'); if (fx) fx.className = def.fx || '';
    navDirty = true;
  }
  function leaveMap() {
    const a = active; if (!a) return; active = null;
    try { if (a.api.dispose) a.api.dispose(); } catch (e) {}
    scene.remove(a.G); disposeTree(a.G);
    showBase(); resetSlotLayout();
    rimMat.color.copy(ORIG_RIM); grassTileMat.map = ORIG_TILE_MAP; grassTileMat.color.copy(ORIG_TILE_COL); grassTileMat.needsUpdate = true;
    PATROL_SPOTS.length = 0; ORIG_PATROL.forEach(p => PATROL_SPOTS.push(p.slice()));
    state.dog.spot = 0; state.dog.path = null; state.dog.x = dogRest.x; state.dog.z = dogRest.z; state.dog.wait = 0;
    rain.visible = true; const fx = $('mapFx'); if (fx) fx.className = '';
    expBase = 1; navDirty = true;
  }

  /* ---------- pembungkus fungsi lama ---------- */
  (function () {
    const _al = applyLocation;
    applyLocation = function () {
      _al();
      const def = MAPS[getLoc().id] || null;
      if (active && active.def !== def) leaveMap();
      if (def && !active) enterMap(def);
    };

    const _pp = plotPos;
    plotPos = function (i, n) { if (active) { const p = active.def.plotLocal(i, n), w = toW(p[0], p[1]); return { x: w.x, z: w.z }; } return _pp(i, n); };

    const _gy = groundY;
    groundY = function (x, z) {
      if (!active) return _gy(x, z);
      const d = active.def, n = d.plots, pl = plotsOfLoc(), hs = TILE * 0.5 * (d.plotScale || 1) + 0.04;
      for (let i = 0; i < n; i++) { const q = plotPos(i, n); if (Math.abs(x - q.x) < hs + 0.3 && Math.abs(z - q.z) < hs + 0.3) return pl[i].unlocked ? 0.22 * (d.plotScale || 1) : 0.16 * (d.plotScale || 1); }
      return 0;
    };

    const _bn = buildNav;
    buildNav = function () {
      if (!active) { NAV.x0 = -9; NAV.z0 = -9; NAV.x1 = 15; NAV.z1 = 13; return _bn(); }
      const N = NAV, d = active.def, sc = d.plotScale || 1; N.W = Math.ceil((N.x1 - N.x0) / N.c); N.H = Math.ceil((N.z1 - N.z0) / N.c);
      const C = [[HOUSE.x, HOUSE.z, 1.45]];
      (active.api.obstacles || []).forEach(o => { const w = toW(o[0], o[1]); C.push([w.x, w.z, o[2]]); });
      { const np = d.plots, pl = plotsOfLoc(); for (let i = 0; i < np; i++) { const q = plotPos(i, np); if (!pl[i].unlocked) C.push([q.x, q.z, 0.55 * sc]); else if (pl[i].cropId) C.push([q.x, q.z, 0.45 * sc]); } }
      N.circles = C; N.rects = []; N.g = new Uint8Array(N.W * N.H);
      for (let j = 0; j < N.H; j++) for (let i = 0; i < N.W; i++) N.g[j * N.W + i] = navHit(N.x0 + (i + 0.5) * N.c, N.z0 + (j + 0.5) * N.c, N.R) ? 1 : 0;
    };

    const _uw = updateWorld;
    updateWorld = function (dt, t) {
      _uw(dt, t);
      if (!active) return;
      try { if (active.api.update) active.api.update(dt, t); } catch (e) { if (!active.err++) console.error(e); }
    };

    const _ud = updateDay;
    updateDay = function (dt) {
      _ud(dt);
      if (!active) return;
      try { if (active.api.atmos) active.api.atmos(dt); } catch (e) { if (!active.err++) console.error(e); }
    };

    const _ut = updateTint;
    updateTint = function (dt) {
      _ut(dt);
      if (active && active.api.tint) { try { active.api.tint($('tint')); } catch (e) {} }
    };

    const _uc = updateClouds;
    updateClouds = function (dt, t) { _uc(dt, t); if (active && active.def.noClouds) clouds.forEach(c => { c.visible = false; }); };

    const _ur = updateRain;
    updateRain = function (dt) { if (active && active.def.noRain) { rain.visible = false; return; } rain.visible = true; _ur(dt); };

    const _uf = updateFireflies;
    updateFireflies = function (dt, t) { if (active && active.def.noFireflies) { fireflies.visible = false; return; } _uf(dt, t); };

    const _mc = mutChance;
    mutChance = function (locId, weather, L) {
      const v = _mc(locId, weather, L), d = MAPS[locId];
      return d && d.mutMult ? clamp(v * d.mutMult, 0, 0.7) : v;
    };

    const _dl = doLightning;
    doLightning = function () {
      if (!active) return _dl();
      const d = active.def, plots = plotsOfLoc(), cand = [];
      plots.forEach((p, i) => { if (i < d.plots && p.unlocked && p.cropId && (p.mutation || p.sizeTier > 0)) cand.push(i); });
      if (cand.length && Math.random() < 0.8) {
        const i = cand[Math.floor(Math.random() * cand.length)], p = plots[i], sp = plotPos(i, d.plots);
        strikeAt({ x: sp.x, z: sp.z, y: 0.8, slot: i, mut: p.mutation, sz: p.sizeTier });
        p.growth += getCrop(p.cropId).dur * 0.04; return;
      }
      const pts = active.api.strike || [[0, -6]], q = pts[Math.floor(Math.random() * pts.length)], w = toW(q[0] + rand(-0.6, 0.6), q[1] + rand(-0.6, 0.6));
      strikeAt({ x: w.x, z: w.z, y: 0.1, mut: null, sz: 0 });
    };

    /* tombol lokasi: banyak lokasi → 2 kolom */
    const _rl = renderLocRail;
    renderLocRail = function () { _rl(); const r = $('locRail'); if (r) r.classList.toggle('many', LOCATIONS.length > 5); };
  })();

  /* ---------- pendaftaran map ---------- */
  function add(def) {
    MAPS[def.id] = def;
    LOCATIONS.push({ id: def.id, name: def.name, sub: def.sub, unlockCost: def.unlockCost, speedMult: def.speedMult, coinMult: def.coinMult, plots: def.plots, tint: '#ffffff' });
    state.plotsByLoc[def.id] = Array.from({ length: def.plots }, (_, i) => ({ unlocked: def.allOpen ? true : i < 4, cropId: null, growth: 0, watered: false, mutation: null, sizeTier: 0 }));
    try {   // pulihkan simpanan petak map ini (kode lama hanya memulihkan map yang sudah ada saat load)
      const raw = Simpan.getItem(STORAGE_KEY), d = raw && JSON.parse(raw), sv = d && d.plotsByLoc && d.plotsByLoc[def.id];
      if (Array.isArray(sv) && sv.length === def.plots) {
        state.plotsByLoc[def.id] = sv.map(p => ({
          unlocked: !!p.unlocked || !!def.allOpen, cropId: CROPS.some(c => c.id === p.cropId) ? p.cropId : null, growth: +p.growth || 0, watered: !!p.watered, wet: +p.wet || 0, pupuk: !!p.pupuk, at: +p.at || 0,
          mutation: MUTATIONS.some(m => m.id === p.mutation) ? p.mutation : null, sizeTier: clamp(Math.floor(+p.sizeTier || 0), 0, 2)
        }));
      }
    } catch (_) {}
    renderLocRail();
  }

  /* lapisan efek layar per map (aurora, vinyet gua, dll). Gaya ada di css/maps.css */
  (function () { const el = document.createElement('div'); el.id = 'mapFx'; document.body.insertBefore(el, document.getElementById('flash')); })();

  return { MAPS, add, H, active: () => active, def: activeDef, toW, toL };
})();
