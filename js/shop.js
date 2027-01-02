/* ============================ UPDATE: NOTIFIKASI TUNGGAL, SINGKATAN KOIN, STOK BENIH & SHOP ============================
   File tambahan. Kode lama tidak diubah: semua perubahan lewat pembungkus fungsi yang sudah ada.
   - notifikasi: hanya 1 tampil; yang lama naik pergi, yang baru turun ke tempatnya
   - koin: ribuan k, jutaan jt, miliaran M, triliun T, dst.
   - benih: terpakai saat tanam, panen punya peluang acak mengembalikan benih, kekurangan dibeli di Shop (koin / berlian) */

/* ---------- singkatan angka koin ---------- */
const COIN_SUF = [[1e24, 'Sp'], [1e21, 'Sx'], [1e18, 'Qi'], [1e15, 'Qa'], [1e12, 'T'], [1e9, 'M'], [1e6, 'jt'], [1e3, 'k']];
function fmtCoin(n) {
  n = Math.floor(Number(n) || 0); const neg = n < 0; n = Math.abs(n); let out = String(n);
  if (n >= 1000) for (const [v, s] of COIN_SUF) if (n >= v) { out = (Math.floor(n * 100 / v) / 100).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + s; break; }
  return (neg ? '-' : '') + out;
}
const coinObj = n => { const o = new Number(n); o.toLocaleString = () => fmtCoin(n); return o; };   // angka yang tetap bisa dihitung, tapi tampil singkat
const unDot = s => parseInt(String(s).replace(/\./g, ''), 10);

/* ---------- notifikasi: satu saja, tidak menumpuk ---------- */
(function () {
  const _st = showToast;
  showToast = function (msg, icon) {
    msg = String(msg).replace(/(\d[\d.]*)(\s*koin)/gi, (m, n, u) => { const v = unDot(n); return isNaN(v) ? m : fmtCoin(v) + u; });
    const box = $('toastBox');
    if (box) Array.from(box.children).forEach(el => { if (el.classList.contains('leaving')) return; el.classList.add('leaving'); setTimeout(() => el.remove(), 320); });
    _st(msg, icon);
  };
})();

/* ---------- tampilan koin di tempat lain ---------- */
(function () {
  const _rl = renderLocRail;
  renderLocRail = function () { _rl(); document.querySelectorAll('#locRail .loc-btn.locked small').forEach(s => { s.textContent = s.textContent.replace(/(\d+)\s*koin/, (m, n) => fmtCoin(+n) + ' koin'); }); };
  renderLocRail();
  const _rw = rewardHTML;   // hadiah misi
  rewardHTML = function (rw) {
    let h = '';
    if (rw.c) h += `<span class="rw">${ic('coin', 13)}${fmtCoin(rw.c)}</span>`;
    if (rw.d) h += `<span class="rw">${ic('gem', 13)}${rw.d}</span>`;
    if (rw.e) h += `<span class="rw">${ic('flask', 13)}${rw.e}</span>`;
    if (rw.seed) h += `<span class="rw seed" style="--gc:${GRADES.misi.color}">${ic('seedling', 13)}Benih ${getCrop(rw.seed).name}</span>`;
    return h;
  };
  const _rm = renderMissions;
  renderMissions = function () {
    _rm();
    document.querySelectorAll('#missionBody .mis-row').forEach(r => {
      const d = r.querySelector('small'), sp = r.querySelector('.mis-bar span');
      if (d && sp && /koin/i.test(d.textContent)) {
        sp.textContent = sp.textContent.replace(/[\d.]+/g, n => fmtCoin(unDot(n)));
        d.textContent = d.textContent.replace(/([\d.]+)(\s*koin)/i, (m, n, u) => fmtCoin(unDot(n)) + u);
      }
    });
  };
  const _dc = dogCost;   // biaya upgrade Bobi
  dogCost = function (d, l) { const c = _dc(d, l); c.c = coinObj(c.c); return c; };
})();

