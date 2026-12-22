/* ============================ AWAN MUTASI (saat cuaca cerah) ============================
   Tanaman yang akan bermutasi/besar: sebuah awan terbang mendekat, menggantung di atasnya,
   menyambar dengan petir sesuai warna tier, lalu pergi. Saat hujan/badai, langit sudah
   berawan sehingga sambaran lama (langsung dari langit) tetap dipakai. */
const MC = {
  g: new T.Group(), mat: null, phase: 'idle', t: 0, queue: [], cur: null,
  pos: new T.Vector3(), from: new T.Vector3(), to: new T.Vector3(), sc: 0.001, tint: new T.Color('#ffffff'), pal: null, hits: 0
};
MC.mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0 });
(function buildMutCloud() {
  const n = 11, len = 4.2;
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1), mid = 1 - Math.abs(t - 0.5) * 2;
    const m = new T.Mesh(puffGeos[k % 3], MC.mat);
    m.scale.setScalar(0.62 + mid * 0.85 + (k % 3) * 0.08);
    m.position.set((t - 0.5) * len, mid * 0.5 + (k % 2) * 0.2, ((k * 37) % 10 / 10 - 0.5) * 0.9 * (0.4 + mid));
    MC.g.add(m);
  }
  MC.g.visible = false; MC.g.scale.setScalar(0.001); scene.add(MC.g);
})();
const SCR_R = new T.Vector3(0.7071, 0, -0.7071); // arah "kanan layar" di dunia
const easeOut = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const easeInOut = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

/* tinggi awan: setinggi mungkin tapi tetap kelihatan di layar (tanaman baris belakang dekat tepi atas) */
function cloudHeightFor(x, z) {
  let y = 4.2; const v = new T.Vector3();
  for (; y > 1.7; y -= 0.15) { v.set(x, y, z).project(camera); if (v.y < 0.52) break; }
  return y;
}
function queueMutCloud(ev) { MC.queue.push(ev); }
function nextTarget() {
  while (MC.queue.length) {
    const ev = MC.queue.shift();
    if (ev.loc !== state.locId) continue;
    const p = plotsOfLoc()[ev.i]; if (!p || !p.cropId) continue;
    const sp = plotPos(ev.i, getLoc().plots);
    ev.x = sp.x; ev.z = sp.z; ev.y = cloudHeightFor(sp.x, sp.z);
    return ev;
  }
  return null;
}
function mcStartApproach(ev, fromSide) {
  MC.cur = ev; MC.t = 0; MC.phase = 'approach'; MC.hits = 0;
  MC.to.set(ev.x, ev.y, ev.z);
  if (fromSide) { MC.from.copy(MC.to).addScaledVector(SCR_R, -15); MC.from.y = ev.y + 0.6; MC.pos.copy(MC.from); MC.sc = 0.001; }
  else MC.from.copy(MC.pos);
  MC.pal = boltPal(ev.mut, ev.sz); MC.g.visible = true;
}
const MC_COL = new T.Color(), MC_BASE = new T.Color('#ffffff'), MC_GREY = new T.Color('#8f9aa8');
function updateMutCloud(dt, t) {
  if (MC.phase === 'idle') {
    if (!MC.queue.length) { if (MC.g.visible) { MC.g.visible = false; } return; }
    const ev = nextTarget(); if (!ev) return;
    mcStartApproach(ev, true); return;
  }
  const ev = MC.cur; MC.t += dt;
  // tanaman hilang/diganti saat awan datang: batal
  const pl = plotsOfLoc()[ev.i];
  if (MC.phase !== 'leave' && (ev.loc !== state.locId || !pl || !pl.cropId)) {   // cukup sekali, kalau diulang tiap frame awan diam di tempat
    const nx = nextTarget();
    if (nx) mcStartApproach(nx, false);
    else { MC.phase = 'leave'; MC.t = 0; MC.from.copy(MC.pos); MC.to.copy(MC.pos).addScaledVector(SCR_R, 16); }
    return;
  }
  const pal = MC.pal || boltPal(null, 0);
  let glow = 0, dark = 0;
  if (MC.phase === 'approach') {
    const k = easeInOut(MC.t / 2.6);
    MC.pos.lerpVectors(MC.from, MC.to, k); MC.sc = lerp(MC.sc, 0.46, 1 - Math.exp(-dt * 2.4));
    dark = k * 0.35;
    if (MC.t >= 2.6) { MC.phase = 'charge'; MC.t = 0; }
  } else if (MC.phase === 'charge') {
    const k = clamp(MC.t / 1.1, 0, 1);
    MC.pos.copy(MC.to); MC.pos.x += Math.sin(t * 26) * 0.03 * k; MC.pos.y += Math.sin(t * 3) * 0.06;
    MC.sc = lerp(MC.sc, 0.48 + k * 0.05, 1 - Math.exp(-dt * 4));
    dark = 0.35 + k * 0.5; glow = k * (0.5 + 0.5 * Math.sin(t * 24));
    if (MC.t >= 1.1) {
      MC.phase = 'strike'; MC.t = 0; MC.hits = 0;
    }
  } else if (MC.phase === 'strike') {
    MC.pos.copy(MC.to); MC.pos.y += Math.sin(t * 3) * 0.04;
    dark = 0.85; glow = 0.8;
    const due = MC.hits === 0 ? 0 : MC.hits === 1 ? 0.3 : 99;
    if (MC.hits < 2 && MC.t >= due) {
      MC.hits++;
      strikeAt({ x: ev.x, z: ev.z, y: 0.8, slot: ev.i, mut: ev.mut, sz: ev.sz, fy: MC.pos.y - 0.4, jit: 0.35 });
      glow = 1.6;
    }
    if (MC.t >= 1.15) { MC.phase = 'hold'; MC.t = 0; }
  } else if (MC.phase === 'hold') {
    dark = 0.85 - MC.t * 0.5; glow = Math.max(0, 0.6 - MC.t);
    MC.pos.copy(MC.to);
    if (MC.t >= 0.55) {
      const nx = nextTarget();
      if (nx) mcStartApproach(nx, false);
      else { MC.phase = 'leave'; MC.t = 0; MC.from.copy(MC.pos); MC.to.copy(MC.pos).addScaledVector(SCR_R, 17); MC.to.y += 0.6; }
    }
  } else if (MC.phase === 'leave') {
    const k = easeInOut(MC.t / 3.2);
    MC.pos.lerpVectors(MC.from, MC.to, k); dark = Math.max(0, 0.4 - k * 0.4);
    MC.sc = lerp(MC.sc, k > 0.7 ? 0.001 : 0.46, 1 - Math.exp(-dt * (k > 0.7 ? 3 : 1)));
    if (MC.t >= 3.2) { MC.phase = 'idle'; MC.g.visible = false; MC.sc = 0.001; return; }
  }
  // warna awan: putih -> kelabu -> menyala sesuai warna tier
  MC_COL.copy(MC_BASE).lerp(MC_GREY, clamp(dark, 0, 1)).multiplyScalar(lerp(1, 0.4, DAYSTATE.night));
  MC.mat.color.copy(MC_COL);
  if (pal.rainbow) MC.mat.emissive.setHSL((t * 1.3) % 1, 1, 0.55); else MC.mat.emissive.set(pal.color);
  MC.mat.emissiveIntensity = glow * 0.85;
  MC.g.position.copy(MC.pos); MC.g.scale.setScalar(Math.max(0.001, MC.sc)); MC.g.rotation.y = 0.78;
  // awan-awan biasa minggir sedikit tidak perlu; cukup awan ini yang tampil di depan
}
