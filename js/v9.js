/* UPDATE v9: bagian tanaman (daun, buah, tangkai) digabung jadi sedikit mesh, lalu dipakai bersama oleh tanaman sejenis.
   Sekaligus menghentikan penumpukan geometri di GPU setiap kali tanam ulang. Matikan untuk debug: ?nomerge */
(function () {
  'use strict';
  if (/[?&]nomerge/.test(location.search)) return;
  const cache = new Map(), original = buildPlant;
  const V = new T.Vector3(), N = new T.Vector3();

  function signature(m, animated) {
    if (animated.has(m) || !m.isMeshStandardMaterial || m.isMeshPhysicalMaterial || m.transparent || m.map) return m.uuid;
    return [m.side, m.roughness, m.metalness, m.emissive.getHex(), m.emissiveIntensity, m.flatShading].join('|');
  }

  /* kembalikan daftar resep {geo, mat, shadow}; null bila grup berisi hal yang tidak aman digabung */
  function bake(group, animated) {
    group.updateMatrixWorld(true);
    const inv = group.matrixWorld.clone().invert(), lists = new Map();
    let safe = true;
    group.traverse(o => {
      if (o === group || o.type === 'Group') return;
      const g = o.geometry, m = o.material;
      if (!o.isMesh || o.isInstancedMesh || o.children.length || !o.visible || Array.isArray(m) || m.map || !g.attributes.normal) { safe = false; return; }
      const key = signature(m, animated);
      if (!lists.has(key)) lists.set(key, []);
      lists.get(key).push(o);
    });
    if (!safe) return null;
    const out = [];
    lists.forEach(list => {
      const pos = [], nor = [], col = [];
      let mat = list[0].material;
      const bakeColor = !animated.has(mat) && !mat.isMeshPhysicalMaterial && mat.isMeshStandardMaterial && !mat.transparent;
      const keepColor = !bakeColor && mat.vertexColors;
      list.forEach(o => {
        const g = o.geometry, pa = g.attributes.position, na = g.attributes.normal, ca = g.attributes.color;
        const mx = inv.clone().multiply(o.matrixWorld), nm = new T.Matrix3().getNormalMatrix(mx), flip = mx.determinant() < 0;
        const count = g.index ? g.index.count : pa.count;
        for (let i = 0; i < count; i += 3) {
          (flip ? [0, 2, 1] : [0, 1, 2]).forEach(k => {
            const v = g.index ? g.index.getX(i + k) : i + k;
            V.fromBufferAttribute(pa, v).applyMatrix4(mx); N.fromBufferAttribute(na, v).applyMatrix3(nm).normalize();
            pos.push(V.x, V.y, V.z); nor.push(N.x, N.y, N.z);
            const own = ca && o.material.vertexColors;
            if (bakeColor) { const c = o.material.color; col.push(c.r * (own ? ca.getX(v) : 1), c.g * (own ? ca.getY(v) : 1), c.b * (own ? ca.getZ(v) : 1)); }
            else if (keepColor) col.push(ca.getX(v), ca.getY(v), ca.getZ(v));
          });
        }
      });
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      if (col.length) geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      geo.computeBoundingSphere();
      if (bakeColor) { mat = mat.clone(); mat.color.setRGB(1, 1, 1); mat.vertexColors = true; }
      out.push({ geo, mat, shadow: list.some(o => o.castShadow) });
    });
    return out;
  }

  function fill(group, recipe) {
    group.clear();
    recipe.forEach(r => { const m = new T.Mesh(r.geo, r.mat); m.castShadow = r.shadow; m.receiveShadow = true; group.add(m); });
  }

  buildPlant = function (cropId, mutId, sz, forIcon) {
    const plant = original(cropId, mutId, sz, forIcon);
    if (forIcon) return plant;
    const key = cropId + '|' + (mutId || '-');
    let hit = cache.get(key);
    if (hit === undefined) {
      const animated = new Set(plant.anim.map(a => a.m));
      const leaves = bake(plant.leaves, animated), fruit = bake(plant.fruit, animated);
      if (fruit) fruit.forEach(r => { r.shadow = false; });   // bayangan cukup dari daun
      hit = leaves && fruit ? { leaves, fruit, anim: plant.anim } : null;
      cache.set(key, hit);
    }
    if (hit) { fill(plant.leaves, hit.leaves); fill(plant.fruit, hit.fruit); plant.anim = hit.anim; }
    return plant;
  };
  slots.forEach(s => { s.key = ''; });
})();

