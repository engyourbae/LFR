/* UPDATE v12: berhenti total saat ditinggal, map lain tidak menghitung dunia utama, mode adem di HP */
(function () {
  'use strict';
  /* 1. ditinggal: suara dan animasi CSS ikut berhenti */
  const wake = ensureAudio;
  ensureAudio = function () { if (!document.hidden) wake(); };
  function sleep() { document.documentElement.classList.add('tidur'); if (AU.ctx && AU.ctx.state === 'running') AU.ctx.suspend().catch(() => {}); }
  function bangun() { document.documentElement.classList.remove('tidur'); if (AU.ctx && AU.ctx.state === 'suspended') AU.ctx.resume().catch(() => {}); }
  document.addEventListener('visibilitychange', () => document.hidden ? sleep() : bangun());
  addEventListener('pagehide', sleep); addEventListener('pageshow', () => { if (!document.hidden) bangun(); });
  document.addEventListener('freeze', sleep);
  if (document.hidden) sleep();

  /* 2. hiasan dunia utama (koi, riak, goyangan): tidak dihitung di map lain, di HP cukup 20x per detik */
  const world = updateWorld; let acc = 0;
  updateWorld = function (dt, t) {
    if (window.LFMaps && LFMaps.active()) { updateLamps(t, 0); return; }
    acc += dt; if (coarse && acc < 0.048) return;
    world(acc, t); acc = 0;
  };

  /* 3. sekali saja: kembalikan batas FPS HP ke 30 (tetap bisa diubah lagi di Atur grafik) */
  try {
    if (coarse && !localStorage.getItem('lfr_adem')) {
      localStorage.setItem('lfr_adem', '1'); localStorage.setItem('lfr_fps', '30'); LFPerf.max = 30;
      const b = document.querySelector('[data-fps]'); if (b) b.textContent = 'Batas FPS: 30 (ketuk untuk 60)';
    }
  } catch (_) { }
})();
