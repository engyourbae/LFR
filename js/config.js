const T = THREE;
const mutIdx = id => MUTATIONS.findIndex(m => m.id === id);   // -1 = tanpa mutasi
const STORAGE_KEY = 'lutio_rust_save_v1';
const LOCATIONS = [
  { id: 'utama', name: 'Utama', sub: '12 Petak', unlockCost: 0, speedMult: 1, coinMult: 1, plots: 12, tint: '#ffffff' },
  { id: 'kilat', name: 'Kilat', sub: 'Grinding', unlockCost: 220, speedMult: 6, coinMult: 1.45, plots: 12, tint: '#f2e3b0' },
  { id: 'kaca', name: 'Kaca', sub: 'Mutasi', unlockCost: 1400, speedMult: 1.3, coinMult: 1.25, plots: 8, tint: '#c9f0d3' },
  { id: 'bukit', name: 'Bukit', sub: 'Buah', unlockCost: 4800, speedMult: 1.2, coinMult: 1.8, plots: 12, tint: '#d6f5a8' }
];
/* kg = berat dasar (kg), cname = nama warna normal, secret = tanaman rahasia (ditemukan lewat RNG saat panen) */
const DUR_LAMA = {sawi:12,lobak:16,terong:20,wortel:26,tomat:34,jagung:45,labu:60,semangka:75,nanas:90,stroberi:40,mentari:55,cabai:48,brokoli:70,anggur:80,durian:110,melon:100,naga:130,delima:140,persik:170,lotus:200};
const lamaAir = c => clamp(c.dur / 4, 60, 21600);   // air bertahan 1 menit sampai 6 jam
const fmtT = d => { d = Math.ceil(d); return d >= 86400 ? +(d / 86400).toFixed(1) + ' hari' : d >= 3600 ? +(d / 3600).toFixed(1) + ' jam' : d >= 60 ? Math.ceil(d / 60) + ' mnt' : d + ' dtk'; };
const CROPS = [
  { id: 'sawi', name: 'Sawi Putih', dur: 60, coin: 40, exp: 10, color: '#8ac964', cname: 'Hijau pucat', kg: 0.7 },
  { id: 'lobak', name: 'Lobak', dur: 120, coin: 75, exp: 16, color: '#e65b73', cname: 'Merah & putih', kg: 0.35 },
  { id: 'terong', name: 'Terong', dur: 180, coin: 110, exp: 22, color: '#7b49b5', cname: 'Ungu tua', kg: 0.45 },
  { id: 'wortel', name: 'Wortel', dur: 300, coin: 180, exp: 31, color: '#f08232', cname: 'Oranye', kg: 0.3 },
  { id: 'tomat', name: 'Tomat', dur: 600, coin: 340, exp: 50, color: '#e04238', cname: 'Merah', kg: 0.22 },
  { id: 'jagung', name: 'Jagung', dur: 1200, coin: 650, exp: 81, color: '#f1c232', cname: 'Kuning', kg: 0.5 },
  { id: 'labu', name: 'Labu Raja', dur: 2700, coin: 1380, exp: 144, color: '#e67c22', cname: 'Oranye tua', kg: 4.2 },
  { id: 'semangka', name: 'Semangka Bulan', dur: 3600, coin: 1800, exp: 176, color: '#3f9a4a', cname: 'Hijau belang', kg: 6.5, secret: true },
  { id: 'nanas', name: 'Nanas Surya', dur: 7200, coin: 3435, exp: 285, color: '#e8b52e', cname: 'Kuning keemasan', kg: 1.6, secret: true },
  /* ===== UPDATE: benih bertingkat. grade: misi (hadiah misi) | rahasia | legend | mythic | dewa. Semua secret:true agar terkunci sampai ditemukan ===== */
  { id: 'stroberi', name: 'Stroberi Manis', dur: 1800, coin: 945, exp: 108, color: '#e2335a', cname: 'Merah muda cerah', kg: 0.06, secret: true, grade: 'misi' },
  { id: 'mentari', name: 'Bunga Mentari', dur: 3600, coin: 1800, exp: 176, color: '#f5c518', cname: 'Kuning cerah', kg: 0.35, secret: true, grade: 'misi' },
  { id: 'cabai', name: 'Cabai Api', dur: 2700, coin: 1380, exp: 144, color: '#d92b1f', cname: 'Merah menyala', kg: 0.04, secret: true, grade: 'misi' },
  { id: 'brokoli', name: 'Brokoli Zamrud', dur: 10800, coin: 5005, exp: 379, color: '#3f8f3a', cname: 'Hijau zamrud', kg: 0.6, secret: true, grade: 'rahasia' },
  { id: 'anggur', name: 'Anggur Senja', dur: 14400, coin: 6540, exp: 464, color: '#6a2c8f', cname: 'Ungu senja', kg: 0.5, secret: true, grade: 'rahasia' },
  { id: 'durian', name: 'Durian Raja', dur: 28800, coin: 12465, exp: 753, color: '#b3b73c', cname: 'Hijau kekuningan', kg: 2.2, secret: true, grade: 'legend' },
  { id: 'melon', name: 'Melon Jingga', dur: 21600, coin: 9535, exp: 616, color: '#d9a441', cname: 'Jingga bersulur', kg: 1.8, secret: true, grade: 'legend' },
  { id: 'naga', name: 'Buah Naga Api', dur: 43200, coin: 18170, exp: 1000, color: '#e0227a', cname: 'Magenta bersisik hijau', kg: 0.7, secret: true, grade: 'mythic' },
  { id: 'delima', name: 'Delima Surya', dur: 64800, coin: 26495, exp: 1329, color: '#c1121f', cname: 'Merah delima', kg: 0.4, secret: true, grade: 'mythic' },
  { id: 'persik', name: 'Persik Dewa', dur: 86400, coin: 34620, exp: 1625, color: '#ff9ab0', cname: 'Merah muda keemasan', kg: 0.3, secret: true, grade: 'dewa' },
  { id: 'lotus', name: 'Teratai Langit', dur: 172800, coin: 65960, exp: 2640, color: '#ff8fc8', cname: 'Putih bersemu merah muda', kg: 0.2, secret: true, grade: 'dewa' },
  /* tanaman tambahan: wajib di sini (sebelum load), kalau tidak isi tasnya hilang saat dimuat ulang */
  { id: 'kangkung', name: 'Kangkung Embun', dur: 90, coin: 60, exp: 13, color: '#4f9a3f', cname: 'Hijau segar', kg: 0.2 },
  { id: 'bawang', name: 'Bawang Ungu', dur: 480, coin: 275, exp: 43, color: '#9a4a8c', cname: 'Ungu', kg: 0.15 },
  { id: 'pepaya', name: 'Pepaya Manis', dur: 1500, coin: 800, exp: 95, color: '#f08a2c', cname: 'Jingga', kg: 1.5 },
  { id: 'rambutan', name: 'Rambutan Merah', dur: 5400, coin: 2625, exp: 233, color: '#d8283a', cname: 'Merah berambut', kg: 0.05, secret: true, grade: 'rahasia' },
  { id: 'nangka', name: 'Nangka Emas', dur: 18000, coin: 8050, exp: 542, color: '#b9b43a', cname: 'Hijau keemasan', kg: 9, secret: true, grade: 'rahasia' },
  { id: 'manggis', name: 'Manggis Ratu', dur: 25200, coin: 11005, exp: 686, color: '#5a1f52', cname: 'Ungu tua', kg: 0.12, secret: true, grade: 'legend' },
  { id: 'salak', name: 'Salak Sisik Naga', dur: 50400, coin: 20970, exp: 1114, color: '#7a4a24', cname: 'Cokelat bersisik', kg: 0.1, secret: true, grade: 'mythic' },
  { id: 'sawit', name: 'Sawit Sultan', dur: 86400, coin: 48470, exp: 1625, color: '#e8641e', cname: 'Merah jingga', kg: 25, secret: true, grade: 'dewa' },
  { id: 'kelapa', name: 'Kelapa Dewata', dur: 129600, coin: 70670, exp: 2158, color: '#c9b23a', cname: 'Kuning gading', kg: 2, secret: true, grade: 'dewa' },
  { id: 'kakao', name: 'Kakao Nusantara', dur: 18000, coin: 8030, exp: 545, color: '#b5502a', cname: 'Merah bata', kg: 0.5, secret: true, grade: 'rahasia' },
  { id: 'pisang', name: 'Pisang Raja', dur: 36000, coin: 15400, exp: 880, color: '#f2c92e', cname: 'Kuning emas', kg: 12, secret: true, grade: 'legend' },
  { id: 'mangga', name: 'Mangga Harum Manis', dur: 64800, coin: 27800, exp: 1330, color: '#f0a51e', cname: 'Jingga ranum', kg: 0.45, secret: true, grade: 'mythic' },
  { id: 'kurma', name: 'Kurma Ajwa', dur: 108000, coin: 59500, exp: 1900, color: '#b8641c', cname: 'Cokelat madu', kg: 7, secret: true, grade: 'dewa' }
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
const BAG_MAX = 200;   // slot tas; item langka (lihat bebasSlot) tidak dihitung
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
let petakSimpan = {};   // petak semua map dari simpanan, termasuk map yang belum terdaftar
function save() {
  try { Simpan.setItem(STORAGE_KEY, JSON.stringify({
    v: 2, coins: state.coins, diamonds: state.diamonds, essence: state.essence,
    level: state.level, exp: state.exp, selectedCrop: state.selectedCrop,
    unlockedLocs: state.unlockedLocs, plotsByLoc: Object.assign({}, petakSimpan, state.plotsByLoc), bag: state.bag, nextItem: state.nextItem,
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
    const raw = Simpan.getItem(STORAGE_KEY); if (!raw) return;
    const d = JSON.parse(raw);
    if (typeof d.coins === 'number') state.coins = d.coins;
    if (typeof d.diamonds === 'number') state.diamonds = d.diamonds;
    if (typeof d.essence === 'number') state.essence = d.essence;
    if (typeof d.level === 'number') state.level = d.level;
    if (typeof d.exp === 'number') state.exp = d.exp;
    if (d.selectedCrop && CROPS.some(c => c.id === d.selectedCrop)) state.selectedCrop = d.selectedCrop;
    if (Array.isArray(d.unlockedLocs)) state.unlockedLocs = d.unlockedLocs;
    petakSimpan = d.plotsByLoc || {};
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
function itemRank(it) { return LutioCore.core_item_rank(mutIdx(it.mut), it.sz, it.kg || 0); }
function itemLuck(it) { return it ? LutioCore.core_item_luck(mutIdx(it.mut), it.sz) : 0; }
function itemBuff(it) { return it ? LutioCore.core_item_buff(mutIdx(it.mut), it.sz) : 0; }
/* luck total dari 4 pilar: makin tinggi tier barang yang dipajang, makin besar peluang tier tinggi */
function pillarLuck() { return state.display.reduce((a, id) => a + itemLuck(id != null ? itemOf(id) : null), 0); }
function stageBuff() { return state.display.reduce((a, id) => a + itemBuff(id != null ? itemOf(id) : null), 0); }

/* ---------- slot tas ----------
   Bebas slot (dan tidak pernah dikeluarkan otomatis): mutasi Neon sampai Prismatic (tier 4-8),
   serta semua hasil tanaman Rahasia, Legend, Mythic, dan Dewa. Aturannya dihitung di Rust. */
const gradeKode = c => !c.secret ? 0 : c.grade === 'misi' ? 1 : 2;
function bebasSlot(it) { const m = getMut(it.mut); return !!LutioCore.core_tas_kebal(m ? m.tier : 0, gradeKode(getCrop(it.crop))); }
const slotTerpakai = () => state.bag.reduce((a, it) => a + (bebasSlot(it) ? 0 : 1), 0);
/* harga jual (25% nilai dasar); dipakai jual manual dan tas penuh */
const hargaJual = it => { const m = getMut(it.mut); return Math.max(1, Math.round(getCrop(it.crop).coin * (m ? m.mult : 1) * SIZES[it.sz || 0].coin * 0.25)); };
/* satu notifikasi untuk satu gelombang panen, supaya tetap ringan */
let jualN = 0, jualKoin = 0, jualT = 0;
function kabarJual() {
  showToast(`Tas penuh: ${jualN} item biasa terjual, +${jualKoin.toLocaleString('id-ID')} koin`, 'coin');
  jualN = jualKoin = jualT = 0;
}
/* dipanggil sebelum item baru masuk: item baru selalu diterima, item biasa terendah dijual jadi koin */
function beriRuang(baru) {
  if (bebasSlot(baru)) return;
  let isi = 0; const calon = [];
  state.bag.forEach(x => {
    if (bebasSlot(x)) return;
    isi++;
    if (!x.fav && !state.display.includes(x.id)) calon.push(x);
  });
  if (isi < BAG_MAX || !calon.length) return;
  let lo = calon[0], r = itemRank(lo);
  for (let i = 1; i < calon.length; i++) { const v = itemRank(calon[i]); if (v < r) { r = v; lo = calon[i]; } }
  state.bag.splice(state.bag.indexOf(lo), 1);
  const h = hargaJual(lo); state.coins += h; jualN++; jualKoin += h;
  if (!jualT) jualT = setTimeout(kabarJual, 600);
}

/* ---------- RNG mutasi / ukuran / rahasia ---------- */
function mutChance(locId, weather, L) {
  return LutioCore.core_mut_chance(locId === 'kaca' ? 1 : 0, weather === 'Badai Petir' ? 1 : 0, L);
}
function tierWeights(L) { return MUTATIONS.map(m => m.w * (1 + L * 0.32 * (m.tier - 1))); }
/* peluang akhir tiap mutasi per tanaman (untuk ditampilkan) */
function mutOdds(locId, weather, L) {
  const pm = mutChance(locId, weather, L), ws = tierWeights(L), tot = ws.reduce((a, b) => a + b, 0);
  return MUTATIONS.map((m, i) => ({ m, p: pm * ws[i] / tot }));
}
function rollMutation(locId, weather, L) {
  if (Math.random() >= mutChance(locId, weather, L)) return null;   // mutChance bisa ditambah bonus map
  const i = LutioCore.core_roll_mutation(0, Math.random(), 0, 0, L);  // 0 = sudah lolos peluang; Rust memilih tier
  return i < 0 ? null : MUTATIONS[i].id;
}
function rollSize(L) { return LutioCore.core_roll_size(Math.random(), L); }
function rollSecret(L) {
  const left = CROPS.filter(c => c.secret && !state.secrets.includes(c.id));
  if (!left.length || Math.random() >= 0.015 * (1 + L * 0.25)) return null;
  return left[Math.floor(Math.random() * left.length)].id;
}
function makeItem(crop, mut, sz) {
  const kg = crop.kg * SIZES[sz].kg * (mut ? 1 + mut.tier * 0.04 : 1) * rand(0.82, 1.22);
  return { id: state.nextItem++, crop: crop.id, mut: mut ? mut.id : null, sz, kg: +kg.toFixed(2) };
}
