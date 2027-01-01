/* Panel FPS. Hitungan game sekarang selalu lewat Rust (lihat js/inti.js). */
(function () {
  (function panel() {
    const el = document.createElement('div'); let small = false, frames = 0, worst = 0, last = performance.now(), t0 = last;
    el.id = 'fpsPanel';
    el.style.cssText = 'position:fixed;left:calc(env(safe-area-inset-left,0px) + 8px);bottom:calc(env(safe-area-inset-bottom,0px) + 8px);z-index:21;font:11px/1.35 ui-monospace,Menlo,Consolas,monospace;color:#fff;background:rgba(0,0,0,.6);padding:4px 8px;border-radius:8px;white-space:pre;user-select:none;cursor:pointer';
    el.onclick = () => { small = !small; };
    document.body.appendChild(el);
    /* hitung frame dari pemanggilan render (tanpa menambah requestAnimationFrame, agar pengatur resolusi otomatis tidak terganggu) */
    if (typeof renderer !== 'undefined' && renderer.render) {
      const _r = renderer.render.bind(renderer);
      renderer.render = function (sc, cam) { const n = performance.now(); worst = Math.max(worst, n - last); last = n; frames++; _r(sc, cam); };
    }
    setInterval(() => {
      const now = performance.now(), fps = Math.round(frames * 1000 / (now - t0));
      el.textContent = small ? 'FPS ' + fps : 'FPS ' + fps + '  (frame terburuk ' + Math.round(worst) + ' ms)\nInti: Rust';
      frames = 0; worst = 0; t0 = now;
    }, 500);
  })();
})();
