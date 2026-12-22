/* ============================ MAP BARU: LADANG RAYA (khusus grinding) ============================
   40 petak langsung terbuka, tumbuh cepat. Panen punya peluang menjatuhkan BERLIAN dan benih tambahan,
   jadi cocok untuk grinding koin + berlian guna membeli benih di Shop. Hanya dibangun saat dimainkan. */
(function () {
  const COLS = 8, ROWS = 5, STEP = 1.5;
  const def = {
    id: 'ladang', name: 'Ladang', sub: 'Grinding • 40 Petak', unlockCost: 2800, speedMult: 4.2, coinMult: 0.9, plots: COLS * ROWS, allOpen: true, mutMult: 1,
    plotScale: 0.78, fx: '',
    plotLocal(i) { const c = i % COLS, r = Math.floor(i / COLS); return [(c - (COLS - 1) / 2) * STEP, (r - (ROWS - 1) / 2) * STEP + 0.2]; },
    build(G, H) {
      const R = H.rng(77), rr = (a, b) => a + R() * (b - a), anims = [], NL = H.lights();
      /* tanah & rumput */
      const gTex = H.tex(512, 512, (x, w, h) => {
        speckle(x, w, h, '#7db04d', ['#8cc25a', '#6e9f43', '#9bcd66', '#5f8f3a'], 1900, 1.5, 6);
        x.strokeStyle = 'rgba(60,110,40,.35)'; x.lineWidth = 1.3;
        for (let i = 0; i < 800; i++) { const a = Math.random() * w, b = Math.random() * h; x.beginPath(); x.moveTo(a, b); x.lineTo(a + rand(-3, 3), b - rand(4, 9)); x.stroke(); }
      }, 12);
      const ground = new T.Mesh(new T.CircleGeometry(48, 48), M('#ffffff', { map: gTex, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; G.add(ground);
      const bedTex = H.tex(256, 256, (x, w, h) => {
        speckle(x, w, h, '#5b3d27', ['#4a301d', '#6d4a30', '#3d2716', '#7a553a'], 700, 1, 3);
        x.fillStyle = 'rgba(25,14,6,.32)'; for (let y = 0; y < h; y += 16) x.fillRect(0, y, w, 4);
      }, 4); bedTex.repeat.set(4, 3);
      const bed = new T.Mesh(new T.PlaneGeometry(13.6, 8.8), M('#ffffff', { map: bedTex, roughness: 1 })); bed.rotation.x = -Math.PI / 2; bed.position.set(0, 0.012, 0.2); bed.receiveShadow = true; G.add(bed);
      const path = new T.Mesh(new T.PlaneGeometry(4.2, 14), M('#d9c79a', { map: sandTex, roughness: 1 })); path.rotation.x = -Math.PI / 2; path.position.set(0.4, 0.016, 8.2); path.receiveShadow = true; G.add(path);

      /* pagar kayu: belakang + kedua sisi */
      const wood = M('#8b5e34', { map: barkTex, roughness: 0.9 }), obs = [];
      const fence = (x0, z0, x1, z1) => {
        const len = Math.hypot(x1 - x0, z1 - z0), n = Math.round(len / 1.6), ang = Math.atan2(x1 - x0, z1 - z0);
        for (let i = 0; i <= n; i++) { const t = i / n, px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t; G.add(box(0.16, 0.9, 0.16, wood, px, 0.45, pz)); if (i % 2 === 0) obs.push([px, pz, 0.22]); }
        [0.4, 0.72].forEach(y => { const r = box(0.07, 0.08, len, wood, (x0 + x1) / 2, y, (z0 + z1) / 2); r.rotation.y = ang; G.add(r); });
      };
      fence(-6.9, -4.5, 6.9, -4.5); fence(-6.9, -4.5, -6.9, 1.2); fence(6.9, -4.5, 6.9, 1.2);

      /* lumbung */
      const barn = new T.Group(); barn.position.set(-7.6, 0, -4.9); G.add(barn);
      const red = M('#a8322a', { roughness: 0.85 }), trim = M('#f3ead8', { roughness: 0.8 }), roofM = M('#5f6670', { roughness: 0.7 });
      barn.add(box(3.1, 2.1, 2.5, red, 0, 1.05, 0));
      [-1, 1].forEach(s => { const p = box(3.5, 0.12, 1.75, roofM, 0, 2.55, s * 0.62); p.rotation.x = s * 0.62; barn.add(p); });
      const gab = new T.Shape(); gab.moveTo(-1.25, 0); gab.lineTo(1.25, 0); gab.lineTo(0, 1.0);
      [-1.56, 1.56].forEach((x, k) => { const m = new T.Mesh(new T.ShapeGeometry(gab), red); m.rotation.y = k ? Math.PI / 2 : -Math.PI / 2; m.position.set(x, 2.1, 0); m.castShadow = true; barn.add(m); });
      barn.add(box(1.25, 1.5, 0.06, trim, 0, 0.75, 1.27));
      [0.7, -0.7].forEach(r => { const x = box(1.5, 0.09, 0.05, red, 0, 0.75, 1.31); x.rotation.z = r; barn.add(x); });
      barn.add(box(0.5, 0.4, 0.05, trim, 0, 2.55, 1.0));
      obs.push([-7.6, -4.9, 2.0]);
      const barnLamp = H.glow('#ffc27a', 2.4, 0); barnLamp.position.set(-6.0, 1.7, -3.4); G.add(barnLamp);
      const barnLight = new T.PointLight('#ffc27a', 0, 12, 1.7); barnLight.position.set(-6.0, 2.0, -3.2); G.add(barnLight);
      NL.add({ halo: barnLamp, light: barnLight, base: 24, fl: 1 });

      /* kincir angin */
      const mill = new T.Group(); mill.position.set(7.7, 0, -4.1); G.add(mill);
      mill.add(cyl(0.95, 0.6, 3.0, M('#ece2cb', { roughness: 0.85 }), 0, 1.5, 0, 12));
      const cap = new T.Mesh(new T.ConeGeometry(0.78, 0.85, 12), M('#7b4a2a')); cap.position.y = 3.4; cap.castShadow = true; mill.add(cap);
      mill.add(box(0.5, 0.7, 0.06, M('#7b4a2a'), 0, 0.5, 0.92));
      const blades = new T.Group(); blades.position.set(0, 3.0, 0.78); mill.add(blades);
      for (let k = 0; k < 4; k++) {
        const arm = new T.Group(); arm.rotation.z = k * Math.PI / 2; blades.add(arm);
        arm.add(box(0.12, 2.1, 0.06, wood, 0, 1.05, 0), box(0.5, 1.45, 0.03, M('#f6efe0'), 0.3, 1.15, 0.03));
      }
      blades.add(ell(0.14, 0.14, 0.14, M('#6a4a2a'), 0, 0, 0.05));
      obs.push([7.7, -4.1, 1.35]);
      anims.push((dt) => { blades.rotation.z -= dt * (0.45 + env.wind * 2.6); });

      /* jerami, orang-orangan sawah, sumur */
      const hay = M('#e0c068', { roughness: 1 });
      G.add(H.inst(new T.CylinderGeometry(0.46, 0.46, 0.95, 12), hay, 6, (i, d) => {
        const pts = [[-5.3, -5.5], [-4.3, -5.55], [-4.8, -5.45, 1], [-8.2, -2.6], [-8.5, -1.4], [-7.4, -1.9]][i];
        d.position.set(pts[0], pts[2] ? 1.0 : 0.46, pts[1]); d.rotation.z = Math.PI / 2; d.rotation.y = rr(-0.3, 0.3); if (pts[2]) d.scale.set(0.8, 0.8, 0.8);
      }, true));
      obs.push([-4.8, -5.4, 1.1], [-8.0, -2.0, 1.0]);
      const scares = [];
      [[-7.0, 1.9], [7.0, 0.5]].forEach(([ax, bz], k) => {
        const s = new T.Group(); s.position.set(ax, 0, bz); G.add(s);
        s.add(cyl(0.07, 0.07, 1.9, wood, 0, 0.95, 0, 6), box(1.35, 0.09, 0.09, wood, 0, 1.45, 0), box(0.5, 0.62, 0.3, M(k ? '#3f7fb0' : '#c24b3a'), 0, 1.15, 0));
        s.add(ell(0.2, 0.22, 0.2, M('#d9c08a'), 0, 1.78, 0), cyl(0.38, 0.38, 0.04, M('#6a4a2a'), 0, 1.93, 0, 12), cyl(0.0, 0.2, 0.3, M('#6a4a2a'), 0, 2.1, 0, 10));
        [-1, 1].forEach(sd => s.add(ell(0.07, 0.2, 0.05, hay, sd * 0.62, 1.32, 0)));
        scares.push(s); obs.push([ax, bz, 0.4]);
      });
      anims.push((dt, t) => scares.forEach((s, i) => { s.rotation.z = Math.sin(t * (0.9 + env.wind * 2) + i * 2) * (0.03 + env.wind * 0.07); }));
      const well = new T.Group(); well.position.set(-7.4, 0, 4.1); G.add(well);
      well.add(cyl(0.68, 0.68, 0.7, stoneM.clone(), 0, 0.35, 0, 14), cyl(0.5, 0.5, 0.05, M('#1c4a66', { roughness: 0.1 }), 0, 0.62, 0, 14));
      [-0.62, 0.62].forEach(x => well.add(box(0.1, 1.4, 0.1, wood, x, 1.1, 0)));
      [-1, 1].forEach(s => { const p = box(0.95, 0.07, 1.0, M('#7b4a2a'), s * 0.27, 1.88, 0); p.rotation.z = s * -0.5; well.add(p); });
      obs.push([-7.4, 4.1, 0.95]);

      /* bunga matahari di belakang ladang */
      const stemG = new T.CylinderGeometry(0.035, 0.05, 1.5, 5);
      G.add(H.inst(stemG, M('#4f8a3a'), 13, (i, d) => { d.position.set(-4.8 + i * 0.8, 0.75, -4.9 + (i % 2) * 0.25); d.rotation.z = rr(-0.05, 0.05); }, false));
      const petM = M('#f5c518', { roughness: 0.6, side: T.DoubleSide }), cenM = M('#5a3a1c', { roughness: 1, side: T.DoubleSide });
      G.add(H.inst(new T.CircleGeometry(0.36, 14), petM, 13, (i, d) => { d.position.set(-4.8 + i * 0.8, 1.5, -4.78 + (i % 2) * 0.25); d.rotation.x = -0.35; }, false));
      G.add(H.inst(new T.CircleGeometry(0.17, 10), cenM, 13, (i, d) => { d.position.set(-4.8 + i * 0.8, 1.5, -4.76 + (i % 2) * 0.25); d.rotation.x = -0.35; }, false));

      /* harta karun: tumpukan koin + berlian berputar (petunjuk tujuan map ini) */
      const tre = new T.Group(); tre.position.set(-7.0, 0, -0.5); G.add(tre);
      const gold = M('#f0b92c', { metalness: 0.85, roughness: 0.25, emissive: '#6a4a08', emissiveIntensity: 0.3 });
      [[0, 0, 5], [0.55, 0.3, 3], [-0.5, 0.35, 4]].forEach(([x, z, n]) => { for (let i = 0; i < n; i++) tre.add(cyl(0.22, 0.22, 0.07, gold, x, 0.05 + i * 0.075, z, 14)); });
      const gem = new T.Mesh(new T.OctahedronGeometry(0.32, 0), M('#6fdcff', { emissive: '#35b8ff', emissiveIntensity: 0.9, metalness: 0.3, roughness: 0.1, transparent: true, opacity: 0.92 }));
      gem.position.set(0.05, 1.05, 0.3); gem.castShadow = true; tre.add(gem);
      const gemGlow = H.glow('#7fe3ff', 1.7, 0.55); gemGlow.position.copy(gem.position); tre.add(gemGlow);
      obs.push([-7.0, -0.5, 0.9]);
      anims.push((dt, t) => { gem.rotation.y = t * 1.4; gem.position.y = 1.05 + Math.sin(t * 2) * 0.08; gemGlow.position.y = gem.position.y; gemGlow.material.opacity = 0.45 + Math.sin(t * 3) * 0.12; });

      /* papan nama */
      const signTex = H.tex(256, 96, (x, w, h) => {
        x.fillStyle = '#b98a52'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(70,40,15,.35)'; for (let i = 0; i < 4; i++) x.fillRect(0, i * 24 + 22, w, 2);
        x.fillStyle = '#3b2412'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LADANG RAYA', w / 2, h / 2 + 2);
      });
      const sign = new T.Group(); sign.position.set(-2.9, 0, 5.1); sign.rotation.y = 0.12; G.add(sign);
      sign.add(box(0.1, 1.1, 0.1, wood, -0.75, 0.55, 0), box(0.1, 1.1, 0.1, wood, 0.75, 0.55, 0), box(1.8, 0.65, 0.07, M('#ffffff', { map: signTex }), 0, 0.95, 0.05));
      obs.push([-2.9, 5.1, 0.9]);

      /* ayam berkeliaran */
      const chickens = [];
      for (let k = 0; k < 4; k++) {
        const c = new T.Group(), white = M(k % 2 ? '#f4efe4' : '#b9792f', { roughness: 0.9 });
        const body = ell(0.2, 0.15, 0.13, white, 0, 0.26, 0), head = new T.Group(); head.position.set(0.17, 0.4, 0);
        head.add(ell(0.07, 0.07, 0.065, white), ell(0.025, 0.03, 0.02, M('#e0432f'), 0, 0.075, 0), ell(0.04, 0.02, 0.02, M('#f0a020'), 0.075, -0.01, 0));
        c.add(body, head, ell(0.09, 0.1, 0.05, white, -0.2, 0.3, 0), cyl(0.012, 0.012, 0.16, M('#f0a020'), 0.02, 0.08, 0.05, 4), cyl(0.012, 0.012, 0.16, M('#f0a020'), 0.02, 0.08, -0.05, 4));
        c.scale.setScalar(1.25); c.position.set(-4 + k * 2.4, 0, 4.6 + (k % 2) * 0.6); G.add(c);
        chickens.push({ c, head, a0: c.position.x, ph: k * 1.7, b0: c.position.z, sp: 0.2 + k * 0.05 });
      }
      anims.push((dt, t) => chickens.forEach(ch => {
        const x = ch.a0 + Math.sin(t * ch.sp + ch.ph) * 1.9, dx = Math.cos(t * ch.sp + ch.ph);
        ch.c.position.x = x; ch.c.position.z = ch.b0 + Math.sin(t * ch.sp * 0.7 + ch.ph) * 0.35; ch.c.rotation.y = dx > 0 ? 0 : Math.PI;
        const peck = Math.max(0, Math.sin(t * 5 + ch.ph)); ch.head.rotation.z = -peck * 0.9; ch.c.position.y = Math.abs(Math.sin(t * 8 + ch.ph)) * 0.015;
      }));

      /* pohon, semak, rumput */
      const leafCols = ['#3f8a3a', '#4c9a44', '#5aa84d', '#3a7e36'], trunkM = M('#6b4a2b', { map: barkTex });
      [[-9.4, -1.2, 1.1], [-9.6, 6.0, 1.0], [9.8, -1.2, 1.15], [10.4, 3.4, 1.0], [-3.2, -8.5, 1.1], [3.5, -8.7, 1.0], [-10.2, 2.6, 0.9]].forEach(([ax, bz, s], i) => {
        const t = new T.Group(); t.position.set(ax, 0, bz); t.add(cyl(0.3 * s, 0.2 * s, 1.5 * s, trunkM, 0, 0.75 * s, 0, 9));
        const top = new T.Group(); top.position.y = 1.5 * s; t.add(top);
        [[0, 0.7, 0, 1.2], [0.6, 0.35, 0.2, 0.85], [-0.6, 0.4, -0.1, 0.9], [0.1, 0.45, -0.65, 0.8], [0.15, 0.4, 0.65, 0.8]].forEach(([x, y, z, r], j) => {
          const b = new T.Mesh(new T.IcosahedronGeometry(r * s, 1), M(leafCols[(i + j) % 4], { roughness: 0.85 })); b.position.set(x * s, y * s, z * s); b.scale.y = 0.9; b.castShadow = true; b.receiveShadow = true; top.add(b);
        });
        G.add(t); obs.push([ax, bz, 0.4 * s]); anims.push((dt, tt) => { top.rotation.z = Math.sin(tt * (0.9 + env.wind) + i) * (0.012 + env.wind * 0.03); });
      });
      const blade = new T.ConeGeometry(0.035, 0.34, 4); blade.translate(0, 0.17, 0);
      G.add(H.inst(blade, M('#5f9b3c', { roughness: 1 }), 420, (i, d) => {
        let x, z; do { x = rr(-17, 17); z = rr(-12, 12); } while (Math.abs(x) < 7.4 && z > -5 && z < 5.4);
        d.position.set(x, 0, z); d.rotation.set(rr(-0.25, 0.25), rr(0, 6), rr(-0.25, 0.25)); d.scale.setScalar(rr(0.7, 1.7));
      }, false));
      G.add(H.inst(new T.SphereGeometry(0.09, 7, 6), M('#fffdf5'), 70, (i, d) => { let x, z; do { x = rr(-15, 15); z = rr(-11, 11); } while (Math.abs(x) < 7.4 && z > -5 && z < 5.4); d.position.set(x, 0.12, z); d.scale.set(1, 0.5, 1); }, false));

      const dispose = () => {};
      return {
        obstacles: obs, dispose,
        patrol: [[-4.5, 5.2], [-1, 5.7], [2.6, 5.4], [5.2, 4.4], [6.8, 2.4], [6.2, -1.2], [-5.4, 3.6], [-3, 6.1], [0, 0.2], [-2.3, 1.4], [2.3, -1.3]],
        strike: [[-3, -6.5], [3, -6.8], [9.5, 1], [-9.5, 0], [0, 7]],
        tile: { rim: '#4a3020', color: '#8a6a45', map: null },
        update(dt, t) { anims.forEach(f => f(dt, t)); NL.update(H.dark(), t); }
      };
    }
  };
  LFMaps.add(def);

  /* ---------- hadiah grinding: berlian + benih tambahan saat panen di Ladang ---------- */
  let gem = 0, gemT = null;
  const _hp = harvestPlot;
  harvestPlot = function (p, idx) {
    const grind = state.locId === 'ladang', cid = p.cropId, mid = p.mutation, sz = p.sizeTier || 0;
    _hp(p, idx);
    if (!grind || !cid) return;
    const m = getMut(mid), sp = idx != null ? plotPos(idx, getLoc().plots) : null;
    if (Math.random() < 0.1 + (m ? 0.14 : 0) + sz * 0.05) {
      const amt = 1 + (m && m.tier >= 5 ? 1 : 0) + (m && m.tier >= 7 ? 1 : 0) + (sz === 2 ? 1 : 0);
      state.diamonds += amt; gem += amt; bump('ladangGems', amt);
      if (sp) burst(new T.Vector3(sp.x, 1.2, sp.z), '#7fe3ff', 9, 2.8, 1.1, 7);
      clearTimeout(gemT); gemT = setTimeout(() => { showToast(`+${gem} Berlian dari Ladang Raya!`, 'gem'); gem = 0; }, 380);
    }
    if (Math.random() < 0.28) {   // benih ikut kembali lebih sering di sini, supaya grinding tidak seret
      state.ext.seeds[cid] = Math.min(999, seedCount(cid) + 1); bump('seedDrops'); saveExt(); updateSeedLabel();
    }
    save(); updateHud();
  };
})();
