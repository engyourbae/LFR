/* Penyempurnaan model tanaman agar lebih mirip aslinya. Tangkai dan daun khas dimasukkan ke bagian buah,
   supaya ikut tampil di kebun, panggung pajang, kartu, dan ikon. */
(function () {
  'use strict';
  const Y = new T.Vector3(0, 1, 0), HIJAU = () => M('#4f8a35', { roughness: 0.65 }), COKELAT = () => M('#7a5a30', { roughness: 0.8 });
  const V = (x, y, z) => new T.Vector3(x, y, z);
  /* batang meruncing dari titik a ke titik b */
  function ruas(g, a, b, r0, r1, mat) {
    const d = b.clone().sub(a), m = cyl(r1, r0, d.length(), mat, 0, 0, 0, 6);
    m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Y, d.normalize()); g.add(m);
  }
  function helai(g, pos, arah, panjang, lebar, mat) {
    const m = new T.Mesh(leafGeo('#3f8a35', '#84c654', lebar, 0.12), mat); m.scale.setScalar(panjang);
    m.position.copy(pos); m.quaternion.setFromUnitVectors(Y, arah.clone().normalize()); g.add(m);
  }
  /* seikat tangkai berdaun (wortel, lobak) */
  function jambul(g, y, tinggi, n, lebar) {
    const st = HIJAU(), dm = leafMat();
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, r = 0.03 + (i % 3) * 0.035, h = tinggi * (0.75 + (i % 4) * 0.09);
      const pangkal = V(Math.cos(a) * 0.035, y, Math.sin(a) * 0.035), ujung = V(Math.cos(a) * (r + h * 0.25), y + h, Math.sin(a) * (r + h * 0.25));
      ruas(g, pangkal, ujung, 0.016, 0.007, st);
      const d = ujung.clone().sub(pangkal);
      helai(g, ujung.clone().addScaledVector(d, -0.08), d, tinggi * 0.4, lebar, dm);
      [-1, 1].forEach(s => helai(g, pangkal.clone().addScaledVector(d, 0.65), d.clone().normalize().add(V(-Math.sin(a) * s, 0, Math.cos(a) * s)), tinggi * 0.25, lebar, dm));
    }
  }
  /* bentuk putar dari daftar [jari-jari, tinggi], bawah ke atas */
  const putar = (titik, n = 22) => new T.LatheGeometry(titik.map(([r, y]) => new T.Vector2(r, y)), n);
  const isi = (geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };
  const ubah = (id, f) => { const lama = BUILDERS[id]; BUILDERS[id] = mut => { const p = lama(mut); f(p, mut); return p; }; };

  /* SEMANGKA: tangkai di ujung lonjong (sumbu x), dengan sulur keriting */
  ubah('semangka', p => {
    p.fruit.remove(p.fruit.children[1]);
    const t = COKELAT();
    ruas(p.fruit, V(0.64, 0.4, 0), V(0.75, 0.44, 0), 0.045, 0.028, t);
    ruas(p.fruit, V(0.75, 0.44, 0), V(0.81, 0.54, 0.02), 0.028, 0.02, t);
    let a = V(0.76, 0.45, 0); const s = HIJAU();
    for (let i = 1; i <= 22; i++) { const u = i / 22, b = V(0.76 + u * 0.2, 0.45 + Math.sin(u * 13) * 0.055 * (1 - u * 0.5), (Math.cos(u * 13) - 1) * 0.055); ruas(p.fruit, a, b, 0.009, 0.008, s); a = b; }
  });

  /* WORTEL: bahu membulat, ujung runcing, jambul daun di atas */
  BUILDERS.wortel = (lama => mut => {
    const p = lama(mut), cm = fruitMat('#f08a2c', mut), garis = mut ? cm : M('#c9600f', { roughness: 0.6 });
    p.fruit.clear();
    p.fruit.add(isi(putar([[0.002, -0.43], [0.03, -0.35], [0.068, -0.2], [0.11, 0], [0.145, 0.18], [0.17, 0.31], [0.163, 0.38], [0.12, 0.425], [0.05, 0.435], [0.002, 0.42]]), cm));
    [[0.31, 0.168], [0.17, 0.142], [0.02, 0.114], [-0.13, 0.086], [-0.27, 0.052]].forEach(([y, r], i) => {
      const c = isi(new T.TorusGeometry(r, 0.006, 5, 14, 2.4 + (i % 2)), garis, 0, y, 0); c.rotation.set(Math.PI / 2, 0, i * 2.1); p.fruit.add(c);
    });
    ruas(p.fruit, V(0, -0.42, 0), V(0.035, -0.52, 0), 0.006, 0.002, garis);
    jambul(p.fruit, 0.41, 0.42, 7, 0.42);
    return p;
  })(BUILDERS.wortel);

  /* LOBAK: daun bertangkai menempel di kepala umbi */
  ubah('lobak', p => jambul(p.fruit, 0.49, 0.34, 6, 0.62));

  /* BAWANG UNGU: umbi berleher runcing, serabut akar, ujung daun kering */
  const bawangLama = BUILDERS.bawang;
  BUILDERS.bawang = mut => {
    const p = bawangLama(mut); p.fruit.clear(); const bm = fruitMat('#8e3a80', mut), akar = M('#e9dcc0'), kering = M('#c9a66b', { roughness: 0.8 });
    const umbi = putar([[0.002, 0], [0.08, 0.012], [0.135, 0.07], [0.145, 0.13], [0.115, 0.2], [0.055, 0.25], [0.025, 0.3], [0.014, 0.34]]);
    [[0.16, 0.08], [-0.17, 0.05], [0, -0.18]].forEach(([x, z], i) => {
      p.fruit.add(isi(umbi, bm, x, 0.02, z));
      for (let k = -1; k <= 1; k++) ruas(p.fruit, V(x, 0.36, z), V(x + k * 0.04, 0.45 - Math.abs(k) * 0.02, z + k * 0.015 * i), 0.01, 0.002, kering);
      for (let k = 0; k < 6; k++) ruas(p.fruit, V(x, 0.03, z), V(x + Math.cos(k) * 0.055, -0.035, z + Math.sin(k) * 0.055), 0.005, 0.002, akar);
    });
    return p;
  };

  /* TOMAT: kelopak bintang di pangkal tangkai */
  ubah('tomat', p => {
    const dm = leafMat();
    p.fruit.children.forEach((g, i) => { const r = 0.14 - i * 0.008; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; helai(g, V(0, r * 0.86, 0), V(Math.cos(a), 0.18, Math.sin(a)), r * 0.85, 0.22, dm); } });
  });

  /* JAGUNG: biji berderet pada tongkol, rambut jagung di ujung */
  ubah('jagung', (p, mut) => {
    const cm = fruitMat('#f7cf3a', mut), biji = new T.IcosahedronGeometry(0.024, 0), rambut = M('#b9813a');
    p.fruit.children.forEach(g => {
      for (let b = 0; b < 11; b++) {
        const y = 0.08 + b * 0.044, r = 0.1 * Math.sqrt(Math.max(0.05, 1 - Math.pow((y - 0.3) / 0.3, 2)));
        for (let k = 0; k < 11; k++) { const a = (k + (b % 2) * 0.5) / 11 * 6.283; g.add(isi(biji, cm, Math.cos(a) * r, y, Math.sin(a) * r)); }
      }
      for (let k = 0; k < 8; k++) { const a = k * 0.8; ruas(g, V(0, 0.58, 0), V(Math.cos(a) * 0.07, 0.72 + (k % 3) * 0.025, Math.sin(a) * 0.07), 0.005, 0.002, rambut); }
    });
  });

  /* MELON: tangkai berbentuk T */
  ubah('melon', p => {
    p.fruit.remove(p.fruit.children[1]); const t = COKELAT();
    ruas(p.fruit, V(0, 0.8, 0), V(0, 0.93, 0), 0.032, 0.025, t); ruas(p.fruit, V(-0.11, 0.93, 0), V(0.11, 0.94, 0), 0.022, 0.022, t);
  });

  /* PEPAYA: bentuk buah pir memanjang dengan tangkai */
  ubah('pepaya', (p, mut) => {
    p.fruit.clear(); const pm = fruitMat('#f08a2c', mut), t = HIJAU();
    const g = putar([[0.002, -0.2], [0.07, -0.18], [0.115, -0.1], [0.118, -0.02], [0.092, 0.07], [0.066, 0.14], [0.042, 0.185], [0.002, 0.2]]);
    [[0.15, 0.8, 0.04], [-0.14, 0.72, 0.06], [0, 0.88, -0.15]].forEach(([x, y, z]) => {
      p.fruit.add(isi(g, pm, x, y, z)); ruas(p.fruit, V(x, y + 0.19, z), V(x * 0.4, y + 0.27, z * 0.4), 0.018, 0.022, t);
    });
  });

  /* DURIAN: tangkai tegak menyatu di atas buah (sebelumnya melayang miring) */
  ubah('durian', p => {
    const t = COKELAT();
    p.fruit.children.forEach(g => { g.remove(g.children[g.children.length - 1]); ruas(g, V(0, 0.26, 0), V(0.01, 0.46, 0), 0.04, 0.03, t); ruas(g, V(0.01, 0.46, 0), V(0.07, 0.53, 0), 0.03, 0.025, t); });
  });

  /* BUAH NAGA: sisik pipih melengkung ke atas, bukan duri */
  ubah('naga', (p, mut) => {
    const sisik = leafGeo(mut ? '#ffffff' : '#d8246f', mut ? '#ffffff' : '#7fd65a', 0.42, 0.35);
    const sm = mut ? fruitMat('#6fd65a', mut) : leafMat();
    p.fruit.children.forEach(g => {
      g.children.slice(1).forEach(c => g.remove(c));
      for (let i = 0; i < 20; i++) {
        const y = 0.82 - i * 0.085, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.399963, n = V(Math.cos(a) * r, y, Math.sin(a) * r);
        const m = isi(sisik, sm, n.x * 0.19, n.y * 0.27, n.z * 0.19); m.scale.setScalar(i < 3 ? 0.2 : 0.17);
        const atas = V(n.x * 0.65, 1, n.z * 0.65).normalize(), luar = V(n.x, 0, n.z).normalize();
        const samping = atas.clone().cross(luar).normalize(), depan = samping.clone().cross(atas);
        m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(samping, atas, depan)); g.add(m);
      }
    });
  });

  /* RAMBUTAN: rambut panjang melengkung dan tangkai tandan */
  ubah('rambutan', (p, mut) => {
    p.fruit.clear(); const km = fruitMat('#c8202f', mut), rm = mut ? km : M('#e85a3a', { roughness: 0.6 }), t = COKELAT();
    const bola = new T.SphereGeometry(0.085, 14, 10);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4, j = 0.36 * (0.5 + i % 3 * 0.25), c = V(Math.cos(a) * j, 0.55 + (i % 4) * 0.07, Math.sin(a) * j);
      p.fruit.add(isi(bola, km, c.x, c.y, c.z)); ruas(p.fruit, c, V(0, 0.9, 0), 0.009, 0.014, t);
      for (let k = 0; k < 26; k++) {
        const v = 1 - (k + 0.5) / 26 * 2, r = Math.sqrt(1 - v * v), n = V(Math.cos(k * 2.4) * r, v, Math.sin(k * 2.4) * r);
        const a0 = c.clone().addScaledVector(n, 0.078), a1 = c.clone().addScaledVector(n, 0.12);
        const a2 = a1.clone().addScaledVector(n, 0.025).add(V(-n.z * 0.03, 0.018, n.x * 0.03));
        ruas(p.fruit, a0, a1, 0.008, 0.005, rm); ruas(p.fruit, a1, a2, 0.005, 0.002, mut ? km : M('#9ccf4a'));
      }
    }
    ruas(p.fruit, V(0, 0.9, 0), V(0.02, 1.02, 0), 0.022, 0.018, t);
  });

  /* NANGKA, MANGGIS, KELAPA, PERSIK: tangkai dan kelopak */
  ubah('nangka', p => { const t = COKELAT(); [[0.25, 0.55, 0.08], [-0.22, 0.36, 0.1]].forEach(([x, y, z]) => ruas(p.fruit, V(x, y + 0.26, z), V(x * 0.2, y + 0.42, z * 0.2), 0.04, 0.03, t)); });
  ubah('manggis', p => {
    const t = COKELAT(), dm = M('#5f9a3a', { roughness: 0.65, side: T.DoubleSide });
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4, j = 0.34 * (0.5 + i % 3 * 0.25), x = Math.cos(a) * j, y = 0.5 + (i % 4) * 0.07, z = Math.sin(a) * j;
      for (let k = 0; k < 4; k++) { const b = k * 1.571 + i; const s = ell(0.062, 0.016, 0.048, dm, x + Math.cos(b) * 0.055, y + 0.105, z + Math.sin(b) * 0.055); s.rotation.set(Math.sin(b) * 0.4, -b, -Math.cos(b) * 0.4); p.fruit.add(s); }
      ruas(p.fruit, V(x, y + 0.11, z), V(x + 0.012, y + 0.2, z), 0.022, 0.017, t);
    }
  });
  ubah('kelapa', p => {
    const t = M('#9a8a35', { roughness: 0.8 });
    [[0.14, 1.25, 0.08], [-0.14, 1.22, 0.06], [0, 1.24, -0.15], [0.02, 1.18, 0.17]].forEach(([x, y, z]) => { p.fruit.add(ell(0.06, 0.028, 0.06, t, x, y + 0.148, z)); ruas(p.fruit, V(x, y + 0.15, z), V(0, 1.52, 0), 0.022, 0.03, t); });
  });
  ubah('persik', p => {
    const t = COKELAT(), dm = leafMat();
    [[0.3, 0.62, 0.1], [-0.28, 0.55, 0.12], [0.02, 0.5, -0.3]].forEach(([x, y, z]) => { ruas(p.fruit, V(x, y + 0.19, z), V(x + 0.02, y + 0.3, z), 0.018, 0.014, t); helai(p.fruit, V(x + 0.01, y + 0.23, z), V(1, 0.45, 0.2), 0.19, 0.4, dm); });
  });

  /* SALAK: buah berujung runcing dengan sisik tersusun, bertumpu di pangkal tandan */
  ubah('salak', (p, mut) => {
    p.fruit.clear(); const sm = fruitMat('#7a4a24', mut), um = mut ? sm : M('#a2662f', { roughness: 0.5 });
    const badan = putar([[0.002, -0.13], [0.05, -0.12], [0.085, -0.06], [0.092, 0], [0.072, 0.07], [0.04, 0.125], [0.004, 0.17]], 16), sisik = new T.ConeGeometry(0.02, 0.045, 3);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4, j = 0.24 * (0.5 + i % 3 * 0.25), g = new T.Group();
      g.position.set(Math.cos(a) * j, 0.16 + (i % 4) * 0.06, Math.sin(a) * j); g.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
      g.add(isi(badan, sm));
      [[-0.07, 0.08], [-0.025, 0.092], [0.02, 0.087], [0.065, 0.073], [0.105, 0.05]].forEach(([y, r], b) => {
        for (let k = 0; k < 9; k++) { const s = (k + (b % 2) * 0.5) / 9 * 6.283, m = isi(sisik, um, Math.cos(s) * r, y, Math.sin(s) * r); m.quaternion.setFromUnitVectors(Y, V(Math.cos(s) * 0.45, 1, Math.sin(s) * 0.45).normalize()); g.add(m); }
      });
      p.fruit.add(g);
    }
  });
})();
