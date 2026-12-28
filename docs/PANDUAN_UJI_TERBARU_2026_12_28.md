# Perkembangan dan pengujian terbaru NotaCopy — 28 Desember 2026

**Laporan pengguna terbaru:** T08 instalasi Windows baru pada installer QA yang diuji sudah PASS, beserta login, backup/download, batal restore, restart dan retry jaringan. Kelima langkah pratinjau Android Drive juga PASS. Daftar awal pending di bawah merupakan kondisi sebelum laporan itu; uji perubahan source pada installer baru tetap terpisah. Putus/hubung akun, PDF/printer belum dilaporkan. Koreksi package OAuth Android dan penjelasan langkah 8 tersedia di [laporan penerimaan terbaru](HASIL_PENERIMAAN_WINDOWS_DAN_ANDROID_DRIVE_2026_12_28.md).

## Status saat panduan dibuat

Fitur utama tersedia: layanan/paket ukuran/tarif/grosir, kalkulator, nota multi-item dan nama item, Smart Input teks, pelanggan wajib, pembayaran/DP/piutang, pesanan, diskon, PDF/print, laporan, pengaturan serta backup lokal. Google Drive manual sudah diuji dengan Gmail nyata pada browser dan Windows Drive QA; Android belum mempunyai integrasi Drive.

Perbaikan terbaru di source: pembayaran tambahan dari edit nota, jumlah tidak reset saat halaman diubah, riwayat satu nota, duplikat tanpa bentrok ID, perbaikan parsing jumlah/nama Smart Input, margin halaman mandiri, tarik untuk memperbarui, serta restore yang mempertahankan versi sekarang dan menambahkan rekaman yang belum ada.

Hasil teknis terakhir: typecheck/lint/build frontend PASS; 330 tes frontend PASS; 23 tes Rust PASS, 1 tes Credential Manager eksplisit tidak dijalankan. Browser diperiksa pada ponsel/tablet/desktop. Hasil ini tidak menggantikan uji perangkat.

**EXE/APK yang sudah dibagikan sebelumnya belum berisi perbaikan terbaru di atas.** Jangan memakai installer lama untuk menilai perbaikan tersebut. Belum ada build/instalasi baru pada penyusunan panduan ini.

Goal 04 belum ditutup: instalasi pada Windows bersih/T08 serta retensi pembaruan APK masih belum terverifikasi. Google Drive manual Windows QA masih memerlukan uji pengguna di komputer baru dan skenario izin/jaringan. Scheduler hybrid, Android Drive/WorkManager, cloud sync dan lisensi/Phase 09 belum dikerjakan pada tahap ini. Goal SI lengkap, Gemma, Qwen dan Whisper tetap dijeda.

## Cara mencatat hasil

Gunakan `PASS`, `GAGAL`, atau `BELUM DIUJI`. Pada GAGAL, catat ID uji, menu, langkah terakhir, angka yang diisi, hasil sebenarnya, dan screenshot jika membantu. Jangan menyertakan token atau secret OAuth.

Gunakan data QA. Untuk uji web terkait transaksi, selesaikan dalam satu sesi/tab: browser masih memakai repository mock dan bukan database SQLite Windows/Android. Jangan mengandalkan reload browser untuk membuktikan persistensi nota.

## Persiapan angka kontrol

Buat dua layanan uji di Pengaturan → Layanan & harga, jika belum ada. Jika kode sudah dipakai, periksa dahulu agar tidak mengubah layanan usaha.

| Nama | Kode | Jenis | Kertas | Satu sisi | Dua sisi |
| --- | --- | --- | --- | ---: | ---: |
| Uji A4 | QA-A4 | Fotokopi | A4 | Rp250 | Rp350 |
| Uji F4 | QA-F4 | Fotokopi | F4 | Rp300 | Rp400 |

Gunakan satuan lembar. Aktifkan layanan dan **matikan grosir** untuk pengujian angka dasar. Gunakan nama pelanggan berawalan `QA`, misalnya `QA Bayar`, agar mudah ditemukan.

## Tahap A — Bisa diuji sekarang di web

