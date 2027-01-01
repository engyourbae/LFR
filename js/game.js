/* ============================ INTERAKSI (tap + seret) ============================ */
const ray = new T.Raycaster(), ndc = new T.Vector2();
let drag = null;
const pendingStrikes = [];
function aim(e) {
  const vs = viewSize(); let x, y;
  if (vs.fl) { x = e.clientY; y = window.innerWidth - e.clientX; } // layar diputar lewat CSS: petakan sentuhan ke koordinat landscape
  else { const r = canvas.getBoundingClientRect(); x = (e.clientX - r.left) * vs.W / r.width; y = (e.clientY - r.top) * vs.H / r.height; }
  ndc.set((x / vs.W) * 2 - 1, -(y / vs.H) * 2 + 1);
  ray.setFromCamera(ndc, camera);
}
/* Pilih petak dari posisi sentuhan di LAYAR (bukan dari kotak 3D tinggi yang saling menutupi):
   petak terdekat dari titik sentuh menang, dengan area toleransi lebar. Petak di belakang pilar/tanaman tinggi
   jadi mudah disentuh di HP. d = jarak ternormalisasi (0 = tepat di tengah petak, 1 = batas toleransi). */
const _pv = new T.Vector3();
function plotAt() {
  const n = getLoc().plots, plots = plotsOfLoc(), hw = (camera.right - camera.left) / 2, hh = (camera.top - camera.bottom) / 2;
  let best = -1, bd = 1e9;
  for (let i = 0; i < n; i++) {
    const q = plotPos(i, n), p = plots[i];
    _pv.set(q.x, p && p.cropId ? 0.75 : 0.3, q.z).project(camera);
    const dx = (ndc.x - _pv.x) * hw, dy = (ndc.y - _pv.y) * hh;
    const d = (dx / 1.3) * (dx / 1.3) + (dy / (dy > 0 ? 1.2 : 0.85)) * (dy / (dy > 0 ? 1.2 : 0.85));
    if (d < bd) { bd = d; best = i; }
  }
  return best >= 0 && bd <= 1 ? { i: best, d: bd } : null;
}
function plantAt(i, p, sp) {
  const crop = getCrop(state.selectedCrop), L = pillarLuck();
  if (!isCropOpen(crop)) { state.selectedCrop = 'terong'; updateHud(); return; }
  p.cropId = crop.id; p.growth = 0; p.watered = false; p.wet = 0; p.pupuk = false; p.at = Date.now();
  p.sizeTier = rollSize(L); p.mutation = rollMutation(state.locId, state.weather, L);
  sfxPlant(); burst(new T.Vector3(sp.x, 0.3, sp.z), '#7a5232', 8, 1.6, 0.8, 7);
  if (p.mutation || p.sizeTier) {
    if (env.rain < 0.25 && env.storm < 0.3) queueMutCloud({ loc: state.locId, i, mut: p.mutation, sz: p.sizeTier }); // cerah: awan datang menyambar
    else pendingStrikes.push({ t: 0.3, loc: state.locId, i, mut: p.mutation, sz: p.sizeTier }); // hujan/badai: langit sudah berawan
  }
  save();
}
function actOnPlot(i, isTap) {
  const n = getLoc().plots, p = plotsOfLoc()[i]; if (!p) return;
  const sp = plotPos(i, n);
  if (!p.unlocked) {
    if (!isTap) return; // beli petak hanya dengan tap, bukan seret
    const cost = 80 * (i - 2);
    if (state.coins < cost) return showToast(`Butuh ${cost} koin untuk membuka petak`);
    state.coins -= cost; p.unlocked = true; playTone(520, 0.12, 'triangle', 0.08); sfxCoin();
    showToast('Petak baru terbuka!'); burst(new T.Vector3(sp.x, 0.4, sp.z), '#d8f0a0', 12);
    save(); updateHud(); return;
  }
  if (!p.cropId) { plantAt(i, p, sp); return; }
  const crop = getCrop(p.cropId);
  if (p.growth >= crop.dur) { harvestPlot(p, i); return; }
  if (!p.watered) { p.watered = true; sfxWater(); burst(new T.Vector3(sp.x, 1.4, sp.z), '#6ab7ff', 14, 0.6, 0.7, 9); save(); }
}
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return; // klik kiri saja
  ensureAudio(); aim(e);
  const pestHits = ray.intersectObjects(state.pests.map(p => p.hit), false);
  if (pestHits.length) { catchPest(pestHits[0].object.userData.ref, false); return; }
  // saat Bobi berjaga (patroli / belum tidur) ia tidak bisa disentuh: sentuhan menembus ke petak. Beri makan lewat menu.
  const dogAsleep = state.dog.patrol <= 0 && state.dog.awake < 0.2;
  if (dogAsleep && ray.intersectObject(dogM.g, true).length) { sfxBark(); state.dog.jump = 0.45; openDog(); return; }
  if (ray.intersectObject(house, true).length) { openDog(); return; }
  const hit = plotAt(), sh = ray.intersectObjects(stageHits, false);
  if (sh.length && (!hit || hit.d > 0.5)) { stagePick = null; renderStage(); openModal('stageModal'); return; }
  if (!hit) return;
  drag = { id: e.pointerId, seen: new Set([hit.i]) };
  try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  actOnPlot(hit.i, true);
});
canvas.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  if (e.pointerType === 'mouse' && !(e.buttons & 1)) { drag = null; return; }
  aim(e); const hit = plotAt();
  if (hit && !drag.seen.has(hit.i)) { drag.seen.add(hit.i); actOnPlot(hit.i, false); }
});
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => canvas.addEventListener(ev, (e) => { if (drag && e.pointerId === drag.id) drag = null; }));
canvas.addEventListener('contextmenu', e => e.preventDefault());

