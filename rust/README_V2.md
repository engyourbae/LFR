# V2 — Konfigurasi, rumus murni, dan normalisasi save

Dipindah ke Rust (JavaScript lama TETAP dipakai game; Rust baru terhubung lewat bridge untuk verifikasi):
- Data CROPS, LOCATIONS (4 awal), MUTATIONS, SIZES, BAG_MAX, OLD_MUT: rust/data/config.json, dihasilkan otomatis dari js/config.js.
- Rumus: mutChance, tierWeights, rollMutation, rollSize, itemRank/Luck/Buff, berat item. Angka acak tetap dibuat JS lalu dikirim ke Rust, supaya hasil bisa dibandingkan persis.
- Normalisasi save (aturan sama dengan load()).

Masih JavaScript: state hidup, save()/load(), bag format lama (butuh angka acak), LOCATIONS tambahan dari modul map (ladang, pantai, dst.), semua mekanik.

Uji: di konsol browser jalankan `LutioRust.parity()`; hasil `[]` berarti sama persis.
Hasil uji saya: 3000 putaran acak sama; 3 contoh save (v2 campur, v2 minimal, bag lama) sama; game terbuka tanpa error. Belum diuji di HP asli dan offline.
