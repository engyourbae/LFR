# Luti'O Farmstead — Audit & V1 (Project Foundation)

## Arsitektur aktual
- Three.js (vendor/three.min.js, cadangan CDN) + script klasik yang berbagi scope global, urutan muat di index.html menentukan.
- Fondasi: boot → config (data, state, save/load) → audio, icons, ui → engine → crops, world, plots, effects, creatures → game (loop).
- Lapisan tambahan (ext, grades, missions, shop, maps, v1–v7) banyak membungkus/menimpa fungsi lama (contoh: ext.js membungkus save, plantAt, harvestPlot).
- Di luar daftar master prompt: screen.js, v1–v5.js, v7.js, css/v1–v6.css.
- Save: lutio_farmstead_save_v1 (v: 2), lutio_farmstead_ext_v1, lf_gfx, lf_hint, lf_hidemap.

## Dipertahankan di browser
Three.js, HTML/CSS, DOM, Web Audio, Service Worker, localStorage, fullscreen/orientasi.

## Pilihan teknologi
- Rust + WASM + Three.js (dipilih): visual tidak berubah, ukuran kecil, bisa bertahap.
- Bevy: menulis ulang seluruh dunia, build besar, risiko tinggi.
- wgpu sendiri: paling mahal, dukungan WebGPU di HP belum merata.
(Penilaian teknis umum, belum dibenchmark.)

## Kandidat pindah ke Rust
Konfigurasi/state (V2), tas (V3), pertumbuhan & mutasi (V4), ekonomi & misi (V5).

## Risiko
1. Variabel global dan monkeypatch: memindah satu fungsi bisa melewati pembungkusnya.
2. Banyak Math.random: uji paritas butuh sumber acak yang bisa diinjeksi.
3. Pertumbuhan memakai dt loop render (maks 0,1 dtk), jadi melambat di bawah 10 fps. V4 harus memutuskan: tiru persis atau perbaiki (butuh persetujuan).
4. Data save lama (termasuk format tas lama) harus tetap terbaca.

## Struktur & deploy
rust/ (sumber), wasm/ (hasil build, di-commit), js/rust_bridge.js. Folder lama tidak dipindah.
GitHub Pages: cukup unggah file; tidak perlu build di GitHub.

## Build ulang
    cd rust
    rustup target add wasm32-unknown-unknown
    cargo test
    cargo build --release --target wasm32-unknown-unknown
    cp target/wasm32-unknown-unknown/release/lutio_core.wasm ../wasm/
V1 tanpa wasm-bindgen.

## Hasil uji V1
- cargo test: 1 lulus (versi ABI Rust = bridge).
- Chromium headless: versi lama dan V1 tanpa error halaman; modul Rust aktif; tanpa file wasm game tetap jalan.
- Belum diuji: HP asli, offline, GitHub Pages, gameplay manual.

## Status
Dipindah ke Rust: belum ada logika game. Semua mekanik masih JavaScript.
