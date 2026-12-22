/* ---------- particles ---------- */
const parts = [];
const partGeo = new T.SphereGeometry(0.07, 6, 5);
const partPool = [];   // pooling: partikel dipakai ulang, tidak dibuat/dibuang terus
function burst(pos, color, n, up = 3.2, spread = 1.6, grav = 8) {
  for (let i = 0; i < n; i++) {
    const m = partPool.pop() || new T.Mesh(partGeo, new T.MeshBasicMaterial({ transparent: true }));
    m.material.color.set(color); m.material.opacity = 1;
    m.position.copy(pos); scene.add(m);
    const a = rand(0, 6.28), s = rand(0.3, 1) * spread;
    parts.push({ m, v: new T.Vector3(Math.cos(a) * s, rand(0.5, 1) * up, Math.sin(a) * s), life: rand(0.5, 0.9), grav });
  }
}
function updateParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt; p.v.y -= p.grav * dt; p.m.position.addScaledVector(p.v, dt);
    p.m.material.opacity = clamp(p.life * 2, 0, 1);
    if (p.life <= 0) { scene.remove(p.m); if (partPool.length < 96) partPool.push(p.m); else p.m.material.dispose(); parts.splice(i, 1); }
  }
}

/* ---------- clouds ---------- */
const cloudMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, color: '#ffffff', emissive: '#6f86ff', emissiveIntensity: 0 });
function cloudPuffGeo(r) {
  const g = new T.SphereGeometry(r, 18, 14), p = g.attributes.position, cols = [];
  const top = new T.Color('#ffffff'), bot = new T.Color('#c9d0d8');
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / r, n = 1 + 0.06 * Math.sin(p.getX(i) * 7 + p.getZ(i) * 5);
    p.setXYZ(i, p.getX(i) * n, y < -0.35 ? p.getY(i) * 0.55 - 0.15 * r : p.getY(i), p.getZ(i) * n);
    const c = bot.clone().lerp(top, smooth(-0.55, 0.7, y)); cols.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); g.computeVertexNormals(); return g;
}
const puffGeos = [1, 1.3, 1.7].map(cloudPuffGeo);
const clouds = [];
for (let i = 0; i < 8; i++) {
  const g = new T.Group(), n = 8 + Math.floor(Math.random() * 4), len = rand(3.2, 5.2);
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1), mid = 1 - Math.abs(t - 0.5) * 2;
    const m = new T.Mesh(puffGeos[Math.floor(Math.random() * 3)], cloudMat);
    const s = 0.55 + mid * 0.8 + rand(0, 0.25);
    m.scale.setScalar(s); m.position.set((t - 0.5) * len, mid * 0.45 + (k % 2) * 0.2, rand(-0.7, 0.7) * (0.4 + mid)); m.castShadow = false; g.add(m);
  }
  const cr = Math.random() * 6.28, rr = rand(2, 9);
  g.position.set(rand(-14, 14), 4.9 + rand(-0.3, 0.5), 0); g.userData = { u: rand(-14, 14), v: rand(-4, 1), cover: i / 8, sp: rand(0.12, 0.28) };
  g.scale.setScalar(0.001); scene.add(g); clouds.push(g);
}
function placeCloud(c) { // posisi di bidang: u searah layar-kanan, v kedalaman (x+z kecil = tampak di atas)
  const u = c.userData.u, v = c.userData.v;
  c.position.x = (u + v) / 2 * 1.0; c.position.z = (v - u) / 2 * 1.0;
}

