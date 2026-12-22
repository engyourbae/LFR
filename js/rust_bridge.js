/* V1 RUST: memuat modul WebAssembly. Opsional: jika gagal, game tetap berjalan penuh dengan JavaScript. */
(function () {
  const ABI = 4;
  window.LutioCore = null;

  /* Panel FPS (V4): tampil di kedua mode. Ketuk panel untuk mengecilkan/membesarkan. */
  const stat = { us: 0, n: 0 }, want = /[?&]rust=1/.test(location.search);
  let modeName = 'JS'; const jsGrowth = typeof updateGrowth === 'function' ? updateGrowth : null;
  function instrument(fn) { return function (dt) { const t = performance.now(); fn(dt); stat.us += (performance.now() - t) * 1000; stat.n++; }; }
  function setGrowth(fn, name) { if (typeof updateGrowth !== 'function') return; updateGrowth = instrument(fn); modeName = name; stat.us = 0; stat.n = 0; }
  try { setGrowth(updateGrowth, 'JS'); } catch (_) { }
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
      const now = performance.now(), fps = Math.round(frames * 1000 / (now - t0)), g = stat.n ? (stat.us / stat.n).toFixed(1) : '-';
      el.textContent = small ? 'FPS ' + fps : 'FPS ' + fps + '  (frame terburuk ' + Math.round(worst) + ' ms)\nPertumbuhan: ' + modeName + (want && modeName === 'JS' ? ' (Rust gagal)' : '') + '  ' + g + ' \u00b5s/frame';
      frames = 0; worst = 0; t0 = now;
    }, 500);
  })();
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
      /* V4: pertumbuhan lewat Rust hanya jika URL memakai ?rust=1 (bawaan: JS asli) */
      if (want) { setGrowth(window.LutioRust.growth, 'Rust'); console.info('[LutioCore] pertumbuhan memakai Rust'); }
    })
    .catch(e => console.warn('[LutioCore] tidak aktif:', e.message));

  /* Pembungkus string untuk ekspor Rust */
  function outStr(x) { const e = window.LutioCore; return new TextDecoder().decode(new Uint8Array(e.memory.buffer, x, e.core_out_len())); }
  window.LutioRust = {
    growthJS: jsGrowth,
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
      return bad.concat(this.parityInventory(), this.parityGrowth());
    },
    /* V3: operasi tas lewat Rust. op: 0 urut+filter, 1 item terbuang, 2 total kg, 3 slot pajangan, 4 nama+jenis */
    inventory(op, bag, display, arg) {
      const e = LutioCore, b = new TextEncoder().encode(JSON.stringify({ bag, display })), p = e.core_alloc(b.length);
      new Uint8Array(e.memory.buffer, p, b.length).set(b);
      const r = outStr(e.core_inventory(op, p, b.length, arg || 0)); e.core_free(p, b.length);
      return JSON.parse(r);
    },
    /* V4: pengganti updateGrowth(dt) dengan struktur sama, hitungan di Rust */
    growth(dt) {
      const e = LutioCore;
      LOCATIONS.forEach(loc => {
        const plots = state.plotsByLoc[loc.id], rainy = loc.id !== 'kaca' && env.rain > 0.45 ? 1 : 0;
        plots.forEach(p => {
          if (p.unlocked && p.cropId) {
            const w = e.core_watered_after(p.watered ? 1 : 0, rainy);
            if (rainy) p.watered = true;
            p.growth = e.core_growth(p.growth, dt, loc.speedMult, w);
          }
        });
      });
    },
    parityGrowth() {
      const e = LutioCore, bad = [], J = JSON.stringify, rnd = n => Math.floor(Math.random() * n), orig = jsGrowth, rain0 = env.rain, snap = J(state.plotsByLoc);
      try {
        for (let t = 0; t < 300; t++) {
          const base = {}; LOCATIONS.forEach(l => { base[l.id] = state.plotsByLoc[l.id].map(() => ({ unlocked: Math.random() < 0.8, cropId: Math.random() < 0.7 ? CROPS[rnd(CROPS.length)].id : null, growth: Math.random() * 100, watered: Math.random() < 0.5, mutation: null, sizeTier: rnd(3) })); });
          const dt = Math.random() * 0.1; env.rain = Math.random();
          state.plotsByLoc = JSON.parse(J(base)); orig(dt); const a = J(state.plotsByLoc);
          state.plotsByLoc = JSON.parse(J(base)); this.growth(dt); const b = J(state.plotsByLoc);
          if (a !== b) { bad.push('growth ' + dt + ' rain ' + env.rain); break; }
        }
      } finally { state.plotsByLoc = JSON.parse(snap); env.rain = rain0; }
      for (let i = 0; i < 2000; i++) {
        const g = Math.random() * 120, c = CROPS[rnd(CROPS.length)], ci = CROPS.indexOf(c), tier = rnd(3), pct = clamp(g / c.dur, 0, 1), sv = SIZE_VIS[tier];
        if (e.core_growth_pct(g, c.dur) !== pct) bad.push('pct');
        if (e.core_leaf_scale(pct, tier) !== (0.22 + 0.78 * smooth(0, 0.85, pct)) * (1 + (sv - 1) * 0.5)) bad.push('leaf');
        if (e.core_fruit_scale(pct, tier) !== Math.max(0.01, smooth(0.5, 1, pct)) * sv) bad.push('fruit');
        if (e.core_lightning_boost(ci) !== c.dur * 0.04) bad.push('petir');
        if (bad.length > 10) break;
      }
      return bad;
    },
    parityInventory() {
      const e = LutioCore, bad = [], J = JSON.stringify, rnd = n => Math.floor(Math.random() * n), F = ['all', 'normal', 'big', 'mut', 'mutbig'];
      for (let t = 0; t < 400; t++) {
        const n = rnd(40), bag = [];
        for (let i = 0; i < n; i++) {
          const it = { id: i + 1 + (t % 7) * 100, crop: CROPS[rnd(CROPS.length)].id, mut: Math.random() < 0.5 ? null : MUTATIONS[rnd(MUTATIONS.length)].id, sz: rnd(3), kg: [0.5, 1, 1, 2, 2.5][rnd(5)] };
          if (Math.random() < 0.1) delete it.kg; if (Math.random() < 0.2) it.fav = true;
          bag.push(it);
        }
        const display = [0, 1, 2, 3].map(() => Math.random() < 0.3 ? null : (bag.length && Math.random() < 0.85 ? bag[rnd(bag.length)].id : 99999));
        F.forEach((f, fi) => {
          const ref = bag.filter(filterFn(f)).sort((a, b) => itemRank(b) - itemRank(a)).map(x => x.id);
          if (J(this.inventory(0, bag, display, fi)) !== J(ref)) bad.push('inv sort ' + f);
        });
        [0, 1].forEach(mode => {
          let lo = null; bag.forEach(x => { if ((mode ? !x.fav : true) && display.indexOf(x.id) < 0 && (!lo || itemRank(x) < itemRank(lo))) lo = x; });
          if (this.inventory(1, bag, display, mode) !== (lo ? lo.id : -1)) bad.push('inv evict ' + mode);
        });
        if (this.inventory(2, bag, display) !== bag.reduce((a, b) => a + (b.kg || 0), 0) && bag.some(x => x.kg !== undefined)) bad.push('inv kg');
        const idOf = id => bag.find(x => x.id === id) || null;
        let s = display.findIndex(x => x == null || !idOf(x));
        if (s < 0) { let lo = 1e9; display.forEach((x, k) => { const r = itemRank(idOf(x)); if (r < lo) { lo = r; s = k; } }); }
        if (this.inventory(3, bag, display) !== s) bad.push('inv slot');
        const nm = this.inventory(4, bag, display);
        bag.forEach((x, i) => { if (nm[i].kind !== itemKind(x) || getCrop(x.crop).id !== nm[i].crop) bad.push('inv kind'); });
        if (bad.length > 20) break;
      }
      for (let ci = 0; ci < CROPS.length; ci++) for (let mj = -1; mj < MUTATIONS.length; mj++) for (let sz = 0; sz < 3; sz++) {
        const mo = mj < 0 ? null : MUTATIONS[mj], ref = Math.max(1, Math.round(CROPS[ci].coin * (mo ? mo.mult : 1) * SIZES[sz].coin * 0.25));
        if (e.core_sell_price(ci, mj, sz) !== ref) bad.push('price ' + [ci, mj, sz]);
      }
      return bad;
    }
  };
})();
