# Laporan perkembangan NotaCopy — QA 0.1.5

> **Laporan terkini:** [QA 0.1.6 dan revisi web terbaru](LAPORAN_PERKEMBANGAN_QA_0_1_6.md). Gunakan [panduan perbaikan tampilan](UJI_PERBAIKAN_TAMPILAN_TERBARU.md) untuk perubahan sesudah packaging. Pernyataan versi terbaru pada isi historis di bawah berlaku pada waktu paket QA 0.1.5 dibuat, bukan status source saat ini.

**Pembaruan lanjutan:** [Audit tahap1 dan QA0.1.6](AUDIT_STABILITAS_QA_0_1_6.md) memuat temuan/perbaikan terbaru serta paket berikutnya. Laporan0.1.5 di bawah dipertahankan sebagai baseline historis; hasil native tidak otomatis dianggap lulus pada0.1.6.

**Tanggal laporan:** 30 Desember 2026.

**Dasar laporan:** source, catatan hasil uji, dan paket QA yang selesai disiapkan pada 29 Desember 2026. Laporan ini tidak menambahkan hasil pengujian perangkat yang belum dikirim pengguna.

**Dokumen pasangan:** [Panduan pengujian langkah demi langkah](UJI_NOTACOPY_QA_0_1_5.md) dan [lembar hasil pengujian](HASIL_NOTACOPY_QA_0_1_5.csv).

## 1. Posisi pengembangan saat ini

NotaCopy sudah tersedia sebagai aplikasi QA Windows dan Android. Versi terbaru yang siap dipasang untuk pengujian adalah **0.1.5**, dengan **versionCode Android 1006**.

Fungsi utama nota, pembayaran, penyimpanan lokal, backup lokal, Google Drive manual, dan jadwal backup selama aplikasi terbuka sudah tersedia. Perbaikan tampilan terbaru, terutama mode gelap, ikut masuk ke paket ini.

**Status saat ini: siap diuji pengguna, belum dinyatakan lulus seluruhnya pada perangkat.** Berhasil membuat installer dan lulus tes otomatis tidak berarti printer, login Google nyata, serta pembaruan aplikasi di perangkat sudah otomatis PASS.

## 2. Fitur yang sudah tersedia

| Bagian | Perkembangan yang sudah tersedia | Hal yang perlu dipastikan pada paket 0.1.5 |
| --- | --- | --- |
| Kalkulator dan layanan | Hitungan memakai layanan, ukuran, tarif dan grosir yang diatur. Ukuran layanan terdaftar mengikuti pengaturan layanannya. | Harga, jumlah dan sisi cetak tetap benar setelah update. |
| Buat Nota | Pilihan kartu layanan langsung dipakai pada item. Nama pelanggan wajib; nama item dapat diisi. Smart Input membantu melengkapi pesanan. | Input dengan keyboard HP, sentuhan tombol, penyimpanan dan tampilan hasil. |
| Arsip transaksi | Pencarian, filter, detail, duplikat, draft dengan referensi DRF, cetak/PDF dan Tempat Sampah tersedia. | Referensi, nilai dan riwayat tetap; label **Buang ke Sampah** satu baris. |
| Pembayaran | Pembayaran pertama melalui Buat Nota. Pembayaran tambahan dan koreksi dipusatkan di **Transaksi → Pembayaran & piutang**. | Tambah pembayaran tidak membuat nota baru atau menggandakan pembayaran. |
| Perlindungan nota | Nota lunas tidak dapat diedit. Total nota DP tidak boleh lebih kecil dari pembayaran aktif. Nota berbayar dilindungi dari pembatalan/penghapusan. | Penolakan dan penjelasan tampil benar pada perangkat. |
| Pembatalan dan Sampah | Alasan disimpan; riwayat pembayaran tidak dihapus. Hapus permanen dibatasi pada draft yang memenuhi syarat. | Pemulihan mempertahankan nomor, isi dan status sebelumnya. |
| Pesanan | Status pengerjaan tetap terpisah dari status pembayaran. | Lunas tidak otomatis berarti pesanan sudah diambil. |
| Laporan | Nilai transaksi, pembayaran diterima, piutang dan rasio pelunasan memakai dasar yang dibedakan. | Laporan dan ekspor sesuai, khususnya nota dan pembayaran pada bulan berbeda. |
| Profil dan desain nota | Unggah logo di Profil usaha; foto dan identitas dipisahkan. Penomoran berada di Desain nota. Header/footer lebih ringkas. | Data tersimpan setelah aplikasi ditutup dan dibuka. |
| Tema | Toggle terang/gelap tersedia. Palet warna memakai aturan bersama agar perbaikan komponen lebih konsisten. | Warna, fokus, dropdown dan pesan tetap terbaca pada Windows/Android. |
| Backup lokal dan Drive | Backup manual, riwayat, unduh, pemeriksaan file dan pemulihan tersedia. Nama unduhan mempertahankan waktu backup asal. | File nyata dapat diperiksa dan dipulihkan tanpa kehilangan data terbaru. |
| Pemulihan data | Data lokal yang sudah ada dipertahankan; rekaman yang belum ada dapat ditambahkan. Pemulihan berulang tidak seharusnya menggandakan nota. | Uji pada data QA dengan nota/draft yang dibuat sesudah backup. |
| Jadwal Drive | Jadwal harian/mingguan, pemeriksaan saat aplikasi aktif, jadwal terlewat dan retry tersedia. | Akun, status jaringan, persetujuan ulang dan riwayat tetap konsisten. |
| Printer Windows | Daftar printer terpasang, penyimpanan pilihan, printer default dan pengiriman cetak tersedia. | Tujuan printer, hasil kertas, margin, pembatalan dan antrean offline. |
| Printer Android | Menggunakan layar dan layanan cetak sistem Android; PDF tersedia. | Dukungan printer bergantung layanan/perangkat Android. Belum koneksi thermal Bluetooth/USB langsung. |

