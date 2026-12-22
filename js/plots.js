/* ---------- plot slots ---------- */
const SP = 2.0, TILE = 1.66;
const RING = [[0,0],[0,1],[0,2],[0,3],[1,3],[2,3],[3,3],[3,2],[3,1],[3,0],[2,0],[1,0]];
function plotPos(i, n) { const [c, r] = RING[i]; return { x: (c - 1.5) * SP, z: (r - 1.5) * SP }; }
const slots = [], hitMeshes = [];
const soilMat = M('#ffffff', { map: soilTex, roughness: 1 });
const rimMat = M('#3d281a', { roughness: 1 });
const grassTileMat = M('#b9cf8e', { map: grassTex, roughness: 1 });
for (let i = 0; i < 12; i++) {
  const g = new T.Group(); scene.add(g);
  const rim = box(TILE + 0.12, 0.2, TILE + 0.12, rimMat, 0, 0.1, 0);
  const soil = box(TILE - 0.08, 0.08, TILE - 0.08, soilMat.clone(), 0, 0.2, 0);
  const locked = new T.Group();
  locked.add(box(TILE, 0.16, TILE, grassTileMat, 0, 0.08, 0));
  const rk = new T.Mesh(new T.DodecahedronGeometry(0.28, 0), stoneM); rk.position.set(-0.3, 0.26, -0.2); rk.scale.y = 0.7; rk.castShadow = true; locked.add(rk);
  const rk2 = new T.Mesh(new T.DodecahedronGeometry(0.16, 0), stoneM); rk2.position.set(0.4, 0.2, 0.3); locked.add(rk2);
  const root = new T.Mesh(new T.TorusGeometry(0.4, 0.06, 6, 14, 3.6), M('#6b4a2b')); root.rotation.set(Math.PI / 2 - 0.2, 0, i); root.position.y = 0.2; root.castShadow = true; locked.add(root);
  g.add(rim, soil, locked);
  const hit = new T.Mesh(BOX, new T.MeshBasicMaterial({ visible: false })); hit.scale.set(TILE, 1.6, TILE); hit.position.y = 0.8; hit.userData.slot = i; g.add(hit); hitMeshes.push(hit);
  const icon = makeSprite(TEX.drop, 0.5); icon.position.set(0, 2.0, 0); icon.visible = false; g.add(icon);
  const lockIcon = makeSprite(TEX.lock, 0.55); lockIcon.position.set(0, 0.8, 0); g.add(lockIcon);
  const cost = makeSprite(TEX.lock, 0.75); cost.position.set(0, 0.9, 0); cost.visible = false; g.add(cost);
  slots.push({ g, rim, soil, locked, hit, icon, lockIcon, cost, plant: null, key: '', costTex: null, costVal: -1 });
}
function setCostLabel(s, v) {
  if (s.costVal === v) return; s.costVal = v;
  if (s.costTex) s.costTex.dispose();
  s.costTex = iconTex('cost', String(v)); s.cost.material.map = s.costTex; s.cost.material.needsUpdate = true;
}

/* ---------- Panggung Pajangan 2x2 + 4 pilar buff ---------- */
const stageG = new T.Group(); scene.add(stageG);
stageG.add(box(3.9, 0.12, 3.9, M('#e3cf9e', { map: sandTex, roughness: 1 }), 0, 0.06, 0));
stageG.add(box(4.05, 0.08, 4.05, M('#8a6f45', { roughness: 1 }), 0, 0.04, 0));
const pillars = [];
const goldM = M('#e8b33a', { metalness: 0.7, roughness: 0.3, emissive: '#6a4a08', emissiveIntensity: 0.3 }), pStone = M('#b9b4a8', { roughness: 0.9 });
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([cx, cz], i) => {
  const g = new T.Group(); g.position.set(cx, 0.12, cz); stageG.add(g);
  g.add(cyl(0.62, 0.62, 0.16, pStone, 0, 0.08, 0, 14), cyl(0.46, 0.5, 0.4, pStone, 0, 0.36, 0, 14));
  const ring = new T.Mesh(new T.TorusGeometry(0.47, 0.05, 8, 24), goldM); ring.rotation.x = Math.PI / 2; ring.position.y = 0.52; ring.castShadow = true; g.add(ring);
  g.add(cyl(0.5, 0.5, 0.06, pStone, 0, 0.57, 0, 14));
  const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ffd35a', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); glow.scale.set(2.2, 2.2, 1); glow.position.y = 1.05; g.add(glow);
  const lab = makeSprite(TEX.lock, 0.7); lab.position.y = 1.8; lab.visible = false; g.add(lab);
  const hit = new T.Mesh(BOX, new T.MeshBasicMaterial({ visible: false })); hit.scale.set(0.95, 0.8, 0.95); hit.position.y = 0.45; hit.userData.stage = i; g.add(hit);
  pillars.push({ g, glow, lab, hit, key: null, item: null, buff: -1, tex: null });
});
const stageHits = pillars.map(p => p.hit);
function updateStage(t) {
  pillars.forEach((p, i) => {
    const it = state.display[i] != null ? itemOf(state.display[i]) : null, k = it ? it.id : null;
    if (k !== p.key) {
      p.key = k; if (p.item) { p.g.remove(p.item.g); p.item = null; }
      if (it) {
        const b = buildPlant(it.crop, it.mut, it.sz); b.leaves.visible = false; b.fruit.visible = true;
        const sc = 0.85 * (1 + it.sz * 0.2); b.fruit.scale.setScalar(sc); b.fruit.position.y = 0;
        if (b.aura) b.aura.obj.scale.setScalar(sc);
        if (b.glow) b.glow.visible = false;
        b.g.position.y = 0.88; p.g.add(b.g); p.item = b;
        const gm = getMut(it.mut); p.gcol = gm ? gm.color : (SIZES[it.sz].color || '#ffd35a'); p.glow.material.color.set(p.gcol); p.prism = !!(gm && gm.anim);
      }
    }
    const buff = it ? Math.round(itemBuff(it) * 100) : 0;
    if (buff !== p.buff) {
      p.buff = buff; p.lab.visible = buff > 0;
      if (buff > 0) { if (p.tex) p.tex.dispose(); p.tex = iconTex('cost', '+' + buff + '%'); p.lab.material.map = p.tex; p.lab.material.needsUpdate = true; }
    }
    if (p.item) {
      p.item.g.rotation.y = t * 0.8 + i; p.item.g.position.y = 0.88 + Math.sin(t * 2 + i) * 0.05;
      tickPlantFx(p.item, t, 1);
      if (p.prism) p.glow.material.color.setHSL((t * 0.16) % 1, 1, 0.6);
    }
    p.glow.material.opacity = it ? 0.35 + Math.sin(t * 2.5 + i) * 0.12 : 0;
    p.lab.position.y = 1.8 + Math.sin(t * 2 + i) * 0.05;
  });
}
