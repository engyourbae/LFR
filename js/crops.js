/* ---------- leaf geometry ---------- */
const leafCache = {};
function leafGeo(base, tip, w = 0.3, bend = 0.35) {
  const key = base + tip + w + bend; if (leafCache[key]) return leafCache[key];
  const sh = new T.Shape();
  sh.moveTo(0, 0); sh.bezierCurveTo(w, 0.12, w * 1.1, 0.62, 0, 1); sh.bezierCurveTo(-w * 1.1, 0.62, -w, 0.12, 0, 0);
  const g = new T.ShapeGeometry(sh, 8), pos = g.attributes.position, cols = [];
  const cb = new T.Color(base), ct = new T.Color(tip);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    pos.setZ(i, bend * y * y + Math.abs(x) * 0.35 * y);
    const c = cb.clone().lerp(ct, Math.pow(y, 1.2)); cols.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
  return (leafCache[key] = g);
}
function leafMat(tint) { return new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.6, color: tint || '#ffffff' }); }
function rosette(grp, n, len, tilt, base, tip, w, bend, mat, y0 = 0, jitter = 0.25, wscale = 1) {
  for (let i = 0; i < n; i++) {
    const holder = new T.Group(); holder.position.y = y0; holder.rotation.y = (i / n) * Math.PI * 2 + rand(-jitter, jitter);
    const l = new T.Mesh(leafGeo(base, tip, w, bend), mat); l.castShadow = true; l.receiveShadow = true;
    const s = len * rand(0.88, 1.1); l.scale.set(s * wscale, s, s); l.rotation.x = tilt + rand(-0.1, 0.1);
    holder.add(l); grp.add(holder);
  }
}

/* ---------- crop builders ---------- */
/* ---------- environment (pantulan untuk logam/kristal) ---------- */
let CUR_ENV = null, _anim = null;
function makeEnvTex(r) {
  const sc = new T.Scene();
  const dg = new T.SphereGeometry(50, 32, 16), p = dg.attributes.position, cols = [];
  const top = new T.Color('#8fbcff'), hor = new T.Color('#ffffff'), bot = new T.Color('#4d5d3e');
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 50, c = y > 0 ? hor.clone().lerp(top, Math.pow(y, 0.6)) : hor.clone().lerp(bot, Math.pow(-y, 0.5));
    cols.push(c.r, c.g, c.b);
  }
  dg.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  sc.add(new T.Mesh(dg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  const bm = new T.MeshBasicMaterial({ color: new T.Color(6, 6, 6), side: T.DoubleSide });
  [[-22, 24, 16, 16, 10], [26, 18, -10, 12, 8], [0, 34, -22, 24, 6], [18, 10, 22, 10, 14]].forEach(([x, y, z, w, h]) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), bm); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m);
  });
  const pm = new T.PMREMGenerator(r), tex = pm.fromScene(sc, 0.02).texture;
  dg.dispose(); return tex;
}
try { CUR_ENV = makeEnvTex(renderer); } catch (e) { CUR_ENV = null; }
const MAIN_ENV = CUR_ENV;

/* tampilan tiap mutasi (material fisik) */
const MUT_LOOK = {
  perak: { color: '#e4eaef', metalness: 1, roughness: 0.14, envMapIntensity: 1.5 },
  besi: { color: '#7d93aa', metalness: 1, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.7 },
  emas: { color: '#ffc83a', metalness: 1, roughness: 0.2, emissive: '#7a4a00', emissiveIntensity: 0.35, envMapIntensity: 1.5 },
  neon: { color: '#1cff93', metalness: 0.1, roughness: 0.35, emissive: '#19ff8a', emissiveIntensity: 1.1, envMapIntensity: 0.6 },
  berlian: { color: '#cdf7ff', metalness: 0.15, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0, emissive: '#7fe9ff', emissiveIntensity: 0.22, flatShading: true, envMapIntensity: 2.6, transparent: true, opacity: 0.92 },
  blood: { color: '#9b0618', metalness: 0.2, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, emissive: '#5a0010', emissiveIntensity: 0.5, envMapIntensity: 1.2 },
  prisma: { color: '#ff4fd8', metalness: 0.7, roughness: 0.2, emissive: '#ff4fd8', emissiveIntensity: 0.45, envMapIntensity: 1.6 }
};
function mutMat(mut, opts) {
  const m = new T.MeshPhysicalMaterial(Object.assign({ envMap: CUR_ENV }, MUT_LOOK[mut.id], opts || {}));
  if (_anim && (mut.id === 'prisma' || mut.id === 'neon' || mut.id === 'blood')) _anim.push({ m, mut });
  return m;
}
function tickMats(list, t) {
  for (let i = 0; i < list.length; i++) {
    const a = list[i], m = a.m, id = a.mut.id;
    if (id === 'prisma') { const h = (t * 0.16) % 1; m.color.setHSL(h, 0.95, 0.58); m.emissive.setHSL(h, 1, 0.42); }
    else if (id === 'neon') { m.emissiveIntensity = 0.85 + Math.sin(t * 3.2) * 0.4; }
    else if (id === 'blood') { m.emissiveIntensity = 0.3 + Math.pow(Math.max(0, Math.sin(t * 2.6)), 4) * 1.0; }
  }
}
function fruitMat(color, mut) { return mut ? mutMat(mut) : M(color, { roughness: 0.42 }); }

