/* Map Sakura: grinding 40 petak. Dibangun saat masuk, dibuang saat keluar (diurus maps.js). */
(function () {
  const def = {
    id: 'sakura', name: 'Sakura', sub: 'Taman Jepang • 40 Petak', unlockCost: 9000, speedMult: 4.6, coinMult: 1.2, plots: 40, allOpen: true, mutMult: 1,
    plotScale: 0.78, fx: '',
    plotLocal(k) { return [(k % 8 - 3.5) * 1.5, (Math.floor(k / 8) - 2) * 1.5 + 0.2]; },
    build(G, H) {
      const R = H.rng(21), rr = (a, b) => a + R() * (b - a), NL = H.lights();
      const floor = new T.Mesh(new T.CircleGeometry(15, 40), M('#8fae6a', { roughness: 0.95 }));
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; G.add(floor);
      /* identitas: gerbang torii merah, pohon sakura, lentera batu */
      const red = M('#c8372d'), obs = [[-2, -6, 0.4], [2, -6, 0.4]];
      G.add(box(0.35, 3.2, 0.35, red, -2, 1.6, -6), box(0.35, 3.2, 0.35, red, 2, 1.6, -6), box(5.4, 0.3, 0.5, red, 0, 3.3, -6), box(4.4, 0.22, 0.35, red, 0, 2.7, -6));
      const P = [[-9, -4], [-9.5, 1], [-8.5, 5], [9, -4], [9.5, 1], [8.5, 5], [-5.5, -6.5], [5.5, -6.5]];
      P.forEach(p => obs.push([p[0], p[1], 0.5]));
      G.add(H.inst(new T.CylinderGeometry(0.18, 0.28, 1.6, 6), M('#5a3a30'), 8, (k, d) => d.position.set(P[k][0], 0.8, P[k][1]), true));
      G.add(H.inst(new T.IcosahedronGeometry(1, 0), M('#f4a9c4', { flatShading: true }), 24, (k, d) => {
        const p = P[k % 8]; d.position.set(p[0] + rr(-0.7, 0.7), rr(1.8, 2.6), p[1] + rr(-0.6, 0.6)); d.scale.setScalar(rr(0.6, 1));
      }));
      [-6.9, 6.9].forEach(a => {
        G.add(box(0.25, 0.9, 0.25, M('#9a9a92'), a, 0.45, 3));
        const lm = M('#fff1c4', { emissive: '#ffb347', emissiveIntensity: 0 }); G.add(box(0.5, 0.4, 0.5, lm, a, 1.1, 3));
        obs.push([a, 3, 0.35]); NL.add({ mat: lm });
      });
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
