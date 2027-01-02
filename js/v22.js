/* UPDATE v22: tombol pasang aplikasi dan tutorial pemula */
(function () {
  'use strict';
  const buat = (tag, id, html) => { const e = document.createElement(tag); e.id = id; e.innerHTML = html || ''; document.body.appendChild(e); return e; };
  const pasang = buat('button', 'pasangBtn', 'Pasang aplikasi');
  const tampil = () => { pasang.className = window.LF_PASANG ? 'on' : ''; };
  addEventListener('lf-pasang', tampil); addEventListener('appinstalled', () => { window.LF_PASANG = null; tampil(); }); tampil();
  pasang.onclick = async () => { const e = window.LF_PASANG; if (!e) return; window.LF_PASANG = null; tampil(); e.prompt(); await e.userChoice; };

  const LANGKAH = [
    ['', 'Selamat datang di kebun! Ikuti panduan singkat ini, atau lewati kalau sudah jago.'],
    ['#btnSeed', 'Pilih benih di sini sebelum menanam.'],
    ['', 'Ketuk petak tanah untuk mencangkul atau menanam benih yang dipilih.'],
    ['#btnWaterAll', 'Siram semua tanaman. Selama basah, tumbuhnya 2x lebih cepat.'],
    ['#pupukBtn', 'Pupuk memotong 35% sisa waktu, dibayar dengan koin.'],
    ['#waktuBtn', 'Lihat sisa waktu panen semua tanaman di sini.'],
    ['#btnWaterAll + .dbtn, .dock .dbtn:nth-last-child(2)', 'Kalau sudah muncul tanda centang, panen di sini atau ketuk tanamannya.'],
    ['#btnShop', 'Beli benih baru di Shop.'],
    ['#btnDog', 'Bobi mengejar hama yang datang. Di sini kamu merawatnya.'],
    ['#mapToggle', 'Buka peta untuk pindah ke kebun lain. Selamat bertani!']
  ];
  const tabir = buat('div', 'tutor', '<i></i><div><p></p><small></small><button class="lewati">Lewati</button><button class="lanjut">Lanjut</button></div>');
  const cincin = tabir.querySelector('i'); let n = 0;
  function selesai() { tabir.className = ''; Simpan.setItem('lfr_tutor', '1'); }
  function gambar() {
    const [sel, teks] = LANGKAH[n], el = sel && document.querySelector(sel);
    tabir.querySelector('p').textContent = teks; tabir.querySelector('small').textContent = `${n + 1}/${LANGKAH.length}`;
    tabir.querySelector('.lanjut').textContent = n === LANGKAH.length - 1 ? 'Selesai' : 'Lanjut';
    if (el) { const r = el.getBoundingClientRect(); cincin.style.cssText = `display:block;left:${r.left - 4}px;top:${r.top - 4}px;width:${r.width + 8}px;height:${r.height + 8}px`; tabir.classList.toggle('atas', r.top > innerHeight / 2); }
    else { cincin.style.cssText = ''; tabir.classList.remove('atas'); }
  }
  tabir.querySelector('.lewati').onclick = selesai;
  tabir.querySelector('.lanjut').onclick = () => { if (++n >= LANGKAH.length) selesai(); else gambar(); };
  window.LF_TUTOR = () => { n = 0; document.body.classList.remove('rapi'); tabir.className = 'on'; gambar(); };
  // hanya untuk pemain baru; pemain lama tidak diganggu
  if (!Simpan.getItem('lfr_tutor') && state.level <= 2) {
    (function tunggu() { if (document.getElementById('loading')) return setTimeout(tunggu, 500); document.body.classList.remove('rapi'); tabir.className = 'on'; gambar(); })();
  }
})();
