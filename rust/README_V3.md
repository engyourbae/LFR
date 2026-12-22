# V3 — Tas dan item

Ditambahkan di Rust (JS lama TETAP dipakai game; Rust terhubung lewat bridge dan diverifikasi):
- Filter tas (Semua/Normal/Besar/Mutasi/Mutasi Besar) dan urutan peringkat (stabil, sama dengan sort JS).
- Item yang dibuang saat tas penuh (aturan ui.js dan aturan v3.js yang mengecualikan favorit), serta item yang dipajang tidak ikut dibuang.
- Total berat, slot pajangan untuk item baru, nama jenis item, harga jual (25% nilai dasar, minimal 1).

Masih JavaScript: penyimpanan tas, render UI tas, tombol jual/favorit/pajang, pengecekan BAG_MAX, pembuatan item saat panen.
Semua ID item, tanaman, dan mutasi tidak diubah.

Uji: konsol browser `LutioRust.parity()` ([] = sama). Mencakup 400 tas acak (urutan, filter, buang, slot, jenis) dan seluruh kombinasi harga jual.
