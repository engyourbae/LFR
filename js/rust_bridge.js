/* V1 RUST: memuat modul WebAssembly. Opsional: jika gagal, game tetap berjalan penuh dengan JavaScript. */
(function () {
  const ABI = 2;
  window.LutioCore = null;
  if (!window.WebAssembly) return;
  fetch('./wasm/lutio_core.wasm')
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
    .then(b => WebAssembly.instantiate(b, {}))
    .then(({ instance }) => {
      const v = instance.exports.core_abi_version();
      if (v !== ABI) throw new Error('versi modul ' + v + ' tidak cocok');
      window.LutioCore = instance.exports;
      window.LutioCore.mem = instance.exports.memory;
      console.info('[LutioCore] Rust aktif, ABI ' + v);
    })
    .catch(e => console.warn('[LutioCore] tidak aktif:', e.message));

  /* Pembungkus string untuk ekspor Rust */
  function outStr(x) { const e = window.LutioCore; return new TextDecoder().decode(new Uint8Array(e.memory.buffer, x, e.core_out_len())); }
  window.LutioRust = {
    config() { return JSON.parse(outStr(LutioCore.core_config_json())); },
    normalizeSave(raw) {
      const e = LutioCore, b = new TextEncoder().encode(raw), p = e.core_alloc(b.length);
      new Uint8Array(e.memory.buffer, p, b.length).set(b);
      const r = outStr(e.core_normalize_save(p, b.length)); e.core_free(p, b.length);
      return r ? JSON.parse(r) : null;
    },
    /* Uji paritas Rust vs JS (V2). Panggil dari konsol: LutioRust.parity() -> daftar selisih ([] = sama persis) */
    parity() {
      const e = LutioCore, bad = [], cfg = this.config(), J = JSON.stringify;
      [['LOCATIONS', LOCATIONS.slice(0, 4)], ['CROPS', CROPS], ['MUTATIONS', MUTATIONS], ['SIZES', SIZES], ['BAG_MAX', BAG_MAX], ['STORAGE_KEY', STORAGE_KEY], ['OLD_MUT', OLD_MUT]]
        .forEach(([k, v]) => { if (J(cfg[k]) !== J(v)) bad.push('data ' + k); });
      const mr = Math.random;
      try {
        for (let n = 0; n < 3000; n++) {
          const r1 = mr(), r2 = mr(), r3 = mr(), L = Math.floor(mr() * 40), loc = mr() < 0.3 ? 'kaca' : 'utama', w = mr() < 0.3 ? 'Badai Petir' : 'Cerah';
          const q = [r1, r2]; Math.random = () => q.shift();
          const m = rollMutation(loc, w, L), mi = m ? MUTATIONS.findIndex(x => x.id === m) : -1;
          if (e.core_roll_mutation(r1, r2, loc === 'kaca', w === 'Badai Petir', L) !== mi) bad.push('rollMutation ' + [r1, r2, L, loc, w]);
          Math.random = () => r3;
          if (e.core_roll_size(r3, L) !== rollSize(L)) bad.push('rollSize ' + [r3, L]);
          if (e.core_mut_chance(loc === 'kaca', w === 'Badai Petir', L) !== mutChance(loc, w, L)) bad.push('mutChance');
          const ci = Math.floor(mr() * CROPS.length), sz = Math.floor(mr() * 3), mj = Math.floor(mr() * (MUTATIONS.length + 1)) - 1, mo = mj < 0 ? null : MUTATIONS[mj];
          Math.random = () => r3;
          const it = { crop: CROPS[ci].id, mut: mo && mo.id, sz, kg: +(mr() * 9).toFixed(2) };
          if (e.core_item_rank(mj, sz, it.kg) !== itemRank(it)) bad.push('itemRank');
          if (e.core_item_luck(mj, sz) !== itemLuck(it)) bad.push('itemLuck');
          if (e.core_item_buff(mj, sz) !== itemBuff(it)) bad.push('itemBuff');
          const kgR = e.core_item_kg(ci, mj, sz, r3), kgJ = CROPS[ci].kg * SIZES[sz].kg * (mo ? 1 + mo.tier * 0.04 : 1) * rand(0.82, 1.22);
          if (kgR.toFixed(2) !== kgJ.toFixed(2)) bad.push('item_kg');
          if (bad.length > 20) break;
        }
      } finally { Math.random = mr; }
      return bad;
    }
  };
})();
