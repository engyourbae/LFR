# Perubahan (optimasi tahap 1)

| File | Perubahan |
|---|---|
| js/perf.js | Pembatas 60 FPS memakai jadwal akumulatif. Sebelumnya layar 90 Hz jatuh ke 45 FPS, 144 Hz ke 48 FPS. Di 90 Hz rata-ratanya 60, tetapi jeda antar-frame tidak sepenuhnya rata. |
| js/effects.js | Partikel dipakai ulang (pooling). Hujan 1100 -> 420 tetes. Tambah riak, percikan, genangan (pool tetap, 3 draw call). |
| js/game.js | Tetes lebih pendek dan lembut; jumlahnya mengikuti kualitas grafik. Genangan hanya di dunia dasar. |
| js/v5.js | Bawaan grafik "Otomatis" (pilihan yang sudah disimpan pemain tetap dipakai). |
| js/v8.js (baru) | Tanaman tumbuh saat aplikasi di latar belakang/ditutup, dihitung dari selisih waktu. |
| index.html, sw.js | Memuat v8.js; cache naik ke v5. |

## Catatan
- Pertumbuhan susulan memakai kecepatan lokasi dan status siram terakhir; hujan selama pergi tidak dihitung. Simpanan lama mulai dihitung setelah dibuka sekali.
- Mengubah jam perangkat bisa mempercepat pertumbuhan.
- Rust/WASM tidak diubah.

## Sudah diuji
Cek sintaks, jalan di Chromium headless tanpa error halaman, dan susulan 100 detik menghasilkan pertumbuhan 100 (lokasi utama, tanpa siram).

## Belum diuji / belum dikerjakan
- FPS, 1% low, RAM, suhu, baterai: belum diukur. Perlu HP asli (panel FPS di game, atau chrome://inspect).
- Badai, banyak hewan/tanaman, pindah map berulang, dan mode ?rust=1: belum diuji.
- Instancing tambahan, LOD, shader, geometri petir, dan migrasi Rust lanjutan: belum dikerjakan.
