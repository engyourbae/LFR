/* ============================ UPDATE: GRADING BENIH + EFEK PRISMATIC ============================
   Grade: Misi (hadiah misi) < Rahasia < Legend < Mythic < Dewa. Benih grade tinggi didapat lewat RNG saat panen. */
const GRADES = {
  misi: { name: 'Misi', color: '#2fc9b8', chance: 0, icon: 'seedling' },
  rahasia: { name: 'Rahasia', color: '#b47cff', chance: 0.015, icon: 'lock' },
  legend: { name: 'Legend', color: '#ffb020', chance: 0.005, icon: 'star' },
  mythic: { name: 'Mythic', color: '#ff4d6d', chance: 0.0015, icon: 'bolt' },
  dewa: { name: 'Dewa', color: '#ffe9a0', chance: 0.0004, icon: 'sparkle' }
};
const gradeOf = c => c && c.secret ? (c.grade || 'rahasia') : null;
let LAST_FOUND = null;

/* undian benih: dewa → mythic → legend → rahasia (dari yang paling langka). Naik dengan keberuntungan pilar, seperti sebelumnya. */
rollSecret = function (L) {
  const k = 1 + L * 0.25, r = Math.random(); let acc = 0;
  for (const g of ['dewa', 'mythic', 'legend', 'rahasia']) {
    acc += GRADES[g].chance * k;
    if (r < acc) {
      const left = CROPS.filter(c => c.secret && gradeOf(c) === g && !state.secrets.includes(c.id));
      if (!left.length) return null;
      return (LAST_FOUND = left[Math.floor(Math.random() * left.length)].id);
    }
  }
  return null;
};
/* banner temuan mengikuti grade */
(function () {
  const _sb = showBanner;
  showBanner = function (title, sub, color, icon) {
    if (sub === 'RAHASIA DITEMUKAN' && LAST_FOUND) {
      const c = getCrop(LAST_FOUND), g = GRADES[gradeOf(c) || 'rahasia'];
      title = `Benih ${g.name}: ${c.name}!`; sub = g.name.toUpperCase() + ' DITEMUKAN'; color = g.color; icon = g.icon; LAST_FOUND = null;
      if (g !== GRADES.rahasia) { setTimeout(sfxCoin, 480); setTimeout(sfxHarvest, 640); }
    }
    _sb(title, sub, color, icon);
  };
})();

/* ---------- daftar benih: warna grade, label, dan petunjuk benih misi ---------- */
function decorateSeedGrid() {
  document.querySelectorAll('#seedGrid .seed-card[data-id]').forEach(card => {
    const c = getCrop(card.dataset.id), gk = gradeOf(c); if (!gk) return;
    const g = GRADES[gk], open = isCropOpen(c);
    if (open) {
      card.classList.add('g-' + gk); card.style.setProperty('--gc', g.color);
      const tag = card.querySelector('.tag'); if (tag) { tag.textContent = g.name; tag.style.background = g.color; tag.style.color = gk === 'dewa' ? '#6b4a00' : '#fff'; }
    } else if (gk === 'misi') {
      card.classList.add('g-misi'); card.style.setProperty('--gc', g.color);
      const m = typeof missionForSeed === 'function' ? missionForSeed(c.id) : null;
      card.querySelector('b').textContent = 'Benih Misi';
      card.querySelector('small').textContent = m ? 'misi: ' + m.name : 'hadiah misi';
      card.onclick = () => showToast(m ? `Benih misi! Selesaikan misi "${m.name}" untuk mendapatkannya` : 'Benih ini hadiah misi');
    }
  });
}
(function () {
  const _r = renderSeedGrid; renderSeedGrid = function () { _r(); decorateSeedGrid(); };
  /* peluang benih per grade di panel Pajangan */
  const _st = renderStage;
  renderStage = function () {
    _st();
    const odds = document.querySelector('#stageBody .odds'); if (!odds) return;
    const L = pillarLuck(), k = 1 + L * 0.25;
    ['legend', 'mythic', 'dewa'].forEach(gk => {
      const g = GRADES[gk], row = document.createElement('div'); row.className = 'orow';
      row.innerHTML = `<span>${dot(g.color)}Benih ${g.name} (saat panen)</span><span>${pct(g.chance)}</span><span class="${L > 0 ? 'up' : ''}">${pct(g.chance * k)}</span>`;
      odds.appendChild(row);
    });
  };
  /* koleksi benih spesial di Pameran */
  const _sh = renderShow;
  renderShow = function () {
    _sh();
    const body = $('labBody'), sec = CROPS.filter(c => c.secret), got = sec.filter(c => state.secrets.includes(c.id)).length;
    const sb = body.querySelector('.sumbar'); if (sb && sb.children[1]) sb.children[1].innerHTML = `${ic('lock', 16)} Benih spesial <b>${got}/${sec.length}</b>`;
    const el = document.createElement('div'); el.className = 'collect seedcol';
    el.innerHTML = sec.map(c => { const g = GRADES[gradeOf(c)], ok = state.secrets.includes(c.id); return `<span class="cc${ok ? ' got' : ''}" style="--mc:${g.color}">${dot(g.color)}${ok ? c.name : '???'} <small>${g.name}</small></span>`; }).join('');
    const first = body.querySelector('.collect'); if (first) first.after(el); else body.prepend(el);
  };
  /* sambaran Prismatic: percikan semua warna mutasi */
  const _sa = strikeAt;
  strikeAt = function (tg) {
    _sa(tg);
    if (tg && tg.mut === 'prismatic') { const c = new T.Vector3(tg.x, (tg.y != null ? tg.y : 0.9) * 0.5, tg.z); MUTATIONS.forEach(m => { if (m.id !== 'prismatic') burst(c.clone(), m.color, 3, 3.4, 1.7, 9); }); }
  };
})();
