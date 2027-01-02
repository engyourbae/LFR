/* ============================ UI ============================ */
const $ = id => document.getElementById(id);
/* notifikasi kaca (glass) bertumpuk: ikon vektor + teks, hilang sendiri */
const TOAST_ICONS = [[/belum cukup|butuh/i, 'lock'], [/level/i, 'star'], [/berlian/i, 'gem'], [/hujan/i, 'rain'], [/badai|petir/i, 'storm'], [/bobi|hama/i, 'dog'],
  [/koin/i, 'coin'], [/siram/i, 'drop'], [/panen/i, 'basket'], [/pilar|pajang|dilepas/i, 'vase'], [/petak|lokasi/i, 'fence'], [/benih/i, 'seedling']];
function showToast(msg, icon) {
  const box = $('toastBox'); if (!box) return;
  let nm = icon; if (!nm) { const f = TOAST_ICONS.find(r => r[0].test(msg)); nm = f ? f[1] : 'sparkle'; }
  const el = document.createElement('div'); el.className = 'toast';
  el.innerHTML = `<i class="ti">${ic(nm, 22)}</i><span>${msg}</span>`;
  box.appendChild(el);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 280); }, 2600);
}
function showBanner(title, sub, color, icon) {
  const b = $('banner'); b.style.setProperty('--bc', color || '#ffd24a');
  b.innerHTML = `<div class="bn-in"><i class="bn-ic">${ic(icon || 'sparkle', 32)}</i><div class="bn-tx"><small>${sub || ''}</small><b>${title}</b></div></div>`;
  b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
}
function openModal(id) { ensureAudio(); $(id).classList.add('open'); }
function closeModal(id) { $(id).classList.remove('open'); }
document.querySelectorAll('.modal-backdrop').forEach(el => el.addEventListener('pointerdown', e => { if (e.target === el) el.classList.remove('open'); }));
window.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.modal-backdrop.open').forEach(el => el.classList.remove('open')); });

function feedDog(secs, cost) {
  ensureAudio();
  if (state.coins < cost) return showToast('Koin belum cukup untuk pakan Bobi!');
  state.coins -= cost; state.dog.patrol += secs;
  playTone(392, 0.12, 'triangle', 0.09); setTimeout(() => playTone(523, 0.14, 'triangle', 0.09), 110);
  sfxBark();
  showToast(`Bobi makan & berpatroli ${secs} detik!`);
  closeModal('dogModal'); save(); updateHud();
}
function renderLocRail() {
  const rail = $('locRail'); rail.innerHTML = '';
  LOCATIONS.forEach(loc => {
    const unlocked = state.unlockedLocs.includes(loc.id);
    const btn = document.createElement('button');
    btn.className = 'loc-btn' + (state.locId === loc.id ? ' active' : '') + (unlocked ? '' : ' locked');
    btn.innerHTML = unlocked ? `${loc.name}<small>${loc.sub}</small>` : `${ic('lock', 13)} ${loc.name}<small>${loc.unlockCost} koin</small>`;
    btn.onclick = () => {
      ensureAudio();
      if (!unlocked) {
        if (state.coins < loc.unlockCost) return showToast(`Butuh ${loc.unlockCost} koin untuk membuka ${loc.name}`);
        state.coins -= loc.unlockCost; state.unlockedLocs.push(loc.id);
        showToast(`Lokasi ${loc.name} berhasil dibuka!`); sfxCoin(); save();
      }
      state.locId = loc.id; applyLocation(); renderLocRail(); updateHud();
    };
    rail.appendChild(btn);
  });
}

