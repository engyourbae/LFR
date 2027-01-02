/* Tas: kategori (pil geser) dan pencarian menempel di header, tidak ikut ter-scroll. */
(function () {
  const mh = document.querySelector('#bagModal .mh'); if (!mh) return;
  const css = document.createElement('style');
  css.textContent = `#bagModal .mh{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:8px 10px}
#bagModal .mh h3{grid-area:1/1;font-size:16px}#bagModal .mh .x{grid-area:1/3}
#bagModal .bp-tab{grid-area:1/2;justify-self:center;position:relative;display:grid;grid-template-columns:repeat(5,1fr);width:min(440px,100%);padding:3px;border-radius:99px;background:rgba(120,90,40,.14)}
#bagModal .bp-tab i{position:absolute;top:3px;bottom:3px;left:3px;width:calc((100% - 6px)/5);border-radius:99px;background:linear-gradient(#ffd66b,#f0a52c);box-shadow:0 2px 0 #b9730f;transition:transform .22s}
#bagModal .bp-tab button{position:relative;border:0;background:none;min-height:34px;padding:0 2px;font:inherit;font-size:12px;font-weight:800;line-height:1.1;color:#5c4a2c;cursor:pointer}
#bagModal .bp-kotak{grid-area:2/1/3/4;position:relative}
#bagModal .bp-hapus{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:32px;height:32px;border:0;border-radius:50%;background:rgba(120,90,40,.18);color:#3a2a10;font-size:16px;font-weight:800;line-height:1;cursor:pointer}
#bagModal .bp-hapus[hidden]{display:none}
#bagModal .bp-cari::-webkit-search-cancel-button{display:none}
#bagModal .bp-cari{width:100%;box-sizing:border-box;padding:8px 44px 8px 16px;border:1.5px solid rgba(120,90,40,.3);border-radius:99px;background:#fff;color:#1f1912;font:inherit;font-size:16px;user-select:text;-webkit-user-select:text}`;
  document.head.appendChild(css);
  const tab = document.createElement('div'); tab.className = 'bp-tab';
  tab.innerHTML = '<i></i>' + FILTERS.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
  const cari = document.createElement('input'); cari.className = 'bp-cari'; cari.type = 'search'; cari.placeholder = 'Cari nama tanaman atau mutasi…'; cari.setAttribute('aria-label', 'Cari di tas');
  const kotak = document.createElement('div'); kotak.className = 'bp-kotak';
  const hapus = document.createElement('button'); hapus.type = 'button'; hapus.className = 'bp-hapus'; hapus.textContent = '✕'; hapus.hidden = true; hapus.setAttribute('aria-label', 'Hapus teks pencarian');
  kotak.append(cari, hapus); mh.append(tab, kotak);
  hapus.onclick = () => { clearTimeout(tunda); cari.value = ''; hapus.hidden = true; renderBag(); };
  tab.onclick = e => { const b = e.target.closest('[data-k]'); if (b) setBagFilter(b.dataset.k); };
  let tunda = 0;
  cari.oninput = () => { hapus.hidden = !cari.value; clearTimeout(tunda); tunda = setTimeout(renderBag, 180); };
  cari.onkeydown = e => e.stopPropagation();   // ketikan tidak memicu tombol pintas game
  const asli = renderBag;
  renderBag = function () {
    asli();
    const body = $('bagBody'), lama = body.querySelector('[onclick^="setBagFilter"]');
    if (lama) lama.parentElement.remove();
    const n = Math.max(0, FILTERS.findIndex(f => f[0] === bagFilter));
    tab.firstChild.style.transform = `translateX(${n * 100}%)`;
    const q = cari.value.trim().toLowerCase(); if (!q) return;
    const rows = body.querySelectorAll('.bag-row'); let ada = 0;
    rows.forEach(r => {
      const it = state.bag.find(x => x.id === +r.dataset.id); if (!it) return;
      const m = it.mut && getMut(it.mut);
      const teks = `${itemName(it)} ${getCrop(it.crop).name} ${m ? 'mutasi ' + m.name : 'normal'} ${it.sz ? SIZES[it.sz].name : ''}`.toLowerCase();
      if (q.split(/\s+/).every(k => teks.includes(k))) ada++; else r.remove();   // dibuang, agar "Pilih semua" hanya kena hasil cari
    });
    if (rows.length && !ada) body.querySelector('.bag-list').innerHTML = '<div class="empty">Tidak ada item yang cocok. Coba kata lain.</div>';
  };
})();
