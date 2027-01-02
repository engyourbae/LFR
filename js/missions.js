/* ============================ UPDATE: MISI ============================
   Hadiah: koin, berlian, esens, dan benih misi (stroberi, bunga mentari, cabai api).
   Progres dihitung dari penghitung di ext.js dan dari kondisi game saat ini. */
const lvlTotalDog = () => ['eye', 'spd', 'ref', 'alr'].reduce((a, k) => a + (state.ext.dog[k] || 0), 0);
const seedsOfGrade = g => state.secrets.filter(id => gradeOf(getCrop(id)) === g).length;
const specialSeeds = () => state.secrets.filter(id => gradeOf(getCrop(id)) !== 'misi').length;
const stageItems = () => state.display.map(id => id != null ? itemOf(id) : null).filter(Boolean);
const mk = (id, icon, name, desc, get, goal, rw) => ({ id, icon, name, desc, get, goal, rw });
const MISSIONS = [
  mk('plant10', 'seedling', 'Benih Pertama', 'Tanam 10 tanaman', () => stat('planted'), 10, { c: 60 }),
  mk('plant60', 'seedling', 'Tangan Hijau', 'Tanam 60 tanaman', () => stat('planted'), 60, { c: 220, d: 1 }),
  mk('plant250', 'seedling', 'Petani Sejati', 'Tanam 250 tanaman', () => stat('planted'), 250, { c: 800, d: 2, e: 1 }),
  mk('water30', 'drop', 'Penyiram Setia', 'Siram 30 tanaman', () => stat('watered'), 30, { c: 80 }),
  mk('water150', 'drop', 'Hujan Buatan', 'Siram 150 tanaman', () => stat('watered'), 150, { c: 300, d: 1 }),
  mk('water600', 'drop', 'Dewa Hujan', 'Siram 600 tanaman', () => stat('watered'), 600, { c: 1000, d: 2 }),
  mk('harv10', 'basket', 'Panen Perdana', 'Panen 10 tanaman', () => stat('harvested'), 10, { c: 100 }),
  mk('harv25', 'basket', 'Tukang Kebun Rajin', 'Panen 25 tanaman', () => stat('harvested'), 25, { c: 150, seed: 'stroberi' }),
  mk('harv100', 'basket', 'Juragan Sayur', 'Panen 100 tanaman', () => stat('harvested'), 100, { c: 600, d: 1 }),
  mk('harv400', 'basket', 'Raja Lumbung', 'Panen 400 tanaman', () => stat('harvested'), 400, { c: 2000, d: 3, e: 2 }),
  mk('earn1k', 'coin', 'Kantong Terisi', 'Dapat 1.000 koin dari panen', () => stat('earned'), 1000, { c: 150 }),
  mk('earn10k', 'coin', 'Saudagar Kebun', 'Dapat 10.000 koin dari panen', () => stat('earned'), 10000, { c: 1000, d: 1 }),
  mk('earn100k', 'coin', 'Konglomerat Tani', 'Dapat 100.000 koin dari panen', () => stat('earned'), 100000, { c: 6000, d: 4, e: 3 }),
  mk('mut1', 'sparkle', 'Mutasi Pertama', 'Panen 1 tanaman mutasi', () => stat('mutHarv'), 1, { c: 120, e: 1 }),
  mk('mut3', 'sparkle', 'Pemburu Mutasi', 'Panen 3 tanaman mutasi', () => stat('mutHarv'), 3, { c: 200, seed: 'cabai' }),
  mk('mut15', 'sparkle', 'Kolektor Mutasi', 'Panen 15 tanaman mutasi', () => stat('mutHarv'), 15, { c: 700, e: 2 }),
  mk('mut50', 'sparkle', 'Ahli Mutasi', 'Panen 50 tanaman mutasi', () => stat('mutHarv'), 50, { c: 3000, d: 3, e: 5 }),
  mk('seen_emas', 'gem', 'Berkilau Emas', 'Dapatkan mutasi Emas (T3)', () => state.seen.emas ? 1 : 0, 1, { c: 300 }),
  mk('seen_neon', 'gem', 'Cahaya Neon', 'Dapatkan mutasi Neon (T4)', () => state.seen.neon ? 1 : 0, 1, { c: 600, d: 1 }),
  mk('seen_berlian', 'gem', 'Kristal Bening', 'Dapatkan mutasi Berlian Kristal (T5)', () => state.seen.berlian ? 1 : 0, 1, { c: 1200, d: 2 }),
  mk('seen_blood', 'gem', 'Merah Darah', 'Dapatkan mutasi Blood (T6)', () => state.seen.blood ? 1 : 0, 1, { c: 2500, d: 3, e: 3 }),
  mk('seen_prisma', 'gem', 'Pelangi Sejati', 'Dapatkan mutasi Prismatik (T7)', () => state.seen.prisma ? 1 : 0, 1, { c: 6000, d: 5, e: 3 }),
  mk('seen_prismatic', 'gem', 'Wujud Tertinggi', 'Dapatkan mutasi Prismatic (T8)', () => state.seen.prismatic ? 1 : 0, 1, { c: 20000, d: 10, e: 10 }),
  mk('big5', 'weight', 'Panen Jumbo', 'Panen 5 tanaman Besar atau Raksasa', () => stat('bigHarv'), 5, { c: 200 }),
  mk('giant1', 'weight', 'Raksasa Kebun', 'Panen 1 tanaman Raksasa', () => stat('giantHarv'), 1, { c: 400, d: 1 }),
  mk('giant10', 'weight', 'Kebun Raksasa', 'Panen 10 tanaman Raksasa', () => stat('giantHarv'), 10, { c: 2500, d: 3 }),
  mk('pest5', 'bug', 'Usir Hama', 'Tangkap 5 hama', () => stat('pests'), 5, { c: 80 }),
  mk('pest15', 'bug', 'Pemburu Hama', 'Tangkap 15 hama', () => stat('pests'), 15, { c: 150, seed: 'mentari' }),
  mk('pest50', 'bug', 'Penjaga Kebun', 'Tangkap 50 hama', () => stat('pests'), 50, { c: 500, d: 1 }),
  mk('pest150', 'bug', 'Pembasmi Legendaris', 'Tangkap 150 hama', () => stat('pests'), 150, { c: 1800, d: 2, e: 2 }),
  mk('feed3', 'dog', 'Sayang Bobi', 'Beri makan Bobi 3 kali', () => stat('feeds'), 3, { c: 100 }),
  mk('dogpest10', 'dog', 'Tugas Bobi', 'Bobi menangkap 10 hama', () => stat('dogPests'), 10, { c: 300 }),
  mk('feed20', 'dog', 'Pawang Setia', 'Beri makan Bobi 20 kali', () => stat('feeds'), 20, { c: 700, d: 1 }),
  mk('tre5', 'clover', 'Endusan Bobi', 'Bobi menemukan 5 harta karun', () => stat('treasures'), 5, { c: 200 }),
  mk('tre30', 'clover', 'Pemburu Harta', 'Bobi menemukan 30 harta karun', () => stat('treasures'), 30, { c: 1500, d: 2 }),
  mk('dogup5', 'dog', 'Latihan Bobi', 'Total level pencapaian Bobi mencapai 5', lvlTotalDog, 5, { c: 300, d: 1 }),
  mk('dogup20', 'dog', 'Bobi Perkasa', 'Total level pencapaian Bobi mencapai 20', lvlTotalDog, 20, { c: 2000, d: 3 }),
  mk('dogup40', 'dog', 'Bobi Dewa', 'Semua pencapaian Bobi level 10', lvlTotalDog, 40, { c: 10000, d: 10, e: 10 }),
  mk('lv5', 'star', 'Petani Muda', 'Capai Level 5', () => state.level, 5, { c: 300, d: 1 }),
  mk('lv10', 'star', 'Petani Mahir', 'Capai Level 10', () => state.level, 10, { c: 1000, d: 2 }),
  mk('lv20', 'star', 'Petani Agung', 'Capai Level 20', () => state.level, 20, { c: 5000, d: 5 }),
  mk('loc1', 'fence', 'Pindah Kebun', 'Buka 1 lokasi baru', () => state.unlockedLocs.length - 1, 1, { c: 200 }),
  mk('loc2', 'fence', 'Juragan Tanah', 'Buka 2 lokasi baru', () => state.unlockedLocs.length - 1, 2, { c: 600, d: 1 }),
  mk('loc3', 'fence', 'Tuan Tanah', 'Buka semua lokasi', () => state.unlockedLocs.length - 1, 3, { c: 1500, d: 2 }),
  mk('stage4', 'vase', 'Panggung Penuh', 'Isi keempat pilar Pajangan', () => stageItems().length, 4, { c: 400, d: 1 }),
  mk('stagemut', 'vase', 'Panggung Megah', 'Pajang 4 item mutasi sekaligus', () => stageItems().filter(i => i.mut).length, 4, { c: 1000, d: 2, e: 1 }),
  mk('storm3', 'storm', 'Pemburu Petir', 'Saksikan 3 badai petir', () => stat('storms'), 3, { c: 250, e: 1 }),
  mk('storm15', 'storm', 'Anak Badai', 'Saksikan 15 badai petir', () => stat('storms'), 15, { c: 1500, e: 2 }),
  mk('seed1', 'lock', 'Benih Misterius', 'Temukan 1 benih spesial dari panen', specialSeeds, 1, { c: 500, d: 1 }),
  mk('seed4', 'lock', 'Kolektor Benih', 'Temukan 4 benih spesial dari panen', specialSeeds, 4, { c: 3000, d: 3 }),
  mk('legend1', 'star', 'Tuah Legend', 'Temukan benih grade Legend', () => seedsOfGrade('legend'), 1, { c: 2000, d: 3 }),
  mk('mythic1', 'bolt', 'Takdir Mythic', 'Temukan benih grade Mythic', () => seedsOfGrade('mythic'), 1, { c: 5000, d: 5, e: 2 }),
  mk('dewa1', 'sparkle', 'Berkah Dewa', 'Temukan benih grade Dewa', () => seedsOfGrade('dewa'), 1, { c: 15000, d: 10, e: 10 })
];
/* ---------- misi bertingkat tanpa batas ----------
   Tiap rantai selalu punya tingkat berikutnya. Target dan hadiah dihitung di Rust.
   [id, ikon, nama, penghitung, target awal, kalimat, koin awal, berlian, esens] */
