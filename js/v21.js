/* UPDATE v21: pameran ringkas + kartu koleksi 3D. Hanya kartu yang terbuka yang dianimasikan. */
(function () {
  'use strict';
  let pilih = 0;
  const daftar = () => state.bag.slice().sort((a, b) => itemRank(b) - itemRank(a));
  function persen(m) {
    if (!m) return '-';
    const total = MUTATIONS.reduce((s, x) => s + x.w, 0), v = LutioCore.core_peluang(m.w, total, LutioCore.core_mut_chance(0, 0, 0));
    return (v < 1 ? v.toFixed(3) : v.toFixed(1)) + '%';
  }
  let tampil = 24;
  renderShow = function () {
    const a = daftar(), box = $('labBody');
    if (!a.length) { box.innerHTML = '<div class="empty">Belum ada hasil panen untuk dipamerkan.</div>'; return; }
    box.innerHTML = `<p class="note">${a.length} koleksi. Pilih satu untuk membuka kartu pamernya.</p><div class="galeri">${a.slice(0, tampil).map((it, i) => { const m = getMut(it.mut); return `<button data-i="${i}" data-k="${i}" style="--mc:${m ? m.color : '#8fbf6a'}">${thumbHTML(it, 'item', 'lg')}<b>${itemName(it)}</b></button>`; }).join('')}</div>${a.length > tampil ? '<button class="lagi">Tampilkan lebih banyak</button>' : ''}
      <details><summary>Koleksi mutasi (${MUTATIONS.filter(x => state.seen[x.id]).length}/${MUTATIONS.length})</summary><p>${MUTATIONS.map(x => state.seen[x.id] ? x.name : '???').join(', ')}</p></details>`;
    box.querySelectorAll('[data-k]').forEach(b => b.removeAttribute('data-i'));
    hydrate(box);
    box.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => buka(a[+b.dataset.k]); });
    hidupkan(a);
    const lagi = box.querySelector('.lagi'); if (lagi) lagi.onclick = () => { tampil += 24; renderShow(); };
  };

  /* ---------- gambar bergerak di daftar pameran: model, warna, dan efek sama seperti panggung pajang ---------- */
  const hidup = new Map();   // id hasil panen -> model yang sedang terlihat
  let jam = 0, giliran = 0, panggungKecil, kamera;
  function buang(h) { h.bahan.forEach(m => m.dispose()); if (h.cv.isConnected) h.cv.remove(); }
  function siapModel(it, tombol) {
    const p = buildPlant(it.crop, it.mut, it.sz), bahan = new Map();
    p.leaves.visible = it.crop === 'kangkung'; p.fruit.visible = true;
    p.g.children.forEach(c => { if (c !== p.fruit && c !== p.leaves && !(p.aura && c === p.aura.obj)) c.visible = false; });
    /* salinan bahan khusus penggambar ikon (pantulannya harus milik penggambar itu sendiri) */
    p.g.traverse(o => {
      if (!o.material) return;
      if (!bahan.has(o.material)) { const m = o.material.clone(); if (m.envMap) m.envMap = ICON.env; bahan.set(o.material, m); }
      o.material = bahan.get(o.material);
    });
    p.anim = p.anim.map(a => ({ mut: a.mut, m: bahan.get(a.m) || a.m }));
    const b = new T.Box3(); p.g.updateMatrixWorld(true);
    [p.fruit, p.leaves].forEach(g => { if (g.visible) g.traverse(o => { if (o.isMesh) b.union(new T.Box3().setFromObject(o)); }); });
    const tengah = b.getCenter(new T.Vector3()), ukur = b.getSize(new T.Vector3());
    const setengah = Math.max(ukur.x, ukur.y, ukur.z) * 0.68 + 0.06;
    p.g.position.copy(tengah).negate();
    const poros = new T.Group(); poros.add(p.g);
    const gcol = p.mut ? p.mut.color : SIZES[it.sz].color;
    const sinar = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: gcol || '#000000', transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    sinar.scale.setScalar(setengah * 2); sinar.visible = !!gcol; bahan.set(sinar, sinar.material);
    if (p.aura) p.aura.obj.children[1].material.size = 14;
    const cv = document.createElement('canvas'); cv.width = cv.height = 200; cv.className = 'gerak';
    const bingkai = tombol.querySelector('.thumb'); bingkai.appendChild(cv);
    return { p, poros, sinar, setengah, cv, bahan };
  }
  function gambarKecil(h, t) {
    const p = h.p, id = p.mut && p.mut.id;
    h.poros.rotation.y = t * 0.8; tickPlantFx(p, t, 1);
    if (id === 'prismatic') { prismaticColor(t, h.sinar.material.color); p.aura.obj.children[0].material.color.copy(h.sinar.material.color); }
    else if (id === 'prisma') h.sinar.material.color.setHSL((t * 0.16) % 1, 1, 0.6);
    h.sinar.material.opacity = 0.32 + Math.sin(t * 2.5) * 0.14;
    const k = h.setengah; kamera.left = kamera.bottom = -k; kamera.right = kamera.top = k; kamera.updateProjectionMatrix();
    panggungKecil.add(h.poros, h.sinar); ICON.r.render(panggungKecil, kamera); panggungKecil.remove(h.poros, h.sinar);
    const x = h.cv.getContext('2d'); x.clearRect(0, 0, 200, 200); x.drawImage(ICON.r.domElement, 0, 0, 200, 200);
    const img = h.cv.parentNode.querySelector('img'); if (img) img.style.visibility = 'hidden';
  }
  function hidupkan(urut) {
    clearTimeout(jam);
    const putar = () => {
      const modal = $('labModal');
      if (!modal.classList.contains('open')) { hidup.forEach(buang); hidup.clear(); return; }
      jam = setTimeout(putar, 40);
      if (window.KARTU_AKTIF || document.hidden) return;
      if (ICON === undefined) initIcon();
      if (!ICON) return;
      if (!panggungKecil) {
        panggungKecil = new T.Scene(); panggungKecil.add(new T.HemisphereLight('#dff0ff', '#6e8a4a', 1.0));
        const d = new T.DirectionalLight('#fff1d6', 2.4); d.position.set(8, 12, 6); panggungKecil.add(d);
        kamera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100); kamera.position.set(1, 0.75, 1).normalize().multiplyScalar(20); kamera.lookAt(0, 0, 0);
      }
      const luar = modal.querySelector('.modal').getBoundingClientRect(), terlihat = [];
      modal.querySelectorAll('.galeri button').forEach(b => { const r = b.getBoundingClientRect(); if (r.bottom > luar.top && r.top < luar.bottom) terlihat.push(b); });
      const pakai = new Set(terlihat.map(b => urut[+b.dataset.k].id));
      hidup.forEach((h, id) => { if (!pakai.has(id) || !h.cv.isConnected) { const img = h.cv.parentNode && h.cv.parentNode.querySelector('img'); if (img) img.style.visibility = ''; buang(h); hidup.delete(id); } });
      /* bergiliran 3 gambar per putaran agar HP tidak berat */
      for (let n = 0; n < Math.min(3, terlihat.length); n++) {
        const b = terlihat[giliran++ % terlihat.length], it = urut[+b.dataset.k];
        try { if (!hidup.has(it.id)) hidup.set(it.id, siapModel(it, b)); gambarKecil(hidup.get(it.id), performance.now() / 1000); } catch (e) { console.warn('pameran', e); }
      }
    };
    jam = setTimeout(putar, 60);   // modal baru dibuka setelah daftar ini disusun
  }

  const gaya = document.createElement('style');
  gaya.textContent = `
.galeri{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px;align-items:stretch}
.galeri button{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:6px;min-width:0;padding:8px;border:2px solid var(--mc);border-radius:16px;background:#fff;font:700 11px/1.25 inherit;color:#2c2a24;text-align:center;overflow:hidden}
.galeri .thumb.lg{width:100%;max-width:100px;height:auto;aspect-ratio:1;margin:0;flex:none;border-radius:14px}
.galeri .thumb.lg.sz1,.galeri .thumb.lg.sz2{outline-offset:-3px;box-shadow:none}
.galeri .thumb .gerak{position:absolute;inset:0;z-index:2;width:100%;height:100%;pointer-events:none}
.galeri .thumb{position:relative}
.galeri .thumb .sp{z-index:3}
html #labModal .mh h3{font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;letter-spacing:0;text-shadow:none}
.lagi{display:block;margin:10px auto;padding:8px 18px;border:0;border-radius:99px;background:#2c2a24;color:#fff}
#kartuModal{z-index:90;background:rgba(6,8,14,.9);backdrop-filter:none}
#kartuModal .x{position:absolute;top:calc(10px + env(safe-area-inset-top,0px));right:14px;width:38px;height:38px;border-radius:50%;border:1px solid #d9b86a;background:#11131c;color:#f4dfa6}
.kartu{position:relative;width:min(330px,88vw,62vh);aspect-ratio:5/7.4;max-height:94%;display:flex;flex-direction:column;border-radius:20px;padding:12px;color:#f7edd2;overflow:hidden;
 border:3px solid transparent;background:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--mc) 38%,#141724),#0b0d15 72%) padding-box,linear-gradient(140deg,#8a6a2c,#fbeab0,#a8843c,#fff3c4,#7d5f24) border-box;
 box-shadow:0 0 34px color-mix(in srgb,var(--mc) 60%,transparent);animation:k-masuk .7s cubic-bezier(.2,.8,.2,1)}
.kartu::before{content:"";position:absolute;inset:6px;border:1px solid #d9b86a88;border-radius:14px;pointer-events:none}
.kartu::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 38%,#ffffff1f 50%,transparent 62%) 120% 0/300% 100% no-repeat;animation:k-kilau 10s ease-in-out 2s infinite}
.kartu header{position:static;display:block;text-align:center;padding:4px}
.kartu header b{display:block;font:700 19px/1.2 Georgia,serif;color:#f9e6ad;min-height:1.2em}
.kartu header span{font:700 11px Georgia,serif;color:#fff;opacity:.85}
.panggung{position:relative;flex:1;min-height:0}
.panggung{border-radius:14px;overflow:hidden}
#kartuModal #gameCanvas{filter:none!important;transform:none!important;transition:none!important}
body.kartu-buka>*:not(#kartuModal){visibility:hidden!important}
body.kartu-buka>*:not(#kartuModal),body.kartu-buka>*:not(#kartuModal) *{animation-play-state:paused!important}
.pindai{position:absolute;left:6%;right:6%;height:2px;background:#fff;box-shadow:0 0 16px 5px var(--mc);opacity:0}
.scan .pindai{animation:k-pindai .8s ease-in-out 2 alternate}
.status{text-align:center;font:600 12px Georgia,serif;color:#f4dfa6;min-height:16px}
.scan .status{animation:k-kedip .5s linear infinite alternate}
.data{display:grid;grid-template-columns:1fr 1fr;align-content:center;gap:6px;margin:6px 0}
.data dl{margin:0;padding:5px 8px;border:1px solid #d9b86a66;border-radius:8px;background:#0006;transition:opacity .4s,transform .4s}
.data dt{font-size:10px;color:#cdbb8a}.data dd{margin:0;font-weight:700;font-size:13px}
.scan .data dl{opacity:0;transform:translateY(8px)}
.data dl:nth-child(2){transition-delay:.15s}.data dl:nth-child(3){transition-delay:.3s}.data dl:nth-child(4){transition-delay:.45s}
.kartu footer{text-align:center;font:11px Georgia,serif;color:#d9b86a}
@media (max-height:520px){.kartu{width:min(620px,86vw);aspect-ratio:auto;height:94%;display:grid;grid-template-columns:1.1fr 1fr;grid-template-rows:auto auto 1fr auto;column-gap:10px}.panggung{grid-row:1/5;grid-column:1}.kartu header,.status,.data,.kartu footer{grid-column:2}}
@keyframes k-masuk{from{opacity:0;transform:perspective(700px) rotateY(85deg) scale(.8)}}
@keyframes k-kilau{0%{background-position:120% 0}28%,100%{background-position:-60% 0}}
@keyframes k-pindai{0%{top:8%;opacity:1}100%{top:92%;opacity:1}}
@keyframes k-kedip{to{opacity:.35}}`;
  document.head.appendChild(gaya);

  const lapis = document.createElement('div'); lapis.id = 'kartuModal'; lapis.className = 'modal-backdrop';
  lapis.innerHTML = `<div class="kartu"><header><b></b><span></span></header><div class="panggung"><i class="pindai"></i></div><div class="status"></div><div class="data"><dl></dl><dl></dl><dl></dl><dl></dl></div><footer></footer></div><button class="x" aria-label="Tutup">✕</button>`;
  document.body.appendChild(lapis);
  /* Panggung kartu memakai kanvas dan renderer kebun (sama seperti panggung pajangan 2x2):
     bahan, pantulan, dan efeknya pasti sama. Selama kartu terbuka hanya panggung ini yang digambar. */
  const kanvas = renderer.domElement, tanda = document.createComment('kanvas-kebun');
  let scene3, cam, poros, tanaman, bintik, latar, jalan = 0, ketik = 0, selesai = 0, asal = null;
  let cahaya, alas, efek = null, warnaKartu = new T.Color(), kanvasLatar, hitung = 0;
  function siapkan() {
    if (scene3) return;
    scene3 = new T.Scene(); scene3.add(new T.HemisphereLight('#eef6ff', '#5a6e44', 1.0));
    const d = new T.DirectionalLight('#fff3da', 1.9); d.position.set(2, 4, 3); scene3.add(d);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(270), 3));
    bintik = new T.Points(g, new T.PointsMaterial({ size: 0.035, transparent: true, opacity: 0.85, depthWrite: false, blending: T.AdditiveBlending })); bintik.frustumCulled = false; scene3.add(bintik);
    poros = new T.Group(); scene3.add(poros);
    cahaya = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    cahaya.position.set(0, 0, -1.5); scene3.add(cahaya);
    /* alas seperti pilar panggung pajang: batu dengan cincin emas */
    const batu = M('#b9b4a8', { roughness: 0.9 }), emas = M('#e8b33a', { metalness: 0.7, roughness: 0.3, emissive: '#6a4a08', emissiveIntensity: 0.3 });
    alas = new T.Group(); alas.add(cyl(0.66, 0.74, 0.16, batu, 0, -0.1, 0, 20), cyl(0.56, 0.56, 0.05, batu, 0, -0.005, 0, 20));
    const lingkar = new T.Mesh(new T.TorusGeometry(0.62, 0.035, 8, 32), emas); lingkar.rotation.x = Math.PI / 2; lingkar.position.y = -0.02; alas.add(lingkar); scene3.add(alas);
    cam = new T.PerspectiveCamera(30, 1, 0.1, 80);
  }
  /* latar digambar ulang di kanvas yang sama, supaya warnanya bisa ikut berubah */
  function lukisLatar(warna) {
    if (!kanvasLatar) { kanvasLatar = document.createElement('canvas'); kanvasLatar.width = kanvasLatar.height = 128; }
    const x = kanvasLatar.getContext('2d'), gr = x.createRadialGradient(64, 66, 4, 64, 64, 92);
    const a = new T.Color('#10131f').lerp(warna, 0.34);
    gr.addColorStop(0, '#' + a.getHexString()); gr.addColorStop(1, '#0b0d15');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    if (latar) latar.needsUpdate = true;
  }
  /* warna & denyut sama seperti panggung pajang: kartu, latar, cahaya, cincin, dan partikel ikut berubah */
  function warnai(t, paksa) {
    const id = tanaman.mut && tanaman.mut.id;
    if (id === 'prismatic') prismaticColor(t, warnaKartu);
    else if (id === 'prisma') warnaKartu.setHSL((t * 0.16) % 1, 1, 0.6);
    const denyut = id === 'blood' ? Math.pow(Math.max(0, Math.sin(t * 2.6)), 4) : 0.5 + 0.5 * Math.sin(t * (id === 'neon' ? 3.2 : 2.5));
    cahaya.material.color.copy(warnaKartu); cahaya.material.opacity = tanaman.gcol ? 0.22 + 0.3 * denyut : 0;
    cahaya.scale.setScalar(2.8 + 0.4 * denyut);
    if (efek) efek.update(t + 1.7, 1);
    if (id === 'prismatic' && tanaman.aura) tanaman.aura.obj.children[0].material.color.copy(warnaKartu);
    if (paksa || ((id === 'prisma' || id === 'prismatic') && hitung++ % 4 === 0)) {
      bintik.material.color.copy(warnaKartu); lukisLatar(warnaKartu);
      lapis.firstElementChild.style.setProperty('--mc', '#' + warnaKartu.getHexString());
    }
  }
  function tutup() {
    cancelAnimationFrame(jalan); jalan = 0; clearInterval(ketik); clearTimeout(selesai);
    if (tanaman) { poros.remove(tanaman.g); if (tanaman.aura) tanaman.aura.obj.traverse(o => { if (o.material) o.material.dispose(); }); tanaman = null; }
    if (efek) { efek.obj.traverse(o => { if (o.material) o.material.dispose(); }); efek = null; }
    if (latar) { latar.dispose(); latar = null; }
    document.body.classList.remove('kartu-buka'); closeModal('kartuModal');
    if (asal) {
      tanda.replaceWith(kanvas); kanvas.style.cssText = asal.css;
      renderer.toneMappingExposure = asal.terang; renderer.setPixelRatio(asal.rasio);
      asal = null; window.KARTU_AKTIF = false; resize(); renderer.shadowMap.needsUpdate = true;
    }
  }
  lapis.querySelector('.x').onclick = tutup;
  lapis.addEventListener('pointerdown', e => { if (e.target === lapis) tutup(); });
  /* ukur bagian yang terlihat saja, lalu samakan besarnya: semua tanaman tampil sama besar */
  function kotakTampak(o) {
    const b = new T.Box3(); o.updateMatrixWorld(true);
    o.traverse(x => { if (x.isMesh && x.geometry.attributes.position) b.union(new T.Box3().setFromObject(x)); });
    return b;
  }
  function pasang(it) {
    const p = buildPlant(it.crop, it.mut, it.sz);
    p.leaves.visible = it.crop === 'kangkung'; p.fruit.visible = true;
    p.g.children.forEach(c => { if (c !== p.fruit && c !== p.leaves) c.visible = false; });
    p.g.position.set(0, 0, 0); p.g.scale.setScalar(1); p.g.rotation.set(0, 0, 0);
    let b = kotakTampak(p.fruit); if (p.leaves.visible) b.union(kotakTampak(p.leaves));
    if (b.isEmpty()) { p.leaves.visible = true; b = kotakTampak(p.leaves); }
    /* ukur dari titik bentuk yang asli (bukan sisi terpanjang kotak), agar tiap tanaman memenuhi panggung saat diputar */
    const tengah = b.getCenter(new T.Vector3()), v = new T.Vector3(); let jari = 0.02;
    (p.leaves.visible ? [p.fruit, p.leaves] : [p.fruit]).forEach(grup => grup.traverse(o => {
      if (!o.isMesh) return; const titik = o.geometry.attributes.position;
      for (let i = 0; i < titik.count; i++) { v.fromBufferAttribute(titik, i).applyMatrix4(o.matrixWorld); jari = Math.max(jari, Math.hypot(v.x - tengah.x, v.z - tengah.z)); }
    }));
    const tinggi = b.max.y - b.min.y, skala = Math.min(2.15 / (0.93 * tinggi + 0.72 * jari), 2.3 / (2 * jari));
    p.g.scale.setScalar(skala); p.g.position.copy(tengah).multiplyScalar(-skala); p.g.position.y += 0.14;
    alas.position.y = 0.14 - tinggi * skala / 2 - 0.08;
    poros.add(p.g); poros.rotation.x = tinggi < jari * 1.3 ? 0.38 : 0;   // tanaman pipih dimiringkan agar tampak utuh
    p.gcol = p.mut ? p.mut.color : SIZES[it.sz].color;
    if (p.aura) {   // efek mutasi persis seperti di panggung (menempel di tanaman), ditambah satu lapis partikel
      p.aura.obj.visible = true; p.aura.obj.children[1].material.size = 16;
      efek = createAura(p.mut, p.cy); efek.obj.children[0].visible = false; efek.obj.children[1].material.size = 12; p.g.add(efek.obj);
    }
    return p;
  }
  function gambar(t) {
    if (!tanaman) return;
    const muncul = Math.min(1, 0.35 + t / 1.4);
    poros.scale.setScalar(muncul * (1 + Math.sin(t * 2.2) * 0.025));
    poros.rotation.y = t * 0.8; poros.position.y = Math.sin(t * 2) * 0.06;
    tickPlantFx(tanaman, t, 1); warnai(t);
    const pos = bintik.geometry.attributes.position, ptr = LutioCore.core_kartu_partikel(t, 1.45, 2.8);
    pos.array.set(new Float32Array(LutioCore.memory.buffer, ptr, 270)); pos.needsUpdate = true; bintik.position.y = -1.4;
    renderer.gambarAsli(scene3, cam);
  }
  function buka(it) {
    const m = getMut(it.mut), c = getCrop(it.crop), sz = SIZES[it.sz], k = lapis.querySelector('.kartu');
    tutup(); siapkan();
    const nama = itemName(it), h3 = k.querySelector('header b'), st = k.querySelector('.status'), panggung = k.querySelector('.panggung');
    const warna = m ? m.color : '#8fbf6a';
    k.style.setProperty('--mc', warna);
    h3.textContent = ''; k.querySelector('header span').textContent = m ? 'Tier ' + m.tier : 'Biasa';
    const isi = [['Peluang mutasi', persen(m)], ['Berat', fmtKg(it.kg)], ['Kelangkaan', m ? m.name : 'Normal'], ['Ukuran', sz.name]];
    k.querySelectorAll('dl').forEach((d, i) => { d.innerHTML = `<dt>${isi[i][0]}</dt><dd>${isi[i][1]}</dd>`; });
    k.querySelector('footer').textContent = `Nilai ${Math.round(c.coin * (m ? m.mult : 1) * sz.coin).toLocaleString('id-ID')} koin, Luti'O Farmstead`;
    document.body.classList.add('kartu-buka'); openModal('kartuModal');
    k.style.animation = 'none'; void k.offsetWidth; k.style.animation = '';
    k.classList.add('scan'); st.textContent = 'Mengidentifikasi tanaman…';
    selesai = setTimeout(() => {
      k.classList.remove('scan'); st.textContent = 'Identifikasi selesai';
      let n = 0; ketik = setInterval(() => { h3.textContent = nama.slice(0, ++n); if (n >= nama.length) clearInterval(ketik); }, 45);
    }, 1600);
    window.KARTU_AKTIF = true; if (window.LFPerf) LFPerf.cap = 60;
    asal = { css: kanvas.style.cssText, terang: renderer.toneMappingExposure, rasio: renderer.getPixelRatio() };
    kanvas.replaceWith(tanda); panggung.prepend(kanvas);
    kanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    const w = panggung.clientWidth || 300, h = panggung.clientHeight || 220;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); renderer.setSize(w, h, false); renderer.toneMappingExposure = 0.95;
    cam.aspect = w / h; cam.updateProjectionMatrix(); cam.position.set(0, 1.9, 5 / Math.min(1, w / h)); cam.lookAt(0, -0.05, 0);
    warnaKartu.set(warna); lukisLatar(warnaKartu); latar = new T.CanvasTexture(kanvasLatar); latar.colorSpace = T.SRGBColorSpace; scene3.background = latar; bintik.material.color.copy(warnaKartu);
    try { tanaman = pasang(it); warnai(0, true); } catch (e) { console.error(e); st.textContent = 'Tanaman gagal dimuat'; return; }
    const mulai = performance.now(); let lalu = 0;
    (function putar(now) {
      jalan = requestAnimationFrame(putar);
      if (now - lalu < 32) return; lalu = now;   // cukup 30 fps
      gambar(Math.max(0, (now - mulai) / 1000));
    })(mulai + 40);
  }
  /* untuk uji: porsi piksel panggung yang ditempati tanaman */
  lapis.cekTampil = () => {
    const gl = renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, a = new Uint8Array(w * h * 4), b = new Uint8Array(w * h * 4);
    bintik.visible = false; gambar(3); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a);
    tanaman.g.visible = false; renderer.gambarAsli(scene3, cam); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b);
    tanaman.g.visible = true; bintik.visible = true; gambar(3);
    let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n++;
    return n / (w * h);
  };
})();
