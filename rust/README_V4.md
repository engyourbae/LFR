# V4 — Tanaman dan pertumbuhan

Di Rust: penambahan pertumbuhan per langkah (siram x1,65, kecepatan lokasi), siram otomatis saat hujan, persen tumbuh, ukuran daun dan buah per tahap, bonus petir (4% durasi).
Peluang mutasi/ukuran saat tanam memakai rumus V2.

Cara mencoba: buka game dengan `?rust=1` di akhir alamat, contoh `.../LFR/?rust=1`. Tanpa itu game memakai JavaScript asli.
Keputusan tertunda: pertumbuhan masih mengikuti dt render (maks 0,1 dtk per frame), sama dengan aslinya, jadi melambat di bawah 10 fps. Memperbaikinya mengubah mekanik, menunggu persetujuan.
Masih JavaScript: tampilan tanaman, interaksi ketuk petak, efek awan/petir, panen (V5).
Uji: `LutioRust.parity()` (sekarang termasuk 300 simulasi pertumbuhan semua lokasi, dengan hujan acak, dan 2000 sampel tampilan).

## Panel FPS (pembaruan V4)
Kiri bawah layar, tampil di kedua mode. Menunjukkan FPS, frame terburuk (ms), mode pertumbuhan (JS atau Rust), dan waktu hitung pertumbuhan per frame. Ketuk panel untuk mengecilkan.
Benchmark 120 petak, 3000 langkah: JS 6,9 µs, Rust 7,1 µs per langkah. Hampir sama, karena hitungannya sangat ringan dan dipanggil per petak.
