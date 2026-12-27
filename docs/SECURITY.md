# Keamanan dan integritas data

## Hasil verifikasi terkini — 26 Desember 2026

Windows QA memakai id.notacopy.goal03qa; Android QA memakai id.notacopy.app.goal04qa. Path AppConfig diperiksa sebelum uji mutasi. Guard tersebut juga ditambahkan ke skrip android-native-qa dan android-financial-qa. Akses native ke file tanpa grant dialog ditolak dalam uji Windows. Checksum salah dan schema backup tidak kompatibel ditolak tanpa perubahan data aktif; restore valid serta restart terverifikasi pada QA. Android memakai SAF dan FileProvider yang hanya mengekspos cache shared-receipts untuk berbagi PDF, tanpa akses seluruh penyimpanan. Tidak ada fallback SQLite ke mock pada runtime native. Rincian bukti dan batasnya: TESTING.md dan GOAL04_ACCEPTANCE.md. Ini bukan klaim telah menguji semua kondisi power-loss/driver/printer fisik.

Bagian berikut adalah rincian implementasi dan riwayat audit; hambatan toolchain/WebView lama telah teratasi.

Dokumen ini mencatat kontrol yang sudah ada pada desktop Windows, pengujian, dan batas yang belum diverifikasi. Goal 03 manual verification yang tercantum di `TESTING.md` tetap menjadi release gate komersial.

## Penyimpanan dan akses

- SQLite production berada pada direktori konfigurasi aplikasi Tauri (`notacopy.db`). Tauri QA memakai identifier terpisah, sehingga database test berada di AppData path berbeda. Test Rust tambahan memakai direktori temporary.
- Runtime native memilih repository SQLite secara langsung. Jika pemuatan data native gagal, UI menampilkan error; tidak beralih diam-diam ke mock atau localStorage.
- Tauri capability default mencakup core dan dialog open/save/message. Tidak ada akses plugin filesystem luas. File logo, PDF, backup, dan restore diminta melalui dialog yang relevan; Rust memvalidasi format/ukuran/rute sebelum operasi.
- SQLx menggunakan bind parameters untuk nilai data. Identifier SQL restore berasal dari daftar tabel tetap di source. Foreign key aktif pada koneksi aplikasi, dan schema memakai constraint serta migration berurutan tanpa drop-and-recreate.

## Integritas transaksi dan backup

- Save transaksi, item snapshot, pembayaran, histori, dan app setting transaksi ada dalam SQLite transaction. Nomor nota final dialokasikan atomik dengan unique constraint dan request idempotency. Perubahan master tidak menghitung ulang snapshot lama.
- Operasi penulisan katalog, customer, draft, settings, transaksi, dan backup diserialkan melalui satu mutex aplikasi.
- Backup native memakai `VACUUM INTO`, sidecar manifest dengan checksum, versi aplikasi/schema, timestamp, nama file dan jenis. Restore memvalidasi manifest, integritas, foreign key, dan struktur tabel, membuat backup pengaman, lalu menyalin tabel data dalam satu transaksi. Pengujian menginduksi kegagalan insert dan membuktikan rollback menjaga data aktif.
- Retensi hanya mengenali manifest berjenis `automatic`; manual dan safety tidak dihapus otomatis.
- Logo saat ini disimpan dalam kolom profil SQLite sehingga tercakup dalam backup. Tidak ada aset lokal terpisah yang diperlukan pada implementasi sekarang.

## Rahasia, error, dan log

- Tidak ada secret/API key yang ditambahkan. Command UI memulangkan pesan error operasi tanpa mencetak payload transaksi secara sengaja. Tidak ada logger aplikasi yang menulis data pelanggan/transaksi.
- Error startup/database disampaikan melalui UI/dialog; error backup/restore muncul sebagai pesan yang menjelaskan apakah data aktif tetap utuh dan di mana cadangan pengaman berada.
- Retensi otomatis dapat menghapus berkas backup otomatis lama sesuai pengaturan. Backup manual tidak menjadi sasaran pembersihan.

## Hasil pengujian

- 10 Rust test meliputi transaksi atomik, nomor nota, WAL snapshot, manifest/checksum, schema tidak kompatibel, restore sukses dan persistensi setelah pool dibuka ulang, rollback, dan retensi.
- 47 Vitest, typecheck, lint, build frontend, dan browser E2E terkait lulus.
- SQLx test dijalankan di temporary test directory. Tidak ada database pengguna yang dipakai.

## Belum terverifikasi

- Tauri QA UI tidak berhasil membuka WebView2 pada sesi ini karena startup menghasilkan `0x800700AA` (resource sedang dipakai); interaksi dialog native belum terbukti lewat klik UI.
- Android SDK/JDK/NDK/Rust Android target belum tersedia. Tidak ada klaim Android/runtime.
- Disk penuh, power loss, korupsi disk/database produksi, restore lintas perubahan schema, dan pengujian jangka panjang tetap pending.
- Dialog save/open dipakai untuk memilih lokasi, tetapi operasi command menerima path yang dipilih frontend. Tetap jaga CSP dan jangan memasukkan konten tak tepercaya ke UI native.

Jangan menguji reset atau restore pada database production. Gunakan identifier QA dan file test terpisah.

### Catatan audit keamanan terbaru

`default.json` tetap hanya mengaktifkan core dan dialog open/save/message; tidak membuka command filesystem umum ke frontend. `tauri-plugin-fs` terdaftar untuk runtime scope internal Rust tanpa permission filesystem guest. Custom command yang menerima path file memeriksa bahwa path telah diberi akses oleh native dialog. Folder backup baru juga harus berasal dari pilihan dialog; pengaturan folder tersimpan dipakai oleh scheduler internal tanpa menambah izin recursive guest. Path baru yang tidak dipilih melalui dialog ditolak.

Pemeriksaan runtime scope baru lulus compile di Windows; uji dialog/command native end-to-end masih NOT VERIFIED karena WebView2 QA tidak bisa startup. Android SAF tetap belum didukung command path desktop dan perlu adaptor URI/document stream sebelum workflow file Android dinyalakan. Tetap jangan memuat konten remote ke WebView.

### Batas akses file dari command native

Pada iterasi ini, command custom yang menerima path file sekarang memeriksa path terhadap runtime scope `tauri-plugin-fs` yang diberikan oleh dialog native. Folder baru untuk backup harus dipilih lewat dialog; path yang sama yang sudah tersimpan boleh dipakai scheduler internal setelah aplikasi dibuka kembali. Plugin fs tidak mendapat permission guest pada capability, jadi frontend tidak memperoleh API filesystem umum. Pemeriksaan ini sudah diuji lewat Cargo check; pengiriman dialog dan akses aktual melalui UI Tauri masih menunggu WebView2 QA.

### Pembaruan akses dokumen Android

Adapter Android hanya menerima URI `content://` yang diberikan melalui document picker, lalu membuka dokumen dengan `tauri-plugin-fs`. Tidak ada permission filesystem luas yang ditambahkan. Baca logo dibatasi 2 MiB dan memeriksa tipe gambar. Restore memvalidasi arsip dan database pada staging privat sebelum transaksi pemulihan. Implementasi ini belum melewati build/runtime Android; izin URI, kegagalan provider, dan perilaku restart tetap perlu diuji di perangkat.