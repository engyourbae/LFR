/* Map Gurun: grinding 40 petak. Dibangun saat masuk, dibuang saat keluar (diurus maps.js). */
(function () {
  const def = {
    id: 'gurun', name: 'Gurun', sub: 'Oasis Piramida • 40 Petak', unlockCost: 15000, speedMult: 5, coinMult: 1.5, plots: 40, allOpen: true, mutMult: 1,
    plotScale: 0.78, fx: '',
    plotLocal(k) { return [(k % 8 - 3.5) * 1.5, (Math.floor(k / 8) - 2) * 1.5 + 0.2]; },
    build(G, H) {
      const R = H.rng(43), rr = (a, b) => a + R() * (b - a), NL = H.lights();
      const obs = [];
      const poolT = H.tex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,196,110,.75)'); g.addColorStop(1, 'rgba(255,196,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
      const dark = M('#2c3035', { roughness: 0.6 });
      [[-6.4, -3.6], [6.4, -3.6], [-6.4, 3.8], [6.4, 3.8]].forEach(p => {
        const glass = M('#fff1cf', { emissive: '#ffb458', emissiveIntensity: 0 });
        G.add(box(0.12, 1.8, 0.12, dark, p[0], 0.9, p[1]), box(0.3, 0.34, 0.3, glass, p[0], 1.95, p[1]), box(0.42, 0.08, 0.42, dark, p[0], 2.16, p[1]));
        const halo = H.glow('#ffc27a', 2.6, 0); halo.position.set(p[0], 1.95, p[1]); G.add(halo);
        const pool = new T.Mesh(new T.PlaneGeometry(6.5, 6.5), new T.MeshBasicMaterial({ map: poolT, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }));
        pool.rotation.x = -Math.PI / 2; pool.position.set(p[0], 0.03, p[1]); G.add(pool);
        NL.add({ mat: glass, halo }); NL.add({ halo: pool, fl: 0 }); obs.push([p[0], p[1], 0.25]);
      });
      const L = new T.PointLight('#ffd08a', 0, 18, 1.4); L.position.set(0, 4.6, 0.4); G.add(L); NL.add({ light: L, base: 48, fl: 0.3 });
      const flat = (w, d, tex, a, y, b) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), M('#ffffff', { map: tex, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.set(a, y, b); m.receiveShadow = true; G.add(m); };
      const line = (x, col, lw, pts) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); x.stroke(); };
      const dot = (x, col, a, b, r, ry) => { x.fillStyle = col; x.beginPath(); x.ellipse(a, b, r, ry || r, rand(0, 3), 0, 7); x.fill(); };
      const sandT = H.tex(512, 512, (x, w, h) => {
        speckle(x, w, h, '#dcb873', ['#e6c584', '#cfa861', '#edd093', '#c29a55'], 2200, 0.8, 3);
        for (let y = 10; y < h; y += 30) { const ph = rand(0, 6); for (let k = 0; k < 2; k++) line(x, k ? 'rgba(255,238,190,.55)' : 'rgba(150,108,50,.35)', 3, Array.from({ length: 17 }, (_, i) => [i * 32, y + k * 4 + Math.sin(i * 0.8 + ph) * 7])); }
      }, 6);
      flat(34, 34, sandT, 0, 0.002, 0);
      const soil = H.tex(256, 256, (x, w, h) => { speckle(x, w, h, '#8a5c34', ['#764c29', '#9d6d40', '#664020'], 700, 1, 3); for (let y = 0; y < h; y += 32) { x.fillStyle = 'rgba(50,26,8,.35)'; x.fillRect(0, y, w, 6); } }, 3);
      flat(12.6, 8.2, soil, 0, 0.012, 0.2);
      const brick = H.tex(256, 256, (x, w, h) => { speckle(x, w, h, '#c99a4e', ['#b98a40', '#d8aa5e'], 600, 1, 3); for (let r = 0; r < 12; r++) { const y = r * 22; line(x, 'rgba(90,58,20,.6)', 3, [[0, y], [w, y]]); for (let c = r % 2 * 20; c < w; c += 40) line(x, 'rgba(90,58,20,.5)', 2, [[c, y], [c, y + 22]]); } }, 3);
      [[-8.5, -5.5, 3], [-5.2, -7.5, 1.8]].forEach(p => { const m = new T.Mesh(new T.ConeGeometry(p[2], p[2] * 1.2, 4), M('#ffffff', { map: brick, roughness: 1, flatShading: true })); m.position.set(p[0], p[2] * 0.6, p[1]); m.rotation.y = Math.PI / 4; m.castShadow = true; G.add(m); obs.push([p[0], p[1], p[2] * 0.75]); });
      const pond = H.tex(256, 256, (x) => { dot(x, '#b58c4c', 128, 128, 126); dot(x, '#5fae5a', 128, 128, 114); dot(x, '#2fb7c4', 128, 128, 100); dot(x, '#1f93ad', 128, 128, 60); for (let i = 0; i < 16; i++) { const a = rand(60, 180), b = rand(60, 190); line(x, 'rgba(220,255,255,.7)', 2, [[a, b], [a + 10, b - 3], [a + 22, b]]); } });
      const water = new T.Mesh(new T.CircleGeometry(2, 28), M('#ffffff', { map: pond, roughness: 0.25 })); water.rotation.x = -Math.PI / 2; water.position.set(9.2, 0.02, 2); G.add(water); obs.push([9.2, 2, 2]);
      const skin = H.tex(256, 128, (x, w, h) => { x.fillStyle = '#4a9a55'; x.fillRect(0, 0, w, h); for (let c = 0; c < w; c += 32) { x.fillStyle = '#367a42'; x.fillRect(c, 0, 10, h); x.fillStyle = '#6cb872'; x.fillRect(c + 18, 0, 5, h); for (let y = 8; y < h; y += 18) { line(x, '#fff3c4', 1.5, [[c + 1, y - 4], [c + 5, y], [c + 10, y - 4]]); line(x, '#fff3c4', 1.5, [[c + 5, y], [c + 5, y + 5]]); } } });
      const cac = M('#ffffff', { map: skin, roughness: 0.8 }), P = [[-8.5, 2], [-9.5, 5], [7.5, -5.5], [10, -2.5], [4.5, -7]];
      P.forEach(p => obs.push([p[0], p[1], 0.6]));
      const cap = (r, len) => new T.CapsuleGeometry(r, len, 4, 10);
      G.add(H.inst(cap(0.28, 1.5), cac, 5, (k, d) => d.position.set(P[k][0], 1.03, P[k][1]), true));
      /* cabang siku: bentuknya cukup besar supaya tidak disembunyikan mode grafik rendah (v13: radius < 0.45) */
      const siku = new T.CatmullRomCurve3([[0, 0, 0], [0.42, 0.02, 0], [0.6, 0.22, 0], [0.62, 0.75, 0]].map(v => new T.Vector3(v[0], v[1], v[2])));
      const arah = [0, Math.PI, -Math.PI / 2], tinggi = [1.05, 0.65, 0.85], ujung = new T.SphereGeometry(0.15, 8, 6), bunga = new T.SphereGeometry(0.13, 8, 6), pink = M('#ff6f91');
      G.add(H.inst(new T.TubeGeometry(siku, 10, 0.15, 8), cac, 15, (k, d) => { const p = P[k % 5], j = k / 5 | 0; d.position.set(p[0], tinggi[j], p[1]); d.rotation.y = arah[j]; }, true));
      P.forEach(p => {
        arah.forEach((r, j) => { const m = new T.Mesh(ujung, cac); m.position.set(p[0] + Math.cos(r) * 0.62, tinggi[j] + 0.75, p[1] - Math.sin(r) * 0.62); G.add(m); });
        const f = new T.Mesh(bunga, pink); f.position.set(p[0], 2.1, p[1]); G.add(f);
      });
      G.add(H.inst(new T.DodecahedronGeometry(0.3, 0), M('#a9824c', { flatShading: true }), 14, (k, d) => { d.position.set((k % 2 ? 1 : -1) * rr(7.2, 11), 0.12, rr(-6, 6)); d.scale.set(rr(0.5, 1.4), rr(0.4, 0.8), rr(0.5, 1.2)); }));
      const fall = H.precip({ n: 80, w: 11, d0: 7, d1: 7, top: 2.5, v0: 0.1, v1: 0.4, color: '#f3d9a0', size: 3, opacity: 0.6, drift: 3, sway: 0.4 }); G.add(fall.obj);
      return {
        obstacles: obs, patrol: [[-7, 5], [0, 5.4], [7, 5], [7.2, -1], [-7.2, -1], [0, -4.6]], strike: [[-8, -5], [8, -5], [0, -6]],
        tile: { rim: '#8a5a2b', color: '#e6c98f' },
        update(dt, t) { fall.update(dt, 0.7, env.storm, t); NL.update(H.dark(), t); }
      };
    }
  };
  LFMaps.add(def);
})();
