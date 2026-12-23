/* ---------- ground & environment ---------- */
const groundMat = M('#ffffff', { map: grassTex, roughness: 1 });
const ground = new T.Mesh(new T.CircleGeometry(46, 64), groundMat);
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const path = new T.Mesh(new T.CircleGeometry(1, 48), M('#ffffff', { map: sandTex, roughness: 1 }));
path.scale.set(9.4, 8.2, 1); path.rotation.x = -Math.PI / 2; path.rotation.z = Math.PI / 4; path.position.y = 0.012; path.receiveShadow = true; scene.add(path);
path.material.map.repeat.set(2, 2);

const FX = 4.6, FZ = 4.5;
const POND = { x: 3.2, z: -8.4, r: 2.2 }, HOUSE = { x: 8.8, z: -2.2 };
const TREES = [[-9.5, 2.5, 1.2], [-8, -7.5, 1.0], [11.5, 5, 1.1], [-2.5, -11.5, 1.1], [-10.5, 6.5, 1.0], [13, 9, 1.1], [13, -7.5, 1.1], [9.5, -8.5, 0.9]];
const swayers = [];

// fence on two back sides + corner posts (like reference)
const fenceM = M('#8b5e34', { map: barkTex, roughness: .9 }), stoneM = M('#8a8d8f', { roughness: .95 });
function buildFence() {
  const g = new T.Group();
  const post = (x, z, h = 1.0, stone = false) => g.add(box(stone ? 0.38 : 0.2, h, stone ? 0.38 : 0.2, stone ? stoneM : fenceM, x, h / 2, z));
  for (let x = -FX; x <= FX + 0.01; x += FX / 3) post(x, -FZ, 0.85);
  for (let z = -FZ; z <= FZ + 0.01; z += FZ / 3) post(-FX, z, 0.85);
  post(-FX, -FZ, 1.25, true); post(FX, -FZ, 1.25, true); post(-FX, FZ, 1.25, true);
  [0.45, 0.75].forEach(y => {
    g.add(box(FX * 2, 0.09, 0.09, fenceM, 0, y, -FZ));
    g.add(box(0.09, 0.09, FZ * 2, fenceM, -FX, y, 0));
  });
  return g;
}
scene.add(buildFence());

function buildTree(s) {
  const g = new T.Group();
  const tr = cyl(0.3 * s, 0.2 * s, 1.5 * s, M('#6b4a2b', { map: barkTex }), 0, 0.75 * s, 0, 9); g.add(tr);
  const cols = ['#3f8a3a', '#4c9a44', '#5aa84d', '#3a7e36'];
  const top = new T.Group(); top.position.y = 1.5 * s;
  [[0, 0.7, 0, 1.2], [0.6, 0.35, 0.2, 0.85], [-0.6, 0.4, -0.1, 0.9], [0.1, 0.45, -0.65, 0.8], [-0.1, 1.35, 0.1, 0.8], [0.15, 0.4, 0.65, 0.8]].forEach(([x, y, z, r], i) => {
    const b = new T.Mesh(new T.IcosahedronGeometry(r * s, 2), M(cols[i % 4], { roughness: 0.85, flatShading: false }));
    b.position.set(x * s, y * s, z * s); b.scale.y = 0.9; b.castShadow = true; b.receiveShadow = true; top.add(b);
  });
  g.add(top); g.userData.top = top; return g;
}
TREES.forEach(([x, z, s], i) => { const t = buildTree(s); t.position.set(x, 0, z); t.rotation.y = i; scene.add(t); swayers.push({ o: t.userData.top, ph: i * 1.3 }); });