Buka [NotaCopy web](http://localhost:5173). Untuk tampilan ponsel/tablet, tekan F12 → ikon perangkat atau Ctrl+Shift+M, lalu coba lebar 399, 768, dan 1440 px.

### B01 — Bayar kekurangan langsung setelah edit

1. Buat nota QA-A4, 4 lembar satu sisi, pelanggan `QA Bayar`. Total Rp1.000. Pilih Lunas dan simpan.
2. Di Transaksi, buka nota tersebut lalu Edit. Ubah jumlah menjadi 6 lembar satu sisi. Total Rp1.500.
3. Tekan Bayar/Simpan. Harus terlihat pembayaran awal Rp1.000, kekurangan Rp500, serta pilihan Lunasi/Sebagian/Nanti.
4. Pilih Lunasi lalu Simpan & Bayar.
5. Buka riwayat pembayaran dari nota itu.

**PASS:** total Rp1.500, diterima Rp1.500, sisa Rp0; pembayaran awal Rp1.000 tetap ada dan hanya tambahan Rp500 dicatat. Tidak perlu pindah ke tab Pembayaran & Piutang.

### B02 — Kekurangan dibayar sebagian atau nanti

Gunakan **dua nota uji baru**, masing-masing mulai Rp1.000 dan sudah lunas; edit masing-masing menjadi Rp1.500 seperti B01.

- Nota pertama: pilih Sebagian, isi pembayaran tambahan Rp200 dan simpan. **PASS:** diterima kumulatif Rp1.200, sisa Rp300.
- Nota kedua: pilih Nanti dan simpan. **PASS:** pembayaran awal tetap Rp1.000, sisa Rp500; tidak muncul pembayaran baru Rp0.

Jangan melanjutkan dengan nota B01 yang sudah dilunasi, karena kekurangannya sudah Rp0.

### B03 — Jumlah 432 tidak tereset

1. Buat nota baru, pilih QA-A4 satu sisi.
2. Isi jumlah 432, lalu isi Halaman/dokumen menjadi 1.
3. Hapus isi halaman, lalu ketik 2.
4. Periksa jumlah/rangkap masih 432, bukan 1. Dengan 2 halaman × 432 rangkap satu sisi, hasilnya 864 lembar, Rp216.000.
5. Simpan dengan nama pelanggan, buka Edit dan periksa nilai halaman/rangkap tetap sesuai.

**PASS:** angka 432 tidak berubah akibat menghapus atau mengisi halaman; tidak ada harga Rp0 akibat perpindahan mode ini.

### B04 — Riwayat hanya untuk nota yang dipilih

1. Buat dua nota dengan nama pelanggan sama, misalnya `QA Riwayat`, dengan total berbeda agar mudah dibedakan.
2. Buka detail nota pertama → Riwayat pembayaran.
3. Periksa nomor nota yang tampil. Tutup riwayat lalu tutup detail.

**PASS:** dialog hanya menampilkan nota pertama; tidak membawa nota kedua. Penutupan kembali ke Transaksi, bukan memindahkan halaman ke Pembayaran & Piutang. Rekap pelanggan pada tab Pembayaran & Piutang boleh menampilkan keduanya.

### B05 — Duplikat nota tanpa error

1. Dari menu tiga titik, duplikat nota yang sudah dibayar, dua kali.
2. Cari kedua salinan pada Draft. Buka satu per satu.
3. Periksa item, nama item, jumlah, ukuran dan harga sesuai sumber; pembayaran sumber tidak disalin.
4. Finalisasikan salah satu salinan dengan nama pelanggan.

**PASS:** dua draft terpisah, nota sumber tidak berubah, tidak ada pesan `UNIQUE constraint failed`, pembayaran tidak ganda, finalisasi berhasil.

### B06 — Smart Input tidak meminta jumlah berulang

1. Buka Buat Nota → Smart Input.
2. Kirim `QA-F4 6120 satu sisi`.
3. Ketika ditanya nama item, jawab `Ljk mtsa v2`.

**PASS:** satu item ditambahkan dengan nama persis itu, F4, jumlah 6.120, tarif satu sisi Rp300, total Rp1.836.000. Angka `v2` tidak mengubah jumlah; tidak perlu mengetik ulang 6120 lembar. Jika pertanyaan lain muncul, catat teks persisnya.

### B07 — Paket layanan, dua sisi dan pengaturan dasar

1. Pilih QA-A4: ukuran tetap A4 dan tidak dapat diganti dari item layanan menjadi F4.
2. Pada Kalkulator, isi 4 lembar. Satu sisi harus Rp1.000; dua sisi harus Rp1.400.
3. Pilih QA-F4: kertas berubah mengikuti paket F4, bukan pilihan utama global.
4. Coba simpan nota tanpa nama pelanggan: harus ditolak dan peringatan berada dekat kolom nama.
5. Buka Diskon, Catatan, Tenggat bergantian: hanya bagian yang dipilih terbuka, isian tetap ketika bagian ditutup dengan menekan tombol bagian tersebut lagi.

**PASS:** aturan paket, hitungan dan validasi yang sudah disetujui tetap berfungsi setelah perbaikan terbaru.

### B08 — Margin dan responsivitas

Pada lebar 399/768/1440 px, buka Beranda, Kalkulator, Buat Nota, Transaksi, Pesanan, Laporan, Layanan, Pengaturan Nota dan Cadangan Data. Buka satu modal/detail pada Transaksi.

**PASS:** konten tidak menempel tepi layar, teks/input tidak terpotong, tidak perlu menggeser seluruh halaman ke samping, tombol tetap dapat dijangkau. Periksa khusus Layanan, Pengaturan Nota dan Cadangan Data yang sebelumnya kehilangan padding. Catat menu dan ukuran layar untuk setiap kegagalan.

### B09 — Contoh aturan restore di web

1. Buka [Cadangan Data](http://localhost:5173/backup).
2. Pada Contoh pemulihan, tekan Coba contoh pemulihan.
3. Periksa QA-001 tetap Rp1.500 dan sudah dibayar Rp1.500, QA-003 dan draft tetap ada, QA-002 ditambahkan.
4. Tekan Lihat kondisi sebelum pemulihan lalu coba lagi: hasil tetap empat rekaman.

**PASS:** Anda menyetujui aturan yang diperlihatkan. Ini **contoh tanpa mengubah data aplikasi**, bukan bukti restore SQLite nyata. Restore nyata baru diuji pada tahap B di bawah.

## Tahap B — Setelah build EXE/APK terbaru disetujui dan tersedia

Saat ini langkah ini **BELUM DIUJI untuk versi perbaikan**. Pengujian aplikasi lama boleh dicatat, tetapi tidak membuktikan perbaikan baru.

### N01 — Pasang di Windows baru (T08)

1. Gunakan komputer Windows lain yang belum mempunyai lingkungan pengembangan NotaCopy.
2. Pasang installer QA terbaru yang nanti disediakan. Buka dari Start Menu/shortcut.
3. Buat layanan uji dan satu nota. Tutup aplikasi lalu buka kembali.
4. Matikan internet sementara, buka nota, hitung dan simpan PDF lokal.

**PASS:** aplikasi dapat dipakai tanpa XAMPP, Vite, Node, Rust atau terminal; nota/pengaturan tetap ada; fitur lokal berjalan offline. Instalasi pertama dapat membutuhkan WebView2. Catat pesan instalasi atau keamanan persisnya; jangan mematikan proteksi. T08 belum dianggap lulus hanya karena berjalan pada PC pengembangan.

### N02 — Update Android tanpa menghapus data

1. Sebelum update, buat nota dan draft QA yang mudah dikenali. Catat pengaturan satu layanan dan buat backup terpisah.
2. Pasang APK QA terbaru sebagai **pembaruan atas aplikasi yang sama**, tanpa uninstall atau Hapus Data.
3. Buka nota, draft dan pengaturan tadi; periksa jumlah/harga/pembayarannya.

**PASS:** seluruh data tetap ada. Jika installer meminta uninstall atau gagal karena paket/tanda tangan berbeda, hentikan dan catat pesan; jangan uninstall demi meluluskan uji. Uji Anda sebelumnya belum mencakup pembaruan ini karena versi lama di-uninstall.

### N03 — Ulangi perbaikan transaksi pada perangkat

Jalankan B01–B06 pada APK dan Windows QA terbaru. Pada Android, ulangi pula keyboard Smart Input: kirim sekali ketuk, composer tetap terlihat, edit tidak menggandakan item.

**PASS:** hasil angka sama dengan web dan tidak ada error database saat duplikat. Catat Windows dan Android secara terpisah.

### N04 — Restore menjaga nota, draft dan pembayaran terbaru

Lakukan pada **data QA**, bukan database usaha.

1. Buat nota A bernilai Rp1.000 dan lunasi. Buat backup.
2. Edit A menjadi Rp1.500 lalu lunasi tambahan Rp500.
3. Buat nota B dan draft C setelah backup. Catat jumlah nota/draft.
4. Buka restore dan pilih backup langkah 1. Pertama pilih Batal: data tidak berubah.
5. Ulangi lalu setujui. Setelah pemulihan, buka A, B dan C.
6. Pulihkan file yang sama sekali lagi, lalu tutup dan buka aplikasi.

**PASS:** A tetap Rp1.500/lunas dengan pembayaran awal dan tambahan; B dan C tetap ada; jumlah nota/draft dan pembayaran tidak bertambah pada restore kedua; cadangan pengaman tersedia. Pada Android gunakan file lokal `.notacopy`; pada Windows Drive QA dapat memakai Ekspor/Pulihkan file lokal.

### N05 — Backup menambahkan nota yang belum ada

Gunakan instalasi QA **terpisah dan masih kosong dari nota**, misalnya Windows QA pada komputer baru. Jangan membuat nota pada instalasi tujuan dahulu; backup kondisi tujuan, lalu pulihkan backup uji dari komputer sumber. Jika tidak tersedia lingkungan QA kosong, tandai BELUM DIUJI.

**PASS:** nota yang belum ada muncul lengkap dan pengaturan tujuan yang sudah ada tetap memakai versi sekarang. Jangan memakai tes ini untuk menggabungkan dua instalasi usaha yang sudah sama-sama membuat nomor nota: kecocokan mengikuti ID dan nomor, bukan isi/nama pelanggan. ID sama dianggap rekaman sama dan versi tujuan dipertahankan; konflik nomor dengan ID berbeda ditolak. Jangan mengganti nomor/ID atau menghapus nota usaha demi menyiapkan tes ini.

### N06 — Tarik layar untuk memperbarui

1. Di Android Beranda, gulir sampai paling atas. Letakkan jari pada area isi kosong, tarik ke bawah, lalu lepaskan.
2. Harus muncul indikator memuat lalu selesai tanpa berpindah menu.
3. Ulangi ketika ada isian nota/pengaturan belum disimpan: diminta menyimpan atau membatalkan, isian tidak hilang.
4. Geser percakapan dan buka dropdown/modal: gesture tidak mengambil alih scroll komponen tersebut.

**PASS:** refresh aman dan isian tetap ada. Scroll mouse ke bawah pada browser desktop bukan pengujian gesture ini.

### N07 — Pemeriksaan Android setelah perbaikan layout

Buka Layanan, Pengaturan Nota dan Backup pada HP; coba tegak/mendatar. Buat PDF dan bagikan melalui pemilih aplikasi Android. Tutup/buka aplikasi dan coba fitur lokal saat mode pesawat.

**PASS:** padding tetap ada, tombol tidak tertutup keyboard/navigasi, PDF sesuai hitungan, data tetap setelah buka ulang. Hasil PASS lama tetap tercatat; langkah ini memeriksa tidak ada regresi pada versi baru.

## Tahap C — Google Drive pada Windows QA

Login/upload/download/checksum dan restart akun sudah pernah lulus pada PC pengembangan. Ulangi pada Windows baru untuk membuktikan distribusi. **Jangan menuntut Google Drive pada APK: belum diimplementasikan.**

### D01 — Akun, folder, upload dan download

Impor JSON OAuth Desktop secara pribadi → Hubungkan Akun → Backup Sekarang. Tunggu status verifikasi, periksa riwayat/tanggal/ukuran dan folder `NotaCopy QA/Windows-...`. Buat backup kedua dan pastikan folder perangkat tidak digandakan. Tekan Unduh & periksa.

**PASS:** file benar-benar ada di Drive, unduhan lolos pemeriksaan ukuran/checksum, dan folder perangkat dipakai kembali. Jangan mengirim secret/token dalam laporan. Gunakan N04 untuk restore aturan baru.

### D02 — Internet putus dan coba lagi

Selesaikan penyimpanan nota, lalu putuskan internet Windows. Coba Backup Sekarang atau Muat riwayat. Sambungkan internet dan coba lagi. Jika koneksi terputus saat transfer, periksa riwayat dahulu karena file mungkin sudah diterima Drive tetapi belum terverifikasi.

**PASS:** pesan kegagalan jelas, tidak mengaku berhasil sebelum verifikasi, nota lokal tetap utuh, percobaan berikutnya dapat berhasil. Tidak perlu mematikan komputer atau memutus listrik saat menulis database.

### D03 — Restart, sesi lama dan putus akun

1. Setelah terhubung, tutup penuh aplikasi lalu buka kembali dan muat riwayat.
2. Jika memungkinkan, tunggu lebih dari satu jam lalu muat riwayat lagi untuk menguji pembaruan access token alami.
3. Putuskan Akun, buka ulang: harus tidak terhubung; file Drive tetap ada.
4. Hubungkan lagi akun sama: folder perangkat sama dipakai kembali. Pembatalan login juga boleh diuji dengan membatalkan dialog persetujuan; catat jika perlu menunggu pesan timeout.

**PASS:** perilaku sesuai di atas. Jika tidak menunggu satu jam, bagian token alami tetap BELUM DIUJI meskipun restart berhasil.

## Urutan yang disarankan

Sekarang: **B01–B06 → B08 → B09 → B07**. Setelah web disetujui dan build baru tersedia: **N01/N02 → N03 → N04 → N06/N07 → D01–D03**, serta N05 pada lingkungan QA terpisah. Tidak perlu mengulangi seluruh laporan lama jika tidak berkaitan dengan perubahan terbaru.

Format balasan: `B01 PASS`, `B03 GAGAL — setelah halaman dihapus, jumlah menjadi ...`, `N01 BELUM DIUJI`. Untuk N03, tulis hasil Windows dan Android masing-masing.
