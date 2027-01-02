/* v44: Kakao, Pisang, Mangga, Kurma. Bentuk dibuat mengikuti tanaman asli, geometri dipakai bersama agar ringan. */
(function () {
  const V = (x, y, z) => new T.Vector3(x, y, z), UP = V(0, 1, 0);
  const pos = (a, r, y) => V(Math.cos(a) * r, y, Math.sin(a) * r);
  /* gabungkan banyak potongan menjadi satu geometri per warna */
  function kumpul() {
    const map = new Map();
    const add = (warna, geo, m) => {
      const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m);
      if (!map.has(warna)) map.set(warna, { p: [], n: [] });
      const d = map.get(warna); d.p.push(...g.attributes.position.array); d.n.push(...g.attributes.normal.array); g.dispose();
    };
    const hasil = () => [...map].map(([warna, d]) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(d.p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(d.n, 3));
      return [warna, g];
    });
    return { add, hasil };
  }
  const arahkan = (p, d, s) => new T.Matrix4().compose(p, new T.Quaternion().setFromUnitVectors(UP, d.clone().normalize()), s || V(1, 1, 1));
  function ranting(k, warna, a, b, r1, r2) {   // batang dari titik a ke b
    const d = b.clone().sub(a);
    k.add(warna, new T.CylinderGeometry(r2, r1, d.length(), 7), arahkan(a.clone().add(b).multiplyScalar(0.5), d));
  }
  /* helai daun: meruncing di kedua ujung, terlipat di tulang tengah, ujungnya melengkung turun */
  function daun(k, warna, pangkal, arah, pj, lb, turun, tulang) {
    const S = 7, p = [], samping = new T.Vector3().crossVectors(arah, UP).normalize();
    const titik = t => pangkal.clone().addScaledVector(arah.clone().normalize(), pj * t).add(V(0, -turun * t * t, 0));
    const tepi = (t, s) => titik(t).addScaledVector(samping, s * lb / 2 * Math.pow(Math.sin(Math.PI * Math.min(0.97, t * 0.94 + 0.03)), 0.7)).add(V(0, lb * 0.12, 0));
    for (let i = 0; i < S; i++) for (const s of [-1, 1]) {
      const a = titik(i / S), b = titik((i + 1) / S), c = tepi((i + 1) / S, s), d = tepi(i / S, s);
      [a, b, c, a, c, d].forEach(v => p.push(v.x, v.y, v.z));
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
    k.add(warna, g, new T.Matrix4()); g.dispose();
    if (tulang) for (let i = 0; i < 5; i++) ranting(k, tulang, titik(i / 5.4), titik((i + 1) / 5.4), 0.012 * (1 - i / 6), 0.012 * (1 - (i + 1) / 6));
  }
  const bola = new T.IcosahedronGeometry(1, 2);
  const lonjong = (k, warna, p, rx, ry, arah) => k.add(warna, bola, arahkan(p, arah || UP, V(rx, ry, rx)));
  const simpan = {};
  function buat(id, warnaBuah, bentuk) {
    BUILDERS[id] = mut => {
      if (!simpan[id]) { const tubuh = kumpul(), buah = kumpul(); bentuk(tubuh, buah); simpan[id] = { tubuh: tubuh.hasil(), buah: buah.hasil() }; }
      const p = { leaves: new T.Group(), fruit: new T.Group() };
      const pasang = (grp, g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; grp.add(o); };
      simpan[id].tubuh.forEach(([w, g]) => pasang(p.leaves, g, M(w, { side: T.DoubleSide })));
      simpan[id].buah.forEach(([w, g]) => pasang(p.fruit, g, fruitMat(w === 'kulit' ? warnaBuah : w, w === 'kulit' ? mut : null)));
      return p;
    };
  }

  /* KAKAO: buah lonjong beralur menempel langsung di batang, daun panjang menggantung */
  buat('kakao', '#b5502a', (k, f) => {
    ranting(k, '#6b4a34', V(0, 0, 0), V(0, 0.75, 0), 0.08, 0.055);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257, ujung = pos(a, 0.3, 0.98);
      ranting(k, '#6b4a34', V(0, 0.72, 0), ujung, 0.035, 0.015);
      for (const s of [-0.7, 0, 0.7]) daun(k, i % 2 ? '#2f6b2c' : '#4b8a36', ujung, pos(a + s, 1, 0.1), 0.48, 0.2, 0.28, '#8fae55');
    }
    [[0.3, 0.52], [2.5, 0.34], [4.4, 0.6]].forEach(([a, y]) => {
      const p = pos(a, 0.15, y);
      ranting(k, '#5a7a30', pos(a, 0.05, y + 0.17), p.clone().add(V(0, 0.13, 0)), 0.012, 0.012);
      lonjong(f, 'kulit', p, 0.075, 0.16);
      for (let j = 0; j < 8; j++) lonjong(f, 'kulit', p.clone().add(pos(j * 0.785, 0.062, 0)), 0.022, 0.13);
      lonjong(f, 'kulit', p.clone().add(V(0, -0.16, 0)), 0.022, 0.04);
    });
  });

  /* PISANG: batang semu berlapis, daun lebar bertulang, tandan bersisir dengan jantung di ujung */
  buat('pisang', '#f2c92e', (k, f) => {
    ranting(k, '#7f9c45', V(0, 0, 0), V(0, 0.95, 0), 0.12, 0.065);
    ranting(k, '#6d5a30', V(0, 0, 0), V(0, 0.35, 0), 0.127, 0.1);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4, naik = 0.5 + (i % 3) * 0.45, p = pos(a, 0.16, 1.05 + naik * 0.2);
      ranting(k, '#93ad4e', V(0, 0.9, 0), p, 0.03, 0.018);
      daun(k, i % 2 ? '#4f9a32' : '#69b040', p, pos(a, 1, naik), 0.8, 0.34, 0.5, '#c3d676');
    }
    const a = 1.1, puncak = pos(a, 0.22, 1.08), bawah = pos(a, 0.34, 0.5);
    ranting(k, '#6f8a36', V(0, 0.95, 0), puncak, 0.03, 0.025); ranting(k, '#6f8a36', puncak, bawah, 0.025, 0.018);
    for (let s = 0; s < 4; s++) {
      const c = puncak.clone().lerp(bawah, 0.08 + s * 0.23);
      for (let i = 0; i < 8; i++) {
        const luar = pos(i * 0.785 + s * 0.4, 1, 0), p0 = c.clone().addScaledVector(luar, 0.065), p1 = p0.clone().addScaledVector(luar, 0.045).add(V(0, 0.075, 0));
        lonjong(f, 'kulit', p0, 0.024, 0.06, luar.clone().add(V(0, 0.4, 0)));
        lonjong(f, 'kulit', p1, 0.021, 0.055, V(luar.x * 0.35, 1, luar.z * 0.35));
        lonjong(f, '#5b3d1c', p1.clone().add(V(0, 0.055, 0)), 0.008, 0.012);
      }
    }
    lonjong(f, '#7c1f3f', bawah.clone().add(V(0, -0.11, 0)), 0.06, 0.11);
  });

  /* MANGGA: tajuk rimbun berdaun lanset, buah gemuk agak bengkok menggantung pada tangkai panjang */
  buat('mangga', '#f0a51e', (k, f) => {
    ranting(k, '#5f4632', V(0, 0, 0), V(0, 0.6, 0), 0.1, 0.07);
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9, ujung = i === 6 ? V(0, 1.38, 0) : pos(a, 0.34, 0.98 + (i % 2) * 0.18);
      ranting(k, '#5f4632', V(0, 0.55, 0), ujung, 0.045, 0.018);
      for (let j = 0; j < 9; j++) daun(k, j % 3 ? '#2e6a2a' : '#579038', ujung, pos(j * 0.7 + i, 1, 0.5 - (j % 3) * 0.4), 0.34, 0.085, 0.14, '#8db457');
    }
    [0.4, 1.7, 3.1, 4.4, 5.5].forEach((a, i) => {
      const y = 0.64 + (i % 2) * 0.1, p = pos(a, 0.4, y);
      ranting(k, '#6f8a36', pos(a, 0.32, 0.98), p.clone().add(V(0, 0.1, 0)), 0.009, 0.009);
      lonjong(f, 'kulit', p, 0.082, 0.11, pos(a, 0.25, 1));
      lonjong(f, 'kulit', p.clone().add(pos(a + 1.4, 0.028, -0.06)), 0.056, 0.07);
      lonjong(f, '#d9482b', p.clone().add(pos(a, 0.035, 0.035)), 0.055, 0.07);
    });
  });

  /* KURMA: batang bersisik bekas pelepah, pelepah menyirip kelabu-hijau, tandan buah menjuntai */
  buat('kurma', '#b8641c', (k, f) => {
    ranting(k, '#7c6344', V(0, 0, 0), V(0, 1.15, 0), 0.13, 0.1);
    for (let i = 0; i < 34; i++) { const a = i * 2.4, y = 0.06 + i * 0.032; ranting(k, i % 2 ? '#94784f' : '#63492e', pos(a, 0.1, y), pos(a, 0.17, y + 0.07), 0.04, 0.012); }
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4, naik = 1.3 - (i % 4) * 0.34;
      const titik = t => V(0, 1.15, 0).add(pos(a, t * 0.85, t * naik * 0.6 - t * t * 0.38));
      for (let s = 0; s < 8; s++) {
        const p = titik(s / 8), q = titik((s + 1) / 8), maju = q.clone().sub(p).normalize();
        ranting(k, '#a8a45c', p, q, 0.02 * (1 - s / 10), 0.02 * (1 - (s + 1) / 10));
        if (s) for (const sisi of [-1, 1]) daun(k, i % 2 ? '#5c7f52' : '#729463', q, maju.clone().addScaledVector(pos(a + 1.571, sisi, 0), 0.9).add(V(0, 0.25, 0)), 0.27 - s * 0.012, 0.035, 0.07);
      }
    }
    for (let t = 0; t < 4; t++) {
      const a = t * 1.57 + 0.6, ujung = pos(a, 0.34, 0.9);
      ranting(k, '#d99a2b', V(0, 1.12, 0), ujung, 0.018, 0.012);
      for (let i = 0; i < 22; i++) {
        const p = ujung.clone().add(pos(i * 2.4, 0.025 + (i % 3) * 0.022, -i * 0.012));
        ranting(k, '#d99a2b', ujung, p, 0.003, 0.003);
        lonjong(f, i % 4 ? 'kulit' : '#6e3514', p, 0.022, 0.042);
      }
    }
  });
})();
