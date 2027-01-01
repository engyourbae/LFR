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
  renderShow = function () {
    const a = daftar(), box = $('labBody');
    if (!a.length) { box.innerHTML = '<div class="empty">Belum ada hasil panen untuk dipamerkan.</div>'; return; }
    pilih = (pilih + a.length) % a.length;
    const it = a[pilih], m = getMut(it.mut);
    box.innerHTML = `<div class="sorot" style="--mc:${m ? m.color : '#8fbf6a'}"><button data-g="-1" aria-label="Sebelumnya">‹</button>
      <div data-lihat>${thumbHTML(it, 'item', 'lg')}<b>${itemName(it)}</b><small>Ketuk untuk buka kartu</small></div><button data-g="1" aria-label="Berikutnya">›</button></div>
      <p class="note" style="text-align:center">${pilih + 1} dari ${a.length}</p>
      <details><summary>Koleksi mutasi (${MUTATIONS.filter(x => state.seen[x.id]).length}/${MUTATIONS.length})</summary><p>${MUTATIONS.map(x => state.seen[x.id] ? x.name : '???').join(' · ')}</p></details>`;
    hydrate(box);
    box.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => { pilih += +b.dataset.g; renderShow(); }; });
    box.querySelector('[data-lihat]').onclick = () => buka(it);
  };

  const lapis = document.createElement('div'); lapis.id = 'kartuModal'; lapis.className = 'modal-backdrop';
  lapis.innerHTML = `<div class="kartu"><header><b></b><span></span></header><div class="panggung"><canvas></canvas>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M46 46L32 18H27M54 44L68 18H73M46 60L32 82H27M54 60L68 82H73"/></svg>
    <dl class="s1"></dl><dl class="s2"></dl><dl class="s3"></dl><dl class="s4"></dl></div><footer></footer></div><button class="x" aria-label="Tutup">✕</button>`;
  document.body.appendChild(lapis);
  const kanvas = lapis.querySelector('canvas');
  let r, scene3, cam, env, tanaman, jalan = 0;
  function tutup() {
    cancelAnimationFrame(jalan); jalan = 0;
    if (tanaman) { scene3.remove(tanaman.g); if (tanaman.aura) tanaman.aura.obj.traverse(o => { if (o.material) o.material.dispose(); }); tanaman = null; }
    document.body.classList.remove('kartu-buka'); closeModal('kartuModal');
  }
  lapis.querySelector('.x').onclick = tutup;
  lapis.addEventListener('pointerdown', e => { if (e.target === lapis) tutup(); });
  function siapkan() {
    if (r) return true;
    try { r = new T.WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (_) { return false; }
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping;
    scene3 = new T.Scene(); scene3.add(new T.HemisphereLight('#eef6ff', '#5a6e44', 1.5));
    const d = new T.DirectionalLight('#fff3da', 2); d.position.set(2, 4, 3); scene3.add(d);
    cam = new T.PerspectiveCamera(30, 1, 0.1, 60); env = makeEnvTex(r);
    return true;
  }
  function buka(it) {
    const m = getMut(it.mut), c = getCrop(it.crop), sz = SIZES[it.sz], k = lapis.querySelector('.kartu');
    if (jalan || !siapkan()) { if (!r) showToast('Kartu 3D tidak bisa dibuka di HP ini'); return; }
    k.style.setProperty('--mc', m ? m.color : '#8fbf6a');
    k.querySelector('header b').textContent = itemName(it); k.querySelector('header span').textContent = m ? 'TIER ' + m.tier : 'BIASA';
    const isi = [['Peluang mutasi', persen(m)], ['Berat', fmtKg(it.kg)], ['Kelangkaan', m ? m.name : 'Normal'], ['Ukuran', sz.name]];
    k.querySelectorAll('dl').forEach((d, i) => { d.innerHTML = `<dt>${isi[i][0]}</dt><dd>${isi[i][1]}</dd>`; });
    k.querySelector('footer').textContent = `Nilai ${Math.round(c.coin * (m ? m.mult : 1) * sz.coin).toLocaleString('id-ID')} koin · Luti'O Farmstead`;
    document.body.classList.add('kartu-buka'); openModal('kartuModal');
    const envLama = CUR_ENV; CUR_ENV = env;   // bahan mengilap butuh pantulan milik kanvas kartu
    try { tanaman = buildPlant(it.crop, it.mut, it.sz); } finally { CUR_ENV = envLama; }
    scene3.add(tanaman.g);
    const kotak = new T.Box3().setFromObject(tanaman.leaves).union(new T.Box3().setFromObject(tanaman.fruit));
    const tengah = kotak.getCenter(new T.Vector3()), besar = Math.max(...kotak.getSize(new T.Vector3()).toArray(), 1.1);
    const w = kanvas.clientWidth || 300, h = kanvas.clientHeight || 220; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    cam.position.set(0, tengah.y + besar * 0.9, besar * 3); cam.lookAt(0, tengah.y, 0);
    const mulai = performance.now(); let lalu = 0;
    (function putar(now) {
      jalan = requestAnimationFrame(putar);
      if (now - lalu < 32 || !tanaman) return; lalu = now;   // cukup 30 fps
      const t = (now - mulai) / 1000;
      tanaman.g.rotation.y = Math.sin(t * 0.6) * 0.7; tickPlantFx(tanaman, t, 1); r.render(scene3, cam);
    })(mulai + 40);
  }
})();