/* ---------- gambar (diambil dari model 3D yang sama dengan di kebun) ---------- */
function thumbHTML(o, mode, cls) {
  const m = getMut(o.mut), c = getCrop(o.crop), mc = m ? m.color : (o.sz ? SIZES[o.sz].color : c.color);
  return `<div class="thumb ${cls || ''}${m ? ' fx-' + m.id : ''}${o.sz ? ' sz' + o.sz : ''}" style="--mc:${mc}"><i class="halo"></i>` +
    `<img data-c="${o.crop}" data-m="${o.mut || ''}" data-s="${o.sz || 0}" data-mode="${mode}" alt="${c.name}">` +
    `<i class="sp a"></i><i class="sp b"></i><i class="sp c"></i><i class="sp d"></i><i class="sp e"></i></div>`;
}
function hydrate(root) {
  const imgs = [...root.querySelectorAll('img[data-c]')]; let i = 0;
  const step = () => {
    const end = Math.min(imgs.length, i + 6);
    for (; i < end; i++) {
      const im = imgs[i], u = iconURL(im.dataset.c, im.dataset.m || null, +im.dataset.s, im.dataset.mode);
      if (u) im.src = u; else { const f = document.createElement('div'); f.className = 'fallback'; f.style.background = getCrop(im.dataset.c).color; im.replaceWith(f); }
    }
    if (i < imgs.length) setTimeout(step, 0);
  };
  step();
}
const fmtKg = kg => (kg || 0).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' kg';
const dot = c => `<i class="dot" style="background:${c}"></i>`;

/* ---------- benih ---------- */
function selectCrop(id) { state.selectedCrop = id; updateHud(); save(); renderSeedGrid(); closeModal('seedModal'); }
function renderSeedGrid() {
  const grid = $('seedGrid');
  grid.innerHTML = CROPS.map(c => {
    const open = isCropOpen(c), sel = state.selectedCrop === c.id;
    return `<button class="seed-card${sel ? ' selected' : ''}${open ? '' : ' locked'}" data-id="${c.id}">` +
      thumbHTML({ crop: c.id, mut: null, sz: 0 }, 'plant', 'seed' + (open ? '' : ' silhouette')) +
      `<b>${open ? c.name : 'Benih Rahasia'}</b><small class="mono">${open ? `${fmtT(c.dur)} • +${c.coin}` : 'temukan lewat panen'}</small>` +
      (open ? `<span class="cdot">${dot(c.color)}${c.cname}</span>` : '') + (c.secret && open ? '<em class="tag">Rahasia</em>' : '') + `</button>`;
  }).join('');
  grid.querySelectorAll('.seed-card').forEach(b => b.onclick = () => {
    const c = getCrop(b.dataset.id);
    if (!isCropOpen(c)) return showToast('Benih rahasia! Ada peluang kecil saat memanen (naik dengan 4 pilar)');
    selectCrop(c.id);
  });
  hydrate(grid);
}

/* ---------- filter ---------- */
const FILTERS = [['all', 'Semua'], ['normal', 'Normal'], ['big', 'Besar'], ['mut', 'Mutasi'], ['mutbig', 'Mutasi Besar']];
const filterFn = f => it => f === 'all' || (f === 'normal' && !it.mut && !it.sz) || (f === 'big' && !it.mut && it.sz) || (f === 'mut' && it.mut && !it.sz) || (f === 'mutbig' && it.mut && it.sz);
const tabsHTML = (cur, fn) => `<div class="tabs">${FILTERS.map(([k, n]) => `<button class="tab${k === cur ? ' on' : ''}" onclick="${fn}('${k}')">${n}</button>`).join('')}</div>`;
const sorted = f => state.bag.filter(filterFn(f)).sort((a, b) => itemRank(b) - itemRank(a));
const pillarOf = id => state.display.indexOf(id);

