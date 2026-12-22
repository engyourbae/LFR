/* ============================ MAP BARU: GUA KRISTAL ============================
   Gua bawah tanah gelap dengan kristal bercahaya, jamur neon, sungai bercahaya, kelelawar, dan spora melayang.
   Tanpa langit: cahaya dari kristal. "Hujan" di sini berupa tetesan air dari langit-langit gua.
   Petak melingkar dua cincin mengelilingi Jantung Kristal. Mutasi paling sering muncul di sini. */
(function () {
  const def = {
    id: 'kristal', name: 'Kristal', sub: 'Gua • Mutasi++', unlockCost: 26000, speedMult: 1.2, coinMult: 4.5, plots: 12, mutMult: 2.0,
    plotScale: 1, noClouds: true, noRain: true, noFireflies: true, fx: 'fx-kristal',
    plotLocal(i) { if (i < 4) { const th = Math.PI / 4 + i * Math.PI / 2; return [Math.cos(th) * 2.7, Math.sin(th) * 2.3]; } const th = (i - 4) * Math.PI / 4 + Math.PI / 8; return [Math.cos(th) * 6.1, Math.sin(th) * 4.5]; },
    plotRot(i) { const p = def.plotLocal(i); return Math.PI / 4 - Math.atan2(p[1], p[0]); },
    build(G, H) {
      const R = H.rng(5), rr = (a, b) => a + R() * (b - a), anims = [], obs = [], NL = H.lights();
      const COLS = ['#35e0ff', '#ff4fd8', '#9b6bff', '#4dff9a', '#ffb347'];

      /* lantai gua (elips) + dinding batu */
      const cTex = H.tex(512, 512, (x, w, h) => {
        speckle(x, w, h, '#262c44', ['#303756', '#1d2238', '#3a4266', '#2a3050'], 1700, 1.5, 7);
        x.strokeStyle = 'rgba(10,12,24,.55)'; x.lineWidth = 2; for (let i = 0; i < 26; i++) { x.beginPath(); let px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += rand(-40, 40); py += rand(-40, 40); x.lineTo(px, py); } x.stroke(); }
      }, 9);
      const floor = new T.Mesh(new T.CircleGeometry(1, 56), M('#ffffff', { map: cTex, roughness: 0.92, emissive: '#101836', emissiveIntensity: 0.35 }));
      floor.rotation.x = -Math.PI / 2; floor.scale.set(14.5, 10.5, 1); floor.receiveShadow = true; G.add(floor);
      const rockM = M('#1b2138', { roughness: 0.95, flatShading: true });
      G.add(H.inst(new T.DodecahedronGeometry(1, 0), rockM, 64, (i, d) => {
        const th = i / 64 * 6.283, s = rr(1.0, 2.1); d.position.set(Math.cos(th) * (13.2 + rr(-0.6, 1.2)), s * 0.6, Math.sin(th) * (9.6 + rr(-0.5, 1.0)));
        d.scale.set(s, s * rr(1.1, 2.0), s); d.rotation.set(rr(0, 3), rr(0, 3), rr(0, 3));
      }, true));
      const stalG = new T.ConeGeometry(1, 1, 6); stalG.translate(0, 0.5, 0);
      G.add(H.inst(stalG, M('#2a3050', { roughness: 0.9, flatShading: true }), 30, (i, d) => {
        let a, b; do { a = rr(-12, 12); b = rr(-8.5, 8); } while (Math.abs(a) < 8 && b > -6.5 && b < 6); const s = rr(0.18, 0.4); d.position.set(a, 0, b); d.scale.set(s, rr(0.7, 2.0), s);
      }, true));

      /* sungai bercahaya */
      const curve = new T.CatmullRomCurve3([[-14, -2.6], [-9.5, -4.4], [-4.5, -6.4], [0, -7.0], [4.5, -6.2], [9.5, -7.2], [14, -6.0]].map(p => new T.Vector3(p[0], 0.07, p[1])));
      const riverTex = H.tex(256, 64, (x, w, h) => {
        const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d5f8a'); g.addColorStop(0.5, '#27d3ff'); g.addColorStop(1, '#0d5f8a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 2; for (let i = 0; i < 16; i++) { const px = Math.random() * w, py = rand(8, h - 8); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 14, py - 4, px + 30, py); x.stroke(); }
      }, 6); riverTex.repeat.set(10, 1);
      const strip = (hw, mat, y) => {
        const N = 60, pos = [], uv = [], idx = [];
        for (let i = 0; i <= N; i++) { const t = i / N, p = curve.getPoint(t), tg = curve.getTangent(t), nx = -tg.z, nz = tg.x; pos.push(p.x + nx * hw, y, p.z + nz * hw, p.x - nx * hw, y, p.z - nz * hw); uv.push(t, 0, t, 1); if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const m = new T.Mesh(g, mat); G.add(m); return m;
      };
      strip(0.95, new T.MeshBasicMaterial({ map: riverTex, side: T.DoubleSide }), 0.07);
      strip(1.9, new T.MeshBasicMaterial({ color: '#2cd0ff', transparent: true, opacity: 0.16, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), 0.06);
      for (let i = 0; i <= 22; i++) { const p = curve.getPoint(i / 22); obs.push([p.x, p.z, 0.85]); }

      /* kristal: tiap warna = 1 instanced prisma + 1 instanced ujung */
      const shards = COLS.map(() => []), heart = [];
      const cluster = (ca, cb, col, n, big, out) => { for (let k = 0; k < n; k++) out.push({ a: ca + rr(-0.7, 0.7) * big, b: cb + rr(-0.6, 0.6) * big, h: rr(0.8, 1.9) * big, r: rr(0.16, 0.3) * big, tx: rr(-0.4, 0.4), tz: rr(-0.4, 0.4), ry: rr(0, 3) }); };
      [[-9.6, -2.0, 0], [-9.8, 3.0, 2], [10.0, -1.6, 1], [-6.0, -8.3, 3], [2.0, -8.6, 0], [8.8, -8.0, 4], [-7.6, 6.4, 1], [-1.6, 7.4, 2], [11.2, 4.4, 3]].forEach(([a, b, c]) => { cluster(a, b, c, 7, 1, shards[c]); cluster(a + 0.8, b - 0.4, (c + 1) % 5, 4, 0.7, shards[(c + 1) % 5]); obs.push([a, b, 1.0]); });
      cluster(0, 0, 0, 10, 1.45, heart); obs.push([0, 0, 1.15]);
      const prismG = new T.CylinderGeometry(1, 1, 1, 6), tipG = new T.ConeGeometry(1, 1, 6); prismG.translate(0, 0.5, 0); tipG.translate(0, 0.5, 0);
      const up = new T.Vector3(), crysMat = col => new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9, roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.9 });
      const addShards = (list, mat) => {
        if (!list.length) return;
        G.add(H.inst(prismG, mat, list.length, (i, d) => { const s = list[i]; d.position.set(s.a, 0, s.b); d.rotation.set(s.tx, s.ry, s.tz); d.scale.set(s.r, s.h * 0.62, s.r); }, false));
        G.add(H.inst(tipG, mat, list.length, (i, d) => { const s = list[i]; d.rotation.set(s.tx, s.ry, s.tz); up.set(0, s.h * 0.62, 0).applyEuler(d.rotation); d.position.set(s.a + up.x, up.y, s.b + up.z); d.scale.set(s.r, s.h * 0.38, s.r); }, false));
      };
      const mats = COLS.map((c, i) => { const m = crysMat(c); addShards(shards[i], m); return m; });
      const heartMat = crysMat('#35e0ff'); addShards(heart, heartMat);

      /* jamur neon */
      const mush = [[], []];
      for (let i = 0; i < 34; i++) { let a, b; do { a = rr(-12, 12); b = rr(-8.5, 7.5); } while (Math.abs(a) < 7.6 && b > -6.2 && b < 5.6); mush[i % 2].push({ a, b, s: rr(0.6, 1.4) }); }
      const stemG = new T.CylinderGeometry(0.05, 0.07, 0.3, 6), capG = new T.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2); stemG.translate(0, 0.15, 0);
      const mcols = ['#4dd9ff', '#ff6bd6'], mmats = mcols.map(c => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, roughness: 0.5 }));
      mush.forEach((list, k) => {
        G.add(H.inst(stemG, M('#cfd6ee', { roughness: 0.8 }), list.length, (i, d) => { const m = list[i]; d.position.set(m.a, 0, m.b); d.scale.setScalar(m.s); }, false));
        G.add(H.inst(capG, mmats[k], list.length, (i, d) => { const m = list[i]; d.position.set(m.a, 0.28 * m.s, m.b); d.scale.set(0.2 * m.s, 0.14 * m.s, 0.2 * m.s); }, false));
        list.slice(0, 5).forEach(m => { const h = H.glow(mcols[k], 1.3, 0.5); h.position.set(m.a, 0.35 * m.s, m.b); G.add(h); });
      });

      /* kereta tambang */
      const cart = new T.Group(); cart.position.set(-6.9, 0, 4.4); G.add(cart);
      const iron = M('#3a3f50', { metalness: 0.6, roughness: 0.5 });
      cart.add(box(4.2, 0.07, 0.08, iron, 0, 0.1, -0.5), box(4.2, 0.07, 0.08, iron, 0, 0.1, 0.5));
      for (let i = 0; i < 7; i++) cart.add(box(0.12, 0.05, 1.3, M('#4a3320'), -1.8 + i * 0.6, 0.05, 0));
      const body = box(1.3, 0.62, 0.85, M('#6b4a2b', { map: plankTex }), 0, 0.55, 0); cart.add(body);
      [-0.5, 0.5].forEach(x => [-0.4, 0.4].forEach(z => cart.add(cyl(0.16, 0.16, 0.08, iron, x, 0.2, z * 1.1, 10)))); cart.children.slice(-4).forEach(w => { w.rotation.x = Math.PI / 2; });
      [[-0.3, 0.2], [0.2, 0.0], [0.4, 0.25]].forEach(([x, z], i) => { const c = new T.Mesh(new T.OctahedronGeometry(0.2 + i * 0.03, 0), mats[i % 2 ? 1 : 0]); c.position.set(x, 0.95, z); c.scale.y = 1.4; cart.add(c); });
      obs.push([-6.9, 4.4, 1.1]);

      /* spora melayang + tetes air + kelelawar */
      const SN = 90, spPos = new Float32Array(SN * 3), spCol = new Float32Array(SN * 3), spS = [];
      for (let i = 0; i < SN; i++) { spS.push({ x: rr(-11, 11), y: rr(0.2, 4.5), z: rr(-8, 8), v: rr(0.08, 0.28), ph: rr(0, 6) }); const c = new T.Color(COLS[i % 5]); spCol[i * 3] = c.r; spCol[i * 3 + 1] = c.g; spCol[i * 3 + 2] = c.b; }
      const spG = new T.BufferGeometry(); spG.setAttribute('position', new T.BufferAttribute(spPos, 3)); spG.setAttribute('color', new T.BufferAttribute(spCol, 3));
      const spores = new T.Points(spG, new T.PointsMaterial({ size: 7, sizeAttenuation: false, vertexColors: true, map: glowTex, transparent: true, opacity: 0.85, depthWrite: false, blending: T.AdditiveBlending })); spores.frustumCulled = false; G.add(spores);
      const drips = H.precip({ n: 300, w: 13, d0: 10, d1: 9, top: 9, v0: 6, v1: 9, color: '#9fd8ff', size: 4, opacity: 0.8, drift: 0, sway: 0, add: true }); G.add(drips.obj);
      const bats = [];
      for (let k = 0; k < 3; k++) {
        const g = new T.Group(), bm = M('#15111f', { roughness: 0.8, side: T.DoubleSide }), wings = [];
        g.add(ell(0.12, 0.07, 0.07, bm), ell(0.05, 0.05, 0.05, bm, 0.11, 0.02, 0));
        [-1, 1].forEach(s => { const p = new T.Group(); p.position.set(0, 0.03, s * 0.05); p.add(box(0.22, 0.01, 0.42, bm, -0.02, 0, s * 0.21)); g.add(p); wings.push({ p, s }); });
        g.scale.setScalar(1.6); G.add(g); bats.push({ g, wings, ph: k * 2.3, rx: 4 + k * 1.8, rz: 2.5 + k * 0.7, sp: 0.5 + k * 0.1 });
      }
      anims.push((dt, t) => bats.forEach(q => {
        const w = t * q.sp + q.ph, da = -q.rx * Math.sin(w), db = q.rz * Math.cos(w);
        q.g.position.set(Math.cos(w) * q.rx, 2.6 + Math.sin(w * 3) * 0.4, Math.sin(w) * q.rz); q.g.rotation.y = Math.atan2(-db, da);
        q.wings.forEach(p => { p.p.rotation.x = p.s * Math.sin(t * 16 + q.ph) * 0.8; });
      }));

      /* cahaya: lingkar tanah + 3 lampu berwarna dari kristal */
      const gl = H.glow('#35e0ff', 8, 0.5); gl.rotation.x = 0; gl.position.set(0, 0.6, 0); G.add(gl);
      const L1 = new T.PointLight('#35e0ff', 42, 15, 1.6); L1.position.set(0, 2.3, 0); G.add(L1);
      const L2 = new T.PointLight('#b05bff', 26, 14, 1.6); L2.position.set(-8.5, 2.0, -3.5); G.add(L2);
      const L3 = new T.PointLight('#4dff9a', 24, 14, 1.6); L3.position.set(8.5, 2.0, -5.5); G.add(L3);

      return {
        obstacles: obs,
        patrol: [[-4.8, 5.6], [0.2, 6.2], [4.8, 5.4], [8.6, 0.6], [-8.6, 0.6], [-8.0, -4.4], [8.0, -3.4], [0, -4.1], [-4.2, -1.0], [4.2, 1.0]],
        strike: [[-5, -6], [4, -6.5], [9, -2], [-9.5, 1], [0, 3.8]],
        tile: { rim: '#2a2f4a', color: '#59638c', map: cTex },
        update(dt, t) {
          anims.forEach(f => f(dt, t));
          riverTex.offset.x -= dt * 0.12;
          mats.forEach((m, i) => { m.emissiveIntensity = 0.75 + 0.25 * Math.sin(t * 1.6 + i * 1.3); });
          const h = (t * 0.07) % 1; heartMat.color.setHSL(h, 0.9, 0.58); heartMat.emissive.setHSL(h, 1, 0.5); heartMat.emissiveIntensity = 0.9 + Math.sin(t * 2.2) * 0.25;
          gl.material.color.setHSL((h + 0.1) % 1, 1, 0.6); gl.material.opacity = 0.45 + Math.sin(t * 2.2) * 0.12;
          L1.color.setHSL(h, 1, 0.6); L1.intensity = 40 + Math.sin(t * 2.2) * 6; L2.intensity = 25 + Math.sin(t * 1.7 + 1) * 4; L3.intensity = 23 + Math.sin(t * 1.3 + 2) * 4;
          for (let i = 0; i < SN; i++) { const s = spS[i]; s.y += s.v * dt; if (s.y > 4.8) s.y = 0.2; spPos[i * 3] = s.x + Math.sin(t * 0.5 + s.ph) * 0.6; spPos[i * 3 + 1] = s.y; spPos[i * 3 + 2] = s.z + Math.cos(t * 0.4 + s.ph) * 0.5; }
          spG.attributes.position.needsUpdate = true;
          drips.update(dt, env.rain * 0.9, 0, t);
          NL.update(1, t, true);
        },
        atmos() {
          scene.background.set('#04060f'); expBase = 1.12;
          sun.color.set('#8fd8ff'); sun.intensity = 1.0 + Math.sin(time * 0.7) * 0.08; sun.position.set(-10, 16, 8);
          moon.intensity = 0; hemi.color.set('#6f86ff'); hemi.groundColor.set('#2a1f4a'); hemi.intensity = 0.85;
        },
        tint(el) { el.style.setProperty('--tc', 'rgba(70,40,150,0.2)'); el.style.setProperty('--va', '0.6'); }
      };
    }
  };
  LFMaps.add(def);
})();