/* v9b: petak tanah & ikon (centang / tetes) digambar sekaligus, bukan satu per satu per petak */
(function () {
  'use strict';
  if (/[?&]nomerge/.test(location.search)) return;
  const MAX = 48, dummy = new T.Color();
  const make = (mat) => {
    const im = new T.InstancedMesh(BOX, mat, MAX);
    im.count = 0; im.frustumCulled = false; im.receiveShadow = true; im.castShadow = false; scene.add(im); return im;
  };
  const rims = make(rimMat);
  const soilShared = soilMat.clone(); soilShared.color.set('#ffffff');
  const soils = make(soilShared);
  for (let i = 0; i < MAX; i++) soils.setColorAt(i, dummy.set('#ffffff'));
  const points = (tex) => {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(MAX * 3), 3)); g.setDrawRange(0, 0);
    const p = new T.Points(g, new T.PointsMaterial({ map: tex, size: 20, sizeAttenuation: false, transparent: true, depthTest: false, depthWrite: false }));
    p.frustumCulled = false; p.renderOrder = 10; scene.add(p); return p;
  };
  const icons = [[TEX.check, points(TEX.check)], [TEX.drop, points(TEX.drop)]];
  const pos = new T.Vector3(), up = updatePlots;

  updatePlots = function (dt, t) {
    up(dt, t);
    let n = 0; const used = [0, 0];
    for (let i = 0; i < slots.length && i < MAX; i++) {
      const s = slots[i];
      if (!s.g.parent || !s.g.visible) continue;
      /* update lama menyalakan lagi mesh asli tiap frame; di sini dimatikan dan diganti instance */
      if (s.soil.visible) {
        s.rim.updateWorldMatrix(true, false); s.soil.updateWorldMatrix(false, false);
        rims.setMatrixAt(n, s.rim.matrixWorld); soils.setMatrixAt(n, s.soil.matrixWorld); soils.setColorAt(n, s.soil.material.color); n++;
        s.soil.visible = false; s.rim.visible = false;
      }
      if (s.icon.visible) {
        const k = s.icon.material.map === TEX.check ? 0 : 1;
        s.icon.getWorldPosition(pos);
        icons[k][1].geometry.attributes.position.setXYZ(used[k]++, pos.x, pos.y, pos.z);
        s.icon.visible = false;
      }
    }
    rims.count = soils.count = n;
    rims.instanceMatrix.needsUpdate = soils.instanceMatrix.needsUpdate = soils.instanceColor.needsUpdate = true;
    /* ukuran titik dalam piksel CSS, setara sprite 0,5 satuan pada kamera ortografis */
    const px = 0.5 * viewSize().H / (camera.top - camera.bottom);
    icons.forEach(([, p], k) => { p.material.size = px; p.geometry.setDrawRange(0, used[k]); p.geometry.attributes.position.needsUpdate = true; });
  };
})();

/* v9c: tiap awan (8-11 bola) digabung jadi 1 benda, bentuk dan bahannya sama. Paling terasa saat hujan & badai. */
(function () {
  'use strict';
  if (/[?&]nomerge/.test(location.search)) return;
  clouds.forEach(cloud => {
    const P = [], N = [], C = [];
    cloud.children.slice().forEach(m => {
      m.updateMatrix();
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrix);
      ['position', 'normal', 'color'].forEach((k, j) => { const a = g.attributes[k].array, out = [P, N, C][j]; for (let i = 0; i < a.length; i++) out.push(a[i]); });
      g.dispose(); cloud.remove(m);
    });
    const geo = new T.BufferGeometry();
    [['position', P], ['normal', N], ['color', C]].forEach(([k, a]) => geo.setAttribute(k, new T.Float32BufferAttribute(a, 3)));
    cloud.add(new T.Mesh(geo, cloudMat));
  });
})();

/* v9d: lapisan warna layar (soft-light) dilepas saat warnanya kosong (siang), supaya HP tidak mencampurnya sia-sia */
(function () {
  'use strict';
  const el = document.getElementById('tint'), up = updateTint;
  updateTint = function (dt) {
    up(dt);
    const alpha = parseFloat((el.style.getPropertyValue('--tc').split(',')[3]) || '0'), va = parseFloat(el.style.getPropertyValue('--va') || '0');
    const d = alpha > 0.002 || va > 0.002 ? '' : 'none';
    if (el.style.display !== d) el.style.display = d;
  };
})();