/* ---------- tas ---------- */
let bagFilter = 'all';
function setBagFilter(f) { bagFilter = f; renderBag(); }
function renderBag() {
  const list = sorted(bagFilter), tot = state.bag.reduce((a, b) => a + b.kg, 0);
  let h = `<div class="sumbar"><span>${ic('bag', 16)} <b>${slotTerpakai()}</b>/${BAG_MAX} slot</span><span>${ic('lock', 16)} ${state.bag.filter(bebasSlot).length} bebas slot</span><span>${ic('weight', 16)} ${fmtKg(tot)}</span><span>${ic('sparkle', 16)} ${state.bag.filter(i => i.mut).length} mutasi</span></div>` + tabsHTML(bagFilter, 'setBagFilter');
  if (!list.length) h += `<div class="empty">${state.bag.length ? 'Tidak ada item di kategori ini.' : 'Tas masih kosong. Tanam, siram, lalu panen dulu!'}</div>`;
  h += '<div class="bag-list">' + list.map(it => {
    const m = getMut(it.mut), c = getCrop(it.crop), pi = pillarOf(it.id);
    const status = m ? `<b style="color:${m.color === '#d5dde4' ? '#7b8793' : m.color}">Mutasi ${m.name}</b> <small>(×${m.mult} koin • tier ${m.tier})</small>` : '<b>Normal</b> <small>(tanpa mutasi)</small>';
    const warna = m ? `${dot(m.color)}${m.cname} <small>• warna asli ${dot(c.color)}${c.cname}</small>` : `${dot(c.color)}${c.cname}`;
    const ukuran = it.sz ? `${SIZES[it.sz].name} <small>(berat ×${SIZES[it.sz].kg})</small>` : 'Normal';
    return `<div class="bag-row${m ? ' m t' + m.tier : ''}${it.sz ? ' big' : ''}">${thumbHTML(it, 'item', 'md')}` +
      `<div class="bi"><div class="bn">${itemName(it)} <span class="chip">${itemKind(it)}</span>${bebasSlot(it) ? '<span class="chip on">Bebas slot</span>' : ''}${pi >= 0 ? `<span class="chip on">Pilar ${pi + 1}</span>` : ''}</div>` +
      `<div class="bd"><span>${ic('weight', 14)} Berat: <b>${fmtKg(it.kg)}</b></span><span>Status: ${status}</span><span>Warna: ${warna}</span><span>Ukuran: ${ukuran}</span></div></div>` +
      `<div class="ba"><button class="btn mini" onclick="quickDisplay(${it.id})">${pi >= 0 ? 'Lepas' : 'Pajang'}</button><button class="btn mini ghost" ${pi >= 0 ? 'disabled' : ''} onclick="dropItem(${it.id})">Buang</button></div></div>`;
  }).join('') + '</div>';
  $('bagBody').innerHTML = h; hydrate($('bagBody'));
}
function dropItem(id) {
  if (pillarOf(id) >= 0) return;
  const i = state.bag.findIndex(x => x.id === id); if (i < 0) return;
  state.bag.splice(i, 1); save(); renderBag(); updateHud();
}
function quickDisplay(id) {
  const pi = pillarOf(id);
  if (pi >= 0) { state.display[pi] = null; showToast(`Dilepas dari Pilar ${pi + 1}`); }
  else {
    let s = state.display.findIndex(x => x == null || !itemOf(x));
    if (s < 0) { let lo = 1e9; state.display.forEach((x, k) => { const r = itemRank(itemOf(x)); if (r < lo) { lo = r; s = k; } }); }
    state.display[s] = id; showToast(`Dipajang di Pilar ${s + 1}`); sfxCoin();
  }
  save(); renderBag(); updateHud();
}

