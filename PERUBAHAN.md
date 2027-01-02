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

## Tambahan (tahap 1b)
- js/mutcloud.js: awan langsung pergi bila tanamannya sudah dipanen (pindah ke target lain bila masih ada).
- js/v5.js, js/v1.js: tombol "Batas FPS 60/120" di Atur grafik (bawaan 60).
- js/effects.js, js/game.js: bahan petir dipakai ulang; lapisan kilat disembunyikan saat tidak aktif. Efeknya pada FPS terburuk belum diukur.
- sw.js: cache v6.

## Tambahan (tahap 1c): patah saat petir menyambar
- js/v8.js: shader petir dan percikan dipanaskan saat memuat.
- Terukur di Chromium headless saat hujan (jumlah kompilasi shader pada 4 sambaran): sebelumnya 2,1,1,1; sekarang 1,0,0,0. Frame terburuk di HP belum diukur.
- sw.js: cache v7.

## Tambahan (tahap 1d): petir prismatic
- js/prismatic.js: bentuk petir dicicil satu per frame selama fase mencekam; sambaran susulan bercabang lebih sedikit dan tidak membuat petir tanah baru.
- js/v8.js: shader cincin dan pilar dipanaskan saat memuat.
- Terukur di Chromium headless (2 sambaran): waktu JS petir terburuk 36/24 ms -> 19/17 ms; kompilasi shader 4/3 -> 0/0; draw call puncak 567/558 -> 500/527. FPS di HP belum diukur.
- sw.js: cache v8.

## Tambahan (tahap 2)
- js/v8.js: map lain cuma 1 lampu titik (cahaya halo tetap); benda kecil tanpa bayangan; awan 11 bagian digabung jadi 1.
- js/perf.js: bayangan diperbarui 3x lebih jarang saat badai.
- js/prismatic.js: batang petir digabung; percikan dikurangi; latar kilat dilukis lebih jarang.
- js/creatures.js, js/game.js: ekor Bobi menyatu; hama maksimal 2, datang tiap 12-25 detik, pergi sendiri setelah 30 detik atau saat badai, modelnya dipakai ulang.
- sw.js: cache v9.

Terukur di Chromium headless (draw call): puncak petir prismatic 546 -> 392. Saat hujan badai: utama 252->236, ladang 351->338, pantai 324->284, salju 306->261, kristal 189->143 (satu sampel per map). Lampu Ladang 5->2. FPS di HP belum diukur.

## Tambahan (tahap 3): lampu malam & draw call tanaman
- js/v8.js: lampu map (kecuali Kristal) dipindah ke tengah kebun. Sebelumnya Ladang dan Salju menyisakan lampu di belakang.
- js/map_ladang.js: lampu kebun 24 -> 48. js/game.js: cahaya langit malam 0.52 -> 0.8.
- js/v9.js (baru): bagian tanaman digabung dan dipakai bersama.
- index.html, sw.js: memuat v9.js; cache v10.
- Draw call (Chromium headless, petak penuh cabai, malam): Ladang 1685 -> 529, Salju 625 -> 274, Pantai 665 -> 314, Kristal 544 -> 195. FPS di HP belum diukur.
- Rust tidak diubah: beban utamanya di rendering (GPU/draw call), bukan hitungan game.

## Tambahan (tahap 3b): FPS siang
- js/v9.js: petak tanah dan ikon centang/tetes digambar sekaligus; buah tidak lagi membuat bayangan.
- js/engine.js: HP memakai filter bayangan yang lebih ringan (PCF).
- sw.js: cache v11.
- Draw call Ladang siang (Chromium headless, 40 petak): awal 1588, tahap 3 ±515, sekarang ±395. FPS di HP belum diukur.

## Tambahan (tahap 4): hujan dan panas
- js/v9.js: tiap awan digabung jadi 1 benda; lapisan tint dilepas saat kosong; hitung matriks ganda dari tahap 3b dibuang.
- js/v5.js: HP memakai batas 30 FPS sebagai bawaan (pilihan tersimpan tetap dipakai); tombol Batas FPS: 30/60/120.
- sw.js: cache v12.

## Tambahan (tahap 5): cuaca ringan
- Hujan 3D dikurangi jadi rintik (js/game.js). Siram otomatis tidak berubah.
- js/v10.js, css/v10.css: tetes air meleleh di layar (hujan/badai), daun terbang (berangin), sinar lembut (cerah), cuaca baru Berkabut.
- sw.js: cache v13.

