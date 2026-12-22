/* ============================ UPDATE: BENIH BARU + MUTASI PRISMATIC ============================
   File tambahan (kode lama di crops.js tidak diubah):
   - model 3D 11 benih baru (misi, rahasia, legend, mythic, dewa)
   - mutasi Prismatic: tanaman berganti rupa mengikuti seluruh mutasi yang ada                       */
(function () {
  const Y = new T.Vector3(0, 1, 0);
  function fib(n) { const o = []; for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.399963; o.push(new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); } return o; }
  const white = (mut, a, b) => mut ? '#ffffff' : a;

  /* ---------- MISI ---------- */
  BUILDERS.stroberi = function (mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    rosette(leaves, 8, 0.52, 0.95, '#2f7a30', '#63b84b', 0.42, 0.3, leafMat(), 0.08, 0.4, 1.15);
    const fm = fruitMat('#e2335a', mut), gm = M('#4f9a3a'), sd = M('#f6e08a');
    [[0.24, 0.2, 0.1, 0.4], [-0.22, 0.18, 0.14, -0.5], [0.04, 0.17, -0.26, 0.2], [-0.2, 0.16, -0.18, -0.3], [0.3, 0.15, -0.14, 0.6]].forEach(([x, y, z, rz], i) => {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.z = rz * 0.5; g.rotation.y = i * 1.9;
      const cone = new T.Mesh(new T.ConeGeometry(0.11, 0.2, 14), fm); cone.rotation.x = Math.PI; cone.position.y = -0.06; cone.castShadow = true;
      g.add(ell(0.11, 0.085, 0.11, fm, 0, 0.05, 0), cone);
      if (!mut) for (let k = 0; k < 8; k++) { const a = k * 0.95, yy = -0.12 + (k % 3) * 0.06, r = 0.11 * (yy + 0.16) / 0.2 + 0.004; g.add(ell(0.012, 0.012, 0.012, sd, Math.cos(a) * r, yy, Math.sin(a) * r)); }
      g.add(ell(0.1, 0.018, 0.1, gm, 0, 0.125, 0), cyl(0.012, 0.01, 0.08, gm, 0, 0.16, 0, 5)); fruit.add(g);
    });
    return { leaves, fruit };
  };
  BUILDERS.mentari = function (mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    leaves.add(cyl(0.055, 0.035, 1.3, M('#4f8a35'), 0, 0.65, 0, 8));
    rosette(leaves, 5, 0.62, 0.85, '#2f7a30', '#63b84b', 0.5, 0.3, leafMat(), 0.3, 0.5, 1.2);
    rosette(leaves, 3, 0.5, 0.7, '#2f7a30', '#63b84b', 0.5, 0.3, leafMat(), 0.7, 0.5, 1.2);
    const head = new T.Group(); head.position.y = 1.32; head.quaternion.setFromAxisAngle(new T.Vector3(1, 0, -1).normalize(), 0.95);
    const pm = mut ? mutMat(mut, { vertexColors: true, side: T.DoubleSide }) : leafMat();
    rosette(head, 16, 0.62, 1.5, white(mut, '#f0a810'), white(mut, '#ffe45a'), 0.26, 0.05, pm, 0, 0.05, 1);
    head.add(cyl(0.3, 0.3, 0.1, fruitMat('#5b3a1a', mut), 0, 0.03, 0, 24), cyl(0.18, 0.18, 0.03, mut ? fruitMat('#5b3a1a', mut) : M('#8a5a22'), 0, 0.09, 0, 20));
    fruit.add(head); return { leaves, fruit };
  };
  BUILDERS.cabai = function (mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    leaves.add(cyl(0.04, 0.025, 0.9, M('#5f8f3a'), 0, 0.45, 0, 6));
    rosette(leaves, 8, 0.42, 0.9, '#2d6e2c', '#5fae47', 0.3, 0.3, leafMat(), 0.3, 0.5, 1);
    rosette(leaves, 6, 0.38, 0.7, '#2d6e2c', '#5fae47', 0.3, 0.3, leafMat(), 0.65, 0.6, 1);
    const cm = fruitMat('#d92b1f', mut), gm = M('#3f8a3a');
    [[0.2, 0.55, 0.05, 0.3], [-0.18, 0.6, 0.1, -0.35], [0.08, 0.5, -0.2, 0.2], [-0.1, 0.45, -0.16, -0.25], [0.25, 0.72, -0.05, 0.4], [-0.24, 0.72, -0.05, -0.4]].forEach(([x, y, z, rz], i) => {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.z = rz; g.rotation.y = i * 1.3;
      const cone = new T.Mesh(new T.ConeGeometry(0.05, 0.34, 8), cm); cone.rotation.x = Math.PI; cone.position.y = -0.17; cone.castShadow = true;
      g.add(cone, ell(0.055, 0.03, 0.055, gm, 0, 0, 0), cyl(0.012, 0.01, 0.07, gm, 0, 0.05, 0, 5)); fruit.add(g);
    });
    return { leaves, fruit };
  };

  /* ---------- RAHASIA ---------- */
  BUILDERS.brokoli = function (mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    rosette(leaves, 8, 0.78, 0.85, '#3a7f3a', '#7cbc55', 0.5, 0.35, leafMat(), 0.1, 0.3, 1.1);
    const fm = fruitMat('#3f8f3a', mut);
    fruit.add(cyl(0.09, 0.06, 0.36, mut ? fm : M('#9bc76a'), 0, 0.18, 0, 8), ell(0.27, 0.2, 0.27, fm, 0, 0.55, 0));
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; fruit.add(ell(0.14, 0.12, 0.14, fm, Math.cos(a) * 0.22, 0.5 + (i % 2) * 0.04, Math.sin(a) * 0.22)); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + 0.4; fruit.add(ell(0.13, 0.12, 0.13, fm, Math.cos(a) * 0.12, 0.72, Math.sin(a) * 0.12)); }
    return { leaves, fruit };
  };
  BUILDERS.anggur = function (mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    leaves.add(cyl(0.04, 0.035, 1.4, M('#6b4a2b'), 0, 0.7, 0, 6));
    rosette(leaves, 6, 0.6, 1.0, '#2f7a30', '#6bb84b', 0.6, 0.3, leafMat(), 0.95, 0.5, 1.25);
    rosette(leaves, 4, 0.5, 0.8, '#2f7a30', '#6bb84b', 0.6, 0.3, leafMat(), 1.3, 0.6, 1.2);
    const gm = fruitMat('#6a2c8f', mut), st = M('#5f7a2e');
    [[0.24, 1.0, 0.04], [-0.22, 0.9, -0.06]].forEach(([x, y, z]) => {
      const g = new T.Group(); g.position.set(x, y, z);
      [6, 5, 3, 2, 1].forEach((n, k) => { const R = n > 1 ? 0.04 + 0.014 * n : 0; for (let j = 0; j < n; j++) { const a = j / n * 6.283 + k; g.add(ell(0.075, 0.075, 0.075, gm, Math.cos(a) * R, -0.05 - k * 0.1, Math.sin(a) * R)); } });
      g.add(cyl(0.012, 0.01, 0.14, st, 0, 0.07, 0, 5)); fruit.add(g);
    });
    return { leaves, fruit };
  };

  /* ---------- LEGEND ---------- */
  BUILDERS.durian = function (mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    leaves.add(cyl(0.09, 0.06, 1.0, M('#6b4a2b'), 0, 0.5, 0, 8));
    rosette(leaves, 7, 0.8, 0.95, '#2a6a2c', '#5fa84a', 0.2, 0.45, leafMat(), 0.95, 0.4, 1);
    rosette(leaves, 5, 0.65, 0.7, '#2a6a2c', '#5fa84a', 0.2, 0.45, leafMat(), 1.15, 0.5, 1);
    const dm = fruitMat('#b3b73c', mut), pts = fib(30), sg = new T.ConeGeometry(0.05, 0.14, 5);
    [[0.3, 0.55, 0.05, 0.85], [-0.28, 0.45, -0.1, 0.75]].forEach(([x, y, z, s]) => {
      const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s);
      g.add(ell(0.3, 0.28, 0.3, dm, 0, 0, 0));
      pts.forEach(n => { const sp = new T.Mesh(sg, dm); sp.position.set(n.x * 0.3, n.y * 0.28, n.z * 0.3); sp.quaternion.setFromUnitVectors(Y, n); sp.castShadow = true; g.add(sp); });
      const stem = cyl(0.025, 0.02, 0.3, M('#6b4a2b'), 0, 0.4, 0, 5); stem.rotation.z = x > 0 ? 0.9 : -0.9; stem.position.x = x > 0 ? -0.12 : 0.12; g.add(stem); fruit.add(g);
    });
    return { leaves, fruit };
  };
  BUILDERS.melon = function (mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    rosette(leaves, 7, 0.68, 1.15, '#2f6a2c', '#5aa046', 0.62, 0.3, leafMat(), 0.1, 0.4, 1.25);
    const vine = new T.Mesh(new T.TorusGeometry(0.6, 0.02, 6, 30, 4.6), M('#4f8a35')); vine.rotation.x = Math.PI / 2; vine.position.y = 0.05; leaves.add(vine);
    const mg = new T.SphereGeometry(1, 36, 26), p = mg.attributes.position, cols = [];
    const c1 = new T.Color(mut ? '#ffffff' : '#d9a441'), c2 = new T.Color(mut ? '#c8c8c8' : '#f4e3a4');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), th = Math.atan2(z, x);
      const k = Math.max(smooth(0.86, 0.98, Math.abs(Math.sin(th * 7))), smooth(0.86, 0.98, Math.abs(Math.sin(y * 9)))), c = c1.clone().lerp(c2, k); cols.push(c.r, c.g, c.b);
    }
    mg.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
    const m = new T.Mesh(mg, mut ? mutMat(mut, { vertexColors: true }) : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }));
    m.scale.set(0.46, 0.42, 0.46); m.position.y = 0.4; m.castShadow = true; m.receiveShadow = true; fruit.add(m);
    fruit.add(cyl(0.035, 0.028, 0.14, M('#6f7a2e'), 0, 0.84, 0, 6)); return { leaves, fruit };
  };

  /* ---------- MYTHIC ---------- */
  BUILDERS.naga = function (mut) {
    const leaves = new T.Group(), fruit = new T.Group(), cm = M('#5fa05a', { roughness: 0.6 });
    leaves.add(cyl(0.15, 0.12, 1.05, cm, 0, 0.52, 0, 3));
    [[0.28, 0.75, 0, -0.9], [-0.26, 0.65, 0.05, 0.9]].forEach(([x, y, z, rz]) => { const a = cyl(0.1, 0.08, 0.6, cm, x, y, z, 3); a.rotation.z = rz * 0.5; leaves.add(a); });
    const fm = fruitMat('#e0227a', mut), sc = M('#6fd65a', { roughness: 0.55 }), pts = fib(18), cg = new T.ConeGeometry(0.045, 0.2, 4);
    [[0.46, 0.78, 0.05, 0.3], [-0.42, 0.62, 0.08, -0.3]].forEach(([x, y, z, rz]) => {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.z = rz;
      g.add(ell(0.2, 0.28, 0.2, fm, 0, 0, 0));
      pts.forEach(n => { const s = new T.Mesh(cg, sc); s.position.set(n.x * 0.2, n.y * 0.28, n.z * 0.2); s.quaternion.setFromUnitVectors(Y, n.clone().add(new T.Vector3(0, 0.6, 0)).normalize()); s.castShadow = true; g.add(s); });
      fruit.add(g);
    });
    return { leaves, fruit };
  };
  BUILDERS.delima = function (mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    leaves.add(cyl(0.06, 0.035, 0.9, M('#7a5a36'), 0, 0.45, 0, 6));
    rosette(leaves, 9, 0.5, 0.9, '#2f7a30', '#7cc05a', 0.2, 0.3, leafMat(), 0.5, 0.5, 1);
    rosette(leaves, 7, 0.45, 0.7, '#2f7a30', '#7cc05a', 0.2, 0.3, leafMat(), 0.85, 0.6, 1);
    const fm = fruitMat('#c1121f', mut), cr = mut ? fm : M('#a30d18');
    [[0.28, 0.5, 0.06], [-0.26, 0.42, 0.14], [0.0, 0.62, -0.26]].forEach(([x, y, z], i) => {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = i * 2;
      g.add(ell(0.2, 0.19, 0.2, fm, 0, 0, 0));
      for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283, c = new T.Mesh(new T.ConeGeometry(0.035, 0.09, 4), cr); c.position.set(Math.cos(a) * 0.065, 0.2, Math.sin(a) * 0.065); c.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); g.add(c); }
      g.add(cyl(0.05, 0.045, 0.04, cr, 0, 0.18, 0, 8)); fruit.add(g);
    });
    return { leaves, fruit };
  };

  /* ---------- DEWA ---------- */
  const peachCache = {};
  function peachGeo(mut) {
    const key = mut ? 1 : 0; if (peachCache[key]) return peachCache[key];
    const g = new T.SphereGeometry(1, 28, 22), p = g.attributes.position, cols = [], gold = new T.Color(mut ? '#ffffff' : '#ffd36a'), pink = new T.Color(mut ? '#ffffff' : '#ff8fa8');
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), c = gold.clone().lerp(pink, smooth(-0.6, 0.8, y)); cols.push(c.r, c.g, c.b); p.setX(i, p.getX(i) * (1 + 0.05 * Math.max(0, p.getZ(i)))); }
    g.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); g.computeVertexNormals(); return (peachCache[key] = g);
  }
  BUILDERS.persik = function (mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    leaves.add(cyl(0.08, 0.05, 0.9, M('#8a5a2b'), 0, 0.45, 0, 8));
    rosette(leaves, 7, 0.72, 0.95, '#4f9a45', '#c9d96a', 0.2, 0.45, leafMat(), 0.75, 0.4, 1);
    rosette(leaves, 5, 0.6, 0.7, '#4f9a45', '#c9d96a', 0.2, 0.45, leafMat(), 1.0, 0.5, 1);
    const bl = M('#ffc2d4', { emissive: '#ff9ab8', emissiveIntensity: 0.3 });
    [[0.35, 1.0, 0.2], [-0.3, 1.05, 0.15], [0.1, 1.2, -0.3], [-0.2, 0.9, -0.3], [0.4, 0.85, -0.2], [0, 1.3, 0.1]].forEach(([x, y, z]) => leaves.add(ell(0.05, 0.05, 0.05, bl, x, y, z)));
    const pm = mut ? mutMat(mut, { vertexColors: true }) : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, emissive: '#ff9a6a', emissiveIntensity: 0.2 });
    [[0.3, 0.62, 0.1], [-0.28, 0.55, 0.12], [0.02, 0.5, -0.3]].forEach(([x, y, z]) => {
      const m = new T.Mesh(peachGeo(mut), pm); m.scale.set(0.22, 0.21, 0.22); m.position.set(x, y, z); m.castShadow = true; fruit.add(m);
      const lf = ell(0.1, 0.02, 0.06, M('#4f9a45'), x, y + 0.2, z); fruit.add(lf);
    });
    const ring = new T.Mesh(new T.TorusGeometry(0.34, 0.018, 6, 32), M('#ffe27a', { emissive: '#ffcf4a', emissiveIntensity: 1.0, metalness: 0.8, roughness: 0.3 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 1.2; fruit.add(ring);
    return { leaves, fruit };
  };
  BUILDERS.lotus = function (mut) {
    const leaves = new T.Group(), fruit = new T.Group(), padM = M('#3f9a55', { roughness: 0.6 });
    [[0.5, 0.3], [-0.45, 0.4], [0.1, -0.55], [-0.5, -0.3], [0.55, -0.25]].forEach(([x, z]) => leaves.add(cyl(0.34, 0.34, 0.03, padM, x, 0.05, z, 24)));
    const bm = mut ? mutMat(mut, { vertexColors: true, side: T.DoubleSide }) : new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.5, emissive: '#ff9fd0', emissiveIntensity: 0.18 });
    const a = white(mut, '#fff7fb'), b = white(mut, '#ff86c0');
    rosette(fruit, 10, 0.56, 1.0, a, b, 0.3, 0.2, bm, 0.18, 0.08, 1);
    rosette(fruit, 8, 0.5, 0.62, a, b, 0.3, 0.2, bm, 0.2, 0.1, 1);
    rosette(fruit, 6, 0.4, 0.3, a, b, 0.3, 0.2, bm, 0.22, 0.1, 1);
    fruit.add(cyl(0.09, 0.07, 0.1, M('#ffd94a', { emissive: '#a87800', emissiveIntensity: 0.4 }), 0, 0.3, 0, 10));
    const ring = new T.Mesh(new T.TorusGeometry(0.4, 0.016, 6, 32), M('#ffe27a', { emissive: '#ffcf4a', emissiveIntensity: 1.0, metalness: 0.8, roughness: 0.3 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.95; fruit.add(ring);
    return { leaves, fruit };
  };
  Object.assign(CY, { stroberi: 0.2, mentari: 1.2, cabai: 0.55, brokoli: 0.55, anggur: 0.8, durian: 0.5, melon: 0.4, naga: 0.65, delima: 0.5, persik: 0.65, lotus: 0.3 });

  /* ============ MUTASI PRISMATIC: berganti rupa melewati SEMUA mutasi yang ada ============ */
  MUT_LOOK.prismatic = { color: '#ff4fd8', metalness: 0.7, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, emissive: '#ff4fd8', emissiveIntensity: 0.45, envMapIntensity: 2.0 };
  const SEQ = MUTATIONS.filter(m => m.id !== 'prismatic').map(m => m.id);   // semua mutasi lain, otomatis ikut bila ada yang baru
  const mkLook = () => ({ c: new T.Color(), e: new T.Color(), ei: 0, mt: 0, rg: 0, cc: 0, cr: 0, ev: 1 }), LA = mkLook(), LB = mkLook();
  function look(id, t, o) {
    const L = MUT_LOOK[id] || MUT_LOOK.perak;
    if (id === 'prisma') { o.c.setHSL((t * 0.16) % 1, 0.95, 0.58); o.e.setHSL((t * 0.16) % 1, 1, 0.42); } else { o.c.set(L.color); o.e.set(L.emissive || '#000000'); }
    o.ei = L.emissiveIntensity || 0; o.mt = L.metalness != null ? L.metalness : 0.3; o.rg = L.roughness != null ? L.roughness : 0.3;
    o.cc = Math.max(0.05, L.clearcoat || 0); o.cr = L.clearcoatRoughness != null ? L.clearcoatRoughness : 0.1; o.ev = L.envMapIntensity || 1;   // clearcoat tidak pernah 0 (hindari kompilasi ulang shader)
  }
  const SEG = 1.5;
  function seqPos(t) { const n = SEQ.length, pos = (t / SEG) % n, i = Math.floor(pos), f = pos - i; return { i, j: (i + 1) % n, e: smooth(0.55, 1, f) }; }
  function applyPrismatic(m, t) {
    const s = seqPos(t); look(SEQ[s.i], t, LA); look(SEQ[s.j], t, LB); const e = s.e;
    m.color.copy(LA.c).lerp(LB.c, e); m.emissive.copy(LA.e).lerp(LB.e, e);
    m.emissiveIntensity = lerp(LA.ei, LB.ei, e); m.metalness = lerp(LA.mt, LB.mt, e); m.roughness = lerp(LA.rg, LB.rg, e);
    m.clearcoat = lerp(LA.cc, LB.cc, e); m.clearcoatRoughness = lerp(LA.cr, LB.cr, e); m.envMapIntensity = lerp(LA.ev, LB.ev, e);
  }
  const GC1 = new T.Color(), GC2 = new T.Color();
  window.prismaticColor = function (t, out) { const s = seqPos(t); GC1.set(getMut(SEQ[s.i]).color); GC2.set(getMut(SEQ[s.j]).color); return out.copy(GC1).lerp(GC2, s.e); };

  const _mutMat = mutMat;
  mutMat = function (mut, opts) { const m = _mutMat(mut, opts); if (mut.id === 'prismatic' && _anim) _anim.push({ m, mut }); return m; };
  const _tickMats = tickMats;
  tickMats = function (list, t) {
    let has = false; for (let i = 0; i < list.length; i++) if (list[i].mut.id === 'prismatic') { has = true; break; }
    if (!has) return _tickMats(list, t);
    const rest = []; for (let i = 0; i < list.length; i++) { const a = list[i]; if (a.mut.id === 'prismatic') applyPrismatic(a.m, t); else rest.push(a); }
    if (rest.length) _tickMats(rest, t);
  };
  const _tpf = tickPlantFx;
  tickPlantFx = function (pl, t, k) { _tpf(pl, t, k); if (pl.glow && pl.mut && pl.mut.id === 'prismatic') prismaticColor(t, pl.glow.material.color); };
})();
