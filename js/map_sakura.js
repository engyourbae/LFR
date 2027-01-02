/* Map Sakura: grinding 40 petak. Dibangun saat masuk, dibuang saat keluar (diurus maps.js). */
(function () {
  const def = {
    id: 'sakura', name: 'Sakura', sub: 'Taman Jepang • 40 Petak', unlockCost: 9000, speedMult: 4.6, coinMult: 1.2, plots: 40, allOpen: true, mutMult: 1,
    plotScale: 0.78, fx: '',
    plotLocal(k) { return [(k % 8 - 3.5) * 1.5, (Math.floor(k / 8) - 2) * 1.5 + 0.2]; },
    build(G, H) {
      const R = H.rng(21), rr = (a, b) => a + R() * (b - a), NL = H.lights();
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
      const grass = H.tex(512, 512, (x, w, h) => {
        speckle(x, w, h, '#7fa85a', ['#8fba66', '#6f984c', '#9cc672', '#638a43'], 1600, 1.5, 6);
        for (let i = 0; i < 700; i++) { const a = rand(0, w), b = rand(0, h); line(x, 'rgba(55,100,40,.45)', 1.3, [[a, b], [a + rand(-3, 3), b - rand(4, 9)]]); }
        for (let i = 0; i < 90; i++) dot(x, i % 3 ? '#f7bdd2' : '#ffe3ee', rand(0, w), rand(0, h), 4, 2.2);
      }, 6);
      flat(34, 34, grass, 0, 0.002, 0);
      const soil = H.tex(256, 256, (x, w, h) => { speckle(x, w, h, '#5e4030', ['#4d3325', '#6f4e3a', '#3f2a1e'], 700, 1, 3); for (let y = 0; y < h; y += 32) { x.fillStyle = 'rgba(30,15,8,.35)'; x.fillRect(0, y, w, 6); } }, 3);
      flat(12.6, 8.2, soil, 0, 0.012, 0.2);
      const stone = H.tex(256, 256, (x, w, h) => { speckle(x, w, h, '#77715f', ['#6a6455', '#858070'], 300, 1, 3); for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) dot(x, r % 2 ? '#bdb7a6' : '#aaa493', 64 + c * 128 + rand(-10, 10), 32 + r * 64, 52, 26); });
      flat(2.4, 4.4, stone, 0, 0.018, 6.6);
      const bark = H.tex(128, 256, (x, w, h) => { speckle(x, w, h, '#6a4436', ['#55352a', '#7d5344'], 250, 1, 4); for (let i = 0; i < 40; i++) { const a = rand(0, w), b = rand(0, h); line(x, 'rgba(35,18,12,.6)', 2, [[a, b], [a + rand(-5, 5), b + 24], [a + rand(-5, 5), b + 48]]); } });
      const bloom = H.tex(256, 256, (x) => {
        for (let i = 0; i < 12; i++) dot(x, i % 2 ? '#5f8f45' : '#79a955', 128 + rand(-85, 85), 128 + rand(-85, 85), 17, 7);
        for (let i = 0; i < 55; i++) { const r = rand(0, 95), t = rand(0, 7), a = 128 + Math.cos(t) * r, b = 128 + Math.sin(t) * r, c = ['#f7a8c6', '#ffc6da', '#ee8fb3', '#ffe0ec'][i % 4];
          for (let p = 0; p < 5; p++) dot(x, c, a + Math.cos(p * 1.257) * 10, b + Math.sin(p * 1.257) * 10, 9); dot(x, '#d2527f', a, b, 4); dot(x, '#ffe27a', a, b, 2); }
      });
      const P = [[-9, -4], [-9.5, 1], [-8.5, 5], [9, -4], [9.5, 1], [8.5, 5], [-4.8, -6.5], [4.8, -6.5]];
      P.forEach(p => obs.push([p[0], p[1], 0.5]));
      const wood = M('#ffffff', { map: bark, roughness: 0.95 });
      G.add(H.inst(new T.CylinderGeometry(0.16, 0.34, 2, 8), wood, 8, (k, d) => d.position.set(P[k][0], 1, P[k][1]), true));
      G.add(H.inst(new T.CylinderGeometry(0.06, 0.13, 1.1, 5), wood, 16, (k, d) => { const p = P[k % 8], s = k < 8 ? 1 : -1; d.position.set(p[0] + s * 0.4, 2, p[1]); d.rotation.z = -s * 0.8; }));
      G.add(H.inst(new T.PlaneGeometry(1.5, 1.5), M('#ffffff', { map: bloom, alphaTest: 0.5, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: bloom, emissiveIntensity: 0.12 }), 144, (k, d) => {
        const p = P[k % 8]; d.position.set(p[0] + rr(-1, 1), rr(2.1, 3.3), p[1] + rr(-0.8, 0.8)); d.rotation.set(rr(-0.9, 0.2), rr(-0.4, 1.6), rr(0, 6)); d.scale.setScalar(rr(0.75, 1.15));
      }));
      const lacquer = H.tex(128, 128, (x, w, h) => { speckle(x, w, h, '#c23a2e', ['#b03228', '#d04a3b'], 150, 1, 3); for (let i = 0; i < 12; i++) line(x, 'rgba(80,10,8,.35)', 1.5, [[i * 11, 0], [i * 11 + rand(-4, 4), h]]); });
      const red = M('#ffffff', { map: lacquer, roughness: 0.6 });
      G.add(box(0.35, 3.2, 0.35, red, -2, 1.6, -6), box(0.35, 3.2, 0.35, red, 2, 1.6, -6), box(5.4, 0.3, 0.5, red, 0, 3.3, -6), box(4.4, 0.22, 0.35, red, 0, 2.7, -6));
      obs.push([-2, -6, 0.4], [2, -6, 0.4]);
      const face = H.tex(128, 192, (x, w, h) => { x.fillStyle = '#c8372d'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7d1c16'; x.lineWidth = 6; x.strokeRect(5, 5, w - 10, h - 10); x.fillStyle = '#2b1210'; x.fillRect(26, 40, 76, 12); x.fillStyle = '#fff6e6'; x.fillRect(30, 76, 68, 64); line(x, '#c8372d', 5, [[34, 84], [64, 110], [94, 84]]); });
      const mm = M('#ffffff', { map: face, roughness: 0.5 });
      G.add(box(0.16, 0.6, 0.16, dark, 3.4, 0.3, 5), box(0.72, 1.05, 0.6, mm, 3.4, 1.1, 5), box(0.86, 0.14, 0.74, red, 3.4, 1.7, 5)); obs.push([3.4, 5, 0.5]);
      const fall = H.precip({ n: 90, w: 11, d0: 7, d1: 7, top: 6, v0: 0.5, v1: 1.1, color: '#ffc1d8', size: 6, opacity: 0.9, drift: 1, sway: 0.8 }); G.add(fall.obj);
      return {
        obstacles: obs, patrol: [[-7, 5], [0, 5.4], [7, 5], [7.2, -1], [-7.2, -1], [0, -4.6]], strike: [[-8, -5], [8, -5], [0, -6]],
        tile: { rim: '#6b3f3a', color: '#d8c3b0' },
        update(dt, t) { fall.update(dt, 0.7, env.storm, t); NL.update(H.dark(), t); }
      };
    }
  };
  LFMaps.add(def);
})();
