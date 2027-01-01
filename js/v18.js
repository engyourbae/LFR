/* UPDATE v18: menu ikon, waktu panen, volume per suara, notifikasi Bobi di atas kepala */
(function () {
  'use strict';
  const el = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls || ''; if (html) e.innerHTML = html; return e; };
  function popup(id, judul) {
    const m = el('div', 'modal-backdrop', `<div class="modal"><div class="mh"><h3 class="display">${judul}</h3><button class="x" aria-label="Tutup">✕</button></div><div class="isi"></div></div>`);
    m.id = id; document.body.appendChild(m);
    m.addEventListener('pointerdown', e => { if (e.target === m) closeModal(id); });
    m.querySelector('.x').onclick = () => closeModal(id);
    return m.querySelector('.isi');
  }
  const alat = $('tools') || document.body;
  const tombol = (id, nama, aksi) => { const b = el('button', 'btn'); b.id = id; b.textContent = nama; b.onclick = aksi; alat.appendChild(b); };

  /* ---------- waktu panen ---------- */
  const isiWaktu = popup('waktuModal', 'Waktu panen');
  function sisa(p, loc) {
    const butuh = (getCrop(p.cropId).dur - p.growth) / loc.speedMult, w = p.watered ? (p.wet || 0) : 0;
    return butuh <= 0 ? 0 : butuh <= w * 2 ? butuh / 2 : butuh - w;
  }
  function gambar() {
    const grup = {};
    LOCATIONS.forEach(loc => (state.plotsByLoc[loc.id] || []).forEach(p => {
      if (!p.unlocked || !p.cropId) return;
      const c = getCrop(p.cropId), s = sisa(p, loc), k = [loc.id, c.id, Math.ceil(s / 10), !!p.watered].join();
      const g = grup[k] || (grup[k] = { c, loc, s, n: 0, air: p.watered, pct: Math.min(100, p.growth / c.dur * 100) });
      g.n++;
    }));
    const a = Object.values(grup).sort((x, y) => x.s - y.s);
    isiWaktu.innerHTML = a.map(g => `<div class="wrow"><b>${g.c.name} ×${g.n}</b><span>${g.s ? fmtT(g.s) : 'Siap panen'}</span><small>${g.loc.name}${g.s && !g.air ? ' · perlu disiram' : ''}</small><i><u style="width:${g.pct}%"></u></i></div>`).join('') || '<p class="note">Belum ada tanaman.</p>';
  }
  tombol('waktuBtn', 'Waktu panen', () => { gambar(); openModal('waktuModal'); });
  setInterval(() => { if ($('waktuModal').classList.contains('open')) gambar(); }, 1000);

  /* ---------- volume per suara ---------- */
  const SUARA = { musik: 'Musik', hujan: 'Hujan', angin: 'Angin', jangkrik: 'Jangkrik', burung: 'Burung', gonggong: 'Gonggongan', petir: 'Petir & guntur', koin: 'Koin', panen: 'Panen', tanam: 'Tanam', siram: 'Siram', lain: 'Efek lain' };
  let vol = {}; try { vol = JSON.parse(Simpan.getItem('lfr_vol')) || {}; } catch (_) { }
  const bus = {}, nilai = k => (vol[k] === undefined ? 100 : vol[k]);
  const pasang = k => { if (bus[k]) bus[k].gain.value = nilai(k) / 100; };
  function rakit() {
    if (!AU.ctx || bus.lain) return;
    Object.keys(SUARA).forEach(k => { bus[k] = AU.ctx.createGain(); bus[k].connect(AU.master); pasang(k); });
    [['musik', AU.music], ['hujan', AU.rainG], ['angin', AU.windG], ['jangkrik', AU.cricG]].forEach(([k, n]) => { n.disconnect(); n.connect(bus[k]); });
  }
  const _init = initAudio; initAudio = function () { _init(); rakit(); };
  rakit();
  let aktif = null;
  const _tone = playTone; playTone = (f, d, t, v, dest) => _tone(f, d, t, v, dest || (aktif ? undefined : bus.lain));
  const alih = (k, fn) => function (...a) {
    if (!bus[k]) return fn(...a);
    const asli = AU.master, lama = aktif; AU.master = bus[k]; aktif = k;
    try { return fn(...a); } finally { AU.master = asli; aktif = lama; }
  };
  sfxChirp = alih('burung', sfxChirp); sfxBark = alih('gonggong', sfxBark); sfxZap = alih('petir', sfxZap);
  sfxThunder = alih('petir', sfxThunder); sfxPlant = alih('tanam', sfxPlant); sfxWater = alih('siram', sfxWater); sfxSplash = alih('lain', sfxSplash);
  sfxCoin = () => { playTone(988, 0.1, 'triangle', 0.08, bus.koin); setTimeout(() => playTone(1319, 0.16, 'triangle', 0.07, bus.koin), 70); };
  sfxHarvest = () => { playTone(523, 0.1, 'sine', 0.08, bus.panen); setTimeout(() => playTone(784, 0.18, 'sine', 0.08, bus.panen), 80); setTimeout(sfxCoin, 160); };

  const isiSuara = popup('suaraModal', 'Volume suara');
  function panel() {
    isiSuara.innerHTML = Object.entries(SUARA).map(([k, n]) => `<div class="vrow"><label>${n}</label><input type="range" min="0" max="150" step="5" value="${nilai(k)}" data-k="${k}" aria-label="${n}"><span>${nilai(k)}%</span><button data-r="${k}" aria-label="Reset ${n}">↺</button></div>`).join('') + '<button class="btn" data-semua style="width:100%;margin-top:8px">Reset semua ke bawaan</button>';
  }
  const simpan = () => Simpan.setItem('lfr_vol', JSON.stringify(vol));
  isiSuara.oninput = e => { const k = e.target.dataset.k; if (!k) return; vol[k] = +e.target.value; e.target.nextElementSibling.textContent = vol[k] + '%'; pasang(k); };
  isiSuara.onchange = simpan;
  isiSuara.onclick = e => {
    const r = e.target.closest('[data-r],[data-semua]'); if (!r) return;
    if (r.dataset.r) delete vol[r.dataset.r]; else vol = {};
    Object.keys(SUARA).forEach(pasang); simpan(); panel();
  };
  tombol('suaraBtn', 'Volume suara', () => { panel(); openModal('suaraModal'); });

  /* ---------- nama muncul saat ikon diketuk ---------- */
  const tip = el('div'); tip.id = 'tip'; document.body.appendChild(tip); let tt;
  document.addEventListener('click', e => {
    const b = e.target.closest('.dbtn, #tools > .btn, #rapiBtn'); if (!b) return;
    const s = b.id === 'btnSeed' ? $('seedName') : b.querySelector(':scope > span:not(.ic)');
    tip.textContent = (b.id === 'btnSeed' ? 'Benih: ' : '') + (s || b).textContent.trim();
    tip.className = 'on';
    const r = b.getBoundingClientRect(), bawah = r.top < innerHeight / 2;
    tip.style.left = Math.min(innerWidth - tip.offsetWidth - 4, Math.max(4, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px';
    tip.style.top = (bawah ? r.bottom + 4 : r.top - tip.offsetHeight - 4) + 'px';
    clearTimeout(tt); tt = setTimeout(() => { tip.className = ''; }, 1400);
  }, true);

  /* peta jadi dropdown: tertutup sejak awal (sekali), dibuka lewat ikon */
  if (!Simpan.getItem('lfr_peta18')) { Simpan.setItem('lfr_peta18', '1'); if (!$('locRail').classList.contains('hide')) $('mapToggle').click(); }

  /* ---------- kabar Bobi: balon kecil di atas kepala ---------- */
  const balon = el('div'); balon.id = 'balon'; document.body.appendChild(balon);
  const v = new T.Vector3(); let ikut = 0, habis = 0;
  function tempel() {
    const d = state.dog; v.set(d.x, (d.gy || 0) + 1.7, d.z).project(camera);
    balon.style.left = (v.x + 1) / 2 * canvas.clientWidth + 'px'; balon.style.top = (1 - v.y) / 2 * canvas.clientHeight + 'px';
    if (Date.now() > habis) { clearInterval(ikut); ikut = 0; balon.className = ''; }
  }
  const _toast = showToast;
  showToast = function (msg, icon) {
    if (!/menangkap hama|Hama tertangkap|Bobi menemukan|mengendus|Refleks Bobi|Bobi waspada/.test(msg)) return _toast(msg, icon);
    const dapat = String(msg).match(/\+\d[\d.]*\s*\w+/);
    balon.textContent = dapat ? dapat[0] : /Refleks/.test(msg) ? 'Dobel!' : 'Siaga!';
    balon.className = 'on'; habis = Date.now() + 1800; tempel(); if (!ikut) ikut = setInterval(tempel, 100);
  };
})();
