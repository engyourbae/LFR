/* Tanaman tambahan (semua tier). Data + model 3D sederhana agar ringan. */
(function () {
  CROPS.push(
  { id: 'kangkung', name: 'Kangkung Embun', dur: 90, coin: 60, exp: 13, color: '#4f9a3f', cname: 'Hijau segar', kg: 0.2 },
  { id: 'bawang', name: 'Bawang Ungu', dur: 480, coin: 275, exp: 43, color: '#9a4a8c', cname: 'Ungu', kg: 0.15 },
  { id: 'pepaya', name: 'Pepaya Manis', dur: 1500, coin: 800, exp: 95, color: '#f08a2c', cname: 'Jingga', kg: 1.5 },
  { id: 'rambutan', name: 'Rambutan Merah', dur: 5400, coin: 2625, exp: 233, color: '#d8283a', cname: 'Merah berambut', kg: 0.05, secret: true, grade: 'rahasia' },
  { id: 'nangka', name: 'Nangka Emas', dur: 18000, coin: 8050, exp: 542, color: '#b9b43a', cname: 'Hijau keemasan', kg: 9, secret: true, grade: 'rahasia' },
  { id: 'manggis', name: 'Manggis Ratu', dur: 25200, coin: 11005, exp: 686, color: '#5a1f52', cname: 'Ungu tua', kg: 0.12, secret: true, grade: 'legend' },
  { id: 'salak', name: 'Salak Sisik Naga', dur: 50400, coin: 20970, exp: 1114, color: '#7a4a24', cname: 'Cokelat bersisik', kg: 0.1, secret: true, grade: 'mythic' },
  { id: 'sawit', name: 'Sawit Sultan', dur: 86400, coin: 48470, exp: 1625, color: '#e8641e', cname: 'Merah jingga', kg: 25, secret: true, grade: 'dewa' },
  { id: 'kelapa', name: 'Kelapa Dewata', dur: 129600, coin: 70670, exp: 2158, color: '#c9b23a', cname: 'Kuning gading', kg: 2, secret: true, grade: 'dewa' });
  const grup = () => ({ leaves: new T.Group(), fruit: new T.Group() });
  const batang = (p, t, r) => p.leaves.add(cyl(r, r * 0.75, t, M('#7a5534'), 0, t / 2, 0, 7));
  const tajuk = (p, y, n, w, h, angkat) => rosette(p.leaves, n, w, h, '#2a6a2c', '#63ad4a', 0.2, 0.45, leafMat(), y, angkat, 1);
  const buah = (p, mut, col, daftar, rx, ry, duri) => {
    const m = fruitMat(col, mut);
    daftar.forEach(([x, y, z]) => {
      p.fruit.add(ell(rx, ry, rx, m, x, y, z));
      if (duri) for (let k = 0; k < duri; k++) {
        const a = k * 2.4, v = 1 - (k + 0.5) / duri * 2, r = Math.sqrt(1 - v * v);
        p.fruit.add(ell(0.013, 0.013, 0.013, m, x + Math.cos(a) * r * rx * 1.12, y + v * ry * 1.12, z + Math.sin(a) * r * rx * 1.12));
      }
    });
  };
  const tandan = (n, y, r) => Array.from({ length: n }, (_, i) => [Math.cos(i * 2.4) * r * (0.5 + i % 3 * 0.25), y + (i % 4) * 0.07, Math.sin(i * 2.4) * r * (0.5 + i % 3 * 0.25)]);
  const buat = (id, f) => { BUILDERS[id] = mut => { const p = grup(); f(p, mut); return p; }; };
  buat('kangkung', (p, mut) => { tajuk(p, 0.05, 9, 0.75, 0.6, 0.7); buah(p, mut, '#6fbf4a', tandan(6, 0.22, 0.22), 0.07, 0.035); });
  buat('bawang', (p, mut) => { tajuk(p, 0.2, 6, 0.75, 0.25, 0.9); buah(p, mut, '#9a4a8c', [[0.16, 0.14, 0.08], [-0.17, 0.13, 0.05], [0, 0.13, -0.18]], 0.14, 0.13); });
  buat('pepaya', (p, mut) => { batang(p, 1.05, 0.08); tajuk(p, 1.05, 7, 0.7, 0.55, 0.45); buah(p, mut, '#f08a2c', [[0.14, 0.8, 0.04], [-0.13, 0.72, 0.06], [0, 0.88, -0.14]], 0.11, 0.17); });
  buat('rambutan', (p, mut) => { batang(p, 0.75, 0.07); tajuk(p, 0.75, 8, 0.75, 0.7, 0.4); buah(p, mut, '#d8283a', tandan(7, 0.55, 0.36), 0.085, 0.085, 14); });
  buat('nangka', (p, mut) => { batang(p, 1.1, 0.1); tajuk(p, 1.05, 8, 0.7, 0.75, 0.5); buah(p, mut, '#b9b43a', [[0.25, 0.55, 0.08], [-0.22, 0.36, 0.1]], 0.18, 0.27, 36); });
  buat('manggis', (p, mut) => { batang(p, 0.7, 0.07); tajuk(p, 0.7, 9, 0.7, 0.65, 0.45); const d = tandan(5, 0.5, 0.34); buah(p, mut, '#5a1f52', d, 0.12, 0.11); const h = M('#6fbf4a'); d.forEach(([x, y, z]) => p.fruit.add(ell(0.08, 0.025, 0.08, h, x, y + 0.11, z))); });
  buat('salak', (p, mut) => { tajuk(p, 0.1, 8, 0.4, 1.25, 0.95); buah(p, mut, '#7a4a24', tandan(7, 0.14, 0.24), 0.09, 0.14, 10); });
  /* SAWIT: dimodelkan dari foto. Tiap kelompok bentuk digabung jadi satu geometri agar tetap ringan. */
  let sawitGeo = null;
  function bentukSawit() {
    const Y = new T.Vector3(0, 1, 0); let benih = 7; const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;
    const daun = { p: [], n: [], c: [] }, tandanG = { p: [], n: [], c: [] };
    const tambah = (ke, geo, matriks, warna) => {
      const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(matriks);
      ke.p.push(...g.attributes.position.array); ke.n.push(...g.attributes.normal.array);
      const w = new T.Color(warna); for (let i = 0; i < g.attributes.position.count; i++) ke.c.push(w.r, w.g, w.b); g.dispose();
    };
    const m4 = new T.Matrix4(), q = new T.Quaternion(), V = (x, y, z) => new T.Vector3(x, y, z);
    const taruh = (pos, arah, sk) => m4.compose(pos, q.setFromUnitVectors(Y, arah.clone().normalize()), sk || V(1, 1, 1));
    const ruas = new T.CylinderGeometry(1, 1, 1, 6, 1, true), lancip = new T.ConeGeometry(1, 1, 4), butir = new T.IcosahedronGeometry(1, 0), isi = new T.IcosahedronGeometry(1, 1);
    // batang + potongan pangkal pelepah
    tambah(daun, new T.CylinderGeometry(0.15, 0.19, 0.62, 10), m4.makeTranslation(0, 0.31, 0), '#5d4527');
    for (let i = 0; i < 16; i++) { const a = i * 2.4, y = 0.08 + i * 0.033, d = V(Math.cos(a), 0.9, Math.sin(a)); tambah(daun, lancip, taruh(V(Math.cos(a) * 0.17, y, Math.sin(a) * 0.17), d, V(0.05, 0.17, 0.035)), i % 2 ? '#8a6f3c' : '#735a30'); }
    // serabut cokelat di pucuk
    for (let i = 0; i < 90; i++) { const a = acak() * 6.28, r = 0.1 + acak() * 0.12; tambah(daun, lancip, taruh(V(Math.cos(a) * r, 0.5 + acak() * 0.32, Math.sin(a) * r), V(Math.cos(a), acak() * 1.6 - 0.4, Math.sin(a)), V(0.008, 0.11 + acak() * 0.08, 0.008)), acak() > 0.5 ? '#7d5a2e' : '#9a7440'); }
    // pelepah: tebal di pangkal, meruncing, dengan anak daun
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * 6.283 + 0.28, naik = i % 2 ? 1 : 0.62, keluar = V(Math.cos(a), 0, Math.sin(a)), samping = V(-keluar.z, 0, keluar.x);
      const titik = t => V(keluar.x * (0.1 + t * (0.55 + (1 - naik) * 0.35)), 0.56 + t * naik * 1.05 - t * t * 0.22, keluar.z * (0.1 + t * (0.55 + (1 - naik) * 0.35)));
      for (let k = 0; k < 9; k++) {
        const p0 = titik(k / 9), p1 = titik((k + 1) / 9), d = p1.clone().sub(p0), tebal = 0.052 * (1 - k / 10.5);
        tambah(daun, ruas, taruh(p0.clone().add(p1).multiplyScalar(0.5), d, V(tebal * 1.25, d.length() * 1.06, tebal * 0.75)), k < 4 ? '#a9b356' : '#7f9b3c');
        if (k > 2) for (const s of [-1, 1]) {
          const arah = samping.clone().multiplyScalar(s).addScaledVector(d.clone().normalize(), 0.9).add(V(0, -0.25, 0)).normalize(), pj = 0.34 - k * 0.014;
          tambah(daun, lancip, taruh(p1.clone().addScaledVector(arah, pj / 2), arah, V(0.02, pj, 0.004)), (k + i) % 2 ? '#2f6b2a' : '#45833a');
        }
      }
    }
    // tandan: inti gelap ditutup ratusan butir rapat
    const inti = (x, y, z, rx, ry, merah) => {
      tambah(tandanG, isi, m4.compose(V(x, y, z), q.identity(), V(rx * 0.86, ry * 0.86, rx * 0.86)), '#1c0c10');
      const n = 120, depan = V(x, 0, z).normalize();
      for (let i = 0; i < n; i++) {
        const v = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - v * v), a = i * 2.399963, u = V(Math.cos(a) * r, v, Math.sin(a) * r);
        const merahkah = merah && u.y < -0.05 && u.y > -0.75 && u.dot(depan) > 0.72;
        const warna = merahkah ? (acak() > 0.5 ? '#c8321c' : '#e2581f') : ['#2a1016', '#3d1620', '#1d0d14', '#52202a'][Math.floor(acak() * 4)];
        tambah(tandanG, butir, taruh(V(x + u.x * rx, y + u.y * ry, z + u.z * rx), u, V(rx * 0.15, rx * 0.2, rx * 0.15)), warna);
      }
    };
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + 0.28 + 0.285; inti(Math.cos(a) * 0.28, [0.68, 0.76, 0.64, 0.8, 0.7][i], Math.sin(a) * 0.28, 0.17, 0.2, i < 3); }
    const jadi = d => { const g = new T.BufferGeometry(); [['position', d.p], ['normal', d.n], ['color', d.c]].forEach(([k, v]) => g.setAttribute(k, new T.Float32BufferAttribute(v, 3))); return g; };
    [ruas, lancip, butir, isi].forEach(g => g.dispose());
    return { daun: jadi(daun), tandan: jadi(tandanG) };
  }
  buat('sawit', (p, mut) => {
    sawitGeo = sawitGeo || bentukSawit();
    const d = new T.Mesh(sawitGeo.daun, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }));
    const t = new T.Mesh(sawitGeo.tandan, mut ? fruitMat('#5a1c24', mut) : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.08 }));
    d.castShadow = t.castShadow = true; p.leaves.add(d); p.fruit.add(t);
  });
  buat('kelapa', (p, mut) => { batang(p, 1.4, 0.09); tajuk(p, 1.4, 8, 0.32, 1.25, 0.35); buah(p, mut, '#c9b23a', [[0.14, 1.25, 0.08], [-0.14, 1.22, 0.06], [0, 1.24, -0.15], [0.02, 1.18, 0.17]], 0.13, 0.15); });
})();
