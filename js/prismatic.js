/* ============================ UPDATE: PETIR PRISMATIC LEBIH MENCEKAM & WARNA-WARNI ============================
   File tambahan. Kode petir lama tidak diubah; fungsi lama hanya dibungkus.
   Berlaku untuk mutasi berpelangi (Prismatik tier 7 = versi sedang, Prismatic tier 8 = versi penuh).
   Urutan: awan menggelap + dunia meredup + getaran + dengung rendah + cincin energi menyempit (±1 detik)
           → sambaran 7 kanal warna berpilin sekaligus + cabang berwarna + sambaran susulan + gelombang kejut
           + kilat pelangi layar + guncangan kamera + gemuruh ganda → langit pulih perlahan. */
(function () {
  const V3 = T.Vector3, CAM0 = camera.position.clone();
  const PR = { q: [], cur: null, t: 0, D: 1, I: 1, fired: false, fx: [], shake: 0, dim: 0, cloud: false, recent: {}, ev: [], err: 0, nextSpark: 0, nextRing: 0, bus: null };
  const hexHue = (h, l) => '#' + new T.Color().setHSL(((h % 1) + 1) % 1, 1, l == null ? 0.6 : l).getHexString();

  /* ---------- lapisan layar ---------- */
  const dread = document.createElement('div'); dread.id = 'prDread';
  const flashP = document.createElement('div'); flashP.id = 'prFlash';
  document.body.appendChild(dread); document.body.appendChild(flashP);

  /* ---------- pal + bolt ---------- */
  const _boltPal = boltPal;
  boltPal = function (mutId, sz) { const p = _boltPal(mutId, sz), m = getMut(mutId); if (m) p.tier = m.tier; return p; };

  function tube(grp, arr, r, color, op, hue) {
    const geo = new T.TubeGeometry(new T.CatmullRomCurve3(arr, false, 'catmullrom', 0.1), arr.length * 3, r, 5, false);
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    m.renderOrder = 8; if (hue != null) m.userData.hue = hue; grp.add(m);
  }
  /* gabungkan batang dengan kecerahan + kelompok warna sama: ratusan draw call jadi belasan */
  function pack(grp) {
    const set = new Map();
    grp.children.slice().forEach(m => { const h = m.userData.hue, k = m.geometry.parameters.radius + '|' + m.material.opacity + '|' + (h == null ? m.material.color.getHex() : Math.floor(h * 6)); (set.get(k) || set.set(k, []).get(k)).push(m); });
    set.forEach(list => {
      if (list.length < 2) return;
      const radius = list[0].geometry.parameters.radius, parts = list.map(m => m.geometry.toNonIndexed()), pos = new Float32Array(parts.reduce((n, g) => n + g.attributes.position.array.length, 0));
      let o = 0; parts.forEach(g => { pos.set(g.attributes.position.array, o); o += g.attributes.position.array.length; g.dispose(); });
      list.forEach((m, i) => { m.geometry.dispose(); if (i) { m.material.dispose(); grp.remove(m); } });
      list[0].geometry = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)); list[0].geometry.parameters = { radius };
    });
    return grp;
  }
  function mainPath(from, to, seg, amp) {
    const pts = [from.clone()];
    for (let i = 1; i < seg; i++) { const t = i / seg, p = from.clone().lerp(to, t), j = Math.pow(1 - t, 1.2) * amp + 0.05; p.x += rand(-j, j) * 0.8; p.z += rand(-j, j) * 0.8; pts.push(p); }
    pts.push(to.clone()); return pts;
  }
  function makePrismBolt(from, to, I, lite) {
    const grp = new T.Group(), pts = mainPath(from, to, 15, 1.25);
    tube(grp, pts, 0.07, '#ffffff', 1); tube(grp, pts, 0.2, '#ffffff', 0.5);
    tube(grp, pts, 0.85 * I, '#ff6bd6', 0.09, 0.5);
    const CH = 7;
    for (let k = 0; k < CH; k++) {                       // 7 kanal, tiap kanal 1 warna, berpilin lalu menyatu di titik sambar
      const arr = pts.map((p, i) => {
        const t = i / (pts.length - 1), br = Math.sin(t * 11 + k * 0.9) * 0.36 * I * Math.pow(1 - t, 0.7), q = p.clone();
        q.x += Math.cos(k * 0.9 + t * 3) * br; q.z += Math.sin(k * 0.9 + t * 3) * br; return q;
      });
      tube(grp, arr, 0.05, hexHue(k / CH), 1, k / CH); tube(grp, arr, 0.2, hexHue(k / CH), 0.34, k / CH);
    }
    const nF = lite ? 2 : Math.round(4 + 8 * I);   // sambaran susulan memakai cabang sedikit
    for (let b = 0; b < nF; b++) {                        // cabang berwarna + anak cabang
      const si = 2 + Math.floor(Math.random() * 10), st = pts[si], hue = Math.random();
      const grow = (start, dir, steps, depth) => {
        const br = [start.clone()];
        for (let k = 1; k <= steps; k++) { const q = br[k - 1].clone(); q.x += dir.x * 0.55 + rand(-0.35, 0.35); q.y += dir.y * 0.6 - rand(0.15, 0.4); q.z += dir.z * 0.55 + rand(-0.35, 0.35); br.push(q); }
        tube(grp, br, 0.028, '#ffffff', 0.95); tube(grp, br, 0.12, hexHue(hue), 0.5, hue);
        if (depth < 1 && steps > 3 && Math.random() < 0.7) grow(br[2], new V3(rand(-1, 1), dir.y, rand(-1, 1)), 3, depth + 1);
      };
      grow(st, new V3(rand(-1, 1), -rand(0.35, 0.9), rand(-1, 1)), 4 + Math.floor(Math.random() * 3), 0);
    }
    return pack(grp);
  }
  function groundArcs(x, z, I) {                          // petir merayap di tanah ke segala arah
    const grp = new T.Group(), n = Math.round(6 + 4 * I);
    for (let a = 0; a < n; a++) {
      const ang = a / n * 6.283 + rand(-0.2, 0.2), len = rand(2.0, 4.2) * (0.7 + 0.3 * I), arr = [new V3(x, 0.1, z)];
      for (let k = 1; k <= 8; k++) { const d = len * k / 8; arr.push(new V3(x + Math.cos(ang) * d + rand(-0.22, 0.22), 0.08 + rand(0, 0.08), z + Math.sin(ang) * d + rand(-0.22, 0.22))); }
      tube(grp, arr, 0.035, '#ffffff', 0.95); tube(grp, arr, 0.14, hexHue(a / n), 0.55, a / n);
    }
    return pack(grp);
  }
  const _makeBolt = makeBolt;
  makeBolt = function (from, to, pal) { if (pal && pal.rainbow && PR.main) { const g = PR.main; PR.main = null; return g; } return pal && pal.rainbow ? makePrismBolt(from, to, pal.tier >= 8 ? 1 : 0.72) : _makeBolt(from, to, pal); };

  /* ---------- suara ---------- */
  function bus() { if (!AU.ctx) return null; if (!PR.bus) { PR.bus = AU.ctx.createGain(); PR.bus.connect(AU.ctx.destination); } PR.bus.gain.value = state.bgmOn ? 1 : 0; return PR.bus; }
  function osc(b, type, f0, f1, t0, dur, g0, g1) {
    const c = AU.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(g0, t0 + Math.min(0.03, dur * 0.2)); g.gain.exponentialRampToValueAtTime(Math.max(0.0001, g1), t0 + dur); o.connect(g); g.connect(b); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function sfxDread(D) {
    const b = bus(); if (!b) return; const c = AU.ctx, t0 = c.currentTime;
    if (AU.master) AU.master.gain.setTargetAtTime(state.bgmOn ? 0.28 : 0, t0, 0.25);
    osc(b, 'sine', 34, 80, t0, D, 0.5, 0.05);
    [110, 116.5, 164.8].forEach(f => {
      const q = c.createOscillator(), g = c.createGain(), lp = flt('lowpass', 420); q.type = 'sawtooth'; q.frequency.setValueAtTime(f, t0); q.frequency.linearRampToValueAtTime(f * 1.35, t0 + D);
      g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.09, t0 + D * 0.85); g.gain.linearRampToValueAtTime(0.0001, t0 + D + 0.05); q.connect(lp); lp.connect(g); g.connect(b); q.start(t0); q.stop(t0 + D + 0.1);
    });
    [0.32, 0.5, 0.66, 0.8, 0.92].forEach(f => osc(b, 'sine', 70, 30, t0 + D * f, 0.2, 0.55, 0.0001));
    const s = c.createBufferSource(), bp = flt('bandpass', 160, 0.8), ng = c.createGain(); s.buffer = AU.noise; s.loop = true;
    bp.frequency.setValueAtTime(160, t0); bp.frequency.exponentialRampToValueAtTime(2400, t0 + D);
    ng.gain.setValueAtTime(0.0001, t0); ng.gain.linearRampToValueAtTime(0.3, t0 + D * 0.95); ng.gain.linearRampToValueAtTime(0.0001, t0 + D + 0.04);
    s.connect(bp); bp.connect(ng); ng.connect(b); s.start(t0, Math.random() * 2, D + 0.2);
  }
  function sfxBoom(I) {
    const b = bus(); if (!b) return; const t0 = AU.ctx.currentTime;
    noiseBurst(t0, 0.22, 'highpass', 1800, 0.7, 0.7 * I); noiseBurst(t0, 0.9, 'bandpass', 2600, 0.7, 0.3 * I, 300);
    osc(b, 'sine', 90, 22, t0, 1.8, 1.0 * I, 0.001); osc(b, 'sawtooth', 3000, 90, t0, 0.5, 0.25 * I, 0.001);
    [2349, 1976, 1568, 1318, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.55, 'triangle', 0.05 * I, b), 60 + i * 55));
    sfxThunder(0.02, 0.05); setTimeout(() => sfxThunder(0.1, 0.1), 260);
  }

  /* ---------- efek tambahan ---------- */
  function addFx(mesh, life, upd) { scene.add(mesh); PR.fx.push({ m: mesh, t: 0, life, upd }); }
  function ring(x, z, hue, expand, I) {
    const m = new T.Mesh(new T.RingGeometry(0.9, 1, 44), new T.MeshBasicMaterial({ color: hexHue(hue), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.12, z);
    addFx(m, expand ? 0.75 : 0.85, (k, o) => {
      const s = expand ? 0.25 + k * 6.5 * I : 3.6 * (1 - k) + 0.25; o.scale.set(s, s, 1);
      o.material.opacity = expand ? (1 - k) * 0.9 : Math.min(1, k * 1.6) * 0.85; o.material.color.set(hexHue(hue + k * 0.8));
    });
  }
  function pillar(x, z, I) {
    const g = new T.CylinderGeometry(0.5, 1.0, 11, 18, 1, true), p = g.attributes.position, cols = [];
    for (let i = 0; i < p.count; i++) { const c = new T.Color().setHSL(((p.getY(i) + 5.5) / 11 * 1.4) % 1, 1, 0.6); cols.push(c.r, c.g, c.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
    m.position.set(x, 5.5, z); addFx(m, 0.55, (k, o) => { o.material.opacity = Math.pow(1 - k, 1.5) * 0.55 * I; o.scale.set(1 + k * 0.9, 1, 1 + k * 0.9); o.rotation.y += 0.2; });
  }
  function fxUpdate(dt) {
    for (let i = PR.fx.length - 1; i >= 0; i--) {
      const f = PR.fx[i]; f.t += dt; const k = f.t / f.life;
      if (k >= 1) { scene.remove(f.m); f.m.geometry.dispose(); f.m.material.dispose(); PR.fx.splice(i, 1); continue; }
      f.upd(k, f.m);
    }
  }
  function rainbowBurst(x, z, n) {
    for (let k = 0; k < 7; k++) burst(new V3(x, 0.5, z), hexHue(k / 7), n, 4.2, 2.4, 9);
  }
  function restrike(tg, pal, I) {
    const from = new V3(tg.x + rand(-0.7, 0.7), tg.fy != null ? tg.fy : 10.5, tg.z + rand(-0.7, 0.7)), to = new V3(tg.x, tg.y != null ? tg.y : 0.8, tg.z);
    const grp = PR.extra.pop() || makePrismBolt(from, to, I, true); scene.add(grp); bolts.push({ grp, t: 0, life: 0.5, rainbow: true });
    ring(tg.x, tg.z, Math.random(), true, I); PR.shake = Math.max(PR.shake, 0.14 * I);
    if (tg.slot != null && slots[tg.slot]) slots[tg.slot].zap = 1;
    rainbowBurst(tg.x, tg.z, 1);
  }

  /* ---------- alur kejadian ---------- */
  const _strikeAt = strikeAt;
  strikeAt = function (tg) {
    const pal = boltPal(tg.mut, tg.sz);
    if (!pal.rainbow) LIGHT.hold = 0;
    if (!pal.rainbow || tg.__pr) return _strikeAt(tg);
    const key = state.locId + ':' + (tg.slot != null ? tg.slot : Math.round(tg.x) + ',' + Math.round(tg.z)), now = performance.now();
    if ((PR.cur && PR.cur.key === key) || PR.q.some(e => e.key === key) || (PR.recent[key] && now - PR.recent[key] < 3500)) return;
    PR.q.push({ tg, key, tier: pal.tier });
    if (!PR.cur) startNext();
  };
  function startNext() {
    const e = PR.q.shift(); if (!e) return;
    PR.cur = e; PR.step = 0; PR.extra = []; PR.main = PR.arcs = null; PR.t = 0; PR.fired = false; PR.I = e.tier >= 8 ? 1 : 0.72; PR.D = 1.15 * (PR.I > 0.9 ? 1 : 0.8); PR.nextSpark = 0; PR.nextRing = 0; PR.ev = (PR.I > 0.9 ? [0.12, 0.29, 0.52] : [0.14, 0.32]).map(t => ({ t, done: false }));
    PR.recent[e.key] = performance.now();
    PR.cloud = !!(MC.phase === 'strike' && MC.cur && MC.cur.i === e.tg.slot && e.tg.slot != null);
    if (PR.cloud) MC.hits = 2;                          // awan tidak menyambar sendiri lagi: urutan ini yang mengurus
    sfxDread(PR.D);
  }
  function finish() {
    [PR.main, PR.arcs].concat(PR.extra || []).forEach(g => g && g.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); })); PR.main = PR.arcs = null; PR.extra = [];
    PR.cur = null; PR.cloud = false; PR.dim = 0; PR.shake = 0; camera.position.copy(CAM0);
    dread.style.opacity = 0; flashP.style.opacity = 0; if (AU.master) setMaster();
    if (PR.q.length) startNext();
  }
  function prebuild() {                                   // satu bentuk per frame, bukan semuanya saat menyambar
    const tg = PR.cur.tg, I = PR.I, step = PR.step || 0; if (step > 4) return; PR.step = step + 1;
    if (step === 1) { PR.arcs = groundArcs(tg.x, tg.z, I); return; }
    const from = new V3(tg.x + rand(-0.6, 0.6), tg.fy != null ? tg.fy : 10.5, tg.z + rand(-0.6, 0.6)), to = new V3(tg.x, tg.y != null ? tg.y : 0.8, tg.z);
    const g = makePrismBolt(from, to, I, step > 0);
    if (step === 0) PR.main = g; else PR.extra.push(g);
  }
  function fire() {
    const e = PR.cur, tg = Object.assign({}, e.tg, { __pr: true }), I = PR.I, pal = boltPal(tg.mut, tg.sz);
    if (AU.master) setMaster();
    _strikeAt(tg);
    const lb = bolts[bolts.length - 1]; if (lb) lb.life = 1.5;
    LIGHT.timeline = [[0, 1], [0.06, 0.2], [0.12, 1], [0.2, 0.25], [0.29, 1], [0.38, 0.2], [0.52, 0.95], [0.7, 0.3], [0.9, 0.55], [1.25, 0.12]].filter(p => I > 0.9 || p[0] < 0.4 || p[0] > 0.8);
    LIGHT.t = 0; LIGHT.hold = 1.45;
    const arcs = PR.arcs || groundArcs(tg.x, tg.z, I); PR.arcs = null; scene.add(arcs); bolts.push({ grp: arcs, t: 0, life: 1.2, rainbow: true });
    ring(tg.x, tg.z, 0, true, I); ring(tg.x, tg.z, 0.33, true, I * 0.75); ring(tg.x, tg.z, 0.66, true, I * 0.5); pillar(tg.x, tg.z, I);
    rainbowBurst(tg.x, tg.z, 4); PR.shake = 0.26 * I; sfxBoom(I);
    try { if (navigator.vibrate) navigator.vibrate([40, 30, 40, 30, 70, 40, 220]); } catch (_) {}
    PR.fired = true; PR.t = PR.D; PR.pal = pal;
  }
  function prUpdate(dt) {
    fxUpdate(dt);
    const e = PR.cur;
    if (e) {
      PR.t += dt; const tg = e.tg, I = PR.I;
      if (!PR.fired) {
        prebuild();
        const k = clamp(PR.t / PR.D, 0, 1);
        PR.dim = smooth(0, 0.35, k) * 0.62 * I; PR.shake = Math.max(PR.shake * 0.9, 0.012 * k * k * (0.5 + I * 0.5));
        dread.style.opacity = (k * 0.95).toFixed(3); dread.style.setProperty('--h', (Math.floor(time * 6) * 15 % 360).toFixed(0));
        if (PR.t >= PR.nextRing) { PR.nextRing = PR.t + 0.38; ring(tg.x, tg.z, Math.random(), false, I); }
        if (PR.t >= PR.nextSpark) { PR.nextSpark = PR.t + 0.1; burst(new V3(tg.x + rand(-0.8, 0.8), 0.3, tg.z + rand(-0.8, 0.8)), hexHue(Math.random()), 2, 2.4, 0.4, -2); }
        if (PR.t >= PR.D) fire();
      } else {
        const tl = PR.t - PR.D;
        PR.dim = 0.5 * I * Math.exp(-tl * 1.3); PR.shake = Math.max(PR.shake * Math.exp(-dt * 7), 0);
        dread.style.opacity = Math.max(0, 0.9 - tl * 2.2).toFixed(3);
        PR.ev.forEach(v => { if (!v.done && tl >= v.t) { v.done = true; restrike(tg, PR.pal, I); } });
        if (tl > 2.4 || PR.t > 8) finish();
      }
    } else PR.shake *= Math.exp(-dt * 10);
    /* kilat pelangi layar */
    const prism = LIGHT.pal && LIGHT.pal.rainbow, f = prism ? LIGHT.f : 0;
    if (f > 0.01 || flashP.style.opacity !== '0') { flashP.style.opacity = (f * 0.6).toFixed(3); flashP.style.setProperty('--a', (Math.floor(time * 8) * 32 % 360).toFixed(0) + 'deg'); }
    /* guncangan kamera */
    if (PR.shake > 0.0008) {
      const a = PR.shake, xa = new V3(1, 0, 0).applyQuaternion(camera.quaternion), ya = new V3(0, 1, 0).applyQuaternion(camera.quaternion);
      camera.position.copy(CAM0).addScaledVector(xa, rand(-a, a)).addScaledVector(ya, rand(-a, a)); PR.shaking = true;
    } else if (PR.shaking) { camera.position.copy(CAM0); PR.shaking = false; }
    renderer.toneMappingExposure *= (1 - PR.dim * 0.5);
  }
  const _ul = updateLightning;
  updateLightning = function (dt) { _ul(dt); try { prUpdate(dt); } catch (err) { if (!PR.err++) console.error(err); PR.q.length = 0; finish(); } };

  /* langit meredup & awan menghitam selama kejadian */
  const _ud = updateDay;
  updateDay = function (dt) {
    _ud(dt);
    if (PR.dim > 0.001) {
      const f = 1 - PR.dim; sun.intensity *= f; moon.intensity *= f; hemi.intensity *= (1 - PR.dim * 0.7);
      scene.background.multiplyScalar(1 - PR.dim * 0.85).lerp(CL.tmp2.set('#1a0f33'), PR.dim * 0.25);
    }
  };
  const _umc = updateMutCloud;
  updateMutCloud = function (dt, t) {
    _umc(PR.cur && PR.cloud ? 0 : dt, t);
    if (PR.cur && PR.cloud && MC.g.visible) {
      const k = PR.fired ? 0 : clamp(PR.t / PR.D, 0, 1), fl = PR.fired ? LIGHT.f : k * (0.5 + 0.5 * Math.sin(t * 32));
      MC.mat.color.multiplyScalar(0.28); MC.mat.emissive.setHSL((t * 1.7) % 1, 1, 0.5); MC.mat.emissiveIntensity = 0.25 + fl * 1.3;
    }
  };
  window.LFPrismatic = PR;
})();