/* ============================ SIMULASI & RENDER ============================ */
const WEATHERS = ['Cerah', 'Berangin', 'Hujan', 'Badai Petir'];
const WSET = { 'Cerah': { cover: 0.38, rain: 0, wind: 0.15, dim: 1 }, 'Berangin': { cover: 0.5, rain: 0, wind: 0.8, dim: 0.95 }, 'Hujan': { cover: 0.85, rain: 0.7, wind: 0.4, dim: 0.62 }, 'Badai Petir': { cover: 1.01, rain: 1, wind: 0.9, dim: 0.42 } };
const env = { cover: 0.38, rain: 0, wind: 0.15, dim: 1, storm: 0, wet: 0 };
const DAY_LEN = 300;
let lightningT = 4, ffT = 0, time = 0, hudT = 0, saveT = 0, tintT = 0, expBase = 1;
const cWhite = new T.Color('#ffffff'), cGrey = new T.Color('#a9b2bb'), cDark = new T.Color('#6e7684');
const CL = {
  skyDay: new T.Color('#bcd9ee'), skyM: new T.Color('#f6c3a6'), skyE: new T.Color('#f2a272'), skyNight: new T.Color('#0f1b33'), skyStorm: new T.Color('#6f7b88'),
  sunDay: new T.Color('#fff4dc'), sunM: new T.Color('#ffc9a0'), sunE: new T.Color('#ff9248'),
  hemiDay: new T.Color('#dff0ff'), hemiNight: new T.Color('#4b63a8'), hemiWarm: new T.Color('#ffd7b8'), hemiStorm: new T.Color('#b9c4d0'),
  gDay: new T.Color('#6e8a4a'), gNight: new T.Color('#1d2a3a'), tmp: new T.Color(), tmp2: new T.Color()
};
const DAYSTATE = { night: 0, warm: 0, eve: 0, h: 1 };

