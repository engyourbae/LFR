/* ============================ THREE SETUP ============================ */
const canvas = document.getElementById('gameCanvas');
const coarse = window.matchMedia && matchMedia('(pointer:coarse)').matches;
const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.gambarAsli = renderer.render.bind(renderer);   // dipakai kartu pamer (melewati pembungkus lain)
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 2));
canvas.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); window.__ctxLost = true; if (window.bootFail) bootFail('Grafik terputus (memori perangkat penuh). Halaman akan dimuat ulang otomatis.'); });
canvas.addEventListener('webglcontextrestored', () => location.reload());
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const scene = new T.Scene();
scene.background = new T.Color('#bcd9ee');
const camera = new T.OrthographicCamera(-10, 10, 6, -6, 1, 120);
const CAM_DIR = new T.Vector3(1, 0.95, 1).normalize();
camera.position.copy(CAM_DIR.clone().multiplyScalar(48)); camera.lookAt(0, 0.4, 0);
/* mode landscape paksa: di HP yang masih portrait, game diputar 90 derajat lewat CSS (lihat screen.js) */
function FLmode() { return coarse && window.innerHeight > window.innerWidth; }
let tinggiTetap = 0, lebarTetap = 0;
// bar sistem muncul sebentar: jangan ubah ukuran gambar (lebar sama, tinggi menyusut sedikit)
function tinggiLayar() { const w = window.innerWidth, h = window.innerHeight; if (w !== lebarTetap || h > tinggiTetap || h < tinggiTetap * 0.8) { lebarTetap = w; tinggiTetap = h; } return tinggiTetap; }
function viewSize() { const u = window.KUNCI; return FLmode() ? { W: u ? u.h : window.innerHeight, H: u ? u.w : window.innerWidth, fl: true } : { W: u ? u.w : window.innerWidth, H: u ? u.h : coarse ? tinggiLayar() : window.innerHeight, fl: false }; }
function resize() {
  if (window.KARTU_AKTIF) return;
  const vs = viewSize(), W = vs.W, H = vs.H, asp = W / H;
  renderer.setSize(W, H, false);
  const vh = Math.max(9.8, 19.5 / asp), vw = vh * asp;
  camera.left = -vw / 2; camera.right = vw / 2; camera.top = vh / 2 - 0.2; camera.bottom = -vh / 2 - 0.2;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();

const hemi = new T.HemisphereLight('#dff0ff', '#6e8a4a', 1.0); scene.add(hemi);
const sun = new T.DirectionalLight('#fff1d6', 2.4);
sun.castShadow = true; sun.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 80 });
sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const moon = new T.DirectionalLight('#8fa8ff', 0);
moon.castShadow = !coarse; moon.shadow.mapSize.set(1024, 1024);
Object.assign(moon.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 80 });
moon.shadow.camera.updateProjectionMatrix(); moon.shadow.bias = -0.0005; moon.shadow.normalBias = 0.04;
scene.add(moon, moon.target);
const flashHemi = new T.HemisphereLight('#cfe0ff', '#8da8ff', 0); scene.add(flashHemi);
const flashPoint = new T.PointLight('#a9c8ff', 0, 40, 1.6); scene.add(flashPoint);