## 3. Perbaikan terbaru yang masuk paket ini

1. Kotak pertanyaan, tombol, informasi yang dikenali dan hasil Smart Input mengikuti tema gelap.
2. Bagian **Ubah Harga** tidak lagi memiliki wadah terang di antara input gelap.
3. Fokus form gelap memakai border dan halo yang lebih sesuai, termasuk pencarian berikon.
4. Tombol **Buat Nota** aktif di sidebar tidak lagi memakai garis pucat permanen; fokus keyboard tetap ada.
5. Label menu diperpendek menjadi **Buang ke Sampah**. Konfirmasi dan aturan penghapusannya tetap.
6. Riwayat backup lokal dirapikan agar nama file, waktu, ukuran dan tombol lebih mudah dibaca.
7. Pengaturan profil, desain nota, tema dan printer ikut masuk build terbaru, termasuk perubahan yang sebelumnya baru tersedia di source/web.
8. Installer Windows melewati pilihan uninstall/don't uninstall saat memperbarui instalasi NSIS QA yang sama. Pembaruan langsung tetap perlu dicoba pada perangkat.

## 4. Hasil pengujian yang sudah tercatat

### Pengujian otomatis untuk source paket 0.1.5

| Pemeriksaan | Hasil tercatat | Batas kesimpulan |
| --- | --- | --- |
| Tes frontend Vitest | **393 PASS**, 53 file | Memeriksa logika dan komponen yang dicakup tes. |
| Tes Rust pada host Windows x64 | **67 PASS**, 1 dilewati | Tes Credential Manager yang dilewati tidak dihitung PASS. |
| Empat skenario simpan nota bersamaan dengan backup | **PASS** | Menggunakan SQLite, repository dan engine asli pada host Windows; bukan runtime Android terpasang. |
| Typecheck, lint dan build frontend | **PASS** | Peringatan ukuran sebagian file frontend masih ada. |
| Regresi transaksi di browser | **PASS** | Lebar 320, 399, 768 dan 1440; mode gelap juga diperiksa. |
| Pembatalan OAuth dan percobaan ulang | **PASS dengan adapter uji** | Tidak memakai akun Google nyata untuk pengujian build ini. |
| Warna Smart Input | **20 pemeriksaan PASS** | Tampilan browser terang/gelap pada ukuran ponsel dan desktop. |
| Editor tarif manual | **4 varian PASS** | Warna dan Reset ke otomatis; sentuhan langsung Android belum terbukti. |
| Pengaturan, riwayat backup dan alur kartu layanan | **PASS** | Pilihan printer dalam browser memakai daftar contoh. |

### Pemeriksaan paket

- **Windows x64:** installer berhasil dibuat; versi internal 0.1.5 dan frontend sesuai.
- **Android ARM64:** APK berhasil dibuat; versi 0.1.5/code1006, package QA dan sertifikat lama cocok, tanda tangan valid, alignment 16 KB sesuai.
- Kedua paket memuat frontend yang sama. Sebanyak **273 hash input source** tetap cocok dengan source yang dibekukan untuk build.
- Identitas aplikasi QA dipertahankan. Tidak melakukan uninstall, reset, pemasangan paket ke perangkat atau perubahan database pengguna saat membuat build.
- Build Android awal tertahan izin menjalankan linker di sandbox. Pengulangan dengan izin eksekusi yang sesuai berhasil; tidak memasang toolchain baru.

### Hasil pengguna dari versi sebelumnya

Pengguna sudah pernah melaporkan PASS untuk banyak alur utama, backup manual, restore merge, offline retry Windows dan regresi transaksi pada versi sebelumnya. Hasil tersebut **tetap menjadi riwayat sesuai versi dan cakupannya**.

Namun, itu tidak otomatis mengisi PASS pada CSV 0.1.5. Pengujian pergantian akun Google secara lengkap, persetujuan ulang jadwal dan pemisahan pekerjaan antar-akun masih memerlukan konfirmasi. Hambatan Error403 sebelumnya diselesaikan melalui penambahan akun ke Test users; bukan bukti semua kriteria pergantian akun sudah lulus.

## 5. Bagian yang belum selesai diverifikasi

