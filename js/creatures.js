/* ---------- Bobi ---------- */
function buildDog() {
  const g = new T.Group();
  const brown = M('#a5552a', { roughness: 0.9 }), white = M('#f6f0e4', { roughness: 0.95 }), dark = M('#15100c', { roughness: 0.35 }), collar = M('#6a3fb0', { roughness: 0.5 });
  const body = new T.Group(); g.add(body);
  body.add(ell(0.52, 0.27, 0.27, brown, 0, 0, 0));
  body.add(ell(0.3, 0.255, 0.255, white, 0.3, -0.03, 0));
  body.add(ell(0.4, 0.14, 0.2, white, 0.0, -0.15, 0));
  const head = new T.Group(); head.position.set(0.62, 0.2, 0); body.add(head);
  head.add(ell(0.2, 0.19, 0.19, white), ell(0.17, 0.1, 0.18, brown, -0.02, 0.07, 0), ell(0.15, 0.1, 0.1, white, 0.17, -0.05, 0), ell(0.05, 0.04, 0.055, dark, 0.31, -0.01, 0));
  head.add(ell(0.035, 0.04, 0.03, dark, 0.15, 0.06, 0.1), ell(0.035, 0.04, 0.03, dark, 0.15, 0.06, -0.1));
  head.add(ell(0.012, 0.012, 0.012, white, 0.17, 0.075, 0.105), ell(0.012, 0.012, 0.012, white, 0.17, 0.075, -0.095));
  const ears = [1, -1].map(s => { const p = new T.Group(); p.position.set(-0.02, 0.1, s * 0.17); const e = ell(0.1, 0.2, 0.065, brown, 0, -0.14, 0); p.add(e); p.rotation.x = s * 0.35; head.add(p); return p; });
  const neck = new T.Mesh(new T.TorusGeometry(0.17, 0.03, 8, 18), collar); neck.rotation.y = Math.PI / 2; neck.position.set(0.47, 0.12, 0); neck.castShadow = true; body.add(neck);
  body.add(ell(0.028, 0.028, 0.028, M('#f2c230', { metalness: .8, roughness: .3 }), 0.5, -0.04, 0));
  const legs = [];
  [[0.36, 0.15, 0], [0.36, -0.15, 1], [-0.34, 0.15, 1], [-0.34, -0.15, 0]].forEach(([x, z, ph], i) => {
    const piv = new T.Group(); piv.position.set(x, -0.12, z); body.add(piv);
    piv.add(cyl(0.065, 0.055, 0.34, i < 2 ? white : brown, 0, -0.17, 0, 8), ell(0.09, 0.05, 0.075, i < 2 ? white : brown, 0.025, -0.34, 0));
    legs.push({ piv, ph, front: i < 2 });
  });
  const tail = new T.Group(); tail.position.set(-0.45, 0.05, 0); body.add(tail);
  tail.add(ell(0.2, 0.05, 0.06, brown, -0.15, 0, 0)); tail.rotation.z = -0.8;
  g.scale.setScalar(1.6);
  return { g, body, head, ears, legs, tail };
}
const dogM = buildDog(); scene.add(dogM.g);
const zz = makeSprite(TEX.zz, 0.9); zz.visible = false; scene.add(zz);

