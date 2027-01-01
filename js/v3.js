/* UPDATE v3: Jual (satuan & banyak) + Favorit love di Tas */
(function () {
  'use strict';
  const RATE = 0.25;                       // harga jual = 25% nilai dasar (koin panen sudah diterima)
  const picked = new Set();
  let mode = null, onlyFav = false, armed = false;
  const item = id => state.bag.find(x => x.id === id);
  const price = it => { const m = getMut(it.mut); return Math.max(1, Math.round(getCrop(it.crop).coin * (m ? m.mult : 1) * SIZES[it.sz || 0].coin * RATE)); };
  const berlian = it => { const m = getMut(it.mut); return m ? LutioCore.core_berlian(m.tier) : 0; };
  const sellable = it => it && !it.fav && pillarOf(it.id) < 0;
  const rowId = r => +r.dataset.id;

  function sell(ids) {
    const list = ids.map(item).filter(sellable); if (!list.length) return;
    const total = list.reduce((a, it) => a + price(it), 0), gone = new Set(list);
    state.bag = state.bag.filter(it => !gone.has(it)); state.coins += total;
    const dia = list.reduce((a, it) => a + berlian(it), 0); state.diamonds += dia;
    sfxCoin(); save(); updateHud(); showToast(`${list.length} item terjual, +${fmtCoin(total)} koin${dia ? `, +${dia} berlian` : ''}`, 'coin');
  }
  /* item langka: jual satuan minta dua ketukan, supaya tidak terjual karena salah sentuh */
  let yakin = 0, sampai = 0;
  dropItem = id => {
    const it = item(id);
    if (sellable(it) && bebasSlot(it) && (yakin !== id || Date.now() > sampai)) { yakin = id; sampai = Date.now() + 4000; return showToast(`${itemName(it)} item langka. Tekan Jual lagi untuk menjual`); }
    yakin = 0; sell([id]); renderBag();
  };

  const _render = renderBag;
  renderBag = function () {
    _render();
    const body = $('bagBody'), list = body.querySelector('.bag-list'); if (!list) return;
    list.querySelectorAll('.bag-row').forEach(row => {
      const [show, del] = row.querySelectorAll('.ba button'); if (!show) return;
      const id = +show.getAttribute('onclick').match(/\d+/)[0], it = item(id); row.dataset.id = id;
      del.textContent = `Jual +${fmtCoin(price(it))}${berlian(it) ? ` +${berlian(it)}💎` : ''}`; del.disabled = !sellable(it);
      row.querySelector('.ba').insertAdjacentHTML('afterbegin', '<button class="love" aria-label="Favorit"><i></i></button>');
      row.classList.toggle('fav', !!it.fav);
    });
    list.insertAdjacentHTML('beforebegin', '<div class="bagtools"><button class="btn" data-a="filter"></button><button class="btn" data-a="sell">Pilih & jual</button><button class="btn" data-a="love">Pilih & love</button></div>');
    body.insertAdjacentHTML('beforeend', '<div class="pickbar"><b></b><button class="btn" data-a="all">Semua</button><button class="btn btn-amber" data-a="go"></button><button class="btn" data-a="cancel">Batal</button></div>');
    paint();
  };

  function paint() {
    const body = $('bagBody');
    body.classList.toggle('picking', !!mode); body.classList.toggle('onlyfav', onlyFav);
    body.querySelectorAll('.bag-row').forEach(r => r.classList.toggle('sel', picked.has(rowId(r))));
    const f = body.querySelector('[data-a="filter"]'); if (!f) return;
    f.textContent = onlyFav ? 'Tampilkan semua' : `Favorit (${state.bag.filter(x => x.fav).length})`;
    const list = [...picked].map(item).filter(Boolean), go = body.querySelector('[data-a="go"]');
    body.querySelector('.pickbar b').textContent = `${list.length} dipilih`;
    go.disabled = !list.length;
    go.textContent = mode === 'love' ? (list.length && list.every(x => x.fav) ? 'Hapus love' : 'Love')
      : armed ? 'Tekan lagi untuk jual' : `Jual +${fmtCoin(list.reduce((a, it) => a + price(it), 0))}`;
  }
  const stop = () => { mode = null; armed = false; picked.clear(); };

  $('bagBody').addEventListener('click', e => {
    const row = e.target.closest('.bag-row'), a = e.target.closest('[data-a]');
    if (row && mode) {                                     // mode pilih: ketuk kartu = pilih
      e.stopPropagation(); e.preventDefault();
      const id = rowId(row); if (mode === 'sell' && !sellable(item(id))) return showToast('Item favorit atau dipajang tidak bisa dijual');
      picked.has(id) ? picked.delete(id) : picked.add(id); armed = false; return paint();
    }
    if (e.target.closest('.love')) {
      const it = item(rowId(row)); it.fav = it.fav ? 0 : 1; save(); return renderBag();
    }
    if (!a) return;
    const act = a.dataset.a;
    if (act === 'filter') onlyFav = !onlyFav;
    else if (act === 'sell' || act === 'love') { stop(); mode = act; }
    else if (act === 'cancel') stop();
    else if (act === 'all') {
      armed = false;
      $('bagBody').querySelectorAll('.bag-row').forEach(r => { const it = item(rowId(r)); if ((!onlyFav || it.fav) && (mode === 'love' || (sellable(it) && !bebasSlot(it)))) picked.add(it.id); });
      if (mode === 'sell') showToast('Item langka tidak ikut terpilih. Ketuk satu per satu bila ingin dijual');
    } else if (act === 'go') {
      if (mode === 'sell') { if (!armed) { armed = true; return paint(); } sell([...picked]); }
      else { const list = [...picked].map(item).filter(Boolean), v = list.every(x => x.fav) ? 0 : 1; list.forEach(x => x.fav = v); save(); }
      stop(); return renderBag();
    }
    paint();
  }, true);
  new MutationObserver(() => { if (!$('bagModal').classList.contains('open') && (mode || onlyFav)) { stop(); onlyFav = false; } })
    .observe($('bagModal'), { attributes: true, attributeFilter: ['class'] });
})();
