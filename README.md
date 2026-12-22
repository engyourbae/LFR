# Luti'O Farmstead (3D PWA)

Game berkebun 3D (Three.js) yang berjalan offline sebagai PWA di GitHub Pages: `https://engyourbae.github.io/LF/`

## Struktur
```
index.html          markup + meta tag SEO/OG
manifest.json       konfigurasi PWA
sw.js               service worker (network-first, offline fallback)
css/style.css       seluruh gaya UI
css/extras.css      gaya tambahan: misi, pencapaian Bobi, grade benih, mutasi Prismatic
css/shop.css        gaya tambahan: Shop, stok benih, notifikasi tunggal
css/v1.css          v1: menu statis (tanpa animasi), tanpa blur berat, layar jeda pindah dunia
js/boot.js          pengaman awal (pesan error jelas, cek WebGL)
js/config.js        konstanta, state, simpan/muat
js/audio.js         suara: hujan, guntur, petir, burung, musik, dll
js/icons.js         ikon vektor SVG (pengganti emoji) + gambar bungkus pakan Bobi
js/ui.js            HUD, modal, rail lokasi, buff Pajangan, panen
js/engine.js        renderer, kamera, cahaya, tekstur, helper
js/crops.js         model 3D sayur/buah
js/crops2.js        model 3D 11 benih baru + material mutasi Prismatic
js/world.js         tanah, pagar, pohon, kolam+ikan, rumah Bobi
js/plots.js         petak tanam + Panggung Pajangan 4 pilar
js/effects.js       partikel, awan, petir, hujan, kunang-kunang
js/creatures.js     Bobi dan hama
js/mutcloud.js      awan mutasi: terbang ke tanaman, petir sesuai warna tier, lalu pergi (cuaca cerah)
js/screen.js        landscape + layar penuh otomatis (fallback rotasi CSS)
js/game.js          interaksi, simulasi, game loop
js/ext.js           penyimpanan & penghitung tambahan (kunci simpan terpisah)
js/grades.js        grade benih (Misi/Rahasia/Legend/Mythic/Dewa), undian benih
js/missions.js      daftar misi + menu Misi
js/bobiup.js        pencapaian Bobi: 4 kemampuan, maks level 10
js/shop.js          notifikasi tunggal, singkatan koin (k/jt/M), stok benih, Shop benih
js/v1.js            v1: performa (bayangan/lampu/gabung mesh), dunia terpisah + jeda, Tas/Pameran ringan,
                    lampu malam Ladang, perbaikan petak Pantai, RNG benih lebih mudah + pity
vendor/three.min.js Three.js r160 (lokal, ada fallback CDN)
assets/             ikon, favicon, og-image, poster
```

## Deploy
Upload seluruh isi folder ke branch `main`, lalu Settings → Pages → Source: GitHub Actions
(workflow `.github/workflows/deploy.yml` yang sudah ada tetap dipakai). Pastikan folder
`js`, `css`, `vendor`, dan `assets` ikut terunggah.

## Versi 1
Ringan & tidak panas, hanya 1 dunia di scene (pindah dunia ada layar jeda), Tas/Pameran gambar statis,
lampu malam Ladang, petak Pantai tidak tertutup, peluang benih Rahasia 4% / Legend 1,5% / Mythic 0,5% / Dewa 0,15%
per panen + pity. Tambahkan `?nomerge` di URL untuk mematikan penggabungan mesh (debug).
