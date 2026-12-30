# Panduan uji perbaikan tampilan terbaru

> **Pembaruan dokumentasi 30 Desember 2026:** [laporan source/web terbaru](LAPORAN_PERKEMBANGAN_TAMPILAN_TERBARU.md) dan [panduan khusus kartu cadangan](PANDUAN_UJI_KARTU_CADANGAN_LANGKAH_DEMI_LANGKAH.md) mencatat revisi referensi setelah paket QA 0.1.7. Paket historis belum memuat revisi kartu tersebut; hasil perangkat tetap menunggu uji.

Tanggal: **30 Desember 2026**. Pendamping: [laporan perkembangan terbaru](LAPORAN_PERKEMBANGAN_QA_0_1_6.md).

**Target paket pengujian: QA 0.1.7 / Android code1008.** Paket ini disiapkan untuk membawa revisi viewport, feedback, riwayat backup dan fokus nama pelanggan terbaru. Gunakan file final yang terdaftar dalam [manifest QA 0.1.7](QA_0_1_7_MANIFEST.json); EXE/APK QA 0.1.6 historis belum memuat revisi tersebut. Lihat [catatan rilis/pemasangan](RILIS_QA_0_1_7.md). Jangan uninstall atau menghapus data aplikasi.

Hasil browser/otomatis sudah dicatat pengembang. Tabel hasil di bagian akhir sengaja tetap **BELUM DIUJI** untuk pengujian manual pengguna. Panduan ini melengkapi U01–U21, tidak menggantikan hasil yang sudah diterima.

## Persiapan

1. Gunakan data QA, bukan data usaha asli. Simpan isian yang masih diperlukan sebelum berpindah menu.
2. Untuk web, buka `http://localhost:5173`. Coba ukuran layar ponsel dan desktop; ubah tema melalui toggle di atas.
3. Untuk tampilan Drive contoh, buka `http://localhost:5173/backup?drivePreview=android`. Ini contoh terisolasi: tidak memakai akun/file Google nyata atau database aplikasi.
4. Catat versi, perangkat, tema, dan ukuran font. Pada Android, catat apakah memakai navigasi gesture atau tiga tombol.

## V01 — Bagian paling bawah Buat Nota

**Tujuan:** semua kolom dan tombol item dapat dijangkau di atas Bayar / Simpan.

**Kondisi awal:** halaman Buat Nota dengan data QA; jangan melanjutkan nota usaha yang sedang dikerjakan.

1. Pilih layanan dan tambahkan tiga item.
2. Buka rincian item terakhir.
3. Gulir sampai **Ubah Harga**, lalu tekan tombol tersebut dengan klik/jari biasa.
4. Isi tarif manual contoh `450` pada item QA.
5. Tekan **Reset ke otomatis**.
6. Gulir sampai kontrol terakhir item. Pastikan dapat terlihat sepenuhnya di atas bilah Bayar / Simpan.
7. Buka pembayaran. Fokus nama pelanggan dan kolom nominal yang tersedia. Gulir sampai tombol simpan; tidak perlu menyimpan transaksi untuk menguji tampilan.
8. Kembali ke item menggunakan tombol yang tersedia. Pada Android setelah paket baru tersedia, ulangi saat keyboard dibuka/ditutup dan setelah rotasi layar.

**Hasil yang diharapkan:** kontrol dapat disentuh tanpa tertutup bilah lain; reset bekerja; dialog dapat digulirkan; tidak ada footer kosong yang dikembalikan. Kolom yang fokus dapat dibawa ke area terlihat. Nilai transaksi tidak berubah karena sekadar menggulir.

**Platform:** web dan QA 0.1.7 Android/Windows. Keyboard asli tetap perlu diuji pada Android.

## V02 — Feedback tidak tembus

**Tujuan:** pesan sukses/info/proses/peringatan/error tetap terbaca walau berada di atas tulisan halaman.

**Kondisi awal:** tema gelap. Gunakan pratinjau Drive contoh untuk percobaan tanpa akun nyata.

1. Buka pratinjau Drive Android dan tekan **Hubungkan Akun Google**.
2. Perhatikan feedback yang muncul. Tulisan halaman di belakang pesan tidak boleh terlihat menembus kotaknya.
3. Tekan **Backup Sekarang** untuk memunculkan feedback tindakan contoh berikutnya.
4. Coba menutup feedback dengan tombol silang.
5. Ganti tema terang dan ulangi. Setelah paket native terbaru tersedia, periksa juga feedback tindakan biasa di aplikasi terpasang.

**Hasil yang diharapkan:** latar pesan solid, judul/isi/silang jelas; menutup pesan tidak mengubah data atau navigasi. Kelima tone sudah dicakup otomatis; tidak perlu merusak data/jaringan hanya untuk memaksa seluruh jenis pesan muncul.

