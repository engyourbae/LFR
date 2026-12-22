// Pengaman awal: tampilkan pesan jelas jika ada yang gagal (bukan layar hijau kosong)
(function () {
  var shown = false;
  window.bootFail = function (msg) {
    if (shown) return; shown = true;
    var el = document.getElementById('bootMsg'), ld = document.getElementById('loading');
    if (ld) ld.style.display = 'none';
    if (el) { el.querySelector('p').textContent = msg; el.style.display = 'flex'; }
  };
  window.addEventListener('error', function (e) {
    var t = e.target;
    if (t && (t.tagName === 'SCRIPT' || t.tagName === 'LINK') && (t.src || t.href)) {
      if (/three/.test(t.src || '')) return; // fallback CDN ditangani index.html
      return bootFail('Gagal memuat file: ' + (t.src || t.href).split('/').slice(-2).join('/') + '. Pastikan semua folder (js, css, vendor, assets) terunggah ke GitHub.');
    }
    bootFail('Terjadi error: ' + (e.message || 'tidak diketahui') + (e.filename ? ' (' + e.filename.split('/').pop() + ':' + e.lineno + ')' : ''));
  }, true);
  window.addEventListener('unhandledrejection', function () {});
  if (!window.THREE) return bootFail('Three.js gagal dimuat. Pastikan file vendor/three.min.js ada di repo, atau cek koneksi internet.');
  try {
    var c = document.createElement('canvas');
    if (!(c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl'))) bootFail('Perangkat/browser ini tidak mendukung WebGL. Coba Chrome terbaru atau aktifkan akselerasi hardware.');
  } catch (e) { bootFail('WebGL tidak tersedia di perangkat ini.'); }
})();
