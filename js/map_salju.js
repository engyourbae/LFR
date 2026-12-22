/* ============================ MAP BARU: PUNCAK SALJU ============================
   Desa salju: hutan pinus, danau beku dengan pinguin, pondok berasap, manusia salju, salju turun terus,
   aurora saat malam. Petak tersusun segitiga (5-4-3) seperti pohon cemara. */
(function () {
  const def = {
    id: 'salju', name: 'Salju', sub: 'Puncak • Mutasi+', unlockCost: 14000, speedMult: 1.4, coinMult: 3.2, plots: 12, mutMult: 1.5,
    plotScale: 1, noRain: true, noFireflies: true, fx: 'fx-salju',
    plotLocal(i) { if (i < 5) return [(i - 2) * 2.35, -2.5]; if (i < 9) return [(i - 6.5) * 2.35, -0.3]; return [(i - 10) * 2.35, 1.9]; },
    build(G, H) {
      const R = H.rng(11), rr = (a, b) => a + R() * (b - a), anims = [], obs = [], NL = H.lights();

      /* salju */
      const snowTex = H.tex(512, 512, (x, w, h) => {
        speckle(x, w, h, '#eef4fa', ['#ffffff', '#dbe7f3', '#cfdcec', '#f7fbff'], 1500, 2, 8);
        x.fillStyle = 'rgba(180,200,225,.18)'; for (let i = 0; i < 60; i++) { x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, rand(10, 34), rand(4, 12), rand(0, 3), 0, 7); x.fill(); }
      }, 12);
      const ground = new T.Mesh(new T.CircleGeometry(48, 48), M('#ffffff', { map: snowTex, roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; G.add(ground);
      const snowM = M('#f4f8ff', { roughness: 1 });
      G.add(H.inst(SPH, snowM, 46, (i, d) => { let a, b; do { a = rr(-17, 17); b = rr(-12, 9); } while (Math.abs(a) < 7 && b > -6 && b < 5.5); const s = rr(0.5, 1.5); d.position.set(a, 0, b); d.scale.set(s, s * rr(0.25, 0.4), s * rr(0.7, 1.2)); d.rotation.y = rr(0, 3); }, false));

      /* pinus (instanced: 3 lapis hijau + 3 lapis salju + batang) */
      const pines = [];
      for (let tries = 0; pines.length < 34 && tries < 900; tries++) {
        const a = rr(-15.5, 15.5), b = rr(-10.5, 8);
        if (Math.abs(a) < 7.4 && b > -6.7 && b < 5.7) continue;
        if (Math.hypot(a - 7.78, b - 4.67) < 3.2 || Math.hypot(a + 6.8, b + 4.6) < 3.6 || Math.hypot(a - 6.4, b + 5.4) < 3.4) continue;
        if (pines.some(p => Math.hypot(p[0] - a, p[1] - b) < 1.7)) continue;
        pines.push([a, b, rr(0.85, 1.5)]);
      }
      const LAY = [[1.05, 1.2, 0.9], [0.8, 1.05, 1.65], [0.55, 0.95, 2.3]];
      const greenM = M('#2f6b45', { roughness: 0.9 }), whiteM = M('#f2f7ff', { roughness: 1 });
      LAY.forEach(([r, h, y]) => {
        const g1 = new T.ConeGeometry(r, h, 8), g2 = new T.ConeGeometry(r * 0.8, h * 0.72, 8); g1.translate(0, h / 2, 0); g2.translate(0, h * 0.36, 0);
        G.add(H.inst(g1, greenM, pines.length, (i, d) => { const p = pines[i]; d.position.set(p[0], y * p[2], p[1]); d.scale.setScalar(p[2]); d.rotation.y = i; }, true));
        G.add(H.inst(g2, whiteM, pines.length, (i, d) => { const p = pines[i]; d.position.set(p[0], (y + h * 0.3) * p[2], p[1]); d.scale.setScalar(p[2]); d.rotation.y = i; }, false));
      });
      const trunkG = new T.CylinderGeometry(0.14, 0.2, 1.0, 6); trunkG.translate(0, 0.5, 0);
      G.add(H.inst(trunkG, M('#5b3d26', { map: barkTex }), pines.length, (i, d) => { const p = pines[i]; d.position.set(p[0], 0, p[1]); d.scale.set(p[2], p[2], p[2]); }, true));
      pines.forEach(p => { if (Math.abs(p[0]) < 13 && p[1] > -9.5 && p[1] < 7) obs.push([p[0], p[1], 0.5]); });

      /* danau beku + pinguin */
      const lake = new T.Group(); lake.position.set(-6.8, 0, -4.6); G.add(lake);
      const iceTex = H.tex(256, 256, (x, w, h) => {
        x.fillStyle = '#cdeeff'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 2;
        for (let i = 0; i < 22; i++) { x.beginPath(); const px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py); x.lineTo(px + rand(-60, 60), py + rand(-60, 60)); x.stroke(); }
        x.strokeStyle = 'rgba(120,170,215,.5)'; x.lineWidth = 1; for (let i = 0; i < 16; i++) { x.beginPath(); const px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py); x.lineTo(px + rand(-40, 40), py + rand(-40, 40)); x.stroke(); }
      });
      const ice = new T.Mesh(new T.CircleGeometry(1, 40), M('#ffffff', { map: iceTex, roughness: 0.08, metalness: 0.35, emissive: '#2b5d86', emissiveIntensity: 0.22 }));
      ice.rotation.x = -Math.PI / 2; ice.scale.set(2.6, 1.8, 1); ice.position.y = 0.06; ice.receiveShadow = true; lake.add(ice);
      const stoneM2 = M('#7d858c', { roughness: 0.95 });
      for (let k = 0; k < 16; k++) {
        const th = k / 16 * 6.283, s = rr(0.22, 0.38), rk = new T.Mesh(new T.DodecahedronGeometry(s, 0), stoneM2);
        rk.position.set(Math.cos(th) * 2.85, s * 0.35, Math.sin(th) * 2.05); rk.scale.y = 0.7; rk.castShadow = true; lake.add(rk);
        const cap = new T.Mesh(new T.SphereGeometry(s * 0.8, 8, 5), snowM); cap.position.set(rk.position.x, s * 0.6, rk.position.z); cap.scale.set(1, 0.4, 1); lake.add(cap);
      }
      [[-7.9, -4.2], [-6.8, -4.6], [-5.6, -5.0]].forEach(([a, b]) => obs.push([a, b, 1.35]));
      const peng = [];
      for (let k = 0; k < 3; k++) {
        const g = new T.Group(), blk = M('#1b1f2a', { roughness: 0.6 }), wht = M('#f4f6f8', { roughness: 0.7 }), org = M('#f08a1c', { roughness: 0.7 });
        g.add(ell(0.2, 0.32, 0.17, blk, 0, 0.36, 0), ell(0.14, 0.24, 0.1, wht, 0.07, 0.34, 0), ell(0.13, 0.12, 0.12, blk, 0, 0.7, 0), cyl(0, 0.03, 0.09, org, 0.13, 0.69, 0, 5));
        g.children[g.children.length - 1].rotation.z = -Math.PI / 2;
        g.add(ell(0.08, 0.02, 0.06, org, 0.05, 0.02, 0.08), ell(0.08, 0.02, 0.06, org, 0.05, 0.02, -0.08));
        const fl = [-1, 1].map(s => { const f = ell(0.04, 0.17, 0.08, blk, 0, -0.1, 0); const p = new T.Group(); p.position.set(0, 0.5, s * 0.19); p.add(f); g.add(p); return { p, s }; });
        g.scale.setScalar(1.45); lake.add(g); peng.push({ g, fl, ph: k * 2.1, rx: 1.2 + k * 0.45, rz: 0.8 + k * 0.25, sp: 0.28 + k * 0.06 });
      }
      anims.push((dt, t) => peng.forEach(q => {
        const w = t * q.sp + q.ph, x = Math.cos(w) * q.rx, z = Math.sin(w) * q.rz, da = -q.rx * Math.sin(w), db = q.rz * Math.cos(w);
        q.g.position.set(x, 0.06, z); q.g.rotation.y = Math.atan2(-db, da); q.g.rotation.z = Math.sin(t * 7 + q.ph) * 0.14;
        q.fl.forEach(f => { f.p.rotation.x = f.s * (0.35 + Math.sin(t * 7 + q.ph) * 0.25); });
      }));

      /* pondok + cerobong berasap */
      const cabin = new T.Group(); cabin.position.set(6.4, 0, -5.4); G.add(cabin);
      const logM = M('#7a5232', { map: barkTex, roughness: 0.95 }), roofB = M('#4b3220', { roughness: 0.9 });
      cabin.add(box(3.1, 1.7, 2.3, logM, 0, 0.85, 0));
      [-1, 1].forEach(s => { const r = box(3.5, 0.14, 1.75, roofB, 0, 2.2, s * 0.6); r.rotation.x = s * 0.62; cabin.add(r); const sn = box(3.55, 0.12, 1.8, whiteM, 0, 2.3, s * 0.6); sn.rotation.x = s * 0.62; cabin.add(sn); });
      const gab = new T.Shape(); gab.moveTo(-1.15, 0); gab.lineTo(1.15, 0); gab.lineTo(0, 0.95);
      [-1.56, 1.56].forEach((x, k) => { const m = new T.Mesh(new T.ShapeGeometry(gab), logM); m.rotation.y = k ? Math.PI / 2 : -Math.PI / 2; m.position.set(x, 1.7, 0); m.castShadow = true; cabin.add(m); });
      cabin.add(box(0.7, 1.15, 0.06, M('#3a2414'), -0.7, 0.58, 1.16));
      const winM = new T.MeshStandardMaterial({ color: '#ffe2ac', emissive: '#ffb458', emissiveIntensity: 0.3, roughness: 0.3 });
      const win = box(0.7, 0.55, 0.06, winM, 0.7, 1.0, 1.16); cabin.add(win);
      cabin.add(box(0.82, 0.07, 0.08, logM, 0.7, 0.7, 1.17), box(0.82, 0.07, 0.08, logM, 0.7, 1.3, 1.17));
      cabin.add(box(0.5, 1.2, 0.5, M('#7a7f86', { roughness: 0.95 }), 1.0, 2.5, -0.4), box(0.62, 0.1, 0.62, whiteM, 1.0, 3.1, -0.4));
      const wHalo = H.glow('#ffb458', 2.2, 0); wHalo.position.set(0.7, 1.0, 1.5); cabin.add(wHalo);
      const wLight = new T.PointLight('#ffb060', 0, 12, 1.7); wLight.position.set(0.7, 1.2, 2.2); cabin.add(wLight);
      NL.add({ halo: wHalo, mat: winM, light: wLight, base: 26, fl: 1, mn: 0.18 });
      obs.push([5.5, -5.4, 1.25], [7.3, -5.4, 1.25]);
      const smoke = [];
      for (let k = 0; k < 7; k++) { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#cfd3d9', transparent: true, opacity: 0, depthWrite: false })); cabin.add(s); smoke.push({ s, k }); }
      anims.push((dt, t) => smoke.forEach(q => { const u = ((t * 0.22 + q.k / 7) % 1); q.s.position.set(1.0 + u * 0.7 + Math.sin(u * 5 + q.k) * 0.15, 3.2 + u * 2.4, -0.4); q.s.scale.setScalar(0.4 + u * 1.5); q.s.material.opacity = Math.sin(u * Math.PI) * 0.42; }));
      const sled = new T.Group(); sled.position.set(4.5, 0, -4.0); sled.rotation.y = 0.5; G.add(sled);
      sled.add(box(0.5, 0.06, 1.1, M('#a8452f'), 0, 0.2, 0), box(0.06, 0.06, 1.2, M('#444'), -0.22, 0.1, 0), box(0.06, 0.06, 1.2, M('#444'), 0.22, 0.1, 0));

      /* manusia salju */
      const sm = new T.Group(); sm.position.set(-2.6, 0, 4.3); sm.rotation.y = 0.3; G.add(sm);
      sm.add(ell(0.5, 0.45, 0.5, snowM, 0, 0.45, 0), ell(0.38, 0.35, 0.38, snowM, 0, 1.12, 0), ell(0.28, 0.27, 0.28, snowM, 0, 1.62, 0));
      const coal = M('#1a1a1a'); sm.add(ell(0.04, 0.04, 0.04, coal, 0.1, 1.68, 0.25), ell(0.04, 0.04, 0.04, coal, -0.1, 1.68, 0.25), ell(0.035, 0.035, 0.035, coal, 0, 1.15, 0.37), ell(0.035, 0.035, 0.035, coal, 0, 0.98, 0.38));
      const nose = cyl(0, 0.04, 0.3, M('#f08a1c'), 0, 1.6, 0.36, 6); nose.rotation.x = Math.PI / 2; sm.add(nose);
      const scarf = new T.Mesh(new T.TorusGeometry(0.27, 0.07, 6, 14), M('#d6342b')); scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.4; sm.add(scarf);
      sm.add(box(0.1, 0.35, 0.05, M('#d6342b'), 0.15, 1.2, 0.27));
      [-1, 1].forEach(s => { const arm = cyl(0.015, 0.02, 0.65, M('#5b3d26'), s * 0.52, 1.18, 0, 4); arm.rotation.z = s * -1.0; sm.add(arm); });
      sm.add(cyl(0.2, 0.2, 0.04, M('#222'), 0, 1.86, 0, 12), cyl(0.14, 0.14, 0.26, M('#222'), 0, 2.0, 0, 12));
      obs.push([-2.6, 4.3, 0.65]);

      /* lentera */
      [[-6.6, -1.2], [6.6, -1.2], [-5.0, 4.5], [3.4, 4.6]].forEach(([a, b], i) => {
        const g = new T.Group(); g.position.set(a, 0, b); G.add(g);
        g.add(cyl(0.05, 0.07, 2.2, M('#4a3320', { map: barkTex }), 0, 1.1, 0, 6), box(0.7, 0.07, 0.07, M('#4a3320'), 0.3, 2.15, 0));
        const gl = new T.MeshStandardMaterial({ color: '#ffe6b8', emissive: '#ffb458', emissiveIntensity: 0, roughness: 0.3 });
        const ln = box(0.22, 0.3, 0.22, gl, 0.58, 1.92, 0); g.add(ln, box(0.28, 0.06, 0.28, M('#2c3035'), 0.58, 2.1, 0));
        const hl = H.glow('#ffb458', 2.4, 0); hl.position.set(0.58, 1.95, 0); g.add(hl);
        NL.add({ halo: hl, mat: gl, fl: 1, ph: i }); obs.push([a, b, 0.25]);
      });
      const lampL = new T.PointLight('#ffc98a', 0, 13, 1.7); lampL.position.set(0, 2.4, 3.2); G.add(lampL); NL.add({ light: lampL, base: 20, fl: 0.5 });

      /* kilau es + salju turun + aurora (CSS) */
      const sp = (() => { const n = 90, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = rr(-9, 9); pos[i * 3 + 1] = 0.08; pos[i * 3 + 2] = rr(-6, 6); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); const p = new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: 6, sizeAttenuation: false, map: glowTex, transparent: true, opacity: 0.6, depthWrite: false, blending: T.AdditiveBlending })); p.frustumCulled = false; G.add(p); return p; })();
      const snow = H.precip({ n: 560, w: 15, d0: 12, d1: 10, top: 9, v0: 0.9, v1: 2.0, color: '#ffffff', size: 7, opacity: 0.92, drift: 0.9, sway: 0.35 }); G.add(snow.obj);

      let lastN = -1;
      return {
        obstacles: obs,
        patrol: [[-4.2, 4.9], [0.2, 5.2], [4.6, 4.9], [8.3, 0.0], [-8.4, 1.8], [-8.2, 4.4], [1.2, -6.3], [8.0, -2.4], [-3.8, 3.2]],
        strike: [[-4, -7.5], [2, -7.8], [9, -2], [-10, 1], [0, -6.2]],
        tile: { rim: '#5a4030', color: '#eaf1f8', map: snowTex },
        update(dt, t) {
          anims.forEach(f => f(dt, t));
          snow.update(dt, 0.34 + env.rain * 0.42 + env.storm * 0.24 + (state.weather === 'Berangin' ? 0.08 : 0), env.wind + env.storm * 0.8, t);
          sp.material.opacity = 0.35 + 0.3 * Math.sin(t * 2.3);
          NL.update(H.dark(), t);
          const n = Math.round(DAYSTATE.night * (1 - env.storm * 0.6) * 20) / 20; if (n !== lastN) { lastN = n; const e = $('mapFx'); if (e) e.style.setProperty('--n', n); }
        },
        atmos() {
          const k = (1 - DAYSTATE.night) * (1 - env.storm * 0.35);
          scene.background.lerp(CL.tmp2.set('#cdd9e8'), 0.7 * k); hemi.color.lerp(CL.tmp2.set('#e2eeff'), 0.45); hemi.groundColor.lerp(CL.tmp2.set('#a9bcd8'), 0.55);
        }
      };
    }
  };
  LFMaps.add(def);
})();