/* ---------- stok benih ---------- */
(function () {
  let raw = null; try { raw = JSON.parse(Simpan.getItem(EXT_KEY) || 'null'); } catch (_) {}
  const e = state.ext; e.seeds = {}; e.seedGift = {};
  if (raw && raw.seeds && typeof raw.seeds === 'object') Object.keys(raw.seeds).forEach(k => { const v = raw.seeds[k]; if (typeof v === 'number' && v >= 0) e.seeds[k] = Math.min(999, Math.floor(v)); });
  else CROPS.filter(c => !c.secret).forEach(c => { e.seeds[c.id] = 10; });                 // bekal awal benih dasar
  if (raw && raw.seedGift && typeof raw.seedGift === 'object') e.seedGift = raw.seedGift;
})();
const seedCount = id => state.ext.seeds[id] || 0;
function grantSecretSeeds() {   // benih khusus yang baru terbuka: bekal 3 benih
  let ch = false;
  state.secrets.forEach(id => { if (!state.ext.seedGift[id] && CROPS.some(c => c.id === id)) { state.ext.seedGift[id] = 1; state.ext.seeds[id] = seedCount(id) + 3; ch = true; } });
  if (ch) { saveExt(); updateSeedLabel(); }
}
function updateSeedLabel() {
  const b = $('btnSeed'), sm = b && b.querySelector('small'); if (!sm) return;
  const n = seedCount(state.selectedCrop), t = 'Benih ×' + n; if (sm.textContent !== t) sm.textContent = t;
  b.classList.toggle('empty', n <= 0);
}
const SEED_DIA = { rahasia: 4, legend: 12, mythic: 30, dewa: 75 };      // harga per benih (berlian)
const seedCoinPrice = c => Math.max(5, Math.round(c.coin * 0.28));       // harga per benih (koin)
const SEED_DROP = { base: 0.75, misi: 0.65, rahasia: 0.55, legend: 0.45, mythic: 0.35, dewa: 0.25 };
let lastNoSeed = 0;
(function () {
  const _pa = plantAt;
  plantAt = function (i, p, sp) {
    const c = getCrop(state.selectedCrop);
    if (isCropOpen(c) && seedCount(c.id) <= 0) {
      const now = performance.now();
      if (now - lastNoSeed > 1200) { lastNoSeed = now; showToast(`Benih ${c.name} habis! Beli di Shop`); const sb = $('btnShop'); if (sb) { sb.classList.remove('pulse'); void sb.offsetWidth; sb.classList.add('pulse'); } }
      return;
    }
    const had = p.cropId; _pa(i, p, sp);
    if (!had && p.cropId) { state.ext.seeds[p.cropId] = Math.max(0, seedCount(p.cropId) - 1); saveExt(); updateSeedLabel(); }
  };
  const _hp = harvestPlot;
  harvestPlot = function (p, idx) {
    const cid = p.cropId, mid = p.mutation, sz = p.sizeTier || 0; _hp(p, idx);
    if (!cid) return;
    const g = gradeOf(getCrop(cid)) || 'base';
    if (Math.random() < Math.min(0.95, (SEED_DROP[g] || 0.3) + (mid ? 0.08 : 0) + sz * 0.07)) {
      const n = Math.random() < 0.25 ? 2 : 1; state.ext.seeds[cid] = Math.min(999, seedCount(cid) + n); bump('seedDrops', n);
      if (idx != null) { const sp = plotPos(idx, getLoc().plots); burst(new T.Vector3(sp.x, 1.1, sp.z), '#8fe06a', 7, 2.4, 1, 7); }
      saveExt(); updateSeedLabel();
    }
  };
  const _uh = updateHud;
  updateHud = function () { _uh(); const e = $('coinTxt'), v = fmtCoin(state.coins); if (e && e.textContent !== v) e.textContent = v; updateSeedLabel(); };
  const _rs = renderSeedGrid;
  renderSeedGrid = function () {
    _rs();
    document.querySelectorAll('#seedGrid .seed-card[data-id]').forEach(card => {
      const c = getCrop(card.dataset.id), sm = card.querySelector('small.mono');
      if (sm) sm.textContent = sm.textContent.replace(/\+(\d+)/, (m, n) => '+' + fmtCoin(+n));
      if (isCropOpen(c)) { const n = seedCount(c.id), em = document.createElement('em'); em.className = 'stk' + (n ? '' : ' zero'); em.textContent = '×' + n; card.appendChild(em); }
    });
  };
})();

