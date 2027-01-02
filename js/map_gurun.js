/* Map Gurun: grinding 40 petak. Dibangun saat masuk, dibuang saat keluar (diurus maps.js). */
(function () {
  const def = {
    id: 'gurun', name: 'Gurun', sub: 'Oasis Piramida • 40 Petak', unlockCost: 15000, speedMult: 5, coinMult: 1.5, plots: 40, allOpen: true, mutMult: 1,
    plotScale: 0.78, fx: '',
    plotLocal(k) { return [(k % 8 - 3.5) * 1.5, (Math.floor(k / 8) - 2) * 1.5 + 0.2]; },
    build(G, H) {
      const R = H.rng(43), rr = (a, b) => a + R() * (b - a), NL = H.lights();
      const floor = new T.Mesh(new T.CircleGeometry(15, 40), M('#dcb873', { roughness: 0.95 }));
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; G.add(floor);
      /* identitas: piramida, kaktus, kolam oasis, obor */
      const obs = [[-8.5, -5, 2.2], [9.2, 2, 1.8]], sand = M('#c99a4e', { flatShading: true });
      [[-8.5, -5.5, 3], [-5.2, -7.5, 1.8]].forEach(p => { const m = new T.Mesh(new T.ConeGeometry(p[2], p[2] * 1.2, 4), sand); m.position.set(p[0], p[2] * 0.6, p[1]); m.rotation.y = Math.PI / 4; m.castShadow = true; G.add(m); });
      const water = new T.Mesh(new T.CircleGeometry(1.6, 24), M('#2fb7c4', { roughness: 0.2 })); water.rotation.x = -Math.PI / 2; water.position.set(9.2, 0.03, 2); G.add(water);
      const P = [[-8.5, 2], [-9.5, 5], [7.5, -5.5], [10, -2.5], [4.5, -7]];
      P.forEach(p => obs.push([p[0], p[1], 0.4]));
      const green = M('#3f8f4e');
      G.add(H.inst(new T.CylinderGeometry(0.22, 0.22, 1.7, 7), green, 5, (k, d) => d.position.set(P[k][0], 0.85, P[k][1]), true));
      G.add(H.inst(new T.CylinderGeometry(0.12, 0.12, 0.7, 6), green, 5, (k, d) => { d.position.set(P[k][0] + 0.35, 1.15, P[k][1]); d.rotation.z = -0.6; }));
      [-6.9, 6.9].forEach(a => {
        G.add(box(0.14, 1.3, 0.14, M('#5a3a20'), a, 0.65, -3));
        const fm = M('#ffb347', { emissive: '#ff6a00', emissiveIntensity: 0 }); G.add(box(0.28, 0.32, 0.28, fm, a, 1.45, -3));
        obs.push([a, -3, 0.3]); NL.add({ mat: fm });
      });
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