const SERI = [
  ['planted', 'seedling', 'Tanam Abadi', 'planted', 100, 'Tanam # tanaman', 250, 1, 0],
  ['watered', 'drop', 'Siram Abadi', 'watered', 100, 'Siram # tanaman', 200, 1, 0],
  ['harvested', 'basket', 'Panen Abadi', 'harvested', 100, 'Panen # tanaman', 400, 1, 1],
  ['earned', 'coin', 'Harta Abadi', 'earned', 5000, 'Dapat # koin dari panen', 500, 2, 0],
  ['mut', 'sparkle', 'Mutasi Abadi', 'mutHarv', 10, 'Panen # tanaman mutasi', 400, 1, 2],
  ['big', 'weight', 'Jumbo Abadi', 'bigHarv', 15, 'Panen # tanaman Besar atau Raksasa', 350, 1, 0],
  ['giant', 'weight', 'Raksasa Abadi', 'giantHarv', 5, 'Panen # tanaman Raksasa', 500, 1, 1],
  ['pests', 'bug', 'Hama Abadi', 'pests', 20, 'Tangkap # hama', 200, 1, 0],
  ['dogPests', 'dog', 'Patroli Abadi', 'dogPests', 10, 'Bobi menangkap # hama', 250, 1, 0],
  ['feeds', 'dog', 'Kenyang Abadi', 'feeds', 10, 'Beri makan Bobi # kali', 150, 1, 0],
  ['treasures', 'clover', 'Endusan Abadi', 'treasures', 10, 'Bobi menemukan # harta karun', 300, 1, 0],
  ['storms', 'storm', 'Badai Abadi', 'storms', 5, 'Saksikan # badai petir', 250, 1, 1],
  ['seedDrops', 'seedling', 'Benih Kembali', 'seedDrops', 20, 'Dapat # benih dari panen', 250, 1, 0],
  ['seedBought', 'coin', 'Pelanggan Shop', 'seedBought', 20, 'Beli # benih di Shop', 200, 1, 0]
];
const TARGET_MUT = [15, 10, 8, 5, 3, 2, 1, 1];
function daftarSeri() {
  return SERI.concat(
    MUTATIONS.map((m, i) => ['mut_' + m.id, 'gem', 'Buru ' + m.name, 'mut_' + m.id, TARGET_MUT[i] || 1, `Panen # mutasi ${m.name}`, 200 * m.tier * m.tier, Math.ceil(m.tier / 2), Math.ceil(m.tier / 3)]),
    CROPS.filter(isCropOpen).map(c => ['crop_' + c.id, 'basket', 'Ahli ' + c.name, 'crop_' + c.id, c.dur >= 21600 ? 3 : 10, `Panen # ${c.name}`, c.coin * 2, c.secret ? 2 : 1, 0]));
}
function misiSeri([sid, icon, name, key, base, teks, koin, dia, esens]) {
  const t = state.ext.claimed['e_' + sid] || 0, goal = LutioCore.core_misi_target(base, t);
  const rw = { c: LutioCore.core_misi_hadiah(koin, t) };
  if (dia && t % 3 === 2) rw.d = dia;
  if (esens && t % 2 === 1) rw.e = esens;
  return Object.assign(mk(`e_${sid}_${t}`, icon, `${name} · Tk ${t + 1}`, teks.replace('#', nf(goal)), () => stat(key), goal, rw), { seri: sid });
}
const misiAktif = () => MISSIONS.concat(daftarSeri().map(misiSeri));
const missionForSeed = id => MISSIONS.find(m => m.rw.seed === id) || null;
const mProg = m => Math.min(m.goal, Math.max(0, m.get()));
const mDone = m => m.get() >= m.goal;
const mClaimed = m => !!state.ext.claimed[m.id];
const NF = new Intl.NumberFormat('id-ID'), nf = n => NF.format(n);

