/* UPDATE v16: daftarkan service worker dan cek versi baru tiap 5 menit / saat kembali ke game */
(function () {
  'use strict';
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./sw.js').catch(e => console.warn('sw', e));
})();
