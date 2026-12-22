/* ============================ MAP BARU: PANTAI (pesisir tropis) ============================
   Laut turquoise, pantai berpasir, pohon kelapa, dermaga, kepiting, camar, api unggun.
   Petak berbaris 2×6 menghadap penonton (berbeda dari kebun lama yang melingkar). */
(function () {
  const V3 = T.Vector3;
  const def = {
    id: 'pantai', name: 'Pantai', sub: 'Pesisir • Cuan Besar', unlockCost: 7500, speedMult: 1.6, coinMult: 2.4, plots: 12, mutMult: 1.25,
    plotScale: 1, fx: 'fx-pantai',
    plotLocal(i) { const row = i < 6 ? 0 : 1, col = i % 6; return [(col - 2.5) * 2.15, row ? 1.9 : -0.55]; },
    build(G, H) {
      const R = H.rng(31), rr = (a, b) => a + R() * (b - a), anims = [], obs = [], NL = H.lights();
      const line = (a0, b0, a1, b1, r, step) => { const n = Math.max(1, Math.round(Math.hypot(a1 - a0, b1 - b0) / step)); for (let i = 0; i <= n; i++) obs.push([a0 + (a1 - a0) * i / n, b0 + (b1 - b0) * i / n, r]); };

      /* pasir */
      const sTex = H.tex(512, 512, (x, w, h) => {
        speckle(x, w, h, '#ead9a8', ['#f4e8c2', '#dcc790', '#f0e2b4', '#d3bd86'], 2400, 1, 4);
        x.strokeStyle = 'rgba(190,160,100,.16)'; x.lineWidth = 2; for (let i = 0; i < 14; i++) { const y = Math.random() * h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * .3, y + rand(-9, 9), w * .6, y + rand(-9, 9), w, y); x.stroke(); }
      }, 14);
      const ground = new T.Mesh(new T.CircleGeometry(48, 48), M('#ffffff', { map: sTex, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; G.add(ground);

      /* laut: gradasi dangkal → dalam + riak bergerak + buih ombak */
      const seaTex = H.tex(8, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a4a7e'); g.addColorStop(0.5, '#1788b8'); g.addColorStop(0.86, '#3fcbd0'); g.addColorStop(1, '#8cefe0'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
      const sea = new T.Mesh(new T.PlaneGeometry(130, 32), M('#ffffff', { map: seaTex, roughness: 0.18, metalness: 0.1, emissive: '#0b3a55', emissiveIntensity: 0.25 }));
      sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.05, -4.2 - 16); sea.receiveShadow = true; G.add(sea);
      const ripTex = H.tex(256, 128, (x, w, h) => {
        x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 3; x.lineCap = 'round';
        for (let i = 0; i < 16; i++) { const px = Math.random() * w, py = Math.random() * h, l = rand(14, 34); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l / 2, py - rand(2, 6), px + l, py); x.stroke(); }
      }, 10); ripTex.repeat.set(12, 3);
      const rip = new T.Mesh(new T.PlaneGeometry(130, 32), new T.MeshBasicMaterial({ map: ripTex, transparent: true, opacity: 0.35, depthWrite: false, fog: false }));
      rip.rotation.x = -Math.PI / 2; rip.position.set(0, 0.07, -20.2); G.add(rip);
      const wet = new T.Mesh(new T.PlaneGeometry(130, 2.4), new T.MeshBasicMaterial({ color: '#8c7650', transparent: true, opacity: 0.32, depthWrite: false }));
      wet.rotation.x = -Math.PI / 2; wet.position.set(0, 0.03, -3.3); G.add(wet);
      const foams = [0, 1, 2].map(i => { const f = new T.Mesh(new T.PlaneGeometry(130, 0.32), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); f.rotation.x = -Math.PI / 2; f.position.set(0, 0.09, -4); G.add(f); return f; });
      const glit = [0, 1].map(k => {
        const n = 36, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = rr(-16, 16); pos[i * 3 + 1] = 0.14; pos[i * 3 + 2] = rr(-14, -4.6); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
        const p = new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: 9, sizeAttenuation: false, map: glowTex, transparent: true, opacity: 0.6, depthWrite: false, blending: T.AdditiveBlending })); p.frustumCulled = false; G.add(p); return p;
      });
      line(-16, -3.9, 16, -3.9, 0.6, 1.0);

      /* pohon kelapa */
      const leafGeo = (() => {
        const L = 2.0, W = 0.62, g = new T.PlaneGeometry(L, W, 10, 2), p = g.attributes.position, cols = [], c1 = new T.Color('#2d7a2a'), c2 = new T.Color('#74c442'), c = new T.Color();
        for (let i = 0; i < p.count; i++) {
          const u = clamp((p.getX(i) + L / 2) / L, 0.001, 0.999), vv = p.getY(i) / (W / 2), wid = Math.pow(Math.sin(Math.PI * u), 0.6);
          p.setXYZ(i, u * L, 0.28 * Math.sin(Math.PI * u) - u * u * 0.9 - Math.abs(vv) * 0.1 * wid, vv * (W / 2) * wid);
          c.copy(c1).lerp(c2, u); cols.push(c.r, c.g, c.b);
        }
        g.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); g.computeVertexNormals(); return g;
      })();
      const leafM = M('#ffffff', { vertexColors: true, roughness: 0.8, side: T.DoubleSide }), trunkM = M('#a07a4c', { map: barkTex, roughness: 0.95 }), nutM = M('#5b3a1e');
      const palms = [];
      [[-8.8, -2.3, 3.4, 0.5], [-9.9, 1.9, 3.0, 2.2], [9.4, -2.3, 3.6, 3.4], [10.3, 1.5, 2.9, 5.5], [-6.6, 5.1, 2.6, 1.0], [-3.7, 5.6, 2.4, 4.4]].forEach(([ax, bz, h, ang], i) => {
        const g = new T.Group(), lx = Math.cos(ang) * 0.9, lz = Math.sin(ang) * 0.9;
        const curve = new T.CatmullRomCurve3([new V3(0, 0, 0), new V3(lx * 0.2, h * 0.35, lz * 0.2), new V3(lx * 0.6, h * 0.72, lz * 0.6), new V3(lx, h, lz)]);
        const tr = new T.Mesh(new T.TubeGeometry(curve, 10, 0.14, 6, false), trunkM); tr.castShadow = true; tr.receiveShadow = true; g.add(tr);
        const crown = new T.Group(); crown.position.set(lx, h, lz); g.add(crown);
        for (let k = 0; k < 9; k++) { const lf = new T.Mesh(leafGeo, leafM); lf.rotation.set(0, k * Math.PI * 2 / 9 + rr(-0.2, 0.2), rr(-0.4, 0.12)); lf.scale.setScalar(rr(0.85, 1.15)); lf.castShadow = true; crown.add(lf); }
        for (let k = 0; k < 3; k++) crown.add(ell(0.1, 0.1, 0.1, nutM, Math.cos(k * 2.1) * 0.14, -0.1, Math.sin(k * 2.1) * 0.14));
        g.position.set(ax, 0, bz); G.add(g); palms.push({ crown, ph: i * 1.3 }); obs.push([ax, bz, 0.4]);
      });
      anims.push((dt, t) => palms.forEach(p => { const w = 0.03 + env.wind * 0.07 + env.storm * 0.05; p.crown.rotation.z = Math.sin(t * (1 + env.wind) + p.ph) * w; p.crown.rotation.x = Math.cos(t * 0.8 + p.ph) * w * 0.8; }));

      /* payung pantai + handuk */
      const stripeTex = H.tex(128, 8, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#e8483a'; x.fillRect(i * 16, 0, 16, h); } });
      const towelTex = H.tex(64, 64, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fff2d0' : '#3aa6d8'; x.fillRect(0, i * 8, w, 8); } });
      [[-5.3, 4.5, 0.2, '#e8483a'], [-1.6, 5.0, -0.15, '#f2b632'], [2.2, 4.4, 0.1, '#35b4a0']].forEach(([ax, bz, tilt], i) => {
        const u = new T.Group(); u.position.set(ax, 0, bz); G.add(u);
        u.add(cyl(0.04, 0.04, 2.1, M('#e8e4da'), 0, 1.05, 0, 6));
        const cano = new T.Mesh(new T.ConeGeometry(1.2, 0.5, 12), M('#ffffff', { map: stripeTex, roughness: 0.8 })); cano.position.y = 2.2; cano.castShadow = true; u.add(cano);
        u.rotation.z = tilt * 0.4; u.add(box(1.3, 0.03, 0.72, M('#ffffff', { map: towelTex }), 0.3, 0.03, 0.8));
        obs.push([ax, bz, 0.25]);
      });

      /* batu-batu di tepi laut */
      const rockM = M('#8a8f90', { roughness: 0.95 });
      [[3.8, -2.3, 0.5], [4.5, -2.0, 0.34], [3.4, -1.9, 0.28], [-2.8, -2.6, 0.4], [-2.3, -2.3, 0.26]].forEach(([ax, bz, s]) => { const rk = new T.Mesh(new T.DodecahedronGeometry(s, 0), rockM); rk.position.set(ax, s * 0.5, bz); rk.scale.y = 0.7; rk.rotation.set(rr(0, 3), rr(0, 3), 0); rk.castShadow = true; rk.receiveShadow = true; G.add(rk); obs.push([ax, bz, s * 1.0]); });

      /* dermaga + perahu */
      const plank = M('#a77643', { map: plankTex, roughness: 0.9 });
      G.add(H.inst(BOX, plank, 20, (i, d) => { d.position.set(-7.4, 0.5, -2.2 - i * 0.34); d.scale.set(1.75, 0.07, 0.31); }, true));
      G.add(H.inst(new T.CylinderGeometry(0.1, 0.1, 1.3, 6), M('#6b4a2b', { map: barkTex }), 14, (i, d) => { d.position.set(-7.4 + (i % 2 ? 0.85 : -0.85), 0.1, -2.5 - Math.floor(i / 2) * 1.0); }, true));
      const boat = new T.Group(); boat.position.set(-4.8, 0, -6.2); G.add(boat);
      boat.add(ell(1.15, 0.38, 0.5, M('#8b5a2b'), 0, 0.12, 0), ell(1.0, 0.1, 0.4, M('#c9955a'), 0, 0.34, 0), cyl(0.04, 0.04, 2.2, M('#e8e4da'), -0.1, 1.4, 0, 6));
      const sailS = new T.Shape(); sailS.moveTo(0, 0); sailS.lineTo(1.1, 0); sailS.lineTo(0, 1.9);
      const sail = new T.Mesh(new T.ShapeGeometry(sailS), M('#fffaf0', { side: T.DoubleSide, roughness: 0.9 })); sail.position.set(0.0, 0.5, 0); sail.castShadow = true; boat.add(sail);
      const boat2 = boat.clone(); boat2.scale.setScalar(0.7); boat2.position.set(4, 0, -8.2); G.add(boat2);
      anims.push((dt, t) => {
        boat.position.y = 0.05 + Math.sin(t * 1.3) * 0.05; boat.rotation.z = Math.sin(t * 1.1) * 0.05; boat.rotation.x = Math.cos(t * 0.9) * 0.03;
        boat2.position.x = 4 + Math.sin(t * 0.06) * 5; boat2.position.y = 0.05 + Math.sin(t * 1.5 + 1) * 0.05; boat2.rotation.z = Math.sin(t * 1.2 + 1) * 0.06;
      });

      /* kepiting */
      const crabs = [];
      for (let k = 0; k < 3; k++) {
        const c = new T.Group(), m = M('#e2492f', { roughness: 0.6 });
        c.add(ell(0.17, 0.1, 0.12, m, 0, 0.1, 0)); const claws = [];
        [-1, 1].forEach(s => { const cl = ell(0.07, 0.05, 0.05, m, s * 0.23, 0.14, 0.1); c.add(cl); claws.push(cl); c.add(cyl(0.012, 0.012, 0.07, M('#222'), s * 0.06, 0.2, 0.08, 4)); for (let q = 0; q < 3; q++) { const l = cyl(0.01, 0.01, 0.16, m, s * 0.2, 0.06, -0.06 + q * 0.06, 4); l.rotation.z = s * 0.9; c.add(l); } });
        c.scale.setScalar(1.3); c.position.set(-3 + k * 3.4, 0, 3.7 + k * 0.1); G.add(c); crabs.push({ c, claws, a0: c.position.x, ph: k * 2.1, sp: 0.35 + k * 0.1 });
      }
      anims.push((dt, t) => crabs.forEach(cb => {
        const s = Math.sin(t * cb.sp + cb.ph), walking = Math.abs(Math.cos(t * cb.sp + cb.ph)) > 0.25;
        cb.c.position.x = cb.a0 + s * 1.7; cb.c.position.y = walking ? Math.abs(Math.sin(t * 14 + cb.ph)) * 0.02 : 0;
        cb.claws.forEach((cl, i) => { cl.rotation.z = Math.sin(t * 6 + i * 3 + cb.ph) * (walking ? 0.2 : 0.7); });
      }));

      /* camar */
      const gulls = [];
      for (let k = 0; k < 3; k++) {
        const g = new T.Group(), wm = M('#ffffff', { roughness: 0.8, side: T.DoubleSide }), wings = [];
        g.add(ell(0.15, 0.07, 0.06, wm), ell(0.05, 0.045, 0.045, wm, 0.15, 0.03, 0), cyl(0.0, 0.015, 0.06, M('#f0a020'), 0.22, 0.02, 0, 4));
        [-1, 1].forEach(s => { const p = new T.Group(); p.position.set(0, 0.03, s * 0.05); p.add(box(0.2, 0.012, 0.5, wm, 0, 0, s * 0.25)); g.add(p); wings.push({ p, s }); });
        g.scale.setScalar(1.5); G.add(g); gulls.push({ g, wings, ph: k * 2.1, rx: 5 + k * 1.6, rz: 1.5 + k * 0.5, sp: 0.35 + k * 0.07 });
      }
      anims.push((dt, t) => gulls.forEach(s => {
        const w = t * s.sp + s.ph, da = -s.rx * Math.sin(w), db = s.rz * Math.cos(w);
        s.g.position.set(Math.cos(w) * s.rx + (s.ph - 2) * 1.2, 3.1 + Math.sin(w * 2) * 0.3, -6.0 + Math.sin(w) * s.rz); s.g.rotation.y = Math.atan2(-db, da);
        s.wings.forEach(q => { q.p.rotation.x = q.s * Math.sin(t * 7 + s.ph) * 0.55; });
      }));

      /* kerang & rumput pantai */
      const shellCols = ['#f7d4d0', '#fff1dc', '#f4c7a8', '#ffffff'];
      G.add(H.inst(new T.ConeGeometry(0.1, 0.14, 6), M('#ffffff', { roughness: 0.6 }), 26, (i, d, im) => {
        d.position.set(rr(-9, 9), 0.05, rr(-2.4, 5.6)); d.rotation.set(rr(1.2, 1.7), rr(0, 6), 0); im.setColorAt(i, new T.Color(shellCols[i % 4]));
      }, false));
      const tuft = new T.ConeGeometry(0.04, 0.5, 4); tuft.translate(0, 0.25, 0);
      G.add(H.inst(tuft, M('#9cb85a', { roughness: 1 }), 150, (i, d) => { let a, b; do { a = rr(-17, 17); b = rr(-2.6, 8); } while (Math.abs(a) < 7.3 && b < 5); d.position.set(a, 0, b); d.rotation.set(rr(-0.3, 0.3), rr(0, 6), rr(-0.3, 0.3)); d.scale.setScalar(rr(0.7, 1.6)); }, false));

      /* api unggun + obor tiki */
      const fire = new T.Group(); fire.position.set(4.4, 0, 4.3); G.add(fire);
      const logM = M('#5b3a1e', { map: barkTex });
      for (let k = 0; k < 5; k++) { const l = cyl(0.07, 0.07, 0.8, logM, 0, 0.3, 0, 6); l.rotation.set(0.9, k * 1.256, 0); l.position.set(Math.cos(k * 1.256) * 0.2, 0.28, Math.sin(k * 1.256) * 0.2); fire.add(l); }
      for (let k = 0; k < 9; k++) { const s = new T.Mesh(new T.DodecahedronGeometry(0.14, 0), rockM); s.position.set(Math.cos(k * 0.698) * 0.62, 0.1, Math.sin(k * 0.698) * 0.62); s.castShadow = true; fire.add(s); }
      const flameM = new T.MeshBasicMaterial({ color: '#ffb23a', transparent: true, opacity: 0.92, depthWrite: false });
      const flame = new T.Mesh(new T.ConeGeometry(0.3, 0.9, 7), flameM); flame.position.y = 0.6; fire.add(flame);
      const flame2 = new T.Mesh(new T.ConeGeometry(0.17, 0.6, 6), new T.MeshBasicMaterial({ color: '#fff2b0', transparent: true, opacity: 0.95, depthWrite: false })); flame2.position.y = 0.5; fire.add(flame2);
      const fHalo = H.glow('#ff9a3a', 3.0, 0.5); fHalo.position.y = 0.8; fire.add(fHalo);
      const fLight = new T.PointLight('#ff8a2a', 0, 13, 1.6); fLight.position.set(0, 1.0, 0); fire.add(fLight);
      [[-1.1, 0.2], [0.9, 0.9], [0.2, -1.2]].forEach(([x, z]) => { const lg = cyl(0.17, 0.17, 0.75, logM, x, 0.18, z, 8); lg.rotation.z = Math.PI / 2; lg.rotation.y = Math.atan2(x, z); fire.add(lg); });
      obs.push([4.4, 4.3, 1.1]);
      anims.push((dt, t) => {
        const f = 1 + Math.sin(t * 17) * 0.1 + Math.sin(t * 29) * 0.07;
        flame.scale.set(1 + Math.sin(t * 11) * 0.08, f, 1 + Math.cos(t * 13) * 0.08); flame2.scale.set(1, f * 1.1, 1); flame.rotation.y = t * 2;
        const on = Math.max(0.3, smooth(0.18, 0.55, H.dark()));
        fLight.intensity = on * 30 * f; fHalo.material.opacity = on * 0.85 * f;
      });
      const torches = [];
      [[-6.9, -0.55], [6.9, -0.55], [-6.9, 1.9], [6.9, 1.9]].forEach(([ax, bz]) => {
        const g = new T.Group(); g.position.set(ax, 0, bz); G.add(g);
        g.add(cyl(0.045, 0.06, 1.7, M('#7a5230', { map: barkTex }), 0, 0.85, 0, 6), cyl(0.11, 0.07, 0.14, M('#4a3320'), 0, 1.76, 0, 8));
        const fl = new T.Mesh(new T.ConeGeometry(0.1, 0.34, 6), new T.MeshBasicMaterial({ color: '#ffa530', transparent: true, opacity: 0.95, depthWrite: false })); fl.position.y = 2.0; g.add(fl);
        const hl = H.glow('#ffb060', 1.9, 0); hl.position.y = 2.0; g.add(hl); torches.push({ fl, hl, ph: ax + bz }); obs.push([ax, bz, 0.2]);
      });
      anims.push((dt, t) => { const on = smooth(0.18, 0.55, H.dark()); torches.forEach(q => { const f = 1 + Math.sin(t * 15 + q.ph) * 0.12; q.fl.visible = on > 0.05; q.fl.scale.set(1, f * (0.4 + on * 0.6), 1); q.hl.material.opacity = on * 0.8 * f; }); });

      const fxEl = () => $('mapFx'); let lastD = -1;
      return {
        obstacles: obs,
        patrol: [[-4, 4.8], [0.5, 5.2], [6.2, 4.9], [8.3, 0.8], [-8.3, 1.0], [-8.2, 4.2], [0, -2.1], [3.8, 3.0], [-3.4, 3.2]],
        strike: [[-3, -7], [3, -8], [8, -3], [-9, -2], [0, -5.5]],
        tile: { rim: '#7a5a3a', color: '#e8d6a2', map: sTex },
        update(dt, t) {
          anims.forEach(f => f(dt, t)); const storm = env.storm;
          ripTex.offset.x += dt * (0.018 + storm * 0.05); ripTex.offset.y += dt * 0.007;
          foams.forEach((f, i) => { const k = ((t * (0.16 + storm * 0.1) + i / 3) % 1); f.position.z = -4.3 + k * (1.5 + storm * 0.6); f.material.opacity = Math.sin(k * Math.PI) * (0.5 + storm * 0.3); });
          glit.forEach((p, i) => { p.material.opacity = (0.35 + 0.35 * Math.sin(t * 3 + i * 3)) * (1 - DAYSTATE.night * 0.7); });
          NL.update(H.dark(), t);
        },
        atmos() {
          const k = (1 - DAYSTATE.night) * (1 - env.storm * 0.75);
          scene.background.lerp(CL.tmp2.set('#79d3e6'), 0.5 * k); hemi.groundColor.lerp(CL.tmp2.set('#d8c18a'), 0.25 * k);
          const d = Math.round(k * 20) / 20; if (d !== lastD) { lastD = d; const e = fxEl(); if (e) e.style.setProperty('--d', d); }
        }
      };
    }
  };
  LFMaps.add(def);
})();
