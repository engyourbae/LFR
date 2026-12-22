# V4 — Tanaman dan pertumbuhan

Di Rust: penambahan pertumbuhan per langkah (siram x1,65, kecepatan lokasi), siram otomatis saat hujan, persen tumbuh, ukuran daun dan buah per tahap, bonus petir (4% durasi).
Peluang mutasi/ukuran saat tanam memakai rumus V2.

Cara mencoba: buka game dengan `?rust=1` di akhir alamat, contoh `.../LFR/?rust=1`. Tanpa itu game memakai JavaScript asli.
Keputusan tertunda: pertumbuhan masih mengikuti dt render (maks 0,1 dtk per frame), sama dengan aslinya, jadi melambat di bawah 10 fps. Memperbaikinya mengubah mekanik, menunggu persetujuan.
Masih JavaScript: tampilan tanaman, interaksi ketuk petak, efek awan/petir, panen (V5).
Uji: `LutioRust.parity()` (sekarang termasuk 300 simulasi pertumbuhan semua lokasi, dengan hujan acak, dan 2000 sampel tampilan).