/* ---------- hama (kumbang, kupu-kupu, belalang) ---------- */
function buildBeetle() {
  const g = new T.Group(), shell = M('#2f7a46', { metalness: 0.55, roughness: 0.28 }), dk = M('#16120e', { roughness: 0.5 });
  g.add(ell(0.13, 0.1, 0.19, shell, 0, 0, 0), ell(0.075, 0.06, 0.07, dk, 0, 0, 0.2), ell(0.012, 0.012, 0.19, dk, 0, 0.098, 0));
  [-1, 1].forEach(s => { g.add(ell(0.015, 0.015, 0.06, dk, s * 0.03, 0.02, 0.28)); });
  const legs = [];
  for (let k = 0; k < 6; k++) { const s = k % 2 ? 1 : -1, l = cyl(0.01, 0.01, 0.17, dk, s * 0.15, -0.06, -0.1 + Math.floor(k / 2) * 0.1, 5); l.rotation.z = s * 0.9; g.add(l); legs.push(l); }
  const wings = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * 0.06, 0.1, 0); const w = ell(0.06, 0.006, 0.17, new T.MeshStandardMaterial({ color: '#dfe9f3', transparent: true, opacity: 0.5, roughness: 0.2, side: T.DoubleSide }), s * 0.06, 0, -0.08); p.add(w); g.add(p); return { p, s }; });
  g.scale.setScalar(1.7); return { g, wings, legs, kind: 'kumbang' };
}
function buildButterfly() {
  const g = new T.Group(), palettes = [['#ff8a2a', '#2a1a10'], ['#6ec6ff', '#1a2a50'], ['#ff7ab6', '#4a1a38'], ['#ffe14a', '#4a3a10']], pal = palettes[Math.floor(Math.random() * 4)];
  const bm = M('#2a1a10'); g.add(ell(0.025, 0.025, 0.14, bm, 0, 0, 0), ell(0.035, 0.035, 0.035, bm, 0, 0, 0.14));
  [-1, 1].forEach(s => { const a = cyl(0.004, 0.004, 0.14, bm, s * 0.03, 0.06, 0.2, 4); a.rotation.z = -s * 0.4; a.rotation.x = 0.7; g.add(a); });
  const fw = new T.Shape(); fw.moveTo(0, 0); fw.bezierCurveTo(0.18, 0.1, 0.34, 0.2, 0.3, 0.06); fw.bezierCurveTo(0.3, -0.05, 0.2, -0.06, 0.1, -0.02); fw.lineTo(0, 0);
  const hw = new T.Shape(); hw.moveTo(0, 0); hw.bezierCurveTo(0.14, -0.04, 0.22, -0.12, 0.18, -0.2); hw.bezierCurveTo(0.1, -0.24, 0.02, -0.14, 0, 0);
  const wm = new T.MeshStandardMaterial({ color: pal[0], side: T.DoubleSide, roughness: 0.6, emissive: pal[0], emissiveIntensity: 0.15 }), wm2 = new T.MeshStandardMaterial({ color: pal[1], side: T.DoubleSide, roughness: 0.7 });
  const wings = [];
  [-1, 1].forEach(s => {
    const p = new T.Group(); p.position.set(0, 0.015, 0.03);
    const f = new T.Mesh(new T.ShapeGeometry(fw, 8), wm), h = new T.Mesh(new T.ShapeGeometry(hw, 8), wm), e = new T.Mesh(new T.ShapeGeometry(fw, 8), wm2);
    [f, h].forEach(m => { m.rotation.x = Math.PI / 2; m.scale.x = s; m.castShadow = true; });
    e.rotation.x = Math.PI / 2; e.scale.set(s * 0.5, 0.5, 1); e.position.set(s * 0.15, 0.003, 0.05);
    p.add(f, h, e); g.add(p); wings.push({ p, s });
  });
  g.scale.setScalar(2.2); return { g, wings, kind: 'kupu' };
}
function buildHopper() {
  const g = new T.Group(), gm = M('#6fae32', { roughness: 0.55 }), gd = M('#4a7a22'), dk = M('#111');
  g.add(ell(0.07, 0.07, 0.24, gm, 0, 0.08, -0.05), ell(0.075, 0.08, 0.09, gm, 0, 0.1, 0.17), ell(0.02, 0.02, 0.02, dk, 0.05, 0.14, 0.22), ell(0.02, 0.02, 0.02, dk, -0.05, 0.14, 0.22));
  g.add(ell(0.045, 0.03, 0.26, gd, 0.05, 0.14, -0.1), ell(0.045, 0.03, 0.26, gd, -0.05, 0.14, -0.1));
  [-1, 1].forEach(s => { const a = cyl(0.004, 0.004, 0.25, dk, s * 0.03, 0.24, 0.3, 4); a.rotation.x = 1.0; a.rotation.z = -s * 0.3; g.add(a); });
  const legs = [];
  [-1, 1].forEach(s => { const th = cyl(0.025, 0.02, 0.26, gm, s * 0.08, 0.14, -0.12, 6); th.rotation.x = -0.9; g.add(th); const sh = cyl(0.015, 0.01, 0.3, gd, s * 0.08, 0.1, -0.36, 5); sh.rotation.x = 1.1; g.add(sh); legs.push(th); });
  for (let k = 0; k < 4; k++) { const s = k % 2 ? 1 : -1, l = cyl(0.01, 0.008, 0.13, gd, s * 0.07, 0.03, 0.08 - (k >> 1) * 0.1, 4); l.rotation.z = s * 0.6; g.add(l); }
  g.scale.setScalar(2.2); return { g, legs, kind: 'belalang' };
}
const pestPool = [];   // model hama dipakai ulang: tidak membuat geometri baru tiap muncul
function spawnPest() {
  const kinds = [buildBeetle, buildButterfly, buildHopper], b = pestPool.pop() || kinds[Math.floor(Math.random() * 3)]();
  const a = rand(0, 6.28), R = 15;
  const hitm = b.hit || new T.Mesh(new T.SphereGeometry(0.55, 6, 5), new T.MeshBasicMaterial({ visible: false })); hitm.userData.pest = true; hitm.position.y = 0.2; b.g.add(hitm);
  b.g.traverse(o => { o.castShadow = false; }); b.g.rotation.set(0, 0, 0);
  b.g.position.set(Math.cos(a) * R, 1.5, Math.sin(a) * R); scene.add(b.g);
  const n = getLoc().plots, targets = plotsOfLoc().map((p, i) => i).filter(i => i < n && plotsOfLoc()[i].unlocked);
  const ti = targets.length ? targets[Math.floor(Math.random() * targets.length)] : 0, tp = plotPos(ti, n);
  const pest = Object.assign(b, { tx: tp.x, tz: tp.z, hover: 0, ph: rand(0, 6), hit: hitm, jump: 0, jv: 0, lama: 0, state: 'come', id: Math.random(), age: 0, leaving: false });
  hitm.userData.ref = pest; state.pests.push(pest);
}
function removePest(pest) {
  const i = state.pests.indexOf(pest); if (i >= 0) { state.pests.splice(i, 1); scene.remove(pest.g); if (pestPool.length < 3) pestPool.push({ g: pest.g, wings: pest.wings, legs: pest.legs, kind: pest.kind, hit: pest.hit }); }
}
function catchPest(pest, byDog) {
  const p = pest.g.position.clone(); p.y = Math.max(p.y, 0.5);
  burst(p, '#ffe9a0', 12, 2.6, 1.2, 6); removePest(pest);
  const gain = byDog ? 30 : 25; state.coins += gain; sfxCoin();
  showToast(byDog ? `Bobi menangkap hama! +${gain} koin` : `Hama tertangkap! +${gain} koin`); updateHud();
}


