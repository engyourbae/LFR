/* Layar "Unduh data": simpan semua file game ke perangkat sekali, lalu main offline */
(async function () {
  'use strict';
  if (!window.caches || !self.LF_ASSETS) return;
  const cache = await caches.open(self.LF_CACHE);
  const ada = await Promise.all(self.LF_ASSETS.map((a) => cache.match(a)));
  const kurang = self.LF_ASSETS.filter((_, i) => !ada[i]);
  if (!kurang.length) return;

  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;inset:0;z-index:999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;background:#16301f;color:#fff;font:600 15px system-ui,sans-serif;text-align:center';
  el.innerHTML = '<h2 style="margin:0">Unduh data game</h2><div>Sekali saja, sekitar 2 MB. Setelah itu bisa dimainkan offline.</div><progress max="' + kurang.length + '" value="0" style="width:min(320px,80vw);height:16px"></progress><div></div><button class="btn btn-primary">Unduh sekarang</button><button class="btn">Lewati</button>';
  const bar = el.querySelector('progress'), info = bar.nextElementSibling, [ya, lewati] = el.querySelectorAll('button');
  lewati.onclick = () => el.remove();
  ya.onclick = async () => {
    ya.disabled = true;
    let n = 0, gagal = 0;
    for (const a of kurang) {
      try { const r = await fetch(a, { cache: 'reload' }); if (!r.ok) throw 0; await cache.put(a, r); }
      catch (_) { gagal++; }
      bar.value = ++n; info.textContent = Math.round(n * 100 / kurang.length) + '%';
    }
    if (gagal) { info.textContent = gagal + ' file gagal. Cek internet, lalu coba lagi.'; kurang.length = 0; for (const a of self.LF_ASSETS) if (!(await cache.match(a))) kurang.push(a); bar.max = kurang.length; ya.disabled = false; return; }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
    info.textContent = 'Selesai. Selamat berkebun!';
    setTimeout(() => el.remove(), 900);
  };
  document.body.appendChild(el);
})();