/* ---------- helpers / textures ---------- */
function canvasTex(w, h, fn, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat, repeat); }
  return t;
}
function speckle(ctx, w, h, base, cols, n, rmin, rmax) {
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = cols[Math.floor(Math.random() * cols.length)];
    ctx.globalAlpha = rand(0.25, 0.7);
    ctx.beginPath(); ctx.arc(Math.random() * w, Math.random() * h, rand(rmin, rmax), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
const grassTex = canvasTex(512, 512, (x, w, h) => {
  speckle(x, w, h, '#78a84f', ['#8fbf5e', '#6a9a45', '#a2cc6c', '#5d8c3d'], 1800, 1.5, 6);
  x.strokeStyle = 'rgba(60,110,40,.35)'; x.lineWidth = 1.3;
  for (let i = 0; i < 900; i++) { const a = Math.random() * w, b = Math.random() * h; x.beginPath(); x.moveTo(a, b); x.lineTo(a + rand(-3, 3), b - rand(4, 9)); x.stroke(); }
}, 10);
const soilTex = canvasTex(256, 256, (x, w, h) => {
  speckle(x, w, h, '#5b3d27', ['#4a301d', '#6d4a30', '#3d2716', '#7a553a'], 900, 1, 4);
  x.fillStyle = '#8a8378'; for (let i = 0; i < 14; i++) { x.globalAlpha = .55; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, rand(2, 4), rand(1.5, 3), 0, 0, 7); x.fill(); }
  x.globalAlpha = 1;
});
const sandTex = canvasTex(512, 512, (x, w, h) => speckle(x, w, h, '#dcc99a', ['#cdb883', '#e8d9ae', '#bfa972'], 1200, 1, 4), 2);
const barkTex = canvasTex(128, 128, (x, w, h) => {
  speckle(x, w, h, '#6b4a2b', ['#5a3c22', '#7c5833'], 260, 1, 3);
  x.strokeStyle = 'rgba(40,24,12,.5)'; for (let i = 0; i < 24; i++) { x.beginPath(); const a = Math.random() * w; x.moveTo(a, 0); x.lineTo(a + rand(-4, 4), h); x.stroke(); }
});
const plankTex = canvasTex(256, 256, (x, w, h) => {
  x.fillStyle = '#a77643'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#9a6b3a' : '#b0814b'; x.fillRect(0, i * 43, w, 41); x.fillStyle = 'rgba(60,35,15,.5)'; x.fillRect(0, i * 43 + 41, w, 2); }
  x.strokeStyle = 'rgba(70,40,18,.25)'; for (let i = 0; i < 60; i++) { const y = Math.random() * h; x.beginPath(); x.moveTo(Math.random() * w, y); x.lineTo(Math.random() * w, y + rand(-2, 2)); x.stroke(); }
});
function iconTex(kind, label) {
  return canvasTex(128, 128, (x) => {
    x.translate(64, 64);
    x.fillStyle = 'rgba(255,255,255,.95)'; x.strokeStyle = kind === 'check' ? '#3f8a3f' : kind === 'drop' ? '#3b82b6' : '#8a7a62'; x.lineWidth = 7;
    x.beginPath(); x.arc(0, 0, 54, 0, 7); x.fill(); x.stroke();
    if (kind === 'drop') {
      x.fillStyle = '#2f8ad6'; x.beginPath(); x.moveTo(0, -30); x.bezierCurveTo(30, 0, 28, 30, 0, 30); x.bezierCurveTo(-28, 30, -30, 0, 0, -30); x.fill();
      x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(-8, 6, 5, 9, .4, 0, 7); x.fill();
    } else if (kind === 'check') {
      x.strokeStyle = '#3f8a3f'; x.lineWidth = 13; x.lineCap = 'round'; x.lineJoin = 'round';
      x.beginPath(); x.moveTo(-24, 2); x.lineTo(-7, 20); x.lineTo(26, -20); x.stroke();
    } else if (kind === 'lock') {
      x.fillStyle = '#6f6350'; x.fillRect(-18, -2, 36, 28);
      x.strokeStyle = '#6f6350'; x.lineWidth = 8; x.beginPath(); x.arc(0, -6, 12, Math.PI, 0); x.stroke();
      if (label) { x.fillStyle = '#2b241d'; }
    } else if (kind === 'cost') {
      x.fillStyle = '#2b241d'; x.font = 'bold ' + (label.length > 3 ? 30 : 42) + 'px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, 0, 2);
    } else if (kind === 'zz') {
      x.clearRect(-64, -64, 128, 128);
      x.fillStyle = '#ffffff'; x.strokeStyle = '#5e4a8f'; x.lineWidth = 6; x.font = 'bold 64px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.strokeText('Zz', 0, 0); x.fillText('Zz', 0, 0);
    }
  });
}
function makeSprite(tex, size) {
  const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
  s.scale.set(size, size, 1); s.renderOrder = 10; return s;
}
const glowTex = canvasTex(128, 128, (x) => {
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(190,220,255,.7)'); g.addColorStop(1, 'rgba(120,160,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
});
const TEX = { drop: iconTex('drop'), check: iconTex('check'), lock: iconTex('lock'), zz: iconTex('zz') };

const M = (color, o) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.75, metalness: 0 }, o || {}));
const SPH = new T.SphereGeometry(1, 18, 14);
const BOX = new T.BoxGeometry(1, 1, 1);
const CYL = new T.CylinderGeometry(1, 1, 1, 10);
function ell(rx, ry, rz, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(SPH, m); o.scale.set(rx, ry, rz); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o;
}
function cyl(r1, r2, h, m, x = 0, y = 0, z = 0, seg = 10) {
  const o = new T.Mesh(new T.CylinderGeometry(r2, r1, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o;
}
function box(w, h, d, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(BOX, m); o.scale.set(w, h, d); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o;
}