function rewardHTML(rw) {
  let h = '';
  if (rw.c) h += `<span class="rw">${ic('coin', 13)}${nf(rw.c)}</span>`;
  if (rw.d) h += `<span class="rw">${ic('gem', 13)}${rw.d}</span>`;
  if (rw.e) h += `<span class="rw">${ic('flask', 13)}${rw.e}</span>`;
  if (rw.seed) h += `<span class="rw seed" style="--gc:${GRADES.misi.color}">${ic('seedling', 13)}Benih ${getCrop(rw.seed).name}</span>`;
  return h;
}
let missionTab = 'all', missionSig = '', missionShow = 30;
function setMissionTab(t) { missionTab = t; missionSig = ''; missionShow = 30; renderMissions(); }
function moreMissions() { missionShow += 30; renderMissions(); }
function readyCount() { return misiAktif().filter(m => mDone(m) && !mClaimed(m)).length; }
function renderMissions() {
  const body = $('missionBody'); if (!body) return;
  const all = misiAktif().map(m => ({ m, done: mDone(m), cl: mClaimed(m), p: mProg(m) }));
  const ready = all.filter(x => x.done && !x.cl), going = all.filter(x => !x.done), fin = all.filter(x => x.cl);
  going.sort((a, b) => b.p / b.m.goal - a.p / a.m.goal);
  const list = missionTab === 'ready' ? ready : missionTab === 'going' ? going : missionTab === 'done' ? fin
    : missionTab === 'endless' ? ready.concat(going).filter(x => x.m.seri) : ready.concat(going, fin);
  const tabs = [['all', 'Semua'], ['ready', `Siap Klaim${ready.length ? ' (' + ready.length + ')' : ''}`], ['going', 'Berjalan'], ['endless', 'Tanpa Batas'], ['done', 'Selesai']];
  const tingkat = Object.keys(state.ext.claimed).reduce((a, k) => a + (k.startsWith('e_') ? state.ext.claimed[k] : 0), 0);
  let h = `<div class="sumbar"><span>${ic('star', 16)} Selesai <b>${fin.length}/${MISSIONS.length}</b></span><span>${ic('sparkle', 16)} Tingkat abadi <b>${tingkat}</b></span><span>${ic('basket', 16)} Siap klaim <b>${ready.length}</b></span></div>` +
    `<div class="tabs">${tabs.map(([k, n]) => `<button class="tab${k === missionTab ? ' on' : ''}" onclick="setMissionTab('${k}')">${n}</button>`).join('')}</div>` +
    (ready.length > 1 ? `<button class="btn btn-primary" style="width:100%;margin-bottom:8px" onclick="claimAllMissions()">Klaim semua (${ready.length})</button>` : '');
  h += list.length ? '<div class="mis-list">' + list.slice(0, missionShow).map(({ m, done, cl, p }) =>
    `<div class="mis-row${done && !cl ? ' ready' : ''}${cl ? ' claimed' : ''}"><div class="mis-ic">${ic(m.icon, 26)}</div>` +
    `<div class="mis-bd"><b>${m.name}</b><small>${m.desc}</small><div class="mis-bar"><i style="width:${(p / m.goal * 100).toFixed(1)}%"></i><span>${nf(p)} / ${nf(m.goal)}</span></div><div class="mis-rw">${rewardHTML(m.rw)}</div></div>` +
    `<div class="mis-act">${cl ? `<span class="chip on">Diklaim</span>` : `<button class="btn mini ${done ? 'btn-primary' : ''}" ${done ? '' : 'disabled'} onclick="claimMission('${m.id}')">Klaim</button>`}</div></div>`).join('') + '</div>'
    : '<div class="empty">Tidak ada misi di kategori ini.</div>';
  if (list.length > missionShow) h += `<button class="btn" style="width:100%;margin-top:8px" onclick="moreMissions()">Tampilkan lebih banyak (${list.length - missionShow})</button>`;
  body.innerHTML = h;
}
function ambilHadiah(m) {
  if (m.seri) state.ext.claimed['e_' + m.seri] = (state.ext.claimed['e_' + m.seri] || 0) + 1;
  else state.ext.claimed[m.id] = 1;
  const rw = m.rw;
  if (rw.c) state.coins += rw.c; if (rw.d) state.diamonds += rw.d; if (rw.e) state.essence += rw.e;
  if (rw.seed) {
    if (!state.secrets.includes(rw.seed)) state.secrets.push(rw.seed); state.seen['s_' + rw.seed] = 1;
    showBanner(`Benih Misi: ${getCrop(rw.seed).name}!`, 'HADIAH MISI', GRADES.misi.color, 'seedling'); setTimeout(sfxHarvest, 300);
  }
}
function selesaiKlaim() { sfxCoin(); setTimeout(sfxCoin, 140); save(); updateHud(); missionSig = ''; renderMissions(); updateMissionBadge(); }
function claimMission(id) {
  const m = misiAktif().find(x => x.id === id); if (!m || mClaimed(m) || !mDone(m)) return;
  ambilHadiah(m);
  const rw = m.rw, parts = [];
  if (rw.c) parts.push(`+${nf(rw.c)} koin`); if (rw.d) parts.push(`+${rw.d} berlian`); if (rw.e) parts.push(`+${rw.e} esens`);
  if (!rw.seed) showToast(`Misi diklaim: ${parts.join(', ')}`);
  selesaiKlaim();
}
function claimAllMissions() {
  const a = misiAktif().filter(m => mDone(m) && !mClaimed(m)); if (!a.length) return;
  a.forEach(ambilHadiah); showToast(`${a.length} hadiah misi diklaim`, 'star'); selesaiKlaim();
}
function updateMissionBadge(aktif) {
  const n = aktif ? aktif.filter(m => mDone(m) && !mClaimed(m)).length : readyCount(), el = $('missionCnt'); if (!el) return;
  el.style.display = n ? '' : 'none'; if (el.textContent !== String(n)) el.textContent = n;
}
/* pemantau ringan: misi baru selesai, badai, lencana */
let mFirst = true, lastWeather = state.weather;
setInterval(function () {
  if (document.body.classList.contains('bp-main')) return;
  try {
    if (state.weather === 'Badai Petir' && lastWeather !== 'Badai Petir') bump('storms'); lastWeather = state.weather;
    const aktif = misiAktif(), fresh = aktif.filter(m => mDone(m) && !state.ext.notified[m.id]);
    if (fresh.length) {
      fresh.forEach(m => state.ext.notified[m.id] = 1);
      if (mFirst && fresh.length > 1) showToast(`${fresh.length} misi siap diklaim!`, 'star');
      else fresh.slice(0, 2).forEach(m => showToast(`Misi selesai: ${m.name}! Klaim di menu Misi`, 'star'));
      sfxCoin(); saveExt();
    }
    mFirst = false; updateMissionBadge(aktif);
    if ($('missionModal').classList.contains('open')) { const sig = aktif.map(m => mProg(m) + (mClaimed(m) ? 'c' : '')).join(',') + missionTab; if (sig !== missionSig) { missionSig = sig; renderMissions(); } }
  } catch (_) {}
}, 1000);   // cukup 1x per detik: daftar misi dihitung sekali, dipakai bersama
$('btnMission').onclick = () => { missionSig = ''; renderMissions(); openModal('missionModal'); };