// grass tufts + flowers
(function scatter() {
  const bladeGeo = new T.ConeGeometry(0.035, 0.36, 4); bladeGeo.translate(0, 0.18, 0);
  const bm = new T.InstancedMesh(bladeGeo, M('#5f9b3c', { roughness: 1 }), 520), d = new T.Object3D();
  let n = 0;
  while (n < 520) {
    const x = rand(-22, 22), z = rand(-22, 22);
    if (Math.abs(x) < FX + 0.6 && Math.abs(z) < FZ + 0.6) continue;
    if (Math.hypot(x - POND.x, z - POND.z) < POND.r + 1.2) continue;
    if (Math.hypot(x - HOUSE.x, z - HOUSE.z) < 2.2) continue;
    d.position.set(x, 0, z); d.rotation.set(rand(-.25, .25), rand(0, 6), rand(-.25, .25)); d.scale.setScalar(rand(0.7, 1.7));
    d.updateMatrix(); bm.setMatrixAt(n++, d.matrix);
  }
  bm.receiveShadow = true; scene.add(bm);
  const petal = new T.InstancedMesh(new T.SphereGeometry(0.1, 8, 6), M('#fffdf5', { roughness: 0.6 }), 90);
  const cen = new T.InstancedMesh(new T.SphereGeometry(0.05, 8, 6), M('#f2c230'), 90);
  for (let i = 0; i < 90; i++) {
    let x, z; do { x = rand(-20, 20); z = rand(-20, 20); } while ((Math.abs(x) < FX + 0.8 && Math.abs(z) < FZ + 0.8) || Math.hypot(x - POND.x, z - POND.z) < POND.r + 1);
    d.rotation.set(0, 0, 0); d.scale.set(1, 0.45, 1); d.position.set(x, 0.14, z); d.updateMatrix(); petal.setMatrixAt(i, d.matrix);
    d.scale.setScalar(1); d.position.set(x, 0.2, z); d.updateMatrix(); cen.setMatrixAt(i, d.matrix);
  }
  scene.add(petal, cen);
})();

// pond (koi + lily pads + rocks)
const pond = new T.Group(); pond.position.set(POND.x, 0, POND.z); scene.add(pond);
const waterMat = new T.MeshStandardMaterial({ color: '#2b86b8', roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.82 });
{
  const bed = new T.Mesh(new T.CylinderGeometry(POND.r + 0.12, POND.r + 0.12, 0.3, 40), M('#2a4b56', { roughness: 1 })); bed.position.y = 0.0; bed.receiveShadow = true; pond.add(bed);
  const water = new T.Mesh(new T.CircleGeometry(POND.r, 40), waterMat); water.rotation.x = -Math.PI / 2; water.position.y = 0.16; water.receiveShadow = true; pond.add(water);
  const rockM = M('#8a8f90', { roughness: 0.95 });
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * 6.283 + rand(-.08, .08), r = POND.r + 0.15 + rand(0, 0.15), s = rand(0.22, 0.4);
    const rk = new T.Mesh(new T.DodecahedronGeometry(s, 0), rockM); rk.position.set(Math.cos(a) * r, 0.12, Math.sin(a) * r); rk.scale.y = 0.65; rk.rotation.set(rand(0, 3), rand(0, 3), rand(0, 3)); rk.castShadow = true; rk.receiveShadow = true; pond.add(rk);
  }
  for (let i = 0; i < 6; i++) {
    const a = i * 1.1 + 0.4, r = rand(0.4, 1.5), pad = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 0.02, 14, 1, false, 0.5, 5.6), M('#3f8a3a')); pad.position.set(Math.cos(a) * r, 0.18, Math.sin(a) * r); pad.receiveShadow = true; pond.add(pad);
    if (i % 3 === 0) { const f = new T.Mesh(new T.SphereGeometry(0.11, 8, 6), M('#f7a8c4')); f.scale.y = 0.7; f.position.set(pad.position.x, 0.27, pad.position.z); pond.add(f); }
  }
}
const ripples = [];
for (let i = 0; i < 5; i++) {
  const r = new T.Mesh(new T.RingGeometry(0.9, 1, 32), new T.MeshBasicMaterial({ color: '#dff3ff', transparent: true, opacity: 0, depthWrite: false }));
  r.rotation.x = -Math.PI / 2; r.position.y = 0.175; r.userData = { t: -1, s: 0 }; pond.add(r); ripples.push(r);
}
function spawnRipple(x, z) { const r = ripples.find(q => q.userData.t < 0); if (!r) return; r.position.x = x; r.position.z = z; r.userData.t = 0; }
function buildKoi(pal) {
  const g = new T.Group(), body = new T.Group(); g.add(body);
  const geo = SPH.clone(), p = geo.attributes.position, cols = [], c1 = new T.Color(pal[0]), c2 = new T.Color(pal[1]), c3 = new T.Color(pal[2]);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let c = c1; if (Math.sin(x * 5 + 1) * Math.cos(z * 6) > 0.35) c = c2; else if (Math.sin(x * 7 + 3) > 0.7) c = c3; cols.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  const fm = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 });
  const b = new T.Mesh(geo, fm); b.scale.set(0.34, 0.11, 0.12); body.add(b);
  const head = new T.Mesh(SPH, fm); head.scale.set(0.14, 0.09, 0.1); head.position.x = 0.28; body.add(head);
  [-1, 1].forEach(s => { const e = ell(0.015, 0.015, 0.015, M('#111'), 0.35, 0.04, s * 0.06); body.add(e); const f = ell(0.08, 0.008, 0.045, fm, 0.14, -0.02, s * 0.12); f.rotation.y = s * 0.5; body.add(f); });
  const tail = new T.Group(); tail.position.x = -0.32; body.add(tail);
  [-1, 1].forEach(s => { const t = ell(0.15, 0.01, 0.07, fm, -0.12, 0, s * 0.045); t.rotation.y = s * 0.45; tail.add(t); });
  body.add(ell(0.1, 0.05, 0.008, fm, -0.02, 0.1, 0));
  g.scale.setScalar(1.35); g.userData = { tail }; return g;
}
const koi = [['#ff7a1a', '#fff4e6', '#222222'], ['#ffffff', '#ff5a1f', '#ffb36b'], ['#ffb02e', '#fffdf5', '#ff6a1a'], ['#e8e8e8', '#ff8a2a', '#ffffff']].map((pal, i) => {
  const k = buildKoi(pal); k.position.y = 0.1; k.userData.a = i * 1.6; k.userData.r = 0.7 + i * 0.32; k.userData.sp = 0.5 + i * 0.1; k.userData.ph = i; pond.add(k); return k;
});