**Platform:** web dan QA 0.1.7 Windows/Android.

## V03 — Nama file dan tombol riwayat Drive

**Tujuan:** nama file tetap terbaca dan tidak ditimpa Unduh & periksa/Hapus.

**Kondisi awal:** riwayat berisi sedikitnya satu backup. Di web gunakan pratinjau contoh dari persiapan.

1. Hubungkan akun contoh dan tekan **Backup Sekarang** jika daftar masih kosong.
2. Gulir ke **Riwayat Drive perangkat ini**.
3. Periksa nama file, tanggal, ukuran, dan status verifikasi.
4. Pada ukuran ponsel, tombol berada di baris terpisah dari informasi. Pada desktop, tombol boleh berada di kanan informasi.
5. Tekan **Unduh & periksa** pada contoh. Pastikan kemunculan tombol **Pulihkan** tidak menutup nama file atau keluar dari kartu. Tidak perlu memulihkan untuk uji layout.
6. Coba ukuran layar/jendela lebih sempit dan kedua tema. Jangan menekan Hapus pada backup nyata hanya untuk menguji posisi tombol.

**Hasil yang diharapkan:** nama panjang membungkus; informasi tidak hilang; seluruh tombol tetap terbaca/dapat dijangkau dan tidak membutuhkan gulir horizontal halaman.

**Platform:** web dengan adapter contoh dan QA 0.1.7 Windows/Android. Pada web, ini bukan uji upload/download Google nyata.

## V04 — Susunan riwayat backup lokal

**Tujuan:** informasi lokal dan tombol Hapus tersusun jelas.

**Kondisi awal:** data QA dan riwayat cadangan lokal. Browser biasa tidak menjalankan backup SQLite lokal; pengembang memeriksanya dengan komponen asli dan data contoh terisolasi.

1. Setelah paket native terbaru tersedia, buka **Pengaturan → Cadangan data**, lalu gulir ke bagian backup lokal.
2. Jika belum ada riwayat, buat satu cadangan QA melalui **Cadangkan sekarang**.
3. Periksa setiap baris: nama file, tanggal/jenis cadangan, ukuran, ikon status, dan tombol Hapus.
4. Pada ponsel, nama/tanggal berada di atas; ukuran dan tombol Hapus berada di bawah. Pada desktop informasi boleh berjajar.
5. Ulangi pada tema terang/gelap, font Android diperbesar, serta jendela Windows lebih sempit.

**Hasil yang diharapkan:** nama dapat dibaca, tidak beririsan dengan ukuran/tombol, dan baris terakhir dapat digulirkan ke atas navigasi. Tidak perlu menghapus atau memulihkan file untuk uji tampilan.

**Platform:** QA 0.1.7 Windows/Android. Pemeriksaan browser komponen terisolasi sudah tercatat otomatis.

## V05 — Halaman lain dan ukuran layar

**Tujuan:** perbaikan ruang bawah bersama tidak membuat kontrol terakhir halaman lain tertutup.

1. Buka Kalkulator, Pengaturan layanan, Desain nota, Printer, Transaksi, Pesanan, dan Cadangan data bergantian.
2. Pada masing-masing halaman, gulir sampai akhir.
3. Pastikan tombol/kolom terakhir dapat terlihat dan ditekan tanpa terhalang navigasi bawah.
4. Coba ukuran ponsel, tablet, desktop, kedua tema, dan font sistem diperbesar di Android setelah paket tersedia.
5. Jangan mengubah tarif, menyimpan transaksi, menghapus backup, atau mencetak fisik hanya untuk memeriksa posisi kontrol.

**Hasil yang diharapkan:** tidak ada kontrol tertutup permanen atau overflow horizontal baru. Halaman dengan isi panjang tetap boleh memerlukan gulir vertikal.

**Platform:** web dan QA 0.1.7 Android/Windows.

## Pencatatan hasil manual

Isi sesuai percobaan Anda. Tuliskan versi dan langkah terakhir jika gagal. **BELUM DIUJI** bukan FAIL dan bukan PASS.

| ID | Web pengguna | Android revisi terbaru | Windows revisi terbaru | Catatan/versi |
| --- | --- | --- | --- | --- |
| V01 | BELUM DIUJI | BELUM DIUJI | BELUM DIUJI | |
| V02 | BELUM DIUJI | BELUM DIUJI | BELUM DIUJI | |
| V03 | BELUM DIUJI | BELUM DIUJI | BELUM DIUJI | |
| V04 | Tidak tersedia di browser biasa | BELUM DIUJI | BELUM DIUJI | |
| V05 | BELUM DIUJI | BELUM DIUJI | BELUM DIUJI | |

Contoh laporan: `V01 Android; versi …; Gelap; font diperbesar; FAIL pada langkah 5: Reset tertutup bilah bawah.`