| Prioritas | Yang perlu dicoba | Panduan |
| --- | --- | --- |
| 1 | Update tanpa uninstall; nota, draft, pengaturan dan koneksi tetap | U01 |
| 2 | Warna/fokus tema gelap dan Smart Input pada aplikasi terpasang | U02–U04 |
| 3 | Profil, desain nota, kartu layanan dan pengaturan tersimpan | U05–U07 |
| 4 | Menu Buang ke Sampah, pemulihan dan riwayat backup | U08–U09 |
| 5 | Printer Windows nyata, margin, pembatalan dan cetak Android/PDF | U10–U11 |
| 6 | Pembayaran satu pintu, perlindungan edit/batal dan duplikat | U12–U15 |
| 7 | Backup/restore pada paket baru, pembatalan login, akun A/B dan jadwal | U16–U19 |
| 8 | Tombol Kembali Android, refresh, padding dan sentuhan tombol | U20 |
| 9 | Laporan lintas bulan dan pemulihan draft yang sudah dihapus permanen | U21 |

Panduan sudah memuat **21 skenario**, dengan **41 baris hasil Windows/Android**. Semua hasil manual baru masih **BELUM DIUJI** sampai ada laporan pengguna.

Khusus tombol Ubah Harga pada layar kecil, salah satu pemeriksaan browser menemui tombol tertutup bar bawah saat auto-scroll. Tes warna diteruskan melalui keyboard. Karena itu, kemampuan mengetuk tombol dengan jari tetap dimasukkan sebagai hal yang perlu diperiksa, tidak diklaim sudah PASS.

## 6. Pekerjaan yang belum masuk tahap ini

- Backup otomatis saat aplikasi ditutup melalui **Windows Task Scheduler** dan **Android WorkManager**.
- Pengaturan retensi/penghapusan backup Drive otomatis.
- Sinkronisasi data antarperangkat. Google Drive saat ini untuk backup, bukan menyamakan isi database secara langsung.
- Tahap licensing berikutnya, AI, Voice/Whisper dan pekerjaan model lain yang masih dijeda.
- Koneksi langsung printer thermal Android melalui Bluetooth/USB.

Pekerjaan tersebut tidak dimulai hanya karena paket 0.1.5 selesai. Tahap berikutnya menunggu hasil QA dan persetujuan pengguna.

## 7. Batas yang perlu diketahui

- Windows belum memakai tanda tangan penerbit production. SmartScreen atau peringatan pemasangan APK dari luar toko masih dapat muncul.
- Berhasil mengirim cetak ke Windows tidak selalu berarti kertas sudah keluar. Antrean dan hasil fisik perlu dilihat.
- Jadwal yang tersedia sekarang memerlukan aplikasi berjalan/aktif; belum menjanjikan backup saat aplikasi ditutup penuh.
- Data lokal terbaru dipertahankan saat restore merge. Jangan mengharapkan semua data kembali persis ke keadaan lama.
- Draft yang dihapus permanen oleh versi lama tanpa bukti penghapusan tersimpan tidak dapat dikenali secara pasti ketika backup lama dipulihkan.
- Konkurensi runtime aplikasi terpasang dan Google nyata tidak diklaim PASS dari tes host atau mock.

## 8. File yang diserahkan

Seluruh file pendamping berada bersama installer di folder:

`src-tauri/target/qa-delivery/qa-0.1.5-2026-12-29/`

| File | Kegunaan |
| --- | --- |
| `LAPORAN_PERKEMBANGAN_QA_0_1_5.md` | Membaca perkembangan, hasil dan pekerjaan tersisa. |
| `UJI_NOTACOPY_QA_0_1_5.md` | Mengikuti langkah pengujian satu per satu. |
| `HASIL_NOTACOPY_QA_0_1_5.csv` | Mencatat PASS/FAIL/BELUM DIUJI per perangkat. |
| `NotaCopy-Drive-QA-0.1.5-Windows-x64-setup.exe` | Memperbarui aplikasi Windows QA. |
| `NotaCopy-Drive-QA-0.1.5-Android-arm64-code1006.apk` | Memperbarui aplikasi Android QA ARM64. |
| `RILIS_QA_0_1_5.md` | Catatan perubahan dan batas teknis rilis. |
| `manifest.json` dan `SHA256SUMS.txt` | Memeriksa versi, ukuran dan checksum paket. |

Salinan dokumentasi utama tersedia di `docs/`. Source dan dokumen penyerahan 29 Desember telah dipush ke GitHub melalui commit `eb596ed` dan `aa029af`. Penambahan laporan tanggal30 Desember ini tidak mengubah isi atau checksum EXE/APK.

## 9. Langkah berikutnya

1. Baca persiapan pada panduan uji dan buat backup pengaman.
2. Pasang pembaruan QA di atas versi lama, tanpa uninstall.
3. Mulai U01–U10 untuk update dan perubahan terbaru, lalu lanjutkan skenario yang sesuai perangkat Anda.
4. Isi CSV. Jika tidak memiliki printer atau data lintas bulan, tulis BELUM DIUJI beserta alasannya.
5. Kirim hasil dan screenshot error. Hasil digunakan untuk memperbaiki masalah yang terbukti sebelum membuka tahap pengembangan berikutnya.