let eggGeo = null;
function eggplantGeo() {
  if (eggGeo) return eggGeo;
  const pts = []; const N = 18;
  for (let i = 0; i <= N; i++) {
    const u = i / N; // 0 bottom -> 1 top (calyx)
    const r = Math.sin(Math.PI * Math.pow(u, 0.72)) * (0.2 - 0.07 * u) + 0.003;
    pts.push(new T.Vector2(r, u * 0.58 - 0.29));
  }
  return (eggGeo = new T.LatheGeometry(pts, 20));
}
let pumpGeo = null;
function pumpkinGeo() {
  if (pumpGeo) return pumpGeo;
  const g = new T.SphereGeometry(1, 36, 24), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), th = Math.atan2(z, x), k = 1 + 0.07 * Math.cos(th * 10) * (1 - Math.abs(y) * 0.3);
    p.setXYZ(i, x * k, y * (1 - 0.03 * Math.cos(th * 10)), z * k);
  }
  g.computeVertexNormals(); return (pumpGeo = g);
}
const BUILDERS = {
  sawi(mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    const outer = leafMat(); rosette(leaves, 5, 0.8, 1.05, '#7fae4a', '#4e8a35', 0.42, 0.45, outer, 0.02);
    const head = mut ? mutMat(mut, { vertexColors: true, side: T.DoubleSide }) : leafMat();
    rosette(fruit, 9, 1.05, 0.14, mut ? '#ffffff' : '#eef3c2', mut ? '#ffffff' : '#8fc156', 0.46, 0.16, head, 0.02, 0.2, 1);
    fruit.children.forEach(h => h.children[0].castShadow = true);
    return { leaves, fruit };
  },
  lobak(mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    rosette(leaves, 8, 0.7, 0.95, '#4f9a3c', '#74b64d', 0.3, 0.3, leafMat(), 0.34, 0.3);
    const g = SPH.clone(), p = g.attributes.position, cols = [];
    const top = new T.Color(mut ? '#ffffff' : '#d9264a'), bot = new T.Color(mut ? '#ffffff' : '#fdf1ee');
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); const c = top.clone().lerp(bot, smooth(-0.1, -0.8, y)); cols.push(c.r, c.g, c.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
    const bulb = new T.Mesh(g, mut ? mutMat(mut, { vertexColors: true }) : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }));
    bulb.scale.set(0.3, 0.29, 0.3); bulb.position.y = 0.22; bulb.castShadow = true; fruit.add(bulb);
    fruit.add(cyl(0.025, 0.003, 0.2, M('#f4eadf'), 0, -0.04, 0));
    return { leaves, fruit };
  },
  terong(mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    leaves.add(cyl(0.05, 0.035, 0.85, M('#5c8b3a'), 0, 0.42, 0));
    rosette(leaves, 6, 0.62, 0.9, '#2f6a2c', '#4f9440', 0.42, 0.38, leafMat(), 0.35, 0.4, 1.1);
    rosette(leaves, 4, 0.5, 0.65, '#33722f', '#55a047', 0.4, 0.3, leafMat(), 0.65, 0.5, 1.1);
    const em = fruitMat('#4b1f7a', mut), cal = M('#4f9a3c');
    [[0.18, 0.5, 0.0, 0.35], [-0.12, 0.45, 0.14, -0.3], [-0.05, 0.4, -0.18, 0.2]].forEach(([x, y, z, rz], i) => {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.z = rz * 0.6; g.rotation.y = i * 1.8;
      const e = new T.Mesh(eggplantGeo(), em); e.castShadow = true; e.receiveShadow = true; e.scale.set(1, 1.15, 1); g.add(e);
      const c = cyl(0.12, 0.05, 0.06, cal, 0, 0.3, 0, 8); g.add(c);
      g.add(cyl(0.03, 0.025, 0.14, cal, 0, 0.37, 0)); fruit.add(g);
    });
    return { leaves, fruit };
  },
  wortel(mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    for (let i = 0; i < 9; i++) {
      const g = new T.Group(); g.rotation.y = (i / 9) * 6.28 + rand(-.2, .2); g.position.y = 0.3;
      const st = cyl(0.012, 0.008, 0.6, M('#4f9a3c'), 0, 0.3, 0.12); st.rotation.x = 0.35; g.add(st);
      [0.2, 0.4, 0.58].forEach((h, k) => { const lf = new T.Mesh(leafGeo('#3f8a35', '#7cc14e', 0.55, 0.15), leafMat()); lf.scale.set(0.26, 0.26, 0.26); lf.position.set(0.04, h, 0.12 + h * 0.2); lf.rotation.x = 0.5 + k * 0.1; lf.rotation.z = (k % 2 ? 1 : -1) * 0.5; g.add(lf); });
      leaves.add(g);
    }
    const cm = fruitMat('#f08a2c', mut);
    const cone = new T.Mesh(new T.CylinderGeometry(0.17, 0.015, 0.82, 14, 6), cm); cone.position.y = 0.0; cone.castShadow = true; fruit.add(cone);
    for (let i = 0; i < 6; i++) { const r = new T.Mesh(new T.TorusGeometry(0.15 - i * 0.02, 0.008, 5, 14), mut ? cm : M('#d96e18')); r.rotation.x = Math.PI / 2; r.position.y = 0.3 - i * 0.12; fruit.add(r); }
    fruit.position.y = 0.0; fruit.children.forEach(c => { if (c !== cone) c.position.x += 0; });
    return { leaves, fruit, fruitY: 0.0 };
  },
  tomat(mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    leaves.add(cyl(0.025, 0.02, 1.25, M('#7a5a36'), 0.22, 0.62, 0));
    leaves.add(cyl(0.035, 0.025, 1.0, M('#5f9a3a'), 0, 0.5, 0));
    rosette(leaves, 5, 0.5, 0.95, '#2f6a2c', '#58a046', 0.34, 0.3, leafMat(), 0.35, 0.5);
    rosette(leaves, 4, 0.45, 0.8, '#2f6a2c', '#58a046', 0.34, 0.3, leafMat(), 0.75, 0.6);
    const tm = fruitMat('#e0372c', mut), cal = M('#3f8a3a');
    [[0.2, 0.28, 0.1], [-0.16, 0.5, 0.12], [0.14, 0.62, -0.16], [-0.1, 0.82, -0.08]].forEach(([x, y, z], i) => {
      const g = new T.Group(); g.position.set(x, y, z); const r = 0.14 - i * 0.008;
      g.add(ell(r, r * 0.88, r, tm)); const c = ell(r * 0.6, 0.02, r * 0.6, cal, 0, r * 0.82, 0); g.add(c);
      g.add(cyl(0.012, 0.012, 0.07, cal, 0, r * 0.95, 0)); fruit.add(g);
    });
    return { leaves, fruit };
  },
  jagung(mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    const st = cyl(0.07, 0.04, 1.7, M('#7aa545'), 0, 0.85, 0, 8); leaves.add(st);
    rosette(leaves, 6, 0.95, 1.05, '#3f7f33', '#79b653', 0.2, 0.55, leafMat(), 0.35, 0.3, 1);
    rosette(leaves, 5, 0.8, 0.85, '#3f7f33', '#79b653', 0.2, 0.5, leafMat(), 0.85, 0.5, 1);
    rosette(leaves, 4, 0.6, 0.6, '#3f7f33', '#79b653', 0.18, 0.4, leafMat(), 1.3, 0.6, 1);
    const cm = fruitMat('#f2c230', mut), husk = M('#79b653', { roughness: 0.7 });
    [[0.12, 0.78, 0.0, 0.5], [-0.1, 1.0, 0.04, -0.5]].forEach(([x, y, z, rz], i) => {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.z = -rz; g.rotation.y = i * 2.2;
      g.add(ell(0.1, 0.3, 0.1, cm, 0, 0.3, 0));
      for (let k = 0; k < 4; k++) { const h = new T.Mesh(new T.ConeGeometry(0.11, 0.44, 8), husk); h.position.set(Math.cos(k * 1.57) * 0.07, 0.2, Math.sin(k * 1.57) * 0.07); h.rotation.set(Math.sin(k * 1.57) * 0.18, 0, -Math.cos(k * 1.57) * 0.18); h.castShadow = true; g.add(h); }
      g.add(cyl(0.01, 0.02, 0.1, M('#c9a14a'), 0, 0.58, 0)); fruit.add(g);
    });
    for (let i = 0; i < 6; i++) { const t = cyl(0.004, 0.008, 0.32, M('#d9c277'), 0, 1.78, 0); t.rotation.z = (i - 2.5) * 0.28; t.rotation.y = i; leaves.add(t); }
    return { leaves, fruit };
  },
  labu(mut) {
    const leaves = new T.Group(), fruit = new T.Group();
    rosette(leaves, 6, 0.65, 1.2, '#2f6a2c', '#5aa046', 0.62, 0.3, leafMat(), 0.12, 0.4, 1.2);
    const vine = new T.Mesh(new T.TorusGeometry(0.55, 0.018, 6, 30, 4.4), M('#4f8a35')); vine.rotation.x = Math.PI / 2; vine.position.y = 0.06; leaves.add(vine);
    const pm = fruitMat('#e8761f', mut);
    const p = new T.Mesh(pumpkinGeo(), pm); p.scale.set(0.5, 0.38, 0.5); p.position.y = 0.34; p.castShadow = true; p.receiveShadow = true; fruit.add(p);
    const stem = cyl(0.06, 0.04, 0.16, M('#6f7a2e'), 0, 0.74, 0, 6); stem.rotation.z = 0.2; fruit.add(stem);
    return { leaves, fruit };
  }
};
BUILDERS.semangka = function (mut) {
  const leaves = new T.Group(), fruit = new T.Group();
  rosette(leaves, 7, 0.7, 1.15, '#2f6a2c', '#5aa046', 0.62, 0.3, leafMat(), 0.1, 0.4, 1.25);
  const vine = new T.Mesh(new T.TorusGeometry(0.62, 0.02, 6, 30, 4.8), M('#4f8a35')); vine.rotation.x = Math.PI / 2; vine.position.y = 0.05; leaves.add(vine);
  const mg = new T.SphereGeometry(1, 40, 28), p = mg.attributes.position, cols = [];
  const c1 = new T.Color(mut ? '#ffffff' : '#3d9c48'), c2 = new T.Color(mut ? '#c4c4c4' : '#17612c');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), th = Math.atan2(z, y);
    const k = smooth(-0.15, 0.4, Math.sin(th * 9 + Math.sin(x * 5) * 0.9)), c = c1.clone().lerp(c2, k); cols.push(c.r, c.g, c.b);
  }
  mg.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  const mat = mut ? mutMat(mut, { vertexColors: true }) : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.38 });
  const m = new T.Mesh(mg, mat); m.scale.set(0.66, 0.46, 0.46); m.position.y = 0.4; m.castShadow = true; m.receiveShadow = true; fruit.add(m);
  const st = cyl(0.035, 0.028, 0.16, M('#6f7a2e'), 0.0, 0.88, 0, 6); st.rotation.z = 0.25; fruit.add(st);
  return { leaves, fruit };
};
BUILDERS.nanas = function (mut) {
  const leaves = new T.Group(), fruit = new T.Group();
  rosette(leaves, 9, 0.95, 0.85, '#2d6a2f', '#6fb34a', 0.16, 0.5, leafMat(), 0.1, 0.3, 1);
  const ng = new T.SphereGeometry(1, 28, 22), p = ng.attributes.position, cols = [];
  const cb = new T.Color(mut ? '#ffffff' : '#ebb92f'), cd = new T.Color(mut ? '#bdbdbd' : '#a86a10');
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), th = Math.atan2(p.getZ(i), p.getX(i)), a = Math.abs(Math.sin(th * 4 + y * 5)), b = Math.abs(Math.sin(th * 4 - y * 5));
    const c = cb.clone().lerp(cd, 1 - smooth(0.0, 0.22, Math.min(a, b))); cols.push(c.r, c.g, c.b);
  }
  ng.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  const mat = mut ? mutMat(mut, { vertexColors: true }) : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 });
  const body = new T.Mesh(ng, mat); body.scale.set(0.27, 0.38, 0.27); body.position.y = 0.42; body.castShadow = true; body.receiveShadow = true; fruit.add(body);
  const gm = M('#3f9a3a', { roughness: 0.6 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 6.283, cn = new T.Mesh(new T.ConeGeometry(0.055, 0.46, 5), gm);
    cn.position.set(Math.cos(a) * 0.07, 1.04, Math.sin(a) * 0.07); cn.rotation.z = -Math.cos(a) * 0.5; cn.rotation.x = Math.sin(a) * 0.5; cn.castShadow = true; fruit.add(cn);
  }
  const mid = new T.Mesh(new T.ConeGeometry(0.06, 0.5, 5), gm); mid.position.y = 1.1; fruit.add(mid);
  return { leaves, fruit };
};
const CY = { sawi: 0.4, lobak: 0.3, terong: 0.5, wortel: 0.3, tomat: 0.55, jagung: 0.9, labu: 0.45, semangka: 0.42, nanas: 0.6 };