/* ============ navigasi Bobi: peta kotak + A* + jalur lurus tercepat (tanpa menabrak) ============ */
const NAV = { x0: -9, z0: -9, x1: 15, z1: 13, c: 0.4, R: 0.42, W: 0, H: 0, g: null, circles: [], rects: [] };
function buildNav() {
  const N = NAV; N.W = Math.ceil((N.x1 - N.x0) / N.c); N.H = Math.ceil((N.z1 - N.z0) / N.c);
  const C = [[HOUSE.x, HOUSE.z, 1.45], [POND.x, POND.z, POND.r + 0.5], [-FX + 1.2, -FZ - 0.9, 0.75], [-FX, -FZ, 0.3], [FX, -FZ, 0.3], [-FX, FZ, 0.3]];
  TREES.forEach(t => C.push([t[0], t[1], 0.3 * t[2] + 0.1]));
  LAMPS.forEach(l => C.push([l.x, l.z, 0.28]));
  // kebun tidak lagi satu blok tertutup: Bobi boleh masuk. Rintangan hanya 4 pilar altar, petak terkunci (batu), dan tanaman.
  const Rr = [[-FX - 0.1, -FZ - 0.1, FX + 0.1, -FZ + 0.1], [-FX - 0.1, -FZ - 0.1, -FX + 0.1, FZ + 0.1]];
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => C.push([q[0], q[1], 0.62]));
  { const np = getLoc().plots, pl = plotsOfLoc(); for (let i = 0; i < np; i++) { const q = plotPos(i, np); if (!pl[i].unlocked) C.push([q.x, q.z, 0.55]); else if (pl[i].cropId) C.push([q.x, q.z, 0.45]); } }
  if (state.locId === 'kilat') C.push([FX + 1.4, FZ - 0.8, 0.2]);
  if (state.locId === 'kaca') Rr.push([-FX - 0.3, -FZ - 0.3, FX + 0.1, -FZ - 0.1], [-FX - 0.3, -FZ - 0.3, -FX - 0.1, FZ + 0.1]);
  N.circles = C; N.rects = Rr; N.g = new Uint8Array(N.W * N.H);
  for (let j = 0; j < N.H; j++) for (let i = 0; i < N.W; i++) N.g[j * N.W + i] = navHit(N.x0 + (i + 0.5) * N.c, N.z0 + (j + 0.5) * N.c, N.R) ? 1 : 0;
}
function navHit(x, z, R) {
  const N = NAV;
  for (let k = 0; k < N.circles.length; k++) { const c = N.circles[k], dx = x - c[0], dz = z - c[1], rr = c[2] + R; if (dx * dx + dz * dz < rr * rr) return true; }
  for (let k = 0; k < N.rects.length; k++) { const r = N.rects[k]; if (x > r[0] - R && x < r[2] + R && z > r[1] - R && z < r[3] + R) return true; }
  return false;
}
function navCell(x, z) { return [clamp(Math.floor((x - NAV.x0) / NAV.c), 0, NAV.W - 1), clamp(Math.floor((z - NAV.z0) / NAV.c), 0, NAV.H - 1)]; }
function navFreeNear(i, j) {
  const N = NAV; if (!N.g[j * N.W + i]) return [i, j];
  for (let r = 1; r < 60; r++) {
    let best = null, bd = 1e9;
    for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
      const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= N.W || b >= N.H || N.g[b * N.W + a]) continue;
      const d = di * di + dj * dj; if (d < bd) { bd = d; best = [a, b]; }
    }
    if (best) return best;
  }
  return null;
}
function navLOS(x0, z0, x1, z1) {
  const d = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(d / (NAV.c * 0.5)));
  for (let k = 1; k < n; k++) { const t = k / n; if (navHit(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, NAV.R * 0.92)) return false; }
  return true;
}
function navPath(sx, sz, gx, gz) {
  if (!NAV.g) buildNav();
  const N = NAV, W = N.W, H = N.H;
  const s = navFreeNear(...navCell(sx, sz)), g = navFreeNear(...navCell(gx, gz)); if (!s || !g) return null;
  const si = s[1] * W + s[0], gi = g[1] * W + g[0], wx = (i) => N.x0 + ((i % W) + 0.5) * N.c, wz = (i) => N.z0 + (Math.floor(i / W) + 0.5) * N.c;
  if (si === gi) return [{ x: wx(gi), z: wz(gi) }];
  const gs = new Float32Array(W * H).fill(1e9), from = new Int32Array(W * H).fill(-1), closed = new Uint8Array(W * H);
  const hf = [], hi = [];
  const hpush = (f, i) => { let k = hf.length; hf.push(f); hi.push(i); while (k > 0) { const p = (k - 1) >> 1; if (hf[p] <= hf[k]) break; [hf[p], hf[k]] = [hf[k], hf[p]]; [hi[p], hi[k]] = [hi[k], hi[p]]; k = p; } };
  const hpop = () => { const top = hi[0], lf = hf.pop(), li = hi.pop(); if (hf.length) { hf[0] = lf; hi[0] = li; let k = 0; for (;;) { let l = 2 * k + 1, r = l + 1, m = k; if (l < hf.length && hf[l] < hf[m]) m = l; if (r < hf.length && hf[r] < hf[m]) m = r; if (m === k) break; [hf[m], hf[k]] = [hf[k], hf[m]]; [hi[m], hi[k]] = [hi[k], hi[m]]; k = m; } } return top; };
  const ex = g[0], ez = g[1], heur = (i) => { const dx = Math.abs((i % W) - ex), dz = Math.abs(Math.floor(i / W) - ez); return (dx + dz) + (1.414 - 2) * Math.min(dx, dz); };
  gs[si] = 0; hpush(heur(si), si);
  let found = false;
  while (hf.length) {
    const cur = hpop(); if (closed[cur]) continue; closed[cur] = 1;
    if (cur === gi) { found = true; break; }
    const ci = cur % W, cj = Math.floor(cur / W);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const a = ci + di, b = cj + dj; if (a < 0 || b < 0 || a >= W || b >= H) continue;
      const ni = b * W + a; if (N.g[ni] || closed[ni]) continue;
      if (di && dj && (N.g[cj * W + a] || N.g[b * W + ci])) continue; // jangan potong sudut
      const ng = gs[cur] + (di && dj ? 1.414 : 1); if (ng < gs[ni]) { gs[ni] = ng; from[ni] = cur; hpush(ng + heur(ni), ni); }
    }
  }
  if (!found) return null;
  const cells = []; for (let c = gi; c !== -1; c = from[c]) cells.push({ x: wx(c), z: wz(c) }); cells.reverse();
  if (!navHit(gx, gz, NAV.R)) cells[cells.length - 1] = { x: gx, z: gz };
  const pts = [{ x: sx, z: sz }].concat(cells), out = []; let a = 0;
  while (a < pts.length - 1) { let b = pts.length - 1; while (b > a + 1 && !navLOS(pts[a].x, pts[a].z, pts[b].x, pts[b].z)) b--; out.push(pts[b]); a = b; }
  return out;
}
/* dorong keluar bila (karena apa pun) posisi masuk ke rintangan: tidak ada lagi tembus/glitch */
function navPush(p) {
  const N = NAV, R2 = 0.3;
  for (let it = 0; it < 2; it++) {
    N.circles.forEach(c => { const dx = p.x - c[0], dz = p.z - c[1], d = Math.hypot(dx, dz) || 0.001, rr = c[2] + R2; if (d < rr) { p.x = c[0] + dx / d * rr; p.z = c[1] + dz / d * rr; } });
    N.rects.forEach(r => {
      if (p.x > r[0] - R2 && p.x < r[2] + R2 && p.z > r[1] - R2 && p.z < r[3] + R2) {
        const l = p.x - (r[0] - R2), rt = (r[2] + R2) - p.x, u = p.z - (r[1] - R2), dn = (r[3] + R2) - p.z, m = Math.min(l, rt, u, dn);
        if (m === l) p.x = r[0] - R2; else if (m === rt) p.x = r[2] + R2; else if (m === u) p.z = r[1] - R2; else p.z = r[3] + R2;
      }
    });
  }
  p.x = clamp(p.x, N.x0 + 0.5, N.x1 - 0.5); p.z = clamp(p.z, N.z0 + 0.5, N.z1 - 0.5);
}
const PATROL_SPOTS = [[6.2, 4.4], [6.6, 0.6], [5.6, -3.6], [1.0, 6.2], [-3.4, 6.2], [-6.4, 4.0], [-6.2, -3.2], [-1.2, -6.2]];
// titik patroli di dalam kebun (dilewati otomatis bila terhalang tanaman)
PATROL_SPOTS.push([3, 3], [3, -1], [-1, 3], [1, -3], [-3, 1], [3, 1], [-3, -3]);