// doghouse (di luar area kebun)
const house = new T.Group(); house.position.set(HOUSE.x, 0, HOUSE.z);
house.rotation.y = Math.atan2(-HOUSE.x, -HOUSE.z); scene.add(house);
{
  const wood = M('#b88548', { map: plankTex, roughness: 0.85 }), dark = M('#1a120c', { roughness: 1 }), thatch = M('#6f9a3a', { roughness: 0.95 }), thatch2 = M('#85ad45', { roughness: 0.95 });
  house.add(box(1.7, 1.15, 1.6, wood, 0, 0.58, 0));
        const arch = new T.Mesh(new T.CircleGeometry(0.42, 20, 0, Math.PI), dark); arch.position.set(0, 0.45, 0.805);
  house.add(arch, box(0.84, 0.45, 0.01, dark, 0, 0.225, 0.805));
  for (let side = -1; side <= 1; side += 2) {
    const roof = new T.Group(); roof.rotation.z = -side * 0.72; roof.position.set(side * 0.52, 1.5, 0);
    for (let i = 0; i < 7; i++) { const lf = box(1.35, 0.06, 0.3, i % 2 ? thatch : thatch2, 0, i * 0.001, -0.9 + i * 0.3); lf.rotation.x = rand(-0.05, 0.05); roof.add(lf); }
    house.add(roof);
  }
  const gab = new T.Shape(); gab.moveTo(-0.9, 0); gab.lineTo(0.9, 0); gab.lineTo(0, 0.78);
  [0.8, -0.8].forEach((z, k) => { const gm = new T.Mesh(new T.ShapeGeometry(gab), wood); gm.position.set(0, 1.14, z); if (k) gm.rotation.y = Math.PI; gm.castShadow = true; house.add(gm); });
  house.add(box(0.1, 0.1, 1.9, M('#7a5428'), 0, 1.93, 0));
  house.add(box(0.5, 0.05, 0.3, M('#e8e4da'), 0.95, 0.06, 0.6));
  const bone = new T.Group(); bone.add(cyl(0.04, 0.04, 0.3, M('#f4f0e6'), 0, 0, 0, 8)); bone.add(ell(0.07, 0.07, 0.07, M('#f4f0e6'), 0, 0.15, 0.03), ell(0.07, 0.07, 0.07, M('#f4f0e6'), 0, 0.15, -0.03), ell(0.07, 0.07, 0.07, M('#f4f0e6'), 0, -0.15, 0.03), ell(0.07, 0.07, 0.07, M('#f4f0e6'), 0, -0.15, -0.03));
  bone.rotation.z = 1.5; bone.position.set(0.95, 0.12, 0.7); house.add(bone);
}
const dogRest = new T.Vector3(HOUSE.x - Math.sin(house.rotation.y + 0) * -1.9, 0, HOUSE.z); // diperbarui di bawah
(function () {
  const fx = Math.sin(house.rotation.y), fz = Math.cos(house.rotation.y);
  dogRest.set(HOUSE.x + fx * 3.3, 0, HOUSE.z + fz * 3.3);
  state.dog.x = dogRest.x; state.dog.z = dogRest.z; state.dog.heading = Math.atan2(fz, -fx);
})();