/* ---------- pajangan 4 pilar ---------- */
let stagePick = null;
function setStage(i, id) { state.display[i] = id; stagePick = null; save(); sfxCoin(); renderStage(); updateHud(); }
function pickStage(i) { stagePick = i; renderStage(); }
function pct(x) { return (x * 100).toLocaleString('id-ID', { minimumFractionDigits: x < 0.01 ? 2 : 1, maximumFractionDigits: x < 0.01 ? 2 : 1 }) + '%'; }
function renderStage() {
  const L = pillarLuck(), loc = getLoc(), body = $('stageBody');
  let h = `<div class="sumbar"><span>${ic('coin', 16)} Buff koin <b>+${Math.round(stageBuff() * 100)}%</b></span><span>${ic('clover', 16)} Keberuntungan <b>${L.toFixed(2)}</b></span></div>`;
  if (stagePick != null) {
    const used = new Set(state.display.filter((x, k) => k !== stagePick && x != null)), list = sorted('all').filter(it => !used.has(it.id));
    h += `<div class="mh2"><b>Pilih untuk Pilar ${stagePick + 1}</b><button class="btn mini ghost" onclick="stagePick=null;renderStage()">Batal</button></div>`;
    h += list.length ? '<div class="pick-grid">' + list.map(it => `<button class="pick" onclick="setStage(${stagePick},${it.id})">${thumbHTML(it, 'item', 'sm')}<b>${itemName(it)}</b><small>${fmtKg(it.kg)} • +${Math.round(itemBuff(it) * 100)}% • ${ic('clover', 11)}${itemLuck(it).toFixed(2)}</small></button>`).join('') + '</div>'
      : '<div class="empty">Belum ada hasil panen untuk dipajang.</div>';
    body.innerHTML = h; hydrate(body); return;
  }
  h += '<div class="pillars">';
  for (let i = 0; i < 4; i++) {
    const it = state.display[i] != null ? itemOf(state.display[i]) : null;
    h += `<div class="pillar-card${it ? '' : ' empty'}"><div class="pt">Pilar ${i + 1}</div>` +
      (it ? `${thumbHTML(it, 'item', 'md')}<b>${itemName(it)}</b><small>${fmtKg(it.kg)} • +${Math.round(itemBuff(it) * 100)}% koin • ${ic('clover', 11)}${itemLuck(it).toFixed(2)}</small>` : '<div class="ph">' + ic('plus', 26) + '</div><small>Kosong</small>') +
      `<div class="pa"><button class="btn mini" onclick="pickStage(${i})">${it ? 'Ganti' : 'Pilih'}</button>${it ? `<button class="btn mini ghost" onclick="setStage(${i},null)">Lepas</button>` : ''}</div></div>`;
  }
  h += '</div>';
  const now = mutOdds(loc.id, state.weather, L), base = mutOdds(loc.id, state.weather, 0);
  h += `<div class="mh2"><b>Peluang RNG tiap tanam</b><small>${loc.name} • ${state.weather}</small></div>`;
  h += `<div class="odds"><div class="orow head"><span>Total mutasi</span><span>${pct(mutChance(loc.id, state.weather, 0))}</span><span class="${L > 0 ? 'up' : ''}">${pct(mutChance(loc.id, state.weather, L))}</span></div>`;
  now.forEach((o, i) => { h += `<div class="orow"><span>${dot(o.m.color)}${o.m.name} <small>T${o.m.tier}</small></span><span>${pct(base[i].p)}</span><span class="${o.p > base[i].p ? 'up' : ''}">${pct(o.p)}</span></div>`; });
  h += `<div class="orow"><span>Besar</span><span>${pct(0.16)}</span><span>${pct(0.16 * (1 + L * 0.15))}</span></div><div class="orow"><span>Raksasa</span><span>${pct(0.04)}</span><span>${pct(0.04 * (1 + L * 0.18))}</span></div>`;
  h += `<div class="orow"><span>Benih rahasia (saat panen)</span><span>${pct(0.015)}</span><span>${pct(0.015 * (1 + L * 0.25))}</span></div></div>`;
  h += '<p class="note">Kolom tengah = tanpa pilar, kolom kanan = dengan pilar sekarang. Makin tinggi tier barang yang dipajang, makin besar peluang tier tinggi. Tier tinggi tetap langka, tapi tidak pernah mustahil.</p>';
  body.innerHTML = h; hydrate(body);
}

/* ---------- pameran ---------- */
let showFilter = 'all';
function setShowFilter(f) { showFilter = f; renderShow(); }
function renderShow() {
  const list = sorted(showFilter);
  let h = '<div class="collect">' + MUTATIONS.map(m => `<span class="cc${state.seen[m.id] ? ' got' : ''}" style="--mc:${m.color}" title="${m.name}">${dot(m.color)}${state.seen[m.id] ? m.name : '???'}</span>`).join('') + '</div>';
  const sec = CROPS.filter(c => c.secret);
  h += `<div class="sumbar"><span>${ic('sparkle', 16)} Mutasi ditemukan <b>${MUTATIONS.filter(m => state.seen[m.id]).length}/${MUTATIONS.length}</b></span><span>${ic('lock', 16)} Rahasia <b>${sec.filter(c => state.secrets.includes(c.id)).length}/${sec.length}</b></span></div>` + tabsHTML(showFilter, 'setShowFilter');
  h += list.length ? '<div class="show-grid">' + list.map(it => {
    const m = getMut(it.mut);
    return `<div class="show-card${m ? ' t' + m.tier : ''}">${thumbHTML(it, 'item', 'lg')}<b>${itemName(it)}</b><small>${fmtKg(it.kg)}</small><span class="chip${it.mut ? ' on' : ''}">${itemKind(it)}</span></div>`;
  }).join('') + '</div>' : '<div class="empty">Belum ada yang dipamerkan di kategori ini.</div>';
  $('labBody').innerHTML = h; hydrate($('labBody'));
}

