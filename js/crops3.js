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
  buat('sawit', (p, mut) => { batang(p, 1.0, 0.17); tajuk(p, 1.0, 11, 0.42, 1.3, 0.55); buah(p, mut, '#e8641e', tandan(22, 0.74, 0.25), 0.075, 0.085); buah(p, mut, '#3a1c12', tandan(8, 0.94, 0.2), 0.05, 0.05); });
  buat('kelapa', (p, mut) => { batang(p, 1.4, 0.09); tajuk(p, 1.4, 8, 0.32, 1.25, 0.35); buah(p, mut, '#c9b23a', [[0.14, 1.25, 0.08], [-0.14, 1.22, 0.06], [0, 1.24, -0.15], [0.02, 1.18, 0.17]], 0.13, 0.15); });
})();
