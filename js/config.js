const T = THREE;
const STORAGE_KEY = 'lutio_rust_save_v1';
const LOCATIONS = [
  { id: 'utama', name: 'Utama', sub: '12 Petak', unlockCost: 0, speedMult: 1, coinMult: 1, plots: 12, tint: '#ffffff' },
  { id: 'kilat', name: 'Kilat', sub: 'Grinding', unlockCost: 220, speedMult: 3.0, coinMult: 1.45, plots: 12, tint: '#f2e3b0' },
  { id: 'kaca', name: 'Kaca', sub: 'Mutasi', unlockCost: 1400, speedMult: 1.3, coinMult: 1.25, plots: 8, tint: '#c9f0d3' },
  { id: 'bukit', name: 'Bukit', sub: 'Buah', unlockCost: 4800, speedMult: 1.2, coinMult: 1.8, plots: 12, tint: '#d6f5a8' }
];
/* kg = berat dasar (kg), cname = nama warna normal, secret = tanaman rahasia (ditemukan lewat RNG saat panen) */
const CROPS = [
  { id: 'sawi', name: 'Sawi Putih', dur: 12, coin: 22, exp: 8, color: '#8ac964', cname: 'Hijau pucat', kg: 0.7 },
  { id: 'lobak', name: 'Lobak', dur: 16, coin: 32, exp: 11, color: '#e65b73', cname: 'Merah & putih', kg: 0.35 },
  { id: 'terong', name: 'Terong', dur: 20, coin: 44, exp: 14, color: '#7b49b5', cname: 'Ungu tua', kg: 0.45 },
  { id: 'wortel', name: 'Wortel', dur: 26, coin: 62, exp: 18, color: '#f08232', cname: 'Oranye', kg: 0.3 },
  { id: 'tomat', name: 'Tomat', dur: 34, coin: 90, exp: 24, color: '#e04238', cname: 'Merah', kg: 0.22 },
  { id: 'jagung', name: 'Jagung', dur: 45, coin: 135, exp: 32, color: '#f1c232', cname: 'Kuning', kg: 0.5 },
  { id: 'labu', name: 'Labu Raja', dur: 60, coin: 210, exp: 45, color: '#e67c22', cname: 'Oranye tua', kg: 4.2 },
  { id: 'semangka', name: 'Semangka Bulan', dur: 75, coin: 330, exp: 60, color: '#3f9a4a', cname: 'Hijau belang', kg: 6.5, secret: true },
  { id: 'nanas', name: 'Nanas Surya', dur: 90, coin: 480, exp: 80, color: '#e8b52e', cname: 'Kuning keemasan', kg: 1.6, secret: true },
  /* ===== UPDATE: benih bertingkat. grade: misi (hadiah misi) | rahasia | legend | mythic | dewa. Semua secret:true agar terkunci sampai ditemukan ===== */
  { id: 'stroberi', name: 'Stroberi Manis', dur: 40, coin: 150, exp: 30, color: '#e2335a', cname: 'Merah muda cerah', kg: 0.06, secret: true, grade: 'misi' },
  { id: 'mentari', name: 'Bunga Mentari', dur: 55, coin: 220, exp: 42, color: '#f5c518', cname: 'Kuning cerah', kg: 0.35, secret: true, grade: 'misi' },
  { id: 'cabai', name: 'Cabai Api', dur: 48, coin: 190, exp: 36, color: '#d92b1f', cname: 'Merah menyala', kg: 0.04, secret: true, grade: 'misi' },
  { id: 'brokoli', name: 'Brokoli Zamrud', dur: 70, coin: 420, exp: 70, color: '#3f8f3a', cname: 'Hijau zamrud', kg: 0.6, secret: true, grade: 'rahasia' },
  { id: 'anggur', name: 'Anggur Senja', dur: 80, coin: 520, exp: 85, color: '#6a2c8f', cname: 'Ungu senja', kg: 0.5, secret: true, grade: 'rahasia' },
  { id: 'durian', name: 'Durian Raja', dur: 110, coin: 900, exp: 130, color: '#b3b73c', cname: 'Hijau kekuningan', kg: 2.2, secret: true, grade: 'legend' },
  { id: 'melon', name: 'Melon Jingga', dur: 100, coin: 820, exp: 120, color: '#d9a441', cname: 'Jingga bersulur', kg: 1.8, secret: true, grade: 'legend' },
  { id: 'naga', name: 'Buah Naga Api', dur: 130, coin: 1700, exp: 200, color: '#e0227a', cname: 'Magenta bersisik hijau', kg: 0.7, secret: true, grade: 'mythic' },
  { id: 'delima', name: 'Delima Surya', dur: 140, coin: 1900, exp: 220, color: '#c1121f', cname: 'Merah delima', kg: 0.4, secret: true, grade: 'mythic' },
  { id: 'persik', name: 'Persik Dewa', dur: 170, coin: 4200, exp: 450, color: '#ff9ab0', cname: 'Merah muda keemasan', kg: 0.3, secret: true, grade: 'dewa' },
  { id: 'lotus', name: 'Teratai Langit', dur: 200, coin: 6000, exp: 600, color: '#ff8fc8', cname: 'Putih bersemu merah muda', kg: 0.2, secret: true, grade: 'dewa' }
];
/* tier 1 (paling umum) → 7 (paling langka). w = bobot RNG dasar. Bukan 0: semua tier tetap bisa muncul. */
const MUTATIONS = [
  { id: 'perak', name: 'Perak', tier: 1, w: 100, mult: 2, color: '#d5dde4', cname: 'Perak mengilap', fx: 'glint' },
  { id: 'besi', name: 'Besi Berkilau', tier: 2, w: 55, mult: 3, color: '#8fa3b5', cname: 'Biru baja berkilau', fx: 'glint' },
  { id: 'emas', name: 'Emas', tier: 3, w: 30, mult: 5, color: '#f5be3d', cname: 'Emas', fx: 'rise' },
  { id: 'neon', name: 'Neon', tier: 4, w: 15, mult: 8, color: '#39ffa0', cname: 'Hijau neon menyala', fx: 'pulse' },
  { id: 'berlian', name: 'Berlian Kristal', tier: 5, w: 6.5, mult: 14, color: '#aef0ff', cname: 'Biru kristal bening', fx: 'sparkle' },
  { id: 'blood', name: 'Blood', tier: 6, w: 2.5, mult: 24, color: '#c1081f', cname: 'Merah darah', fx: 'drip' },
  { id: 'prisma', name: 'Prismatik', tier: 7, w: 1, mult: 50, color: '#ff6bd6', cname: 'Berubah-ubah (pelangi)', fx: 'orbit', anim: true },
  /* UPDATE: mutasi tertinggi. Rupanya berganti-ganti mengikuti semua mutasi di atas (lihat crops2.js) */
  { id: 'prismatic', name: 'Prismatic', tier: 8, w: 0.4, mult: 80, color: '#9b8cff', cname: 'Berganti rupa semua mutasi', fx: 'orbit', anim: true }
];
const SIZES = [
  { id: 0, name: 'Normal', kg: 1, coin: 1, vis: 1, color: null },
  { id: 1, name: 'Besar', kg: 1.8, coin: 1.45, vis: 1.34, color: '#7dffb0' },
  { id: 2, name: 'Raksasa', kg: 3.2, coin: 2.2, vis: 1.62, color: '#ffd24a' }
];
const SIZE_VIS = SIZES.map(s => s.vis);
const BAG_MAX = 150;
const OLD_MUT = { emas: 'emas', safir: 'perak', zamrud: 'besi', rubi: 'blood', petir: 'neon' };