// crate with vegetables
{
  const c = new T.Group(); c.position.set(-FX + 1.2, 0, -FZ - 0.9); c.rotation.y = 0.5;
  c.add(box(1.0, 0.4, 0.75, M('#9c6c3a', { map: plankTex }), 0, 0.2, 0));
  for (let i = 0; i < 6; i++) c.add(ell(0.13, 0.13, 0.13, M(i % 2 ? '#d93a2f' : '#e8a02c'), -0.35 + (i % 3) * 0.35, 0.48, i < 3 ? -0.15 : 0.18));
  scene.add(c);
}
// glass house frame (Kaca) & lightning rod (Kilat)
const glassGroup = new T.Group(); glassGroup.visible = false; scene.add(glassGroup);
{
  const gm = new T.MeshStandardMaterial({ color: '#cfeeff', transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.2, side: T.DoubleSide, depthWrite: false });
  const fr = M('#e9eef0', { roughness: 0.5, metalness: 0.3 });
  const w1 = new T.Mesh(new T.PlaneGeometry(FX * 2, 2.4), gm); w1.position.set(0, 1.2, -FZ - 0.2); glassGroup.add(w1);
  const w2 = new T.Mesh(new T.PlaneGeometry(FZ * 2, 2.4), gm); w2.rotation.y = Math.PI / 2; w2.position.set(-FX - 0.2, 1.2, 0); glassGroup.add(w2);
  for (let x = -FX; x <= FX + 0.1; x += FX / 2) glassGroup.add(box(0.08, 2.4, 0.08, fr, x, 1.2, -FZ - 0.2));
  for (let z = -FZ; z <= FZ + 0.1; z += FZ / 2) glassGroup.add(box(0.08, 2.4, 0.08, fr, -FX - 0.2, 1.2, z));
  glassGroup.add(box(FX * 2, 0.08, 0.08, fr, 0, 2.4, -FZ - 0.2), box(0.08, 0.08, FZ * 2, fr, -FX - 0.2, 2.4, 0));
}
const rodGroup = new T.Group(); rodGroup.visible = false; scene.add(rodGroup);
{ const rm = M('#aab4bb', { metalness: 0.8, roughness: 0.3 }); rodGroup.add(cyl(0.05, 0.03, 3.2, rm, FX + 1.4, 1.6, FZ - 0.8), ell(0.1, 0.1, 0.1, M('#70d6ff', { emissive: '#70d6ff', emissiveIntensity: 1 }), FX + 1.4, 3.25, FZ - 0.8)); }

