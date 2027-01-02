<div align="center">

<img src="assets/readme-banner.svg" alt="Luti'O Farmstead" width="100%">

[![Main Sekarang](https://img.shields.io/badge/▶_MAIN_SEKARANG-2ea44f?style=for-the-badge)](https://engyourbae.github.io/LFR/)
[![Download](https://img.shields.io/badge/⬇_DOWNLOAD_ZIP-1f6feb?style=for-the-badge)](https://github.com/engyourbae/LFR/archive/refs/heads/main.zip)

![3D](https://img.shields.io/badge/3D-Three.js-black?style=flat-square&logo=threedotjs)
![Rust](https://img.shields.io/badge/Inti-Rust_WASM-orange?style=flat-square&logo=rust)
![SQLite](https://img.shields.io/badge/Simpanan-SQLite-003B57?style=flat-square&logo=sqlite)
![PWA](https://img.shields.io/badge/PWA-Bisa_Offline-5A0FC8?style=flat-square&logo=pwa)

**Game berkebun 3D yang bisa dimainkan langsung di browser, di HP maupun komputer.**

</div>

## 🌱 Yang Bisa Dilakukan

| | Fitur | Keterangan |
|:-:|---|---|
| 🥕 | **Berkebun** | Tanam, siram, pupuk, lalu panen |
| ⚡ | **Mutasi** | Awan datang menyambar tanaman dengan petir warna tier |
| 🗺️ | **Banyak dunia** | Ladang, Pantai, Salju, Kristal, Sakura, Gurun |
| 🐶 | **Bobi** | Penjaga kebun dari hama, kemampuannya bisa dinaikkan |
| 🏆 | **Pameran** | Pajang hasil panen terbaik |
| 🎯 | **Misi & Shop** | Selesaikan misi dan buka benih baru |

## 🚀 Cara Main

1. Tekan **Main Sekarang**.
2. Tunggu unduhan pertama selesai (butuh internet sekali).
3. Pilih **Pasang / Tambahkan ke layar utama** supaya seperti aplikasi.
4. Setelah itu bisa dimainkan **offline**.

> 💾 Simpanan ada di perangkatmu. Menghapus data browser akan menghapus progres.

## 🛠️ Jalankan di Komputer

Ekstrak zip, lalu di dalam foldernya:

```bash
python -m http.server 8000
```

Buka `http://localhost:8000`. Membuka `index.html` langsung dengan klik ganda tidak akan berjalan.

## 📁 Struktur

```
index.html   halaman utama
js/  css/    kode dan tampilan game
rust/  wasm/ inti hitungan game (Rust)
vendor/      Three.js, SQLite, font
assets/      ikon dan gambar
sw.js        mode offline
```

<div align="center">

Dibuat oleh [engyourbae](https://github.com/engyourbae) 🌻

</div>
