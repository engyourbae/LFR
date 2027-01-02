/* ============================ LANDSCAPE & LAYAR PENUH OTOMATIS ============================
   - Sentuhan pertama di layar: masuk fullscreen dan kunci orientasi landscape (HP/tablet).
   - Kalau perangkat belum bisa dikunci (mis. iPhone atau rotasi otomatis mati), game diputar
     lewat CSS sehingga tetap tampil landscape penuh, tanpa overlay "putar layar". */
(function () {
  const root = document.documentElement;
  const standalone = (window.matchMedia && (matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches)) || navigator.standalone;
  /* Bar HP / panel notifikasi muncul: viewport menyusut sedikit. Dalam layar penuh, ukuran game
     dan jarak aman ditahan di ukuran penuh, sehingga bar hanya menimpa tepi, tidak mendorong. */
  let penuh = !!standalone;
  const probe = document.createElement('i');
  probe.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  root.appendChild(probe);
  const maks = {};
  function ukuran() {
    const w = innerWidth, h = innerHeight, k = w > h ? 'l' : 'p', m = maks[k];
    if (document.fullscreenElement || document.webkitFullscreenElement) penuh = true;
    if (coarse && penuh && m && w <= m.w && h <= m.h && w >= m.w * 0.82 && h >= m.h * 0.72) return m;
    const s = getComputedStyle(probe);
    return (maks[k] = { w, h, t: s.paddingTop, r: s.paddingRight, b: s.paddingBottom, l: s.paddingLeft });
  }
  function fit() {
    const fl = FLmode(), u = ukuran();
    window.KUNCI = u;
    root.classList.toggle('kunci', coarse && !fl);
    ['t', 'r', 'b', 'l'].forEach(x => root.style.setProperty('--sa' + x, u[x]));
    root.classList.toggle('fl', fl);
    /* bar HP mendorong jendela ke bawah (tepi bawah tetap): tempel game ke bawah, jadi posisinya di kaca
       layar tidak berubah dan bar hanya menimpa bagian atas */
    root.style.setProperty('--FY', (coarse && !fl ? innerHeight - u.h : 0) + 'px');
    root.style.setProperty('--FW', (fl ? u.h : u.w) + 'px');
    root.style.setProperty('--FH', (fl ? u.w : u.h) + 'px');
    if (typeof resize === 'function') resize();
  }
  async function enter() {
    if (!coarse) return; // hanya perangkat sentuh; di PC tidak memaksa fullscreen
    try {
      /* juga saat terpasang: layar penuh imersif membuat bar HP melayang tembus pandang */
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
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
  document.addEventListener('fullscreenchange', () => {
    /* keluar layar penuh (di browser biasa): lepas ukuran yang ditahan */
    if (!standalone && !document.fullscreenElement && !document.webkitFullscreenElement) { penuh = false; delete maks.l; delete maks.p; }
    setTimeout(fit, 120);
  });
  fit();
})();