/* ---------- lightning ---------- */
const bolts = [];
const boltMats = [];   // dipakai ulang: shader petir tidak dikompilasi ulang tiap sambaran
const WHITE_L = new T.Color('#ffffff');
/* warna petir mengikuti mutasi / ukuran target */
function boltPal(mutId, sz) {
  const m = getMut(mutId);
  if (m) {
    const col = m.id === 'perak' ? '#e6f1ff' : m.id === 'besi' ? '#86b3ea' : m.color;
    return { color: col, mid: '#' + new T.Color(col).lerp(WHITE_L, 0.3).getHexString(), outer: col, rainbow: !!m.anim };
  }
  if (sz) { const col = SIZES[sz].color; return { color: col, mid: '#' + new T.Color(col).lerp(WHITE_L, 0.35).getHexString(), outer: col, rainbow: false }; }
  return { color: '#79a8ff', mid: '#79a8ff', outer: '#5a6cff', rainbow: false };
}
function makeBolt(from, to, pal) {
  pal = pal || boltPal(null, 0);
  const pts = [from.clone()], seg = 10;
  for (let i = 1; i < seg; i++) {
    const t = i / seg, p = from.clone().lerp(to, t), j = Math.pow(1 - t, 1.3) * 0.85 + 0.04;
    p.x += rand(-j, j) * 0.7; p.z += rand(-j, j) * 0.7; pts.push(p);
  }
  pts.push(to.clone());
  const grp = new T.Group();
  const addTube = (arr, r, color, op, hue) => {
    const geo = new T.TubeGeometry(new T.CatmullRomCurve3(arr, false, 'catmullrom', 0.1), arr.length * 3, r, 5, false);
    const mat = boltMats.pop() || new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false });
    mat.color.set(color); mat.opacity = op; mat.userData.pool = true;
    const m = new T.Mesh(geo, mat);
    m.renderOrder = 8; if (pal.rainbow && hue != null) m.userData.hue = hue; grp.add(m);
  };
  addTube(pts, 0.05, '#ffffff', 1); addTube(pts, 0.2, pal.mid, 0.5, 0); addTube(pts, 0.45, pal.outer, 0.2, 0.33);
  for (let b = 0; b < 3; b++) {
    const si = 2 + Math.floor(Math.random() * 5), st = pts[si], br = [st.clone()];
    for (let k = 1; k <= 3; k++) { const q = br[k - 1].clone(); q.x += rand(-0.8, 0.8); q.y -= rand(0.4, 0.9); q.z += rand(-0.8, 0.8); br.push(q); }
    addTube(br, 0.025, '#ffffff', 0.9); addTube(br, 0.1, pal.mid, 0.4, 0.15 * (b + 1));
  }
  return grp;
}
const strikeGlow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: T.AdditiveBlending }));
strikeGlow.scale.set(7, 7, 1); strikeGlow.renderOrder = 9; scene.add(strikeGlow);
const flashEl = document.getElementById('flash');
const LIGHT = { f: 0, timeline: [], lastStrike: null };
function rgba(hex, a) { const c = new T.Color(hex); return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`; }
/* satu sambaran. target = {x, z, slot?, mut, sz} → petir turun TEPAT ke tanaman itu dengan warna mutasinya */
function strikeAt(tg) {
  const pal = boltPal(tg.mut, tg.sz), tx = tg.x, tz = tg.z, ty = tg.y != null ? tg.y : 0.9;
  const J = tg.jit != null ? tg.jit : 0.9, from = new T.Vector3(tx + rand(-J, J), tg.fy != null ? tg.fy : 10.5, tz + rand(-J, J)), to = new T.Vector3(tx, ty, tz);
  const grp = makeBolt(from, to, pal); scene.add(grp);
  bolts.push({ grp, t: 0, life: 0.6, rainbow: pal.rainbow });
  strikeGlow.position.set(tx, ty * 0.6, tz); strikeGlow.material.color.set(pal.color);
  LIGHT.lastStrike = new T.Vector3(tx, 1.4, tz); LIGHT.pal = pal;
  LIGHT.timeline = [[0, 1], [0.07, 0.25], [0.13, 1.0], [0.2, 0.3], [0.28, 0.65]]; LIGHT.t = 0;
  flashEl.style.background = `radial-gradient(circle at 50% 42%, rgba(255,255,255,.95) 0%, ${rgba(pal.color, 0.6)} 50%, ${rgba(pal.color, 0.3)} 100%)`;
  flashPoint.color.set(pal.color); flashHemi.color.set(pal.color); flashHemi.groundColor.set(pal.color);
  const dist = clamp(Math.hypot(tx, tz) / 16, 0, 1);
  sfxZap(1 - dist * 0.6); sfxThunder(dist, 0.12 + dist * 1.5);
  const bc = pal.rainbow ? '#ffffff' : pal.color;
  burst(new T.Vector3(tx, ty * 0.5, tz), bc, 18, 3.4, 1.7, 9);
  if (pal.rainbow) ['#ff4d6d', '#ffd24a', '#4dff9a', '#4db8ff', '#c04dff'].forEach(c => burst(new T.Vector3(tx, ty * 0.5, tz), c, 4, 3.2, 1.6, 9));
  if (tg.slot != null && slots[tg.slot]) slots[tg.slot].zap = 1;
}
/* petir badai: utamakan tanaman mutasi/besar di kebun; sisanya jatuh ke kolam/pohon/tanah */
function doLightning() {
  const loc = getLoc(), plots = plotsOfLoc();
  const cand = [];
  plots.forEach((p, i) => { if (i < loc.plots && p.unlocked && p.cropId && (p.mutation || p.sizeTier > 0)) cand.push(i); });
  if (cand.length && Math.random() < 0.8) {
    const i = cand[Math.floor(Math.random() * cand.length)], p = plots[i], sp = plotPos(i, loc.plots);
    strikeAt({ x: sp.x, z: sp.z, y: 0.8, slot: i, mut: p.mutation, sz: p.sizeTier });
    p.growth += getCrop(p.cropId).dur * 0.04;
    return;
  }
  let tx, tz; const r = Math.random();
  if (r < 0.4) { tx = POND.x + rand(-1, 1); tz = POND.z + rand(-1, 1); }
  else if (r < 0.75) { const t = TREES[Math.floor(Math.random() * TREES.length)]; tx = t[0]; tz = t[1]; }
  else { tx = rand(-12, 12); tz = rand(-8, 10); if (Math.abs(tx) < FX + 1 && Math.abs(tz) < FZ + 1) tx += 8; }
  strikeAt({ x: tx, z: tz, y: 0.1, mut: null, sz: 0 });
}

/* ---------- rain ---------- */
const RAIN_N = 420, rainPos = new Float32Array(RAIN_N * 6), rainSeed = [];
for (let i = 0; i < RAIN_N; i++) rainSeed.push({ x: rand(-17, 17), z: rand(-17, 17), y: rand(0, 11), sp: rand(16, 24) });
const rainGeo = new T.BufferGeometry(); rainGeo.setAttribute('position', new T.BufferAttribute(rainPos, 3)); rainGeo.setDrawRange(0, 0);
const rain = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: '#cfe3ff', transparent: true, opacity: 0.55, depthWrite: false }));
rain.frustumCulled = false; scene.add(rain);

/* riak, percikan, genangan: pool tetap (3 draw call), anak dari `rain` agar ikut tersembunyi di map tanpa hujan */
const RIP_N = 40, DROP_N = 80, PUD = [[-7.5, 3], [7.2, 4.5], [-6.8, -3.5], [0.5, 6.8], [6.6, 1.2], [-3, 7.5]];
const flat = (color, op) => { return new T.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false }); };
const ripGeo = new T.RingGeometry(0.82, 1, 14).rotateX(-Math.PI / 2), pudGeo = new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
const ripMesh = new T.InstancedMesh(ripGeo, flat('#e4f1ff', 0.4), RIP_N);
const pudMesh = new T.InstancedMesh(pudGeo, flat('#8fb4cc', 0), PUD.length);
const dropPos = new Float32Array(DROP_N * 3).fill(-9), dropVel = new Float32Array(DROP_N * 3), dropGeo = new T.BufferGeometry();
dropGeo.setAttribute('position', new T.BufferAttribute(dropPos, 3));
const drops = new T.Points(dropGeo, new T.PointsMaterial({ color: '#e4f1ff', size: 2.5, sizeAttenuation: false, transparent: true, opacity: 0.7, depthWrite: false }));
const rips = Array.from({ length: RIP_N }, () => ({ t: 1, x: 0, y: 0, z: 0 })), dum = new T.Object3D();
let ripI = 0, dropI = 0;
PUD.forEach(([x, z], i) => { dum.position.set(x, 0.015, z); dum.scale.set(0.6 + (i % 3) * 0.2, 1, 0.4 + (i % 2) * 0.15); dum.updateMatrix(); pudMesh.setMatrixAt(i, dum.matrix); });
dum.scale.set(0, 0, 0); dum.updateMatrix(); for (let i = 0; i < RIP_N; i++) ripMesh.setMatrixAt(i, dum.matrix);
[ripMesh, pudMesh, drops].forEach(o => { o.frustumCulled = false; rain.add(o); });
function splash(x, y, z) {
  const r = rips[ripI = (ripI + 1) % RIP_N]; r.t = 0; r.x = x; r.y = y; r.z = z;
  for (let k = 0; k < 2; k++) { const o = (dropI = (dropI + 1) % DROP_N) * 3; dropPos[o] = x; dropPos[o + 1] = y; dropPos[o + 2] = z; dropVel[o] = rand(-0.5, 0.5); dropVel[o + 1] = rand(0.7, 1.3); dropVel[o + 2] = rand(-0.5, 0.5); }
}
function updateSplashes(dt) {
  for (let i = 0; i < RIP_N; i++) {
    const r = rips[i]; if (r.t >= 1) continue;
    r.t += dt * 2; const s = r.t >= 1 ? 0 : (0.05 + r.t * 0.22) * (1 - r.t * r.t * 0.5);
    dum.position.set(r.x, r.y, r.z); dum.scale.set(s, s, s); dum.updateMatrix(); ripMesh.setMatrixAt(i, dum.matrix);
  }
  ripMesh.instanceMatrix.needsUpdate = true;
  for (let o = 0; o < DROP_N * 3; o += 3) {
    if (dropPos[o + 1] < -1) continue;
    dropVel[o + 1] -= 7 * dt; for (let k = 0; k < 3; k++) dropPos[o + k] += dropVel[o + k] * dt;
    if (dropVel[o + 1] < -1.1) dropPos[o + 1] = -9;
  }
  dropGeo.attributes.position.needsUpdate = true;
}

/* ---------- fireflies (malam) ---------- */
const FF_N = 26, ffGeo = new T.BufferGeometry(), ffPos = new Float32Array(FF_N * 3), ffSeed = [];
for (let i = 0; i < FF_N; i++) ffSeed.push({ x: rand(-10, 10), z: rand(-9, 9), y: rand(0.4, 1.8), ph: rand(0, 6) });
ffGeo.setAttribute('position', new T.BufferAttribute(ffPos, 3));
const ffMat = new T.PointsMaterial({ color: '#e9ff8a', size: 14, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, map: glowTex });
const fireflies = new T.Points(ffGeo, ffMat); fireflies.frustumCulled = false; scene.add(fireflies);

