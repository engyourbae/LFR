/* ============================ UPDATE: PERFORMA (hemat GPU, HP tidak panas) ============================
   Tampilan & grafik TIDAK diubah di perangkat yang kuat. Hanya bekerja bila perlu:
   1. Batas 60 FPS: layar 90/120 Hz tidak merender 2× lebih banyak untuk gerakan yang sama (paling berpengaruh ke panas).
   2. Bayangan diperbarui tiap 2 frame (3 frame bila FPS turun): bayangan bergerak pelan, selisihnya tak terlihat.
   3. Resolusi adaptif: baru turun bertahap (maks 1 langkah tiap beberapa detik) kalau FPS benar-benar jatuh,
      dan naik lagi sendiri saat perangkat kembali lega.
   4. Tab/aplikasi di latar belakang: render dihentikan total.
   (WebGL/Three.js sudah memakai GPU; GPUI adalah framework Rust desktop sehingga tidak bisa dipakai di browser.) */
(function () {
  const P = { cap: 60, fps: 60, ratio: renderer.getPixelRatio(), base: renderer.getPixelRatio(), minRatio: 0.75, shadowN: 2, hidden: document.hidden };
  let due = 0, lastRun = 0, acc = 0, frames = 0, tmark = performance.now(), goodSecs = 0, cool = 0, fc = 0;

  /* 1. batas FPS + berhenti saat tersembunyi */
  const _raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = function (cb) {
    return _raf(function w(now) {
      const step = 1000 / P.cap;   // jadwal akumulatif: layar 90/144 Hz tetap rata-rata 60, bukan 45/48
      if (P.hidden) { _raf(w); return; }
      if (now < due - 2) { _raf(w); return; }
      due = Math.max(due + step, now);
      acc += now - lastRun; frames++; lastRun = now; cb(now);
    });
  };
  document.addEventListener('visibilitychange', () => { P.hidden = document.hidden; if (!P.hidden) lastRun = performance.now(); });

  /* 2. bayangan tidak dihitung ulang tiap frame */
  renderer.shadowMap.autoUpdate = false;
  const _render = renderer.render.bind(renderer);
  renderer.render = function (s, c) { if (fc++ % (P.shadowN * (typeof coarse !== 'undefined' && coarse ? 2 : 1) * (typeof env !== 'undefined' && env.storm > 0.4 ? 3 : 1)) === 0) renderer.shadowMap.needsUpdate = true; _render(s, c); };

  /* 3. resolusi adaptif, dievaluasi tiap 1 detik */
  setInterval(() => {
    if (P.hidden) return;
    const now = performance.now(), dtS = (now - tmark) / 1000; tmark = now;
    if (!frames) return;
    const ms = acc / frames; P.fps = frames / dtS; acc = 0; frames = 0;
    const badai = typeof env !== 'undefined' && env.storm > 0.4;
    const inti = window.LutioCore;
    if (inti && inti.core_governor) {                       // keputusan dari Rust
      const r = inti.core_governor(ms, P.cap, badai ? 1 : 0, P.ratio, P.base, P.minRatio);
      if (r !== P.ratio) { P.shadowN = r < P.ratio ? 3 : (r >= P.base ? 2 : P.shadowN); P.ratio = r; renderer.setPixelRatio(r); resize(); }
      return;
    }
    if (cool > 0) cool--;                                   // cadangan JS bila WASM gagal
    const step = 1000 / P.cap, slow = P.cap >= 60 ? 24 : step * 1.2, fast = P.cap >= 60 ? 18.5 : step * 1.05;
    const stormy = typeof env !== 'undefined' && env.storm > 0.4;   // jangan naikkan lagi selagi badai (mencegah naik-turun)
    if (ms > slow && cool === 0 && P.ratio > P.minRatio) {            // di bawah ±42 FPS: turunkan satu langkah
      P.ratio = Math.max(P.minRatio, P.ratio - 0.25); renderer.setPixelRatio(P.ratio); resize(); P.shadowN = 3; cool = 4; goodSecs = 0;
    } else if (ms < fast && !stormy) {
      if (++goodSecs >= 8 && cool === 0 && P.ratio < P.base) {       // lega 8 detik: naikkan lagi
        P.ratio = Math.min(P.base, P.ratio + 0.25); renderer.setPixelRatio(P.ratio); resize(); cool = 6; goodSecs = 0;
        if (P.ratio >= P.base) P.shadowN = 2;
      }
    } else goodSecs = 0;
  }, 1000);
  window.LFPerf = P;
})();