/* ---------- Shop ---------- */
let shopTab = 'koin', shopSig = '';
function setShopTab(t) {
  if (t === shopTab) return;
  shopTab = t; renderShop();
  const p = document.querySelector('#shopBody .tabs .pil');   // pil meluncur dari sisi sebelumnya
  if (p && p.animate) p.animate([{ transform: `translateX(${t === 'koin' ? 100 : 0}%)` }, { transform: `translateX(${t === 'koin' ? 0 : 100}%)` }], { duration: 260, easing: 'cubic-bezier(.3,1.3,.5,1)' });
}
/* geser kiri/kanan di dalam Shop untuk pindah tab */
(function () {
  const b = document.getElementById('shopBody'); if (!b) return; let x = 0, y = 0;
  b.addEventListener('touchstart', e => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  b.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8) setShopTab(dx < 0 ? 'berlian' : 'koin'); }, { passive: true });
})();
function shopItems() { return CROPS.filter(c => shopTab === 'koin' ? (!c.secret || c.grade === 'misi') : (c.secret && c.grade !== 'misi')); }
function renderShop() {
  const body = $('shopBody'); if (!body) return;
  let h = `<div class="sumbar"><span>${ic('coin', 16)} Koin <b>${fmtCoin(state.coins)}</b></span><span>${ic('gem', 16)} Berlian <b>${state.diamonds}</b></span></div>` +
    `<div class="tabs" data-on="${shopTab}"><i class="pil"></i><button class="tab${shopTab === 'koin' ? ' on' : ''}" onclick="setShopTab('koin')">${ic('coin', 20)} Benih Koin</button><button class="tab${shopTab === 'berlian' ? ' on' : ''}" onclick="setShopTab('berlian')">${ic('gem', 20)} Benih Premium</button></div>` +
    `<p class="note">${shopTab === 'koin' ? 'Benih terpakai tiap kali menanam. Saat panen ada peluang acak benihnya kembali; kalau kurang, beli di sini.' : 'Benih langka hanya bisa dibeli dengan berlian. Membeli benih yang belum ditemukan langsung membukanya.'}</p><div class="shop-grid">`;
  shopItems().forEach(c => {
    const g = gradeOf(c), gr = g ? GRADES[g] : null, open = isCropOpen(c), n = seedCount(c.id), dia = shopTab === 'berlian', price = dia ? SEED_DIA[g] : seedCoinPrice(c);
    const lockedMisi = c.grade === 'misi' && !open, m = lockedMisi ? missionForSeed(c.id) : null;
    const packs = dia ? [1, 5] : [1, 5, 10];
    h += `<div class="shop-card${gr ? ' g-' + g : ''}${lockedMisi ? ' lockedm' : ''}" style="--gc:${gr ? gr.color : '#c9bfa8'}">` +
      (gr ? `<em class="tag" style="background:${gr.color};color:${g === 'dewa' ? '#6b4a00' : '#fff'}">${gr.name}</em>` : '') +
      thumbHTML({ crop: c.id, mut: null, sz: 0 }, 'plant', 'seed' + (lockedMisi ? ' silhouette' : '')) +
      `<b>${lockedMisi ? 'Benih Misi' : c.name}</b><small class="mono">${lockedMisi ? (m ? 'misi: ' + m.name : 'hadiah misi') : `${fmtT(c.dur)} • +${fmtCoin(c.coin)} • punya ×${n}`}</small>` +
      `<div class="shop-buy">${lockedMisi ? '' : packs.map(k => { const cost = price * k, ok = dia ? state.diamonds >= cost : state.coins >= cost;
        return `<button class="btn mini ${dia ? 'btn-primary' : 'btn-amber'}" ${ok ? '' : 'disabled'} onclick="buySeed('${c.id}',${k})">${ic(dia ? 'gem' : 'coin', 13)}${dia ? cost : fmtCoin(cost)} <small>×${k}</small></button>`; }).join('')}</div>` +
      (!open && dia ? '<small class="shop-note">Belum ditemukan: beli untuk membuka</small>' : '') + '</div>';
  });
  body.innerHTML = h + '</div>'; hydrate(body);
}
function buySeed(id, k) {
  ensureAudio(); const c = getCrop(id), g = gradeOf(c), dia = g && g !== 'misi';
  if (!dia && !isCropOpen(c)) return showToast('Selesaikan misinya dulu untuk membuka benih ini');
  const cost = (dia ? SEED_DIA[g] : seedCoinPrice(c)) * k;
  if (dia) { if (state.diamonds < cost) return showToast('Berlian belum cukup untuk membeli benih ini'); state.diamonds -= cost; }
  else { if (state.coins < cost) return showToast('Koin belum cukup untuk membeli benih ini'); state.coins -= cost; }
  const fresh = c.secret && !state.secrets.includes(id);
  if (fresh) { state.ext.seedGift[id] = 1; state.secrets.push(id); state.seen['s_' + id] = 1; }
  state.ext.seeds[id] = Math.min(999, seedCount(id) + k); bump('seedBought', k);
  if (fresh) showBanner(`Benih ${GRADES[g].name}: ${c.name}!`, 'TERBUKA DI SHOP', GRADES[g].color, GRADES[g].icon); else showToast(`Membeli ${k} benih ${c.name}`);
  sfxCoin(); save(); saveExt(); updateHud(); shopSig = ''; renderShop();
}
(function buildShopUI() {
  const dock = document.querySelector('.dock'), sep = dock.querySelector('.sep');
  const btn = document.createElement('button'); btn.className = 'dbtn'; btn.id = 'btnShop';
  btn.innerHTML = `<span class="ic">${ic('basket', 26)}</span><span>Shop</span>`; dock.insertBefore(btn, sep);
  const m = document.createElement('div'); m.className = 'modal-backdrop'; m.id = 'shopModal';
  m.innerHTML = `<div class="modal wide"><div class="mh"><h3 class="display">${ic('basket', 24)}Shop Benih</h3><button class="x" onclick="closeModal('shopModal')" aria-label="Tutup">${ic('close', 14)}</button></div><div id="shopBody"></div></div>`;
  document.body.appendChild(m); m.addEventListener('pointerdown', e => { if (e.target === m) closeModal('shopModal'); });
  const open = () => { shopSig = ''; renderShop(); openModal('shopModal'); };
  btn.onclick = open;
  const mh = $('seedModal').querySelector('.mh'), sb = document.createElement('button');   // pintasan Shop di menu benih
  sb.className = 'btn mini btn-amber'; sb.style.cssText = 'margin-left:auto;margin-right:8px'; sb.innerHTML = `${ic('coin', 14)}Shop`;
  sb.onclick = () => { closeModal('seedModal'); open(); }; mh.insertBefore(sb, mh.querySelector('.x'));
})();
setInterval(function () {
  try {
    if (document.body.classList.contains('bp-main')) return;
    grantSecretSeeds();
    if ($('shopModal').classList.contains('open')) { const sig = Math.floor(state.coins) + '|' + state.diamonds + '|' + JSON.stringify(state.ext.seeds) + shopTab; if (sig !== shopSig) { shopSig = sig; renderShop(); } }
  } catch (_) {}
}, 600);
grantSecretSeeds(); updateHud();