## Tambahan (tahap 6): hujan badai malam dan panas
Penyebab: (1) bayangan matahari tetap dihitung saat malam; (2) 6 lampu jalan dihitung di setiap piksel; (3) sejak batas bawaan 30 FPS (tahap 4), resolusi otomatis tidak pernah turun.
- js/v11.js (baru): bayangan matahari mati saat malam/badai lebat.
- js/world.js: 6 PointLight diganti peta cahaya (1x baca tekstur per piksel).
- js/v1.js, js/perf.js: resolusi otomatis aktif lagi di 30 FPS (HP paling rendah 1.0, naik lagi setelah badai).
- css/style.css: blur tombol/panel dimatikan di HP.
- index.html, sw.js: memuat v11.js; cache v14.

Terukur di Chromium headless (tiruan layar HP, resolusi sama 1.5, waktu gambar per frame, 2 kali ukur): malam cerah 264-400 ms -> 133-162 ms; malam badai 482-563 ms -> 239-401 ms; siang tidak berubah berarti. Angka ini dari render software, bukan GPU HP. FPS dan suhu di HP belum diukur.

## Tambahan (tahap 7): latar belakang dan panas
- js/v12.js (baru): suara dan animasi CSS berhenti saat game ditinggal; di map lain logika kolam/goyangan dunia utama tidak dihitung; di HP hiasan itu 20x/detik; batas FPS HP dikembalikan ke 30 satu kali.
- js/v1.js: FPS saat tidak disentuh 20. js/engine.js: resolusi maksimum HP 1.5 -> 1.25. js/perf.js: bayangan HP diperbarui separuh lebih jarang.
- Diuji di Chromium headless: suara berstatus suspended saat disembunyikan; koi tidak dihitung di Kristal dan Ladang; dunia utama tidak ada di scene map lain.
- Belum diukur di HP: FPS, suhu, baterai.

## Tambahan (tahap 8): Mode Ringan
- js/v13.js (baru), bawaan aktif di HP, bisa dimatikan di "Atur grafik": air diam bergaris gelombang; hiasan kecil disembunyikan; gerakan hiasan dunia dan map berhenti; bayangan matahari diganti bayangan bulat di bawah Bobi.
- index.html, sw.js: memuat v13.js; cache v16.
- Terukur di Chromium headless (resolusi 1.25, waktu gambar per frame, 1 sampel): Utama siang 200 -> 172 ms; Kristal malam 117 -> 92 ms. FPS, suhu, dan baterai di HP belum diukur.

## Tambahan (tahap 9): latar disimpan
- js/v14.js (baru, hanya saat Mode Ringan): benda diam digambar ke tekstur warna+kedalaman, disegarkan 2x/detik, ditempel tiap frame. Gambar penuh tetap dipakai saat kilat, menu terbuka, dan kamera bergerak. Matikan untuk debug: ?nocache
- index.html, sw.js: memuat v14.js; cache v17.
- Beda piksel dengan gambar penuh (Utama): siang 1.66%, malam 5.10% piksel; pada siang, perbedaan hanya di tepi garis.
- Waktu gambar per frame (Chromium headless, 2 kali ukur): Utama siang 132-135 -> 78-101 ms; Utama malam 140-185 -> 80-143 ms; Ladang 139-145 -> 106-145 ms; Kristal tidak berubah (104-120 -> 105-121 ms). Belum diukur di HP.

## Tambahan (tahap 10, Mode Ringan)
- js/v15.js (baru): ikan kolam disembunyikan; awan 2 dan lebih kecil/terang; hujan separuh; lampu map dipanggang ke peta cahaya; malam tidak gelap gulita; sinar matahari; rumput berbunga lukisan diam; bayangan bulat tanaman; efek mutasi 5 partikel + cahaya.
- js/world.js: peta cahaya berwarna; genangan cahaya lampu dinaikkan agar tidak bergaris. js/crops.js, js/v13.js, css/v10.css: penyesuaian.
- Diperiksa lewat screenshot Chromium headless (Utama, Salju, Ladang, Pantai, Kristal). Belum diukur di HP.

## Tambahan (tahap 11)
- js/v14.js: latar digambar ulang hanya saat cahaya berubah (terukur: 40x -> 2x dalam 20 detik); sampel penghalus tepi 4 -> 2.
- js/v1.js: FPS saat tidak disentuh 24.
- js/v15.js, css/v10.css: siang lebih hangat dengan tepi teduh; animasi kabut berhenti.
- js/v13.js, map_pantai.js, map_kristal.js: air bening dengan sedikit garis tipis panjang.
- sw.js, js/v16.js (baru): service worker kini didaftarkan; cache dulu, cek versi tiap 5 menit dan saat kembali, cache lama dihapus. Diuji lokal (termasuk buka tanpa internet). Deteksi deploy baru di GitHub Pages belum diuji.