const state = {
  coins: 250, diamonds: 2, essence: 5, level: 1, exp: 0,
  locId: 'utama', selectedCrop: 'terong',
  unlockedLocs: ['utama'], plotsByLoc: {},
  dog: { x: 6.6, z: -1.6, heading: 2.6, patrol: 0, awake: 0, phase: 0, jump: 0 },
  pests: [], bag: [], nextItem: 1, display: [null, null, null, null], bgmOn: true,
  secrets: [], seen: {},
  weather: 'Cerah', weatherTimer: 40,
  dayT: 0.42, toast: null
};
LOCATIONS.forEach(l => {
  state.plotsByLoc[l.id] = Array.from({ length: l.plots }, (_, i) => ({
    unlocked: i < 4, cropId: null, growth: 0, watered: false, mutation: null, sizeTier: 0
  }));
});
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({
    v: 2, coins: state.coins, diamonds: state.diamonds, essence: state.essence,
    level: state.level, exp: state.exp, selectedCrop: state.selectedCrop,
    unlockedLocs: state.unlockedLocs, plotsByLoc: state.plotsByLoc, bag: state.bag, nextItem: state.nextItem,
    display: state.display, secrets: state.secrets, seen: state.seen, dayT: state.dayT
  })); } catch (_) {}
}
function migrateBag(old) {
  // simpan lama: { "Terong Emas Besar": 3 } → daftar item individual
  const out = []; let id = 1;
  Object.entries(old || {}).forEach(([k, n]) => {
    const crop = CROPS.find(c => k.startsWith(c.name)); if (!crop) return;
    const mo = Object.entries({ Emas: 'emas', Safir: 'perak', Zamrud: 'besi', Rubi: 'blood', Petir: 'neon' }).find(([nm]) => k.includes(' ' + nm));
    const sz = k.includes('Raksasa') ? 2 : k.includes('Besar') ? 1 : 0;
    for (let i = 0; i < Math.min(n, 30); i++) out.push({ id: id++, crop: crop.id, mut: mo ? mo[1] : null, sz, kg: +(crop.kg * SIZES[sz].kg * (0.85 + Math.random() * 0.3)).toFixed(2) });
  });
  return { list: out, next: id };
}
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY); if (!raw) return;
    const d = JSON.parse(raw);
    if (typeof d.coins === 'number') state.coins = d.coins;
    if (typeof d.diamonds === 'number') state.diamonds = d.diamonds;
    if (typeof d.essence === 'number') state.essence = d.essence;
    if (typeof d.level === 'number') state.level = d.level;
    if (typeof d.exp === 'number') state.exp = d.exp;
    if (d.selectedCrop && CROPS.some(c => c.id === d.selectedCrop)) state.selectedCrop = d.selectedCrop;
    if (Array.isArray(d.unlockedLocs)) state.unlockedLocs = d.unlockedLocs;
    if (d.plotsByLoc) Object.keys(d.plotsByLoc).forEach(k => { if (state.plotsByLoc[k]) state.plotsByLoc[k] = d.plotsByLoc[k]; });
    LOCATIONS.forEach(l => state.plotsByLoc[l.id].forEach(p => { if (p.mutation && !MUTATIONS.some(m => m.id === p.mutation)) p.mutation = OLD_MUT[p.mutation] || null; if (typeof p.sizeTier !== 'number') p.sizeTier = 0; }));
    if (Array.isArray(d.bag)) { state.bag = d.bag.filter(it => it && CROPS.some(c => c.id === it.crop)); state.nextItem = d.nextItem || (state.bag.reduce((a, b) => Math.max(a, b.id), 0) + 1); }
    else if (d.bag && typeof d.bag === 'object') { const m = migrateBag(d.bag); state.bag = m.list; state.nextItem = m.next; }
    if (Array.isArray(d.display) && d.display.length === 4 && d.v === 2) state.display = d.display;
    if (Array.isArray(d.secrets)) state.secrets = d.secrets.filter(id => CROPS.some(c => c.id === id && c.secret));
    if (d.seen && typeof d.seen === 'object') state.seen = d.seen;
    if (typeof d.dayT === 'number') state.dayT = d.dayT;
  } catch (_) {}
}
load();

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const getCrop = id => CROPS.find(c => c.id === id) || CROPS[0];
const getMut = id => MUTATIONS.find(m => m.id === id) || null;
const getLoc = () => LOCATIONS.find(l => l.id === state.locId) || LOCATIONS[0];
const isCropOpen = c => !c.secret || state.secrets.includes(c.id);

