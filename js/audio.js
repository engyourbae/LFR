/* ============================ AUDIO ============================ */
const AU = { ctx: null, master: null, music: null, noise: null, rainG: null, windG: null, cricG: null,
  rain: 0, wind: 0, night: 0, birdT: 4, musicT: 1, step: 0, note: 2 };
const PENTA = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
function ensureAudio() {
  if (!AU.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { AU.ctx = new AC(); initAudio(); } catch (_) { AU.ctx = null; return; }
  }
  if (AU.ctx.state === 'suspended') AU.ctx.resume().catch(() => {});
}
function loopNoise() {
  const s = AU.ctx.createBufferSource(); s.buffer = AU.noise; s.loop = true; s.start(0, Math.random() * 2); return s;
}
function flt(type, f, q) { const n = AU.ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q) n.Q.value = q; return n; }
function initAudio() {
  const c = AU.ctx;
  AU.master = c.createGain(); AU.master.gain.value = state.bgmOn ? 0.9 : 0;
  const comp = c.createDynamicsCompressor(); AU.master.connect(comp); comp.connect(c.destination);
  const len = c.sampleRate * 3, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  AU.noise = buf;
  AU.rainG = c.createGain(); AU.rainG.gain.value = 0; AU.rainG.connect(AU.master);
  { const s = loopNoise(), hp = flt('highpass', 500), lp = flt('lowpass', 2600), g = c.createGain(); g.gain.value = 0.22; s.connect(hp); hp.connect(lp); lp.connect(g); g.connect(AU.rainG); }
  { const s = loopNoise(), lp = flt('lowpass', 600), g = c.createGain(); g.gain.value = 0.55; s.connect(lp); lp.connect(g); g.connect(AU.rainG); }
  AU.windG = c.createGain(); AU.windG.gain.value = 0; AU.windG.connect(AU.master);
  { const s = loopNoise(), bp = flt('bandpass', 420, 0.8), lfo = c.createOscillator(), lg = c.createGain();
    lfo.frequency.value = 0.18; lg.gain.value = 220; lfo.connect(lg); lg.connect(bp.frequency); lfo.start();
    s.connect(bp); bp.connect(AU.windG); }
  AU.cricG = c.createGain(); AU.cricG.gain.value = 0; AU.cricG.connect(AU.master);
  { const o = c.createOscillator(), am = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    o.frequency.value = 4300; am.gain.value = 0.5; lfo.type = 'square'; lfo.frequency.value = 17; lg.gain.value = 0.5;
    lfo.connect(lg); lg.connect(am.gain); o.connect(am); am.connect(AU.cricG); o.start(); lfo.start(); }
  AU.music = c.createGain(); AU.music.gain.value = 0.5; AU.music.connect(AU.master);
}
function setMaster() { if (AU.master) AU.master.gain.setTargetAtTime(state.bgmOn ? 0.9 : 0, AU.ctx.currentTime, 0.05); }
function playTone(freq, dur = 0.14, type = 'sine', vol = 0.08, dest) {
  if (!AU.ctx || !state.bgmOn) return;
  const c = AU.ctx, o = c.createOscillator(), g = c.createGain(), lp = flt('lowpass', 1800);
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.001, c.currentTime);
  g.gain.linearRampToValueAtTime(vol, c.currentTime + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  o.connect(lp); lp.connect(g); g.connect(dest || AU.master);
  o.start(); o.stop(c.currentTime + dur + 0.05);
}
function noiseBurst(t0, dur, type, f, q, vol, f2) {
  const c = AU.ctx, s = c.createBufferSource(), n = flt(type, f, q), g = c.createGain();
  s.buffer = AU.noise;
  if (f2) { n.frequency.setValueAtTime(f, t0); n.frequency.exponentialRampToValueAtTime(f2, t0 + dur); }
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.02, dur * 0.3));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(n); n.connect(g); g.connect(AU.master); s.start(t0, Math.random() * 2, dur + 0.05);
}
function sfxCoin() { playTone(988, 0.1, 'triangle', 0.08); setTimeout(() => playTone(1319, 0.16, 'triangle', 0.07), 70); }
function sfxWater() { if (!AU.ctx) return; const t = AU.ctx.currentTime; noiseBurst(t, 0.35, 'bandpass', 1500, 1.2, 0.16, 900); noiseBurst(t + 0.12, 0.25, 'bandpass', 2400, 1.5, 0.08, 1300); }
function sfxPlant() { if (!AU.ctx) return; noiseBurst(AU.ctx.currentTime, 0.18, 'lowpass', 600, 0.7, 0.2, 250); playTone(330, 0.1, 'sine', 0.06); }
function sfxHarvest() { playTone(523, 0.1, 'sine', 0.08); setTimeout(() => playTone(784, 0.18, 'sine', 0.08), 80); setTimeout(sfxCoin, 160); }
function sfxSplash() { if (!AU.ctx) return; const t = AU.ctx.currentTime; noiseBurst(t, 0.22, 'bandpass', 1800, 1.0, 0.07, 700); }
function sfxBark() {   // "guk" lembut dan bulat
  if (!AU.ctx || !state.bgmOn) return;
  const c = AU.ctx;
  for (let k = 0; k < 2; k++) {
    const t = c.currentTime + k * 0.24, o = c.createOscillator(), g = c.createGain(), lp = flt('lowpass', 750, 1);
    o.type = 'triangle'; o.frequency.setValueAtTime(k ? 250 : 290, t); o.frequency.linearRampToValueAtTime(k ? 300 : 340, t + 0.03); o.frequency.exponentialRampToValueAtTime(150, t + 0.15);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.13, t + 0.025); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(lp); lp.connect(g); g.connect(AU.master); o.start(t); o.stop(t + 0.22);
  }
}
function sfxChirp() {
  if (!AU.ctx || !state.bgmOn) return;
  const c = AU.ctx, base = rand(2300, 4000), n = 2 + Math.floor(Math.random() * 3);
  for (let k = 0; k < n; k++) {
    const t = c.currentTime + k * 0.11, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * rand(1.2, 1.6), t + 0.07);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.035, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(g); g.connect(AU.master); o.start(t); o.stop(t + 0.12);
  }
}
// Retakan petir (dekat) — crackle tajam
function sfxZap(vol = 1) {
  if (!AU.ctx) return;
  const t = AU.ctx.currentTime;
  [0, 0.04, 0.09, 0.15].forEach((dt, i) => noiseBurst(t + dt, 0.07 + i * 0.01, 'highpass', 2600, 0.7, 0.3 * vol * (1 - i * 0.18)));
  noiseBurst(t, 0.5, 'bandpass', 3200, 0.8, 0.14 * vol, 600);
}
// Guntur — gemuruh bergulir + dentuman rendah
function sfxThunder(dist, delay) {
  if (!AU.ctx) return;
  const c = AU.ctx, t0 = c.currentTime + delay, near = 1 - dist * 0.55;
  const s = c.createBufferSource(), lp = flt('lowpass', 700 * near + 150), g = c.createGain();
  s.buffer = AU.noise; s.loop = true;
  lp.frequency.setValueAtTime(900 * near + 200, t0); lp.frequency.exponentialRampToValueAtTime(70, t0 + 4.5);
  g.gain.setValueAtTime(0.0001, t0);
  let amp = 0.9 * near;
  [0, 0.25, 0.7, 1.3, 2.0, 2.9].forEach((dt) => {
    g.gain.linearRampToValueAtTime(amp * rand(0.7, 1), t0 + dt + 0.12);
    g.gain.linearRampToValueAtTime(amp * 0.25, t0 + dt + 0.5);
    amp *= 0.62;
  });
  g.gain.linearRampToValueAtTime(0.0001, t0 + 4.8);
  s.connect(lp); lp.connect(g); g.connect(AU.master); s.start(t0, Math.random() * 2, 5);
  const o = c.createOscillator(), og = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(58, t0); o.frequency.exponentialRampToValueAtTime(28, t0 + 2.6);
  og.gain.setValueAtTime(0.0001, t0); og.gain.linearRampToValueAtTime(0.55 * near, t0 + 0.08); og.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.8);
  o.connect(og); og.connect(AU.master); o.start(t0); o.stop(t0 + 3);
  if (dist < 0.45) noiseBurst(t0, 0.18, 'lowpass', 1400, 0.7, 0.5 * near);
}
function updateAudio(dt) {
  if (!AU.ctx) return;
  const c = AU.ctx, now = c.currentTime;
  AU.rainG.gain.setTargetAtTime(AU.rain * 0.32, now, 0.6);
  AU.windG.gain.setTargetAtTime(AU.wind * 0.16 + AU.rain * 0.05, now, 0.8);
  AU.cricG.gain.setTargetAtTime(AU.night * (1 - AU.rain) * 0.012, now, 1.0);
  AU.music.gain.setTargetAtTime(0.5 * (1 - AU.rain * 0.55), now, 1.0);
  AU.birdT -= dt;
  if (AU.birdT <= 0) {
    AU.birdT = rand(3, 9);
    if (AU.night < 0.4 && AU.rain < 0.15) sfxChirp();
  }
  mainMusik(dt);
}
// musik dipisah agar tetap bisa berjalan saat kebun dijeda (Block Blast)
function mainMusik(dt) {
  if (!AU.ctx) return;
  AU.musicT -= dt;
  if (AU.musicT <= 0 && state.bgmOn) {   // lofi pelan: akor lembut + sedikit melodi
    AU.musicT = 4.8;
    const akor = [[174.6, 220, 261.6, 329.6], [164.8, 196, 246.9, 293.7], [146.8, 174.6, 220, 261.6], [130.8, 164.8, 196, 246.9]][AU.step++ % 4];
    akor.forEach((f, i) => nadaHalus(f, i * 0.07, 5.4, 0.022));
    nadaHalus(akor[0] / 2, 0, 4.6, 0.035);
    [1.2, 2.4, 3.6].forEach(w => { if (Math.random() < 0.45) nadaHalus(akor[1 + Math.floor(Math.random() * 3)] * 2, w, 1.8, 0.016); });
  }
}
function nadaHalus(f, tunda, lama, vol) {
  const c = AU.ctx, t = c.currentTime + tunda, o = c.createOscillator(), g = c.createGain(), lp = flt('lowpass', 900);
  o.type = 'triangle'; o.frequency.value = f; o.detune.value = rand(-6, 6);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.9, lama * 0.25)); g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
  o.connect(lp); lp.connect(g); g.connect(AU.music); o.start(t); o.stop(t + lama + 0.1);
}

