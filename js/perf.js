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
  let due = 0, lastRun = 0, acc = 0, frames = 0, tmark = performance.now(), fc = 0;

  /* 1. batas FPS + berhenti saat tersembunyi */
  const _raf = window.requestAnimationFrame.bind(window);
  const _caf = window.cancelAnimationFrame.bind(window), jadwal = new Map();
  let nomor = 0;   // nomor tetap: pembatalan tetap berlaku walau frame dijadwalkan ulang
  window.cancelAnimationFrame = function (id) { if (jadwal.has(id)) { _caf(jadwal.get(id)); jadwal.delete(id); } };
  window.requestAnimationFrame = function (cb) {
    const id = ++nomor;
    const w = function (now) {
      const step = 1000 / P.cap;   // jadwal akumulatif: layar 90/144 Hz tetap rata-rata 60, bukan 45/48
      if (P.hidden || (now !== lastRun && now < due - 2)) { jadwal.set(id, _raf(w)); return; }
      jadwal.delete(id);
      if (now !== lastRun) { due = Math.max(due + step, now); acc += now - lastRun; frames++; lastRun = now; }   // jatah dihitung per frame layar, bukan per animasi
      cb(now);
    };
    jadwal.set(id, _raf(w));
    return id;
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
    const r = LutioCore.core_governor(ms, P.cap, badai ? 1 : 0, P.ratio, P.base, P.minRatio);   // keputusan dari Rust
    if (r !== P.ratio) { P.shadowN = r < P.ratio ? 3 : (r >= P.base ? 2 : P.shadowN); P.ratio = r; renderer.setPixelRatio(r); resize(); }
  }, 1000);
  window.LFPerf = P;
})();
