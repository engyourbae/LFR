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
    const lagi = box.querySelector('.lagi'); if (lagi) lagi.onclick = () => { tampil += 24; renderShow(); };
  };

  const gaya = document.createElement('style');
  gaya.textContent = `
.galeri{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px;align-items:stretch}
.galeri button{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:6px;min-width:0;padding:8px;border:2px solid var(--mc);border-radius:16px;background:#fff;font:700 11px/1.25 inherit;color:#2c2a24;text-align:center;overflow:hidden}
.galeri .thumb.lg{width:100%;max-width:100px;height:auto;aspect-ratio:1;margin:0;flex:none;border-radius:14px}
.galeri .thumb.lg.sz1,.galeri .thumb.lg.sz2{outline-offset:-3px;box-shadow:none}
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
.panggung canvas,.panggung img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.panggung img{animation:k-apung 2.6s ease-in-out infinite alternate;filter:drop-shadow(0 0 14px var(--mc))}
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
@keyframes k-kedip{to{opacity:.35}}
@keyframes k-apung{to{transform:translateY(-10px) scale(1.05)}}`;
  document.head.appendChild(gaya);

  const lapis = document.createElement('div'); lapis.id = 'kartuModal'; lapis.className = 'modal-backdrop';
  lapis.innerHTML = `<div class="kartu"><header><b></b><span></span></header><div class="panggung"><canvas></canvas><img alt="" hidden><i class="pindai"></i></div><div class="status"></div><div class="data"><dl></dl><dl></dl><dl></dl><dl></dl></div><footer></footer></div><button class="x" aria-label="Tutup">✕</button>`;
  document.body.appendChild(lapis);
  const kanvas = lapis.querySelector('canvas');
  let r, scene3, cam, env, tanaman, bintik, jalan = 0, ketik = 0, selesai = 0;
  function tutup() {
    cancelAnimationFrame(jalan); jalan = 0; clearInterval(ketik); clearTimeout(selesai);
    if (tanaman) { scene3.remove(tanaman.g); (tanaman.salinan || []).forEach(m => m.dispose()); if (tanaman.aura) tanaman.aura.obj.traverse(o => { if (o.material) o.material.dispose(); }); tanaman = null; }
    document.body.classList.remove('kartu-buka'); closeModal('kartuModal');
  }
  lapis.querySelector('.x').onclick = tutup;
  lapis.addEventListener('pointerdown', e => { if (e.target === lapis) tutup(); });
  function siapkan() {
    if (r) return true;
    try { r = new T.WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (_) { return false; }
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping;
    scene3 = new T.Scene(); scene3.add(new T.HemisphereLight('#eef6ff', '#5a6e44', 1.5));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(270), 3));
    bintik = new T.Points(g, new T.PointsMaterial({ size: 0.05, transparent: true, opacity: 0.9, depthWrite: false, blending: T.AdditiveBlending })); bintik.frustumCulled = false; scene3.add(bintik);
    const d = new T.DirectionalLight('#fff3da', 2); d.position.set(2, 4, 3); scene3.add(d);
    cam = new T.PerspectiveCamera(30, 1, 0.1, 60); env = makeEnvTex(r);
    return true;
  }
  function salinBahan(p) {
    const salin = new Map(), buat = m => {
      if (!salin.has(m)) { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; if (c.envMap) c.envMap = env; salin.set(m, c); }
      return salin.get(m);
    };
    [p.leaves, p.fruit].forEach(g => g.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(buat) : buat(o.material); }));
    p.anim = p.anim.map(a => Object.assign({}, a, { m: salin.get(a.m) || a.m }));
    p.salinan = [...salin.values()];
  }
  // true bila tanaman benar-benar tergambar di kanvas (bukan hanya partikel)
  function tergambar() {
    const c = document.createElement('canvas'); c.width = c.height = 24;
    const x = c.getContext('2d'); x.drawImage(kanvas, 0, 0, 24, 24);
    const d = x.getImageData(0, 0, 24, 24).data; let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 180) n++;
    return n > 8;
  }
  function buka(it) {
    const m = getMut(it.mut), c = getCrop(it.crop), sz = SIZES[it.sz], k = lapis.querySelector('.kartu');
    tutup();
    const nama = itemName(it), h3 = k.querySelector('header b'), st = k.querySelector('.status'), img = k.querySelector('img');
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
    // cadangan bila HP menolak kanvas 3D kedua: gambar tetap tampil dan bergerak
    const cadangan = () => { kanvas.hidden = true; img.hidden = false; img.src = iconURL(it.crop, it.mut, it.sz, 'item') || iconURL(it.crop, it.mut, 0, 'plant') || ''; };
    kanvas.hidden = false; img.hidden = true;
    if (!siapkan() || r.getContext().isContextLost()) return cadangan();
    const envLama = CUR_ENV; CUR_ENV = env;   // bahan mengilap butuh pantulan milik kanvas kartu
    try { tanaman = buildPlant(it.crop, it.mut, it.sz); } catch (e) { console.warn(e); return cadangan(); } finally { CUR_ENV = envLama; }
    salinBahan(tanaman);
    scene3.add(tanaman.g);
    const kotak = new T.Box3().setFromObject(tanaman.leaves).union(new T.Box3().setFromObject(tanaman.fruit));
    const tengah = kotak.getCenter(new T.Vector3()), besar = Math.max(...kotak.getSize(new T.Vector3()).toArray(), 1.1);
    const w = kanvas.clientWidth || 300, h = kanvas.clientHeight || 220; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    cam.position.set(0, tengah.y + besar * 0.9, besar * 3); cam.lookAt(0, tengah.y, 0);
    const mulai = performance.now(); let lalu = 0;
    bintik.material.color.set(warna);
    bintik.visible = true; let cek = 0;
    (function putar(now) {
      jalan = requestAnimationFrame(putar);
      if (now - lalu < 32 || !tanaman) return; lalu = now;   // cukup 30 fps
      const t = Math.max(0, (now - mulai) / 1000);
      tanaman.g.rotation.y = Math.sin(t * 0.6) * 0.7; tickPlantFx(tanaman, t, 1);
      const pos = bintik.geometry.attributes.position, ptr = LutioCore.core_kartu_partikel(t, besar * 0.75, besar * 1.6);
      pos.array.set(new Float32Array(LutioCore.memory.buffer, ptr, 270)); pos.needsUpdate = true;
      tanaman.g.scale.setScalar((1 + Math.sin(t * 2.2) * 0.025) * Math.min(1, t / 1.6));
      r.render(scene3, cam);
      if (++cek === 40 && !tergambar()) { cancelAnimationFrame(jalan); cadangan(); }   // 3D gagal di HP ini: pakai gambar
    })(mulai + 40);
  }
})();
