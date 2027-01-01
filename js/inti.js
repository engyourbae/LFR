/* Muat modul Rust (WASM) sebelum skrip game lain. Sinkron, agar semua fungsi langsung siap. */
(function () {
  try {
    const x = new XMLHttpRequest();
    x.open('GET', './wasm/lutio_core.wasm', false);
    x.overrideMimeType('text/plain; charset=x-user-defined');
    x.send();
    if (x.status !== 200) throw new Error('HTTP ' + x.status);
    const t = x.responseText, b = new Uint8Array(t.length);
    for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i) & 255;
    window.LutioCore = new WebAssembly.Instance(new WebAssembly.Module(b), {}).exports;
  } catch (e) { bootFail('Modul Rust gagal dimuat: ' + e.message); throw e; }
})();