/* ---------- aura partikel per mutasi ---------- */
const WHITE_C = new T.Color('#ffffff');
const starTex = canvasTex(64, 64, (x) => {
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 12); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath();
  x.moveTo(32, 2); x.lineTo(36, 28); x.lineTo(62, 32); x.lineTo(36, 36); x.lineTo(32, 62); x.lineTo(28, 36); x.lineTo(2, 32); x.lineTo(28, 28); x.closePath(); x.fill();
});
const cincinGeo = new T.RingGeometry(0.46, 0.53, 40);
function createAura(mut, cy) {
  const N = window.LFR_RINGAN ? 3 : 4;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
  const mat = new T.PointsMaterial({ size: 9, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, map: starTex });
  const pts = new T.Points(geo, mat); pts.frustumCulled = false;
  const sd = Array.from({ length: N }, () => ({ a: rand(0, 6.283), r: rand(0.25, 0.6), p: rand(0, 1), s: rand(0.7, 1.4), h: rand(0, 1), y: rand(-0.3, 0.35) }));
  const base = new T.Color(mut.color), tmp = new T.Color();
  const cincin = new T.Mesh(cincinGeo, new T.MeshBasicMaterial({ color: mut.color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
  cincin.rotation.x = -Math.PI / 2; cincin.position.y = 0.16; const grup = new T.Group(); grup.add(cincin, pts);
  function update(t, k) {
    for (let i = 0; i < N; i++) {
      const s = sd[i]; let x = 0, y = cy, z = 0, b = 1;
      if (mut.fx === 'glint') { x = Math.cos(s.a) * s.r; z = Math.sin(s.a) * s.r; y = cy + s.y; b = Math.pow(Math.max(0, Math.sin(t * 2.2 * s.s + s.p * 6.283)), 8); tmp.copy(base).lerp(WHITE_C, 0.6); }
      else if (mut.fx === 'rise') { const f = (t * 0.32 * s.s + s.p) % 1; x = Math.cos(s.a + t * 0.7) * s.r * 0.7; z = Math.sin(s.a + t * 0.7) * s.r * 0.7; y = cy - 0.25 + f * 1.0; b = Math.sin(Math.PI * f); tmp.copy(base).lerp(WHITE_C, 0.25); }
      else if (mut.fx === 'pulse') { const f = (t * 0.5 * s.s + s.p) % 1, r = 0.18 + f * 0.55; x = Math.cos(s.a + t * 0.5) * r; z = Math.sin(s.a + t * 0.5) * r; y = cy + s.y * 0.5 * (1 - f); b = 1 - f; tmp.copy(base); }
      else if (mut.fx === 'sparkle') { x = Math.cos(s.a) * s.r; z = Math.sin(s.a) * s.r; y = cy + s.y * 1.3; b = Math.pow(Math.max(0, Math.sin(t * 2.6 * s.s + s.p * 6.283)), 6); tmp.setHSL((0.5 + s.h * 0.35) % 1, 0.9, 0.78); }
      else if (mut.fx === 'drip') { const f = (t * 0.55 * s.s + s.p) % 1; x = Math.cos(s.a) * s.r * 0.35; z = Math.sin(s.a) * s.r * 0.35; y = cy + 0.2 - f * (cy + 0.2); b = f < 0.1 ? f * 10 : 1 - f * 0.55; tmp.set('#ff1a35'); }
      else { const a = s.a + t * 1.4 * s.s; x = Math.cos(a) * 0.55; z = Math.sin(a) * 0.55; y = cy + Math.sin(t * 2 + s.p * 6.283) * 0.22; b = 0.55 + 0.45 * Math.sin(t * 3 + s.p * 9); tmp.setHSL((t * 0.3 + s.h) % 1, 1, 0.62); }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      b *= k; col[i * 3] = tmp.r * b; col[i * 3 + 1] = tmp.g * b; col[i * 3 + 2] = tmp.b * b;
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
    const n = 0.5 + 0.5 * Math.sin(t * 1.8);   // cincin bernapas pelan
    cincin.material.opacity = (0.3 + 0.35 * n) * k; cincin.scale.setScalar(0.94 + 0.08 * n);
    if (mut.anim) cincin.material.color.setHSL((t * 0.12) % 1, 0.9, 0.65);
  }
  return { obj: grup, update };
}

function buildPlant(cropId, mutId, sz, forIcon) {
  const mut = getMut(mutId); sz = sz || 0; _anim = [];
  const b = BUILDERS[cropId](mut), g = new T.Group(); const anim = _anim; _anim = null;
  g.add(b.leaves); g.add(b.fruit);
  const cy = CY[cropId] || 0.5; let glow = null, aura = null;
  const gcol = mut ? mut.color : (SIZES[sz] && SIZES[sz].color);
  if (!forIcon && gcol) {
    glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: gcol, transparent: true, opacity: 0.0, depthWrite: false, blending: T.AdditiveBlending }));
    glow.scale.set(1.5, 1.5, 1); glow.position.y = 0.55; g.add(glow);
  }
  if (!forIcon && mut) { aura = createAura(mut, cy); g.add(aura.obj); }
  return { g, leaves: b.leaves, fruit: b.fruit, glow, mut, sz, anim, aura, cy, fruitY: b.fruitY || 0 };
}
/* animasi efek satu tanaman/item. k = kekuatan 0..1 */
function tickPlantFx(pl, t, k) {
  if (pl.anim.length) tickMats(pl.anim, t);
  if (pl.aura) { pl.aura.update(t, k); pl.aura.obj.visible = k > 0.02; }
  if (pl.glow && pl.mut && pl.mut.id === 'prisma') pl.glow.material.color.setHSL((t * 0.16) % 1, 1, 0.6);
}

/* ---------- gambar ikon dari model 3D yang sama (benih, tas, pameran) ---------- */
let ICON;
const iconCache = {};
function initIcon() {
  try {
    const c = document.createElement('canvas');
    const r = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(1); r.setSize(200, 200, false); r.setClearColor(0x000000, 0);
    r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    const sc = new T.Scene();
    sc.add(new T.HemisphereLight('#dff0ff', '#6e8a4a', 1.0));
    const dl = new T.DirectionalLight('#fff1d6', 2.4); dl.position.set(8, 12, 6); sc.add(dl);
    const rim = new T.DirectionalLight('#bcd8ff', 0.8); rim.position.set(-8, 5, -6); sc.add(rim);
    const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    ICON = { r, sc, cam, env: makeEnvTex(r) };
  } catch (e) { ICON = false; }
}
function iconURL(cropId, mutId, sz, mode) {
  sz = sz || 0; const key = [cropId, mutId || '-', mode === 'plant' ? 0 : sz, mode].join('|');
  if (iconCache[key] !== undefined) return iconCache[key];
  if (ICON === undefined) initIcon();
  if (!ICON) return (iconCache[key] = null);
  let url = null;
  try {
    const prev = CUR_ENV; CUR_ENV = ICON.env;
    const b = buildPlant(cropId, mutId, 0, true); CUR_ENV = prev;
    if (mode === 'item') b.g.remove(b.leaves); else b.fruit.visible = true;
    b.g.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(b.g), ctr = box.getCenter(new T.Vector3()), sph = box.getBoundingSphere(new T.Sphere());
    const wrap = new T.Group(); b.g.position.sub(ctr); wrap.add(b.g);
    const half = sph.radius * 0.8;
    if (mode === 'item') wrap.scale.setScalar(SIZE_VIS[sz] / SIZE_VIS[2]);
    ICON.sc.add(wrap);
    const cam = ICON.cam; cam.left = -half; cam.right = half; cam.top = half; cam.bottom = -half; cam.updateProjectionMatrix();
    cam.position.set(1, 0.95, 1).normalize().multiplyScalar(40); cam.lookAt(0, 0, 0);
    ICON.r.clear(); ICON.r.render(ICON.sc, cam);
    url = ICON.r.domElement.toDataURL('image/png');
    ICON.sc.remove(wrap);
    wrap.traverse(o => { if (o.isMesh && o.material && o.material.dispose) o.material.dispose(); });
  } catch (e) { url = null; }
  return (iconCache[key] = url);
}