function updateWeather(dt) {
  state.weatherTimer -= dt;
  if (state.weatherTimer <= 0) {
    const r = Math.random(); const prev = state.weather;
    state.weather = r < 0.4 ? 'Cerah' : r < 0.58 ? 'Berangin' : r < 0.82 ? 'Hujan' : 'Badai Petir';
    if (state.weather === prev && state.weather !== 'Cerah') state.weather = 'Cerah';
    state.weatherTimer = rand(40, 80);
    if (state.weather === 'Hujan') showToast('Hujan turun, tanaman tersiram alami'); else if (state.weather === 'Badai Petir') showToast('Badai petir datang! Mutasi lebih sering');
  }
  // semua perubahan cuaca dihaluskan (tidak ada lompatan): awan → gelap → hujan → petir, lalu sebaliknya
  const w = WSET[state.weather], k = 1 - Math.exp(-dt * 0.45), kd = 1 - Math.exp(-dt * 0.6);
  env.cover = lerp(env.cover, w.cover, k); env.rain = lerp(env.rain, w.rain, 1 - Math.exp(-dt * 0.35)); env.wind = lerp(env.wind, w.wind, k); env.dim = lerp(env.dim, w.dim, kd);
  env.storm = lerp(env.storm, state.weather === 'Badai Petir' ? 1 : state.weather === 'Hujan' ? 0.5 : 0, k);
  env.wet = lerp(env.wet, clamp(env.rain * 1.3, 0, 1), 1 - Math.exp(-dt * (env.rain * 1.3 > env.wet ? 0.3 : 0.06)));
  AU.rain = env.rain; AU.wind = env.wind;
  if (state.weather === 'Badai Petir' && env.rain > 0.6) {
    lightningT -= dt; if (lightningT <= 0) { lightningT = rand(2.8, 8); doLightning(); if (Math.random() < 0.3) lightningT = rand(0.5, 1.2); }
  }
}
/* siklus hari: semua nilai fungsi mulus dari tinggi matahari h (tanpa if/ambang tajam) */
function updateDay(dt) {
  state.dayT = (state.dayT + dt / DAY_LEN) % 1;
  const p = state.dayT, a = (p - 0.25) * Math.PI * 2, h = Math.sin(a), mh = -h;
  const day = smooth(-0.14, 0.38, h), night = 1 - day;
  const warm = 1 - smooth(0.0, 0.5, Math.abs(h - 0.04)), eve = smooth(0.45, 0.6, p);
  AU.night = night; DAYSTATE.night = night; DAYSTATE.warm = warm; DAYSTATE.eve = eve; DAYSTATE.h = h;
  sun.position.set(Math.cos(a) * 24, h * 20 + 3, 9); sun.target.position.set(0, 0, 0);
  CL.tmp.copy(CL.sunM).lerp(CL.sunE, eve); sun.color.copy(CL.sunDay).lerp(CL.tmp, warm * 0.9);
  sun.intensity = 2.5 * smooth(-0.06, 0.32, h) * env.dim;
  moon.position.set(Math.cos(a + Math.PI) * 20, mh * 18 + 3, -9); moon.target.position.set(0, 0, 0);
  moon.intensity = 0.7 * smooth(-0.04, 0.4, mh) * (1 - env.storm * 0.5);
  hemi.intensity = lerp(0.8, 1.05, day) * (0.55 + env.dim * 0.45);
  hemi.color.copy(CL.hemiDay).lerp(CL.hemiWarm, warm * 0.35).lerp(CL.hemiNight, night).lerp(CL.hemiStorm, env.storm * 0.7 * day);
  hemi.groundColor.copy(CL.gDay).lerp(CL.gNight, night);
  CL.tmp.copy(CL.skyM).lerp(CL.skyE, eve);
  scene.background.copy(CL.skyDay).lerp(CL.tmp, warm * 0.6).lerp(CL.skyStorm, env.storm * 0.8).lerp(CL.skyNight, night);
  expBase = lerp(1.0, 1.2, night);
  // tanah basah saat hujan (perlahan menggelap, perlahan kering)
  groundMat.color.copy(locTint).multiplyScalar(1 - env.wet * 0.3);
}
function updateTint(dt) {
  tintT -= dt; if (tintT > 0) return; tintT = 0.1;
  const n = DAYSTATE.night, w = DAYSTATE.warm * (1 - n);
  const r = lerp(255, 40, n / (n + w + 1e-4)), g = lerp(140, 70, n / (n + w + 1e-4)), b = lerp(60, 170, n / (n + w + 1e-4));
  const al = Math.max(0.3 * n, 0.45 * w) * (1 - env.storm * 0.3);
  const el = $('tint'); el.style.setProperty('--tc', `rgba(${r | 0},${g | 0},${b | 0},${al.toFixed(3)})`); el.style.setProperty('--va', (0.5 * n * (1 - env.storm * 0.4)).toFixed(3));
}
function updateClouds(dt, t) {
  cloudMat.color.copy(cWhite).lerp(cGrey, smooth(0, 0.55, env.storm)).lerp(cDark, smooth(0.5, 1, env.storm));
  cloudMat.color.multiplyScalar(lerp(1, 0.35, DAYSTATE.night));
  clouds.forEach((c, i) => {
    const on = env.cover > c.userData.cover;
    const target = on ? (0.46 + env.storm * 0.22 + (i % 3) * 0.05) : 0.001;
    c.scale.setScalar(lerp(c.scale.x, target, 1 - Math.exp(-dt * 0.8)));
    c.userData.u += dt * c.userData.sp * (1 + env.wind * 3);
    if (c.userData.u > 17) { c.userData.u = -17; c.userData.v = rand(-4, 1); }
    placeCloud(c); c.visible = c.scale.x > 0.01;
    c.position.y = 4.9 + Math.sin(t * 0.3 + i) * 0.1 - env.storm * 0.3;
  });
}
function updateLightning(dt) {
  let f = 0;
  if (LIGHT.timeline.length) {
    LIGHT.t += dt; const tl = LIGHT.timeline;
    for (let i = tl.length - 1; i >= 0; i--) if (LIGHT.t >= tl[i][0]) { const next = tl[i + 1]; const k = next ? (LIGHT.t - tl[i][0]) / (next[0] - tl[i][0]) : (LIGHT.t - tl[i][0]) / 0.35; f = lerp(tl[i][1], next ? next[1] : 0, clamp(k, 0, 1)); break; }
    if (LIGHT.t > (LIGHT.hold || 0.65)) { LIGHT.timeline = []; f = 0; }
  }
  LIGHT.f = f;
  if (LIGHT.pal && LIGHT.pal.rainbow) { const c = CL.tmp2.setHSL((time * 1.3) % 1, 1, 0.65); flashPoint.color.copy(c); flashHemi.color.copy(c); flashHemi.groundColor.copy(c); strikeGlow.material.color.copy(c); }
  flashEl.style.opacity = (f * 0.26).toFixed(3); flashEl.style.visibility = f > 0 ? 'visible' : 'hidden';
  flashHemi.intensity = f * 1.0;
  renderer.toneMappingExposure = expBase + f * 0.3;
  cloudMat.emissiveIntensity = f * 0.9;
  if (LIGHT.lastStrike) { flashPoint.position.copy(LIGHT.lastStrike); flashPoint.intensity = f * 110; strikeGlow.material.opacity = f; strikeGlow.scale.setScalar(5 + f * 5); }
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i]; b.t += dt; const fl = (Math.sin(b.t * 70) > -0.3 ? 1 : 0.3) * (1 - b.t / b.life);
    b.grp.children.forEach(m => {
      m.material.opacity = Math.min(1, fl * (m.geometry.parameters.radius > 0.1 ? 0.6 : 1));
      if (b.rainbow && m.userData.hue != null) m.material.color.setHSL((time * 1.3 + m.userData.hue) % 1, 1, 0.6);
    });
    if (b.t > b.life) { scene.remove(b.grp); b.grp.children.forEach(m => { m.geometry.dispose(); if (m.material.userData.pool && boltMats.length < 36) boltMats.push(m.material); else m.material.dispose(); }); bolts.splice(i, 1); }
  }
}
function processStrikes(dt) {
  for (let i = pendingStrikes.length - 1; i >= 0; i--) {
    const s = pendingStrikes[i]; s.t -= dt; if (s.t > 0) continue;
    pendingStrikes.splice(i, 1);
    if (s.loc !== state.locId) continue;
    const p = plotsOfLoc()[s.i]; if (!p || !p.cropId) continue;
    const sp = plotPos(s.i, getLoc().plots);
    strikeAt({ x: sp.x, z: sp.z, y: 0.8, slot: s.i, mut: s.mut, sz: s.sz });
  }
}
function updateRain(dt) {
  const q = window.LFPerf ? LFPerf.shadowN : 2;   // 2 Tinggi, 3 Sedang, 4 Rendah
  const vis = Math.floor(RAIN_N * env.rain * 0.16 * (q >= 4 ? 0.5 : q === 3 ? 0.75 : 1)); rainGeo.setDrawRange(0, vis * 2);
  rain.material.opacity = 0.25 + env.rain * 0.25;
  const base = !(window.LFMaps && LFMaps.active());
  pudMesh.visible = base && env.wet > 0.03; pudMesh.material.opacity = env.wet * 0.3;
  updateSplashes(dt);
  if (base && env.rain > 0.2 && Math.random() < dt * 8 * env.rain) { const p = PUD[Math.floor(Math.random() * PUD.length)]; splash(p[0] + rand(-0.35, 0.35), 0.025, p[1] + rand(-0.2, 0.2)); }
  if (vis <= 0) return;
  const slant = 0.16 + env.wind * 0.18;
  for (let i = 0; i < vis; i++) {
    const s = rainSeed[i]; s.y -= s.sp * dt;
    if (s.y < 0) { if (Math.random() < 0.35 && Math.abs(s.x) < 12 && Math.abs(s.z) < 12) splash(s.x, groundY(s.x, s.z) + 0.02, s.z); s.y = 11 + rand(0, 2); s.x = rand(-17, 17); s.z = rand(-17, 17); if (Math.random() < 0.02) { const px = s.x - POND.x, pz = s.z - POND.z; if (px * px + pz * pz > 40) { s.x = POND.x + rand(-1.8, 1.8); s.z = POND.z + rand(-1.8, 1.8); spawnRipple(s.x - POND.x, s.z - POND.z); } } }
    const o = i * 6, len = 0.3 + s.sp * 0.012;
    rainPos[o] = s.x; rainPos[o + 1] = s.y; rainPos[o + 2] = s.z;
    rainPos[o + 3] = s.x - slant * len; rainPos[o + 4] = s.y + len; rainPos[o + 5] = s.z;
  }
  rainGeo.attributes.position.needsUpdate = true;
}
function updateFireflies(dt, t) {
  const op = DAYSTATE.night * (1 - env.rain) * 0.9; ffMat.opacity = op; fireflies.visible = op > 0.02;
  if (!fireflies.visible) return;
  for (let i = 0; i < FF_N; i++) { const s = ffSeed[i]; ffPos[i * 3] = s.x + Math.sin(t * 0.6 + s.ph) * 0.9; ffPos[i * 3 + 1] = s.y + Math.sin(t * 1.3 + s.ph * 2) * 0.25; ffPos[i * 3 + 2] = s.z + Math.cos(t * 0.5 + s.ph) * 0.9; }
  ffGeo.attributes.position.needsUpdate = true;
}
function updateWorld(dt, t) {
  koi.forEach(k => {
    const u = k.userData; u.a += dt * u.sp * 0.7;
    const rx = u.r, rz = u.r * 0.8, x = Math.cos(u.a) * rx, z = Math.sin(u.a) * rz;
    k.position.x = x; k.position.z = z; k.position.y = 0.08 + Math.sin(t + u.ph) * 0.01;
    k.rotation.y = Math.atan2(-Math.cos(u.a) * rz, -Math.sin(u.a) * rx);
    u.tail.rotation.y = Math.sin(t * 7 + u.ph) * 0.45;
    if (Math.random() < dt * 0.04) { sfxSplash(); spawnRipple(x, z); }
  });
  ripples.forEach(r => { const u = r.userData; if (u.t < 0) { r.material.opacity = 0; return; } u.t += dt; const s = 0.1 + u.t * 0.9; r.scale.set(s, s, 1); r.material.opacity = Math.max(0, 0.6 * (1 - u.t / 1.1)); if (u.t > 1.1) u.t = -1; });
  waterMat.opacity = 0.8 + Math.sin(t * 1.5) * 0.02; waterMat.color.set('#2b86b8').lerp(CL.tmp2.set('#1d4d6a'), DAYSTATE.night * 0.7);
  if (env.wind > 0.5) swayers.forEach(s => { s.o.rotation.z = Math.sin(t * 1.6 + s.ph) * 0.015; });   // hanya saat berangin
  const dark = clamp(DAYSTATE.night + env.storm * 0.5 + env.rain * 0.1, 0, 1);
  updateLamps(t, dark);
}
function updatePlots(dt, t) {
  const loc = getLoc(), plots = plotsOfLoc(), n = loc.plots;
  let nextLockedShown = false;
  slots.forEach((s, i) => {
    s.g.visible = i < n; if (i >= n) return;
    const pos = plotPos(i, n); s.g.position.set(pos.x, 0, pos.z);
    const p = plots[i];
    if (!p.unlocked) {
      s.soil.visible = false; s.rim.visible = false; s.locked.visible = true;
      if (!nextLockedShown) { nextLockedShown = true; s.lockIcon.visible = false; s.cost.visible = true; setCostLabel(s, 80 * (i - 2)); } else { s.lockIcon.visible = true; s.cost.visible = false; }
      s.icon.visible = false;
      if (s.plant) { s.g.remove(s.plant.g); s.plant = null; s.key = ''; }
      return;
    }
    s.soil.visible = true; s.rim.visible = true; s.locked.visible = false; s.lockIcon.visible = false; s.cost.visible = false;
    s.soil.material.color.set(p.watered && p.cropId ? '#a98468' : '#ffffff');
    if (!p.cropId) { if (s.plant) { s.g.remove(s.plant.g); s.plant = null; } s.key = ''; s.icon.visible = false; return; }
    const key = `${loc.id}|${p.cropId}|${p.mutation}|${p.sizeTier}`;
    if (s.key !== key || !s.plant) {
      if (s.plant) s.g.remove(s.plant.g);
      s.plant = buildPlant(p.cropId, p.mutation, p.sizeTier); s.plant.g.position.y = 0.24; s.plant.g.scale.setScalar(1.3); s.plant.g.rotation.y = i * 1.7; s.g.add(s.plant.g); s.key = key; s.pop = 1; s.zap = 0;
    }
    const crop = getCrop(p.cropId), pct = clamp(p.growth / crop.dur, 0, 1), sv = SIZE_VIS[p.sizeTier || 0], pl = s.plant;
    const ls = (0.22 + 0.78 * smooth(0, 0.85, pct)) * (1 + (sv - 1) * 0.5);
    pl.leaves.scale.setScalar(ls);
    const fk = smooth(0.5, 1, pct);
    pl.fruit.visible = pct > 0.5; pl.fruit.scale.setScalar(Math.max(0.01, fk) * sv);
    pl.fruit.position.y = pl.fruitY * sv; pl.leaves.position.y = 0;
    pl.g.rotation.z = env.wind > 0.5 ? Math.sin(t * 2 + i * 0.9) * 0.025 : 0; pl.g.rotation.x = 0;
    s.zap = Math.max(0, (s.zap || 0) - dt * 1.8);
    pl.g.scale.setScalar(1.3 * (1 + s.zap * 0.12));
    const fxk = clamp((pct - 0.45) * 2.2, 0, 1) * (pct >= 1 ? 1 : 0.8);
    tickPlantFx(pl, t, fxk);
    if (pl.aura) pl.aura.obj.scale.setScalar(sv * Math.max(0.3, fk));
    if (pl.glow) {
      const base = pct >= 1 ? 0.45 + Math.sin(t * 3 + i) * 0.2 : pct > 0.5 ? 0.18 * fk : 0;
      pl.glow.material.opacity = Math.min(1, base * (pl.mut ? 1 : 0.7) + s.zap * 0.9); pl.glow.position.y = 0.5 * sv; pl.glow.scale.setScalar((1.6 + s.zap) * sv);
    }
    const ripe = p.growth >= crop.dur;
    s.icon.visible = ripe || !p.watered;
    if (s.icon.visible) {
      const tex = ripe ? TEX.check : TEX.drop; if (s.icon.material.map !== tex) { s.icon.material.map = tex; s.icon.material.needsUpdate = true; }
      s.icon.position.y = (ripe ? 1.45 + 0.4 * sv * (p.cropId === 'jagung' ? 1.6 : 0.6) : 1.25);
    }
  });
}
/* tinggi pijakan: Bobi menapak di atas petak (tanah) dan lantai altar saat masuk ke kebun */
let navSig = '';
function groundY(x, z) {
  if (Math.abs(x) < 2.03 && Math.abs(z) < 2.03) return 0.12;
  const n = getLoc().plots, pl = plotsOfLoc();
  for (let i = 0; i < n; i++) { const q = plotPos(i, n); if (Math.abs(x - q.x) < 0.88 && Math.abs(z - q.z) < 0.88) return pl[i].unlocked ? 0.22 : 0.16; }
  return 0;
}
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; return d; };
const incar = p => !p.leaving && LutioCore.core_bobi_incar(p.lama || 0) === 1;
function updateDog(dt, t) {
  const d = state.dog, g = dogM.g;
  if (d.patrol < 2 && state.pests.some(incar)) d.patrol = 3;   // ada hama: Bobi bangun dan mengejar
  if (d.tidur === state.locId && d.patrol <= 0) return;   // Bobi pulas: tidak ada animasi yang dihitung
  d.tidur = null;
  const nsig = state.locId + plotsOfLoc().map(p => p.unlocked ? (p.cropId ? 2 : 1) : 0).join('');
  if (nsig !== navSig) { navSig = nsig; navDirty = true; } // petak ditanam/dibuka: peta jalan Bobi diperbarui
  if (navDirty || !NAV.g) { buildNav(); navDirty = false; d.path = null; }
  const toRest = Math.hypot(dogRest.x - d.x, dogRest.z - d.z);
  if (d.patrol > 0) d.patrol = Math.max(0, d.patrol - dt);
  d.awake = lerp(d.awake, (d.patrol > 0 || toRest > 0.5) ? 1 : 0, 1 - Math.exp(-dt * 3.5));
  let speed = 0, goal = null, tgt = null, attack = false;
  if (d.patrol > 0) {
    const buruan = state.pests.filter(incar);
    if (buruan.length) {
      let best = 1e9; buruan.forEach(p => { const dd = Math.hypot(p.g.position.x - d.x, p.g.position.z - d.z); if (dd < best) { best = dd; tgt = p; } });
      goal = { x: tgt.g.position.x, z: tgt.g.position.z, chase: true };
    } else if ((d.wait || 0) > 0) { d.wait -= dt; }
    else {
      d.spot = d.spot || 0; let sp = PATROL_SPOTS[d.spot % PATROL_SPOTS.length], guard = 0;
      while (navHit(sp[0], sp[1], NAV.R) && guard++ < 8) { d.spot++; sp = PATROL_SPOTS[d.spot % PATROL_SPOTS.length]; }
      if (Math.hypot(sp[0] - d.x, sp[1] - d.z) < 0.6) { d.wait = rand(1.2, 2.8); d.spot++; d.path = null; } else goal = { x: sp[0], z: sp[1] };
    }
  } else if (toRest > 0.25) goal = { x: dogRest.x, z: dogRest.z };
  // serang hama bila sudah cukup dekat (melompat), bukan menabrak
  if (tgt && d.awake > 0.7) {
    const px = tgt.g.position.x - d.x, pz = tgt.g.position.z - d.z, pd = Math.hypot(px, pz);
    if (pd >= 2.3) {   // langsung kejar: melompati tanaman, tidak tertahan jalur
      const want = Math.atan2(-pz, px); d.heading += angDiff(want, d.heading) * (1 - Math.exp(-dt * 10));
      speed = 3.4; const ls = Math.min(speed * dt, pd) / pd; d.x += px * ls; d.z += pz * ls;
    } else {
      attack = true; const want = Math.atan2(-pz, px); d.heading += angDiff(want, d.heading) * (1 - Math.exp(-dt * 10));
      if (d.jump <= 0) d.jump = 0.5;
      if (d.jump > 0 && d.jump < 0.28 && state.pests.includes(tgt)) { catchPest(tgt, true); sfxBark(); }
      if (d.jump > 0 && pd > 1.0) { const ls = 2.2 * dt / pd; d.x += px * ls; d.z += pz * ls; }
    }
  }
  if (goal && !attack && !tgt) {
    d.rp = (d.rp || 0) - dt;
    const changed = !d.pg || Math.hypot(goal.x - d.pg.x, goal.z - d.pg.z) > (goal.chase ? 0.9 : 0.3);
    if (changed || d.rp <= 0 || !d.path) { d.path = navPath(d.x, d.z, goal.x, goal.z); d.pg = { x: goal.x, z: goal.z }; d.rp = 0.7; }
    if (d.path && d.path.length) {
      let wp = d.path[0], dx = wp.x - d.x, dz = wp.z - d.z, dist = Math.hypot(dx, dz);
      while (dist < 0.3 && d.path.length > 1) { d.path.shift(); wp = d.path[0]; dx = wp.x - d.x; dz = wp.z - d.z; dist = Math.hypot(dx, dz); }
      if (dist < 0.18 && d.path.length === 1) d.path = null;
      else {
        const want = Math.atan2(-dz, dx), dh = angDiff(want, d.heading);
        d.heading += dh * (1 - Math.exp(-dt * 9));
        speed = (d.patrol > 0 ? 3.2 : 2.6) * d.awake * clamp(1 - Math.abs(dh) / 1.9, 0.2, 1);
        d.x += Math.cos(d.heading) * speed * dt; d.z -= Math.sin(d.heading) * speed * dt;
      }
    }
    // macet? cari jalur baru
    d.sx = d.sx == null ? d.x : d.sx; d.sz = d.sz == null ? d.z : d.sz; d.st = (d.st || 0) + dt;
    if (d.st > 1.2) { if (Math.hypot(d.x - d.sx, d.z - d.sz) < 0.25) { d.path = null; d.rp = 0; d.heading += rand(-0.6, 0.6); } d.sx = d.x; d.sz = d.z; d.st = 0; }
  } else d.path = null;
  // keamanan terakhir: tidak pernah boleh berada di dalam rintangan
  const pp = { x: d.x, z: d.z }; if (!tgt) navPush(pp);
  { const ex = pp.x - d.x, ez = pp.z - d.z, ed = Math.hypot(ex, ez); if (ed > 0) { const mv = ed > 1.4 ? ed : Math.min(ed, Math.max(5 * dt, 0.03)); d.x += ex / ed * mv; d.z += ez / ed * mv; } } // didorong halus, tidak melompat
  d.phase += dt * (speed * 3.4); if (d.jump > 0) d.jump -= dt;
  const a = d.awake, walk = Math.min(1, speed / 2.5);
  const gy = groundY(d.x, d.z); d.gy = d.gy == null ? gy : lerp(d.gy, gy, 1 - Math.exp(-dt * 16));
  g.position.set(d.x, d.gy, d.z); g.rotation.y = d.heading;
  const bob = Math.abs(Math.sin(d.phase)) * 0.05 * walk, jy = d.jump > 0 ? Math.sin((0.5 - d.jump) / 0.5 * 3.14) * 0.5 : 0;
  dogM.body.position.y = lerp(0.22, 0.56, a) + bob + jy;
  dogM.legs.forEach(l => {
    const sw = Math.sin(d.phase + l.ph * Math.PI) * 0.7 * walk * a;
    const lie = l.front ? 1.25 : -0.5; l.piv.rotation.z = lerp(lie, sw, a); l.piv.scale.y = lerp(0.55, 1, a);
  });
  dogM.head.rotation.z = lerp(-0.45, Math.sin(d.phase * 0.5) * 0.05, a); dogM.head.position.y = lerp(0.1, 0.2, a);
  dogM.head.rotation.y = a < 0.5 ? 0.55 : 0;
  dogM.ears.forEach((e, i) => e.rotation.z = Math.sin(d.phase + i) * 0.2 * walk);
  dogM.tail.rotation.y = Math.sin(t * (a > 0.5 ? 14 : 1.5)) * (a > 0.5 ? 0.6 : 0.12);
  dogM.tail.rotation.z = lerp(0.1, -0.9, a);
  const asleep = d.awake < 0.2;
  zz.visible = asleep;
  if (asleep) { zz.position.set(d.x, 1.5, d.z); zz.material.opacity = 0.9; zz.scale.setScalar(0.8); }
  if (d.patrol <= 0 && d.awake < 0.02 && toRest < 0.5) d.tidur = state.locId;
}
let pestWait = 5;
function updatePests(dt, t) {
  const storm = env.storm > 0.4;   // saat badai tidak ada hama baru dan yang ada pulang
  pestWait -= dt;
  if (pestWait <= 0 && !storm && state.pests.length < 2) { spawnPest(); pestWait = rand(12, 25); }
  state.pests.slice().forEach(p => {
    p.age += dt;
    // hama dibiarkan sampai di kebun dan hinggap sebentar sebelum diburu Bobi
    if (!p.leaving && Math.hypot(p.g.position.x - p.tx, p.g.position.z - p.tz) < 2) p.lama = (p.lama || 0) + dt;
    if (!p.leaving && (storm || p.age > 30)) { p.leaving = true; const a = Math.atan2(p.g.position.z, p.g.position.x); p.tx = Math.cos(a) * 18; p.tz = Math.sin(a) * 18; }
    if (p.leaving && Math.hypot(p.g.position.x, p.g.position.z) > 14) { removePest(p); return; }
    const g = p.g, pos = g.position; p.ph += dt;
    let dx = p.tx - pos.x, dz = p.tz - pos.z; const dist = Math.hypot(dx, dz);
    if (p.kind === 'belalang') {
      p.state = dist > 1.3 ? 'come' : 'hover';
      if (p.jump <= 0) { p.jump = 0.55; p.jv = 4.2; p.hx = dist > 1.3 ? dx / dist : Math.cos(p.ph * 3) ; p.hz = dist > 1.3 ? dz / dist : Math.sin(p.ph * 3); p.hs = dist > 1.3 ? 4.2 : 1.2; p.rest = rand(0.1, 0.5); }
      if (p.jump > 0) { p.jump -= dt; if (p.jump > 0) { p.jv -= 15 * dt; pos.y = Math.max(0.06, pos.y + p.jv * dt); pos.x += p.hx * p.hs * dt; pos.z += p.hz * p.hs * dt; g.rotation.y = Math.atan2(p.hx, p.hz); g.rotation.x = -p.jv * 0.05; } else { pos.y = 0.06; p.jump = -p.rest; g.rotation.x = 0; } }
      else { p.jump += dt; if (p.jump >= 0) p.jump = 0; }
      p.legs.forEach((l, i) => l.rotation.x = -0.9 - Math.max(0, p.jv) * 0.06);
    } else {
      const sp = p.kind === 'kupu' ? 2.4 : 3.0, hy = p.kind === 'kupu' ? 1.5 : 1.15;
      let mx, mz;
      if (dist > 0.8) { mx = dx / dist; mz = dz / dist; } else { const a = p.ph * 1.6; mx = Math.cos(a) * 0.8 - dx; mz = Math.sin(a) * 0.8 - dz; const l = Math.hypot(mx, mz) || 1; mx /= l; mz /= l; }
      const wob = p.kind === 'kupu' ? Math.sin(p.ph * 2.2) * 0.9 : Math.sin(p.ph * 6) * 0.3;
      pos.x += (mx * sp - mz * wob) * dt; pos.z += (mz * sp + mx * wob) * dt;
      pos.y = lerp(pos.y, hy + Math.sin(p.ph * (p.kind === 'kupu' ? 3.5 : 7)) * (p.kind === 'kupu' ? 0.3 : 0.08), 1 - Math.exp(-dt * 3));
      g.rotation.y = Math.atan2(mx * sp - mz * wob, mz * sp + mx * wob);
      const fr = p.kind === 'kupu' ? 14 : 45;
      p.wings.forEach(w => { w.p.rotation.z = w.s * (p.kind === 'kupu' ? Math.sin(t * fr) * 0.9 + 0.25 : 0.2 + Math.sin(t * fr) * 0.8); });
      if (p.legs) p.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 12 + i) * 0.3);
    }
  });
}
function tumbuh(p, speed, sec, hujan) {
  const e = LutioCore, air = lamaAir(getCrop(p.cropId));
  if (hujan) { p.watered = true; p.wet = air; }
  if (!p.watered) p.wet = 0; else if (!(p.wet > 0)) p.wet = air;   // baru disiram
  const basah = Math.min(sec, p.wet);
  p.growth = e.core_growth(e.core_growth(p.growth, basah, speed, 1), sec - basah, speed, 0);
  p.wet -= basah; if (p.wet <= 0) p.watered = false;
}
function updateGrowth(dt) {
  const kini = Date.now();
  LOCATIONS.forEach(loc => {
    const hujan = loc.id !== 'kaca' && env.rain > 0.45;
    state.plotsByLoc[loc.id].forEach(p => {
      if (!p.unlocked || !p.cropId) { p.at = 0; return; }
      // cap waktu tersimpan bersama petaknya, jadi waktu yang sama tidak bisa terhitung dua kali
      const sec = p.at ? clamp((kini - p.at) / 1000, 0, 2592000) : dt; p.at = kini;
      tumbuh(p, loc.speedMult, sec, hujan);
    });
  });
}

