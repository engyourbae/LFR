/* UPDATE v19: air hujan di kaca — satu aliran utuh (kepala + jejak) yang meliuk */
(function () {
  'use strict';
  const c = document.createElement('canvas'); c.id = 'kaca'; document.body.appendChild(c);
  const x = c.getContext('2d'), S = 0.6;   // resolusi diperkecil agar ringan
  let W = 0, H = 0, air = [], last = 0, jalan = 0;
  const acak = (a, b) => a + Math.random() * (b - a);
  const baru = atas => ({ x: acak(0.03, 0.97) * W, y: atas ? acak(-0.2, 0.1) * H : acak(0, 0.6) * H, r: acak(3.5, 6) * S * 1.4, v: acak(25, 70) * S, f: acak(0, 6.3), a: acak(5, 13) * S, jeda: 0, jejak: [] });
  function ukur() { W = c.width = Math.round(innerWidth * S); H = c.height = Math.round(innerHeight * S); air = Array.from({ length: 11 }, () => baru(false)); }
  addEventListener('resize', ukur); ukur();
  function gambar(now) {
    jalan = requestAnimationFrame(gambar);
    if (window.KARTU_AKTIF || document.getElementById('labModal').classList.contains('open')) return;   // pameran terbuka: tetesan hujan diam
    const dt = Math.min(0.06, (now - last) / 1000); if (dt < 0.032) return; last = now;
    x.clearRect(0, 0, W, H); x.lineCap = 'round';
    air.forEach((d, i) => {
      if (d.jeda > 0) d.jeda -= dt; else { d.y += d.v * dt; if (Math.random() < 0.012) d.jeda = acak(0.2, 0.9); }   // tertahan lalu meluncur
      const px = d.x + Math.sin(d.y / (26 * S) + d.f) * d.a + Math.sin(d.y / (11 * S) + d.f * 2) * d.a * 0.35;
      const j = d.jejak, u = j[j.length - 1];
      if (!u || d.y - u.y > 4 * S) { j.push({ x: px, y: d.y }); if (j.length > 26) j.shift(); }
      const titik = j.concat({ x: px, y: d.y });
      for (let k = 1; k < titik.length; k++) {   // jejak menipis ke atas dan tersambung ke tetesan
        const t = k / (titik.length - 1);
        x.strokeStyle = 'rgba(222,240,255,' + (0.05 + t * 0.4) + ')'; x.lineWidth = d.r * (0.25 + t * 1.15);
        x.beginPath(); x.moveTo(titik[k - 1].x, titik[k - 1].y); x.lineTo(titik[k].x, titik[k].y); x.stroke();
      }
      x.fillStyle = 'rgba(190,220,245,.55)'; x.beginPath(); x.ellipse(px, d.y, d.r * 0.9, d.r * 1.15, 0, 0, 6.3); x.fill();
      x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(px - d.r * 0.3, d.y - d.r * 0.4, d.r * 0.25, 0, 6.3); x.fill();
      if (d.y > H + 20) air[i] = baru(true);
    });
  }
  setInterval(() => {   // hanya bekerja saat hujan
    const hujan = !!document.querySelector('#wx .rain.on');
    if (hujan && !jalan) { ukur(); last = performance.now(); jalan = requestAnimationFrame(gambar); }
    else if (!hujan && jalan) { cancelAnimationFrame(jalan); jalan = 0; x.clearRect(0, 0, W, H); }
  }, 600);
})();
