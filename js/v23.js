/* v46: Shop & daftar benih berurutan per tier, tombol harga sejajar, judul bisa diketuk untuk mengulang tutorial */
(function () {
  'use strict';
  const URUT = ['biasa', 'misi', 'rahasia', 'legend', 'mythic', 'dewa'];
  const tier = c => gradeOf(c) || 'biasa';
  function kelompokkan(grid, pilih) {
    if (!grid) return;
    grid.querySelectorAll('.tier-judul').forEach(e => e.remove());
    const kartu = [...grid.querySelectorAll(pilih)].map(el => ({ el, c: getCrop(el.dataset.id) })).filter(x => x.c);
    kartu.sort((a, b) => URUT.indexOf(tier(a.c)) - URUT.indexOf(tier(b.c)) || a.c.dur - b.c.dur);
    let lalu = '';
    kartu.forEach(({ el, c }) => {
      const t = tier(c);
      if (t !== lalu) {
        lalu = t; const h = document.createElement('div'); h.className = 'tier-judul';
        h.textContent = t === 'biasa' ? 'Biasa' : GRADES[t].name; h.style.setProperty('--gc', t === 'biasa' ? '#8a9a6a' : GRADES[t].color);
        grid.appendChild(h);
      }
      grid.appendChild(el);
    });
  }

  const _benih = renderSeedGrid;
  renderSeedGrid = function () { _benih(); kelompokkan(document.getElementById('seedGrid'), '.seed-card[data-id]'); };

  const _shop = renderShop;
  renderShop = function () {
    _shop();
    const kartu = document.querySelector('#shopBody .shop-card'); if (!kartu) return;
    const grid = kartu.parentElement, idOf = shopItems();   // urutan kartu sama dengan shopItems()
    grid.querySelectorAll('.shop-card').forEach((el, i) => {
      el.dataset.id = idOf[i].id;
      const catatan = el.querySelector('.shop-note'), beli = el.querySelector('.shop-buy');
      if (catatan && beli) el.insertBefore(catatan, beli);   // tombol selalu paling bawah
    });
    kelompokkan(grid, '.shop-card');
  };

  const gaya = document.createElement('style');
  gaya.textContent = `.tier-judul{grid-column:1/-1;margin:8px 0 0;padding:5px 10px;border-radius:10px;border-left:6px solid var(--gc);background:color-mix(in srgb,var(--gc) 22%,#fff);font-weight:800;font-size:13px;color:#3b3524}
#shopBody .shop-card>b{min-height:2.5em;display:flex;align-items:center;justify-content:center;line-height:1.2}
#shopBody .shop-card>small.mono{min-height:2.8em}
#shopBody .shop-buy{margin-top:auto;padding-top:6px;width:100%;flex-direction:column;flex-wrap:nowrap;align-items:stretch}
#shopBody .shop-buy .btn{width:100%;justify-content:center;white-space:nowrap}
.brand{pointer-events:auto;cursor:pointer}
#tutorPop{position:fixed;inset:0;z-index:95;display:none;align-items:center;justify-content:center;padding:16px;background:#0008}
#tutorPop.on{display:flex}
#tutorPop>div{width:min(320px,100%);padding:18px;border-radius:20px;background:#fffaf0;text-align:center;box-shadow:0 10px 30px #0006;color:#3b3524}
#tutorPop h3{margin:0 0 6px}#tutorPop p{margin:0 0 14px;font-size:13px}
#tutorPop button{margin:0 5px;padding:9px 18px;border-radius:99px;border:2px solid #4f834e;font:800 13px inherit;font-family:inherit;background:#fff;color:#3b5a2a}
#tutorPop .ya{background:#4f834e;color:#fff}`;
  document.head.appendChild(gaya);

  const pop = document.createElement('div'); pop.id = 'tutorPop';
  pop.innerHTML = '<div><h3>Tutorial</h3><p>Mau mulai tutorial dari awal lagi?</p><button class="tidak">Tidak</button><button class="ya">Mulai</button></div>';
  document.body.appendChild(pop);
  const tutup = () => pop.classList.remove('on');
  pop.querySelector('.tidak').onclick = tutup;
  pop.querySelector('.ya').onclick = () => { tutup(); if (window.LF_TUTOR) window.LF_TUTOR(); };
  pop.onclick = e => { if (e.target === pop) tutup(); };
  const judul = document.querySelector('.brand');
  if (judul) { judul.setAttribute('role', 'button'); judul.onclick = () => pop.classList.add('on'); }
})();