/* ---------- item tas ---------- */
const itemOf = id => state.bag.find(it => it.id === id) || null;
function itemName(it) {
  const m = getMut(it.mut);
  return `${getCrop(it.crop).name}${m ? ' ' + m.name : ''}${it.sz ? ' ' + SIZES[it.sz].name : ''}`;
}
function itemKind(it) { return it.mut ? (it.sz ? 'Mutasi Besar' : 'Mutasi') : (it.sz ? 'Besar' : 'Normal'); }
function itemRank(it) { const m = getMut(it.mut); return (m ? m.tier * 10 : 0) + it.sz * 3 + (it.kg || 0) * 0.01; }
function itemLuck(it) { if (!it) return 0; const m = getMut(it.mut); return 0.05 + it.sz * 0.12 + (m ? m.tier * 0.13 : 0) + (m && it.sz ? 0.1 : 0); }
function itemBuff(it) { if (!it) return 0; const m = getMut(it.mut); return 0.02 + (m ? m.mult * 0.01 : 0) + it.sz * 0.03; }
/* luck total dari 4 pilar: makin tinggi tier barang yang dipajang, makin besar peluang tier tinggi */
function pillarLuck() { return state.display.reduce((a, id) => a + itemLuck(id != null ? itemOf(id) : null), 0); }
function stageBuff() { return state.display.reduce((a, id) => a + itemBuff(id != null ? itemOf(id) : null), 0); }