## Tahap 4: unduh data & pengatur resolusi Rust
- js/unduh.js, js/aset.js (baru): layar unduh data sekali pakai dengan bar progres; sw.js tidak mengunduh ulang file yang sudah ada.
- rust/src/lib.rs: core_governor (resolusi adaptif, mengabaikan sentakan 1 detik). js/perf.js memakainya; ada cadangan JS.
- wasm/lutio_core.wasm dibangun ulang (rustc 1.90); cache v20.
- FPS dan suhu di HP belum diukur.

## Tahap 5: satu mode (Rust) dan Three.js r187
- Mode JS/?rust=1 dihapus. Pertumbuhan, peluang & ukuran mutasi, nilai tas, dan resolusi adaptif selalu dari Rust (js/inti.js memuat WASM).
- vendor/three.min.js: Three.js 0.187.0 dibundel dengan esbuild. Butuh WebGL 2. Bayangan memakai PCFShadowMap. cache v21.

## Tahap 6
- Offline penuh: semua aset + font lokal. Simpanan SQLite (sql.js) dengan cermin localStorage.
- Durasi tanam 1 menit - 2 hari; air bertahan lalu habis; pupuk; berlian dari panen; peluang benih & mutasi naik.
- Tombol sembunyikan menu. cache v22.

## Tahap 7
- Tetes hujan meliuk; map Kilat 6x; goyangan tanaman hanya saat berangin; Bobi tidur tidak dianimasikan.
- Tombol ikon (nama muncul saat diketuk), popup waktu panen, volume per suara, balon kabar Bobi. cache v23.

## Tahap 8
- Ikon berwarna dan berada di tengah kotak; Shop punya ikon toko. Air hujan di kaca digambar ulang (canvas). cache v24.

## Tahap 9
- Perbaikan: petak map tambahan tidak lagi tertimpa kosong. Semua data diunduh di layar loading baru (js/unduh.js dihapus). cache v25.

## Tahap 10
- Panel FPS pindah ke kiri bawah. Pembaruan diunduh di layar loading, bukan saat bermain. cache v26.

## Tahap 11
- Air di kaca diganti (jalur dari Rust, animasi Web Animations); js/v19.js dihapus. Tombol "Update tersedia". Loading menunggu game siap. cache v27.

## Tahap 12
- sw.js: file yang belum ada di cache diambil dari server dulu (cache lama hanya saat offline). Nomor versi tampil di loading. cache v28.

## Tahap 13
- Popup update; ukuran gambar tetap saat bar HP muncul; Bobi selalu mengejar hama; efek mutasi diringkas (cincin cahaya); pameran + kartu 3D; loading baru. cache v29.

## Tahap 14
- Cap waktu tumbuh per petak; update dicek dari nomor versi; air bening; audio santai; tombol pasang; tutorial; 9 tanaman baru; meta ke /LFR/. cache v30.

## Tahap 15
- Model sawit dibuat ulang dari foto (pelepah, serabut, 5 tandan). sw.js: server dulu. cache v31.

## Tahap 16
- Tas 200 slot. Mutasi Neon-Prismatic dan tanaman Rahasia/Legend/Mythic/Dewa bebas slot, tidak dikeluarkan otomatis, tidak ikut "pilih Semua" saat jual.
- Perbaikan: 9 tanaman tambahan (termasuk bijinya yang terbuka) hilang dari tas saat dimuat ulang.
- Misi bertingkat tanpa batas + Klaim semua. Aturan slot dan misi di Rust; WASM dibangun ulang. cache v40.

## Tahap 17
- Tas penuh: item biasa terendah dijual otomatis jadi koin (harga sama dengan jual manual). Item langka tetap aman.
- Daftar misi dihitung sekali per detik. cache v41.

## Tahap 18
- Saat bar HP/notifikasi muncul di layar penuh, game tidak lagi turun: posisinya ditahan, bar hanya menimpa bagian atas. cache v42.

## Tahap 19
- Nomor versi dinaikkan. sw.js memuat aset.js?v=43 supaya service worker lama pasti mengenali versi baru. cache v43.

## Tahap 20
- screen.js: aplikasi terpasang juga meminta layar penuh saat disentuh, agar bar HP melayang di atas game.
- Tanaman baru (js/crops4.js): Kakao (Rahasia), Pisang Raja (Legend), Mangga Harum Manis (Mythic), Kurma Ajwa (Dewa). cache v44.
- rust/data/config.json disamakan dengan js/config.js (4 tanaman baru, angka 20 tanaman lama); WASM dibangun ulang.

## Tahap 21
- screen.js: sentuhan pertama setelah panel notifikasi ditutup memulihkan layar penuh. cache v45.

## Tahap 22
- js/v23.js: Shop dan daftar benih berurutan per tier, tombol harga sejajar, ketuk judul untuk mengulang tutorial. cache v46.

## Tahap 23
- Benih lebih sering kembali saat panen; berlian dari panen dan bonus rajin dinaikkan. cache v47.