let last = performance.now(), firstFrame = true, frameErr = 0;
function step(dt) {
  updateGrowth(dt); updateWeather(dt); updateDay(dt); updateTint(dt);
  updateClouds(dt, time); updateLightning(dt); processStrikes(dt); updateMutCloud(dt, time); updateRain(dt); updateFireflies(dt, time);
  updateWorld(dt, time); updatePlots(dt, time); updateStage(time); updatePests(dt, time); updateDog(dt, time); updateParts(dt);
  updateAudio(dt);
  if (state.toast) { state.toast.t -= dt; if (state.toast.t <= 0) { state.toast = null; $('toastBox').innerHTML = ''; } }
  hudT -= dt; if (hudT <= 0) { hudT = 0.2; updateHud(); }
  saveT -= dt; if (saveT <= 0) { saveT = 10; save(); }
}
function loop(now) {
  requestAnimationFrame(loop); // jadwalkan dulu: error satu frame tidak mematikan game
  if (window.__ctxLost) return;
  if (window.KARTU_AKTIF) { last = now; return; }   // kartu pamer terbuka: kebun berhenti dulu
  const dt = Math.min(0.1, (now - last) / 1000); last = now; time += dt;
  try { step(dt); } catch (err) { if (!frameErr++) console.error(err); }
  try { renderer.render(scene, camera); } catch (err) { if (!frameErr++) console.error(err); }
  if (firstFrame) { firstFrame = false; const ld = document.getElementById('loading'); setTimeout(() => ld && ld.remove(), 20000); }   // normalnya ditutup js/v20.js; ini cadangan agar tidak macet
}
applyLocation(); renderLocRail(); updateHud();
requestAnimationFrame(loop);
window.__lutio = { bolts, LIGHT, state, scene, camera, renderer, doLightning, strikeAt, spawnPest, env, WSET, NAV, navPath, step, actOnPlot, buildPlant, iconURL, LAMPS, DAYSTATE };