/* ---------- RNG mutasi / ukuran / rahasia ---------- */
function mutChance(locId, weather, L) {
  const mm = (locId === 'kaca' ? 1.6 : 1) * (weather === 'Badai Petir' ? 1.8 : 1);
  return clamp(0.10 * mm * (1 + L * 0.22), 0, 0.7);
}
function tierWeights(L) { return MUTATIONS.map(m => m.w * (1 + L * 0.32 * (m.tier - 1))); }
/* peluang akhir tiap mutasi per tanaman (untuk ditampilkan) */
function mutOdds(locId, weather, L) {
  const pm = mutChance(locId, weather, L), ws = tierWeights(L), tot = ws.reduce((a, b) => a + b, 0);
  return MUTATIONS.map((m, i) => ({ m, p: pm * ws[i] / tot }));
}
function rollMutation(locId, weather, L) {
  if (Math.random() >= mutChance(locId, weather, L)) return null;
  const ws = tierWeights(L), tot = ws.reduce((a, b) => a + b, 0); let r = Math.random() * tot;
  for (let i = 0; i < ws.length; i++) { r -= ws[i]; if (r <= 0) return MUTATIONS[i].id; }
  return MUTATIONS[0].id;
}
function rollSize(L) {
  const r = Math.random();
  return r < 0.04 * (1 + L * 0.18) ? 2 : r < 0.04 * (1 + L * 0.18) + 0.16 * (1 + L * 0.15) ? 1 : 0;
}
function rollSecret(L) {
  const left = CROPS.filter(c => c.secret && !state.secrets.includes(c.id));
  if (!left.length || Math.random() >= 0.015 * (1 + L * 0.25)) return null;
  return left[Math.floor(Math.random() * left.length)].id;
}
function makeItem(crop, mut, sz) {
  const kg = crop.kg * SIZES[sz].kg * (mut ? 1 + mut.tier * 0.04 : 1) * rand(0.82, 1.22);
  return { id: state.nextItem++, crop: crop.id, mut: mut ? mut.id : null, sz, kg: +kg.toFixed(2) };
}