/* ---------- HUD ---------- */
function timeName() { const p = state.dayT; return p < 0.2 || p >= 0.8 ? 'Malam' : p < 0.34 ? 'Pagi' : p < 0.64 ? 'Siang' : 'Sore'; }
const T_ICO = { Pagi: 'sunrise', Siang: 'sun', Sore: 'sunset', Malam: 'moon' }, W_ICO = { Cerah: '', Berangin: 'wind', Hujan: 'rain', 'Badai Petir': 'storm' };
let hudSeed = '', envKey = '', bgmKey = '';
function setTxt(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
function updateHud() {
  const tn = timeName();
  $('lvlText').textContent = `Lv. ${state.level}`;
  $('xpBar').style.width = Math.min(100, state.exp / (state.level * 100) * 100).toFixed(0) + '%';
  const ek = tn + '|' + state.weather;
  if (ek !== envKey) { envKey = ek; $('envIco').innerHTML = ic(T_ICO[tn], 18) + (W_ICO[state.weather] ? ic(W_ICO[state.weather], 18) : ''); delete $('envIco').dataset.done; setTxt('envTxt', `${tn} ${state.weather}`); }
  setTxt('coinTxt', Math.floor(state.coins).toLocaleString('id-ID'));
  setTxt('diaTxt', String(state.diamonds));
  setTxt('essTxt', String(state.essence));
  const c = getCrop(state.selectedCrop);
  $('seedName').textContent = c.name;
  if (hudSeed !== c.id) { hudSeed = c.id; const u = iconURL(c.id, null, 0, 'plant'); $('seedIco').src = u || ''; $('seedIco').style.visibility = u ? 'visible' : 'hidden'; }
  $('dogLbl').textContent = state.dog.patrol > 0 ? `Bobi ${Math.ceil(state.dog.patrol)}d` : 'Bobi';
  $('bagCnt').textContent = state.bag.length;
  const bk = state.bgmOn ? 'spkOn' : 'spkOff';
  if (bk !== bgmKey) { bgmKey = bk; $('bgmIco').dataset.i = bk; hydrateIcons($('bgmBtn')); }
  if ($('dogModal').classList.contains('open')) renderDogModal();
}

/* ---------- menu Bobi (pakan bergambar bungkus) ---------- */
function renderDogModal() {
  const d = state.dog, asleep = d.patrol <= 0 && d.awake < 0.2;
  const st = d.patrol > 0 ? `Berjaga, sisa <b>${Math.ceil(d.patrol)} dtk</b>. Bobi tidak bisa disentuh saat berjaga.` : asleep ? 'Tidur di rumahnya. Sekarang Bobi bisa disentuh langsung untuk diberi makan.' : 'Bobi sedang kembali ke rumahnya.';
  const el = $('dogStatus'), html = `<span class="dstat${d.patrol > 0 ? ' on' : ''}">${ic('dog', 20)}<span>${st}</span></span>`;
  if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; }
  document.querySelectorAll('[data-pack]').forEach(e => { if (!e.dataset.ok) { e.dataset.ok = 1; e.innerHTML = foodPack(e.dataset.pack); } });
}
function openDog() { renderDogModal(); openModal('dogModal'); }

