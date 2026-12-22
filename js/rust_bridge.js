/* V1 RUST: memuat modul WebAssembly. Opsional: jika gagal, game tetap berjalan penuh dengan JavaScript. */
(function () {
  const ABI = 1;
  window.LutioCore = null;
  if (!window.WebAssembly) return;
  fetch('./wasm/lutio_core.wasm')
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
    .then(b => WebAssembly.instantiate(b, {}))
    .then(({ instance }) => {
      const v = instance.exports.core_abi_version();
      if (v !== ABI) throw new Error('versi modul ' + v + ' tidak cocok');
      window.LutioCore = instance.exports;
      console.info('[LutioCore] Rust aktif, ABI ' + v);
    })
    .catch(e => console.warn('[LutioCore] tidak aktif:', e.message));
})();
