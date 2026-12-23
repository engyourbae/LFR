/* UPDATE v16: daftarkan service worker dan cek versi baru tiap 5 menit / saat kembali ke game */
(function () {
  'use strict';
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./sw.js').catch(e => console.warn('sw', e));
  const cek = () => { if (!document.hidden && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage('cek'); };
  navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'versi-baru') showToast('Versi baru siap. Tutup lalu buka lagi game.', 'sparkle'); });
  document.addEventListener('visibilitychange', cek);
  setTimeout(cek, 8000); setInterval(cek, 300000);
})();