/* ---------- panen ---------- */
function harvestPlot(p, idx) {
  const crop = getCrop(p.cropId), loc = getLoc(), m = getMut(p.mutation), sz = p.sizeTier || 0, L = pillarLuck();
  const reward = Math.round(crop.coin * loc.coinMult * (m ? m.mult : 1) * SIZES[sz].coin * (1 + stageBuff()));
  state.coins += reward; state.exp += crop.exp;
  if (state.exp >= state.level * 100) {
    state.exp -= state.level * 100; state.level += 1; state.diamonds += 1;
    showToast(`Naik ke Level ${state.level}! +1 Berlian`);
  }
  if (m) { state.essence += 1; state.seen[m.id] = 1; }
  const it = makeItem(crop, m, sz);
  beriRuang(it);
  state.bag.push(it);
  if (idx != null && slots[idx] && state.plotsByLoc[state.locId] === plotsOfLoc()) {
    const sp = plotPos(idx, getLoc().plots);
    burst(new T.Vector3(sp.x, 1.0, sp.z), m ? m.color : crop.color, 16);
  }
  p.cropId = null; p.growth = 0; p.watered = false; p.mutation = null; p.sizeTier = 0;
  const sec = rollSecret(L);
  if (sec) {
    state.secrets.push(sec); state.seen['s_' + sec] = 1; const sc = getCrop(sec);
    showBanner(`Benih Rahasia: ${sc.name}!`, 'RAHASIA DITEMUKAN', sc.color, 'lock'); sfxCoin(); setTimeout(sfxCoin, 160); setTimeout(sfxHarvest, 320);
  } else if (m && m.tier >= 5) {
    showBanner(`${m.name} ${crop.name}`, `MUTASI TIER ${m.tier}`, m.color, 'sparkle');
  } else if (m || sz) {
    showToast(`${itemName(it)} • ${fmtKg(it.kg)} • +${reward} koin`);
  }
  sfxHarvest(); save(); updateHud();
}
const plotsOfLoc = () => state.plotsByLoc[state.locId];

/* ---------- tombol ---------- */
$('btnSeed').onclick = () => { renderSeedGrid(); openModal('seedModal'); };
$('btnStage').onclick = () => { stagePick = null; renderStage(); openModal('stageModal'); };
$('btnDog').onclick = () => openDog();
$('btnBag').onclick = () => { renderBag(); openModal('bagModal'); };
$('btnLab').onclick = () => { renderShow(); openModal('labModal'); };
$('btnWaterAll').onclick = () => {
  ensureAudio(); let n = 0; const loc = getLoc();
  plotsOfLoc().forEach((p, i) => {
    if (p.unlocked && p.cropId && !p.watered) { p.watered = true; n++; const sp = plotPos(i, loc.plots); burst(new T.Vector3(sp.x, 1.4, sp.z), '#6ab7ff', 6, 0.5, 0.6, 9); }
  });
  if (n) { sfxWater(); showToast(`Menyiram ${n} tanaman!`); save(); }
};
let antrePanen = false;
$('btnHarvestAll').onclick = () => {
  ensureAudio(); if (antrePanen) return;
  const loc = state.locId, matang = p => p.unlocked && p.cropId && p.growth >= getCrop(p.cropId).dur;
  const q = []; plotsOfLoc().forEach((p, i) => { if (matang(p)) q.push(i); });
  if (!q.length) return;
  antrePanen = true; let n = 0; const lv = state.level;
  // lama asli (gelombang Rust, jeda 70 ms) + 0,5 detik, dibagi rata satu petak per langkah
  let gel = 0; for (let r = q.length; r > 0; r -= LutioCore.core_panen_batch(r)) gel++;
  const jeda = (70 * (gel - 1) + 500) / Math.max(1, q.length - 1);
  (function langkah() {
    if (state.locId === loc) {
      // simpan, HUD, dan notifikasi ditahan selama satu gelombang, lalu dijalankan sekali
      const s = save, h = updateHud, t = showToast; save = updateHud = showToast = () => {};
      try { for (let k = 1; k > 0 && q.length; k--) { const i = q.shift(), p = plotsOfLoc()[i]; if (matang(p)) { harvestPlot(p, i); n++; } } }
      finally { save = s; updateHud = h; showToast = t; }
      if (n % 5 === 0) updateHud();
      if (q.length) return setTimeout(langkah, jeda);
    }
    antrePanen = false; save(); updateHud();
    showToast(`Panen ${n} petak selesai!${state.level > lv ? ` Naik ke Level ${state.level}, +${state.level - lv} Berlian` : ''}`);
  })();
};
$('bgmBtn').onclick = () => { ensureAudio(); state.bgmOn = !state.bgmOn; setMaster(); updateHud(); };
setTimeout(() => { const h = $('hint'); if (h) h.classList.add('gone'); }, 12000);