/* ---------- lampu taman: tiang + lentera, menyala otomatis saat gelap ---------- */
const LAMP_POS = [[-6.6, 0.2], [0.2, -6.6], [-5.9, 5.9], [5.9, -5.9], [7.4, 1.6], [2.0, 7.4]];
const LAMP_COL = '#ffc27a';
const poolTex = canvasTex(128, 128, (x) => {
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,214,140,.9)'); g.addColorStop(0.45, 'rgba(255,190,100,.35)'); g.addColorStop(1, 'rgba(255,170,80,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
});
const LAMPS = [];
{
  const iron = M('#2c3035', { metalness: 0.7, roughness: 0.45 }), base = M('#8d9093', { roughness: 0.9 });
  LAMP_POS.forEach(([x, z], i) => {
    const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(0.82); scene.add(g);
    g.add(cyl(0.3, 0.26, 0.18, base, 0, 0.09, 0, 12), cyl(0.13, 0.1, 0.34, iron, 0, 0.35, 0, 10), cyl(0.07, 0.055, 2.5, iron, 0, 1.6, 0, 10), cyl(0.15, 0.1, 0.08, iron, 0, 2.92, 0, 10));
    const glass = new T.MeshStandardMaterial({ color: '#fff1cf', emissive: LAMP_COL, emissiveIntensity: 0, roughness: 0.3 });
    const lant = new T.Mesh(new T.CylinderGeometry(0.2, 0.14, 0.42, 8), glass); lant.position.y = 3.18; g.add(lant);
    const roof = new T.Mesh(new T.ConeGeometry(0.3, 0.26, 8), iron); roof.position.y = 3.52; roof.castShadow = true; g.add(roof);
    g.add(ell(0.045, 0.045, 0.045, iron, 0, 3.69, 0));
    const light = new T.PointLight(LAMP_COL, 0, 11, 1.7); light.position.set(0, 3.2, 0);   // tidak dipasang ke scene: 6 lampu titik dihitung di SETIAP piksel
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: LAMP_COL, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }));
    halo.scale.set(2.6, 2.6, 1); halo.position.y = 3.2; g.add(halo);
    const pool = new T.Mesh(new T.PlaneGeometry(7, 7), new T.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }));
    pool.rotation.x = -Math.PI / 2; pool.position.y = 0.1; pool.renderOrder = 2; g.add(pool);
    LAMPS.push({ g, x, z, glass, halo, pool, light, ph: i * 1.7 });
  });
}
/* PETA CAHAYA: sinar 6 lampu dihitung sekali ke tekstur, lalu tiap piksel cukup 1x baca (bukan 6 PointLight) */
const LAMP_GLOW = { value: new T.Color(0, 0, 0) };
{
  const N = 128, SPAN = 40, data = new Uint8Array(N * N * 4);
  const tex = new T.DataTexture(data, N, N); tex.magFilter = tex.minFilter = T.LinearFilter;
  LAMP_GLOW.bake = list => {   // list: {x, z, color, power}
    const E = new Float32Array(N * N * 3); let max = 0.001;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + 0.5) / N * SPAN - SPAN / 2, z = (j + 0.5) / N * SPAN - SPAN / 2, o = (j * N + i) * 3;
      list.forEach(l => { const h = 2.4, d = Math.hypot(x - l.x, z - l.z, h), w = Math.max(0, 1 - Math.pow(d / 11, 4)), e = l.power * Math.pow(d, -1.7) * w * w * h / d; E[o] += e * l.color.r; E[o + 1] += e * l.color.g; E[o + 2] += e * l.color.b; });
      max = Math.max(max, E[o], E[o + 1], E[o + 2]);
    }
    for (let k = 0; k < N * N; k++) { for (let c = 0; c < 3; c++) data[k * 4 + c] = Math.round(E[k * 3 + c] / max * 255); data[k * 4 + 3] = 255; }
    tex.needsUpdate = true; LAMP_GLOW.max = max;
  };
  LAMP_GLOW.base = LAMP_POS.map(([x, z]) => ({ x, z, color: new T.Color(LAMP_COL), power: 26 }));
  LAMP_GLOW.bake(LAMP_GLOW.base);
  T.MeshStandardMaterial.prototype.onBeforeCompile = function (sh) {
    sh.uniforms.uLampMap = { value: tex }; sh.uniforms.uLampCol = LAMP_GLOW;
    sh.vertexShader = 'varying vec2 vLampUv;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 lampW = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        lampW = instanceMatrix * lampW;
      #endif
      vLampUv = (modelMatrix * lampW).xz / ${SPAN.toFixed(1)} + 0.5;`);
    sh.fragmentShader = 'uniform sampler2D uLampMap;\nuniform vec3 uLampCol;\nvarying vec2 vLampUv;\n' + sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.directDiffuse += uLampCol * texture2D(uLampMap, vLampUv).rgb * (0.6 + 0.4 * max(0.0, inverseTransformDirection(normal, viewMatrix).y)) * material.diffuseColor * 0.3183;`);
  };
}
function updateLamps(t, dark) {
  LAMP_GLOW.value.setScalar(smooth(0.25, 0.65, dark) * LAMP_GLOW.max);
  LAMPS.forEach((l, i) => {
    const on = smooth(0.2 + i * 0.045, 0.5 + i * 0.045, dark), fl = 1 + Math.sin(t * 9 + l.ph) * 0.015 + Math.sin(t * 23 + l.ph * 2) * 0.01;
    l.light.intensity = on * 26 * fl; l.glass.emissiveIntensity = on * 2.4 * fl;
    l.halo.material.opacity = on * 0.85; l.pool.material.opacity = on;
  });
}

const locTint = new T.Color('#ffffff'); let navDirty = true;
function applyLocation() {
  const loc = getLoc();
  locTint.set(loc.tint); groundMat.color.copy(locTint); navDirty = true;
  glassGroup.visible = loc.id === 'kaca'; rodGroup.visible = loc.id === 'kilat';
  slots.forEach(s => { s.key = ''; });
}

