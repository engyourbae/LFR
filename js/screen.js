/* ============================ LANDSCAPE & LAYAR PENUH OTOMATIS ============================
   - Sentuhan pertama di layar: masuk fullscreen dan kunci orientasi landscape (HP/tablet).
   - Kalau perangkat belum bisa dikunci (mis. iPhone atau rotasi otomatis mati), game diputar
     lewat CSS sehingga tetap tampil landscape penuh, tanpa overlay "putar layar". */
(function () {
  const root = document.documentElement;
  const standalone = (window.matchMedia && (matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches)) || navigator.standalone;
  function fit() {
    const fl = FLmode();
    root.classList.toggle('fl', fl);
    root.style.setProperty('--FW', (fl ? innerHeight : innerWidth) + 'px');
    root.style.setProperty('--FH', (fl ? innerWidth : innerHeight) + 'px');
    if (typeof resize === 'function') resize();
  }
  async function enter() {
    if (!coarse) return; // hanya perangkat sentuh; di PC tidak memaksa fullscreen
    try {
      if (!standalone && !document.fullscreenElement && !document.webkitFullscreenElement) {
        const rq = root.requestFullscreen || root.webkitRequestFullscreen;
        if (rq) await rq.call(root, { navigationUI: 'hide' });
      }
    } catch (e) {}
    try { if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch (e) {}
    setTimeout(fit, 150);
  }
  ['pointerup', 'touchend', 'click'].forEach(ev => addEventListener(ev, () => {
    if (!document.fullscreenElement && !document.webkitFullscreenElement) enter();
  }, { capture: true, passive: true }));
  addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200));
  document.addEventListener('fullscreenchange', () => setTimeout(fit, 120));
  fit();
})();
