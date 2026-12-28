# Panduan pengujian manual untuk menutup pekerjaan NotaCopy

Tanggal penyusunan: 28 Desember 2026.

**Pembaruan laporan pengguna, 28 Desember 2026:** W01, W02 (paket layanan/Kalkulator), W03 langkah 1–7, dan W04 dilaporkan **PASS**. Perangkat/OS, waktu uji, dan build tepat tidak dicantumkan; hasil dicatat sebagai laporan pengguna, bukan klaim pengujian native. Pengguna meminta tambahan contoh Smart Input: lihat [Template Percakapan Smart Input](TEMPLATE_PERCAKAPAN_SMART_INPUT.md). Contoh tambahan itu belum otomatis berstatus PASS manual. **Tahap kedua N01–N13 ditunda atas permintaan pengguna**; tidak ada build/install EXE/APK baru dari laporan ini. N01/T08 tetap BELUM DIUJI.

Panduan ini mencakup **sisa pengujian yang membutuhkan perangkat, sentuhan, printer, atau penilaian pengguna**, untuk Goal 4 dan perbaikan setelahnya. Bukan pembukaan Goal 5. Tidak meminta Anda mengulang seluruh pengujian hitungan otomatis.

## 1. Status yang perlu dipahami

- **Goal 4:** backup lokal, keamanan/pemulihan data dan aplikasi Android. Instalasi Windows di komputer bersih, disebut **T08**, masih menjadi gate yang belum diverifikasi.
- **Perbaikan setelah Goal 4:** Smart Chat, paket layanan, Kalkulator, pembayaran, responsivitas, detail/cetak nota, dan pilihan ukuran. Sebagian sudah diuji otomatis; pembaruan terakhir masih melalui web terlebih dahulu.
- T01–T07 dan T09 pernah Anda laporkan PASS. Hasil lama tetap berlaku untuk perangkat/build yang diuji saat itu. Menguji perubahan baru adalah uji ulang terarah, bukan menghapus hasil lama.
- Quality gates terakhir pada commit `c426521`: typecheck, lint, 239 unit test dan build web PASS. Ini tidak membuktikan printer, keyboard HP, installer komputer lain, atau pengalaman penggunaan harian.
- EXE/APK yang tersedia saat panduan dibuat masih berasal dari build 27 Desember sekitar 18.32–18.35. File itu **tidak otomatis memuat pembaruan web sesudahnya**. Jangan menyatakan kunci ukuran atau UI baru gagal di APK lama.
- Tidak ada build/install EXE/APK baru pada pekerjaan penyusunan panduan ini. Uji web diselesaikan dahulu; native terbaru dibangun setelah Anda menyetujui atau meminta build.
- Google Drive Backup, aktivasi lisensi nyata, Smart Voice dan sinkronisasi bukan tes yang perlu Anda cari sekarang. Fitur yang belum diimplementasikan tidak ditandai GAGAL hanya karena belum tersedia.

## 2. Cara mencatat hasil

Gunakan tiga status ini:

| Status | Kapan digunakan |
| --- | --- |
| PASS | Semua langkah dijalankan dan hasil sesuai, pada build/perangkat yang dicatat. |
| GAGAL | Ada hasil yang berbeda, error, data hilang/duplikat, terpotong, atau tombol tidak bisa digunakan. |
| BELUM DIUJI | Belum dicoba, alat tidak tersedia, atau belum tersedia build baru untuk diuji. |

Windows dan Android dicatat terpisah. Tes printer juga terpisah per ukuran/driver yang benar-benar dicoba. Jangan menandai satu tes PASS jika baru separuh langkahnya dilakukan.

Format laporan singkat:

```text
ID tes:
Tanggal:
Perangkat dan versi Windows/Android:
Versi/build NotaCopy atau nama file installer:
Status: PASS / GAGAL / BELUM DIUJI
Langkah terakhir yang dilakukan:
Hasil yang diharapkan:
Hasil yang muncul:
Screenshot/foto/video bila ada:
```

Jika GAGAL, catat dulu dan jangan mencoba memperbaikinya dengan menghapus data atau menekan Simpan berulang kali.

## 3. Persiapan sekali saja

1. Gunakan **NotaCopy QA dengan data uji terpisah**, bukan data usaha. Browser bertuliskan Mode demo tidak membuktikan penyimpanan SQLite native.
2. Catat perangkat, versi OS dan build NotaCopy. Jangan menyamakan tulisan versi `0.1.0` dengan bukti bahwa dua build berisi kode yang sama.
3. Untuk tes web, gunakan alamat preview yang diberikan saat server berjalan, biasanya `http://127.0.0.1:5233`. Alamat ini untuk komputer yang menjalankan preview. `127.0.0.1` pada HP menunjuk HP itu sendiri, bukan PC; untuk web pada HP perlu alamat LAN PC yang disiapkan terpisah.
4. Buat dua layanan uji. Jangan menambahkan ukuran lain pada masing-masing layanan agar benar-benar menjadi satu paket:

| Nama | Kode | Jenis | Ukuran | Tarif satu sisi | Tarif dua sisi |
| --- | --- | --- | --- | ---: | ---: |
| QA Fotokopi A4 | QA-A4 | Fotokopi | A4 | 250 | 350 |
| QA Fotokopi B4 | QA-B4 | Fotokopi | B4 | 500 | 800 |

5. Buat **QA Jilid**, jenis Satuan, kode QA-JLD, harga Rp5.000 per buku. Matikan grosir untuk ketiganya selama tes dasar.
6. Aktifkan A4, B4 dan B5 JIS. Catat pilihan utama semula, lalu jadikan B5 JIS pilihan utama untuk memeriksa paket layanan.
7. Data dasar uji nota: QA Fotokopi A4, **20 lembar satu sisi = Rp5.000**, ditambah QA Jilid **1 buku = Rp5.000**. Subtotal Rp10.000; diskon nota Rp1.000; total Rp9.000; DP Rp3.000; sisa Rp6.000. Pakai nama pelanggan `QA MANUAL`, bukan nama pelanggan usaha.
8. Tes yang hanya menilai tampilan cukup memakai nota sementara. Simpan final hanya ketika langkahnya meminta. Beri catatan `QA - BUKAN TRANSAKSI USAHA` pada nota yang sengaja disimpan.

## 4. Urutan pengerjaan

1. **Sekarang: W01–W04 di web.** Ini penilaian tampilan dan kejelasan alur yang hanya Anda dapat setujui.
2. **Setelah build QA baru tersedia: N01–N12.** Gunakan EXE/APK baru untuk perilaku terbaru. N01/T08 memerlukan komputer Windows bersih.
3. **Pengamatan: N13.** Dilakukan saat penggunaan QA berulang; bukan menunggu di depan layar sepanjang hari.
4. Isi lembar hasil. Jika gagal, kirim ID dan bukti, kemudian perbaikan dapat diuji ulang secara terarah.

## 5. Pengujian persetujuan web terbaru

### W01 — Ruang layar dan keterbacaan di semua menu

**Alat:** browser komputer. Perkiraan 15–25 menit. Tidak perlu menyimpan transaksi.

1. Tekan F12, aktifkan toolbar perangkat. Atur lebar bergantian: **360/399**, **768 × 1024**, **914 × 670**, **1024**, lalu desktop **1440**. Pada lebar desktop, tutup toolbar atau perbesar jendela untuk membandingkan.
2. Buka Beranda, Kalkulator, Buat Nota, Transaksi, Pesanan, Pembayaran & Piutang, Laporan, dan setiap kategori Pengaturan.
3. Gulir dari atas sampai bawah. Buka filter, menu tiga titik, dropdown, dan detail nota; jangan hanya menilai halaman awal.
4. Pada tablet, lihat apakah kartu transaksi berjajar jika dua kartu memang muat. Pada desktop, daftar transaksi tetap tabel.
5. Pada Pilih Layanan, pastikan layanan berikutnya mengisi ruang kanan; sisa daftar bisa digeser. Ukuran kartu tidak membesar sekadar untuk memenuhi layar.
6. Pada desktop, identitas layanan di kiri dan harga di kanan dalam kartu. Pada ponsel/tablet, ringkasan layanan di bawah tetap mudah dibaca.

**Hasil benar:** tidak ada kontrol terpotong/bertumpuk, scroll halaman menyamping yang tidak perlu, kolom turun tanpa alasan ketika cukup ruang, atau tombol bawah menutupi isian terakhir. Tabel sangat lebar, carousel dan preview kertas boleh bergulir di panelnya sendiri.

**Yang perlu Anda laporkan:** menu, lebar layar dan screenshot area yang masih boros. Ruang sisa karena belum ada data tidak perlu diisi konten palsu.

### W02 — Paket layanan dan kejelasan Kalkulator

1. Dengan pilihan utama global B5 JIS, buka Kalkulator dan pilih QA Fotokopi A4.
2. Pastikan ukuran yang ditampilkan **A4**, bukan B5 JIS. Coba klik ukuran: tidak boleh membuka pilihan ukuran lain untuk paket tersebut.
3. Isi Jumlah lembar 3; pilih Satu sisi. Hasil Rp750. Pilih Bolak-balik: hasil Rp1.050.
4. Isi Halaman per dokumen 3 dan jumlah rangkap 1. Satu sisi Rp750; Bolak-balik Rp600. Ini berbeda dari tiga lembar: tiga halaman bolak-balik berisi satu lembar dua sisi dan satu lembar satu sisi.
5. Tekan Buat Nota dari hasil ini. Buka editor item; ukuran tetap A4, jumlah/metode/harga tidak perlu diketik ulang.
6. Ganti layanan ke QA Fotokopi B4 melalui pilihan Layanan. Ukurannya harus mengikuti B4; ukuran tetap bukan dropdown bebas.
7. Buka Smart Input > tombol tambah/form, pilih layanan A4. Ukuran paket tidak boleh bisa diganti lewat dropdown/pensil.

**Hasil benar:** paket dan hasilnya jelas bagi Anda. Angka-angka ini kontrol sederhana; engine sudah diuji otomatis, Anda tidak perlu mengulang seluruh kombinasi hitungan.

### W03 — Kenyamanan checkout

1. Siapkan nota dasar Rp9.000 dari bagian persiapan, lalu tekan Bayar/Simpan.
2. Klik Diskon: hanya kolom diskon terbuka. Klik Catatan: hanya catatan terbuka. Klik Tenggat: hanya tenggat terbuka.
3. Isi masing-masing, berpindah lalu buka lagi. Nilainya tidak hilang hanya karena panel ditutup.
4. Pilih Belum Bayar: kolom nominal pembayaran tidak muncul. Pilih DP/Sebagian: label **Jumlah DP (Rp)** satu baris dan kolom bisa diisi. Pilih Lunas: pembayaran mengikuti total.
5. Buka pilihan metode pembayaran. Pilih salah satu, lalu buka kembali dan batalkan. Pilihan terakhir tetap.
6. Tekan Kembali ke item. Item/diskon/catatan tetap sama. Untuk tes tampilan ini, jangan simpan final.

**Hasil benar:** tombol utama dan sekunder mudah dibedakan; tidak ada panel membuka semua kolom sekaligus; keyboard dan dropdown kelak diuji pada N03.

### W04 — Detail nota dan penilaian visual

1. Transaksi > menu tiga titik > Lihat detail.
2. Pada tablet/desktop yang cukup lebar, nota di kanan; identitas/riwayat/tindakan di kiri. Tidak ada ruang header kosong besar di atas nota.
3. Pada ponsel, semuanya dapat digulir dan diakses tanpa perlu mengecilkan zoom.
4. Periksa logo, garis, nama layanan, nomor, harga dan total. Status pembayaran dan nilainya sejajar pada kertas yang diuji.
5. Coba tombol Tutup, lalu buka lagi. Semua isi sama.

**Hasil benar:** Anda menyetujui desain dan keterbacaan. Web preview tidak membuktikan hasil printer fisik; lakukan N07.

## 6. Pengujian perangkat/native setelah build baru

### N01 / T08 — Instalasi pada Windows bersih, gate utama yang tersisa

**Alat:** PC Windows lain atau VM Windows bersih. Tidak menggunakan PC pengembangan sebagai bukti komputer bersih.

1. Catat versi Windows dan nama file installer QA baru. Gunakan installer, bukan hanya EXE portabel.
2. Pasang dan buka NotaCopy melalui Start Menu. Tidak menjalankan Node, Vite, XAMPP atau terminal server.
3. Catat jika diminta WebView2 atau koneksi saat instalasi awal. Jika ada prasyarat, laporkan; jangan menandai instalasi offline PASS jika instalasinya memerlukan unduhan.
4. Setelah terpasang dan dapat dibuka, putus internet.
5. Buat satu layanan QA, satu draft dan satu nota final. Catat nomor dan totalnya.
6. Tutup aplikasi, restart Windows secara normal, lalu buka lagi dari Start Menu.
7. Periksa layanan, draft, nota, nomor dan total tetap sama. Buat satu nota baru: nomor tidak boleh mengulang nomor final sebelumnya.

**PASS:** aplikasi berjalan mandiri setelah prasyarat tercatat, data bertahan dan jalur utama bekerja offline. Catat instalasi, startup, penyimpanan dan offline secara terpisah. Jika PC/VM belum tersedia: BELUM DIUJI, bukan PASS.

### N02 — Pembaruan aplikasi tanpa kehilangan data

**Alat:** NotaCopy QA Windows dan Android, installer/APK baru dengan identitas QA yang sesuai. Dikerjakan ketika pembaruan memang tersedia.

1. Sebelum pembaruan, screenshot daftar layanan, satu draft, satu nota final, saldo piutang dan pengaturan penting. Simpan cadangan QA terlebih dahulu.
2. Selesaikan/simpan atau batalkan editor, lalu kembali ke Beranda.
3. Pasang pembaruan melalui jalur yang disiapkan pengembang. **Jangan uninstall atau hapus data** untuk memaksa pembaruan berhasil.
4. Buka aplikasi. Bandingkan semua catatan langkah pertama.
5. Periksa salah satu ciri baru, misalnya ukuran paket terkunci, untuk membuktikan build yang dipasang memang berisi pembaruan.

**PASS:** data lama tetap dan UI baru hadir. Jika ditolak karena signature/package berbeda, catat pesan dan berhenti; jangan menghapus aplikasi agar datanya hilang.

### N03 — Keyboard HP, sentuhan dan dropdown bertingkat

1. Smart Input: ketik `jadi berapa semuanya?`. Saat keyboard masih terbuka, ketuk Kirim **sekali**.
2. Pesan harus terkirim satu kali. Tidak harus mengetuk lagi sesudah keyboard menutup.
3. Isi jumlah pada Kalkulator; buka hasil. Input, pilihan sisi dan tombol hasil dapat dijangkau.
4. Checkout: pilih DP, ketik 3000, buka Metode pembayaran saat keyboard sebelumnya aktif. Dialog harus muncul di atas checkout, pilihan dapat diketuk dan ditutup.
5. Pengaturan layanan: fokus tarif di bagian bawah, buka editor rentang, batalkan, lalu kembali ke kolom. Isian yang tidak dibatalkan tidak hilang.
6. Coba kolom catatan/header/footer yang memakai textarea. Kursor, border dan tombol tidak tertutup keyboard.

**PASS:** semua dapat dipakai dengan jari; tidak ada area yang hanya bisa digunakan melalui mouse/alat otomatis. Tidak perlu menyimpan nota final untuk tes ini.

### N04 — Rotasi dan ukuran teks HP

1. Isi nota sementara dengan catatan `QA ROTASI`, jumlah 7 dan tarif dari paket.
2. Saat keyboard terbuka, putar HP mendatar; gulir dan periksa tombol penting.
3. Kembalikan tegak. Buka/tutup rekap dan checkout.
4. Jika Anda biasa memakai ukuran teks OS lebih besar, coba setelan tersebut, lalu kembalikan ke setelan semula setelah tes.

**PASS:** isi dan jumlah tetap, dropdown masih muat/dapat digulir, tidak ada tombol hilang atau tertutup area sistem. Emulasi ukuran browser bukan pengganti tes rotasi HP ini.

### N05 — Pindah aplikasi dan kembali dari aplikasi berat

1. Di QA, isi nota sementara dengan catatan `QA KEMBALI`, jumlah 7 dan pembayaran sementara 3000. Jangan simpan final.
2. Screenshot isi dan total.
3. Tekan Home, gunakan aplikasi lain yang biasa Anda pakai, misalnya Reels, sekitar 1–2 menit.
4. Kembali ke NotaCopy melalui daftar aplikasi. Ulangi dengan ikon aplikasi bila ingin memeriksa jalur tersebut.
5. Bandingkan data. Pastikan belum ada nota/pembayaran final baru hanya karena sesi dipulihkan.

**PASS:** kembali ke konteks/isian yang sama atau pemulihan yang jelas, tanpa kehilangan atau menduplikasi transaksi.

### N06 — Tombol Kembali dan draft setelah tutup aplikasi

1. Buat draft QA, catatan `NILAI TERSIMPAN`, lalu Simpan Draft.
2. Buka draft dan ubah catatan menjadi `BELUM DISIMPAN`.
3. Tekan Kembali Android/menu Beranda. Saat konfirmasi muncul, pilih tetap di halaman/Batal. Isian terbaru harus masih ada.
4. Ulangi dan pilih Buang perubahan. Buka draft lagi: catatan kembali ke `NILAI TERSIMPAN`.
5. Ubah jumlah menjadi 8, simpan draft. Tutup aplikasi normal, buka lagi, lanjutkan draft.
6. Jika siap menguji penghentian proses, lakukan Paksa berhenti **hanya aplikasi QA** setelah draft tersimpan. Buka lagi.

**PASS:** draft terakhir yang disimpan tetap satu, jumlah 8, tidak menjadi transaksi final. Paksa berhenti bukan bukti tahan listrik padam mendadak.

### N07 — Printer fisik Windows dan Android

**Alat:** printer/driver yang benar-benar digunakan di toko, kertas sesuai desain.

1. Buka nota QA tersimpan dengan total yang diketahui, misalnya Rp9.000/DP Rp3.000/sisa Rp6.000.
2. Atur Desain Nota ke A4 atau ukuran yang akan diuji. Pilih logo, header/footer dan margin yang Anda inginkan; simpan.
3. Klik Cetak ulang nota. Di dialog printer, pilih printer dan ukuran kertas yang sesuai. Catat skala/fit-to-page yang dipakai.
4. Cetak satu lembar. Periksa hasil **di kertas**, bukan hanya preview layar.
5. Periksa logo, nomor, seluruh layanan, nominal, total, DP, sisa dan status pembayaran. Tidak boleh memuat sidebar, tombol aplikasi, atau panel riwayat.
6. Jika memiliki printer thermal, ulangi pada 58 mm atau 80 mm yang sesuai alat. Catat terpisah per ukuran.
7. Cetak ulang nota yang sama sekali lagi. Tidak boleh tercipta nota baru atau nomor baru.
8. Android: gunakan layanan cetak yang benar-benar tersedia, lalu ulangi pemeriksaan fisik. Jika layanan/printer tidak tersedia, catat BELUM DIUJI untuk jalur tersebut.

**PASS:** terbaca, tidak terpotong, nominal benar dan ukuran cocok pada kombinasi printer/driver/kertas yang dicatat. Tidak wajib mengklaim semua printer di pasar.

### N08 — Dialog cetak dibatalkan, PDF dibuka, share sheet

1. Buka nota QA. Pilih Cetak ulang, lalu batalkan dialog OS. Nota dan pembayaran tidak berubah.
2. Klik Simpan PDF, pilih folder/nama file QA melalui dialog OS. Buka PDF memakai aplikasi pembaca di luar NotaCopy.
3. Periksa isi, ukuran halaman dan total. Pada Windows, coba juga folder yang memang Anda pakai menyimpan nota.
4. Ulangi Simpan PDF, tetapi batalkan pemilih file. Aplikasi harus kembali normal tanpa mengaku sudah menyimpan file.
5. Android: jika tombol Bagikan PDF tersedia, buka share sheet, periksa file bisa dibuka/dipreview, lalu batalkan. Tidak perlu mengirim kepada pelanggan atau orang lain.

**PASS:** file yang sengaja disimpan dapat dibuka, batal tidak menambah transaksi dan tidak muncul sukses palsu. Catat Windows dan Android terpisah.

### N09 — Pemilih logo dan lokasi file nyata

1. Pengaturan > Desain Nota: pilih logo dari file gambar milik Anda.
2. Windows: coba file di folder QA. Android: pilih dari pemilih dokumen/foto yang tersedia.
3. Simpan desain, tutup/buka aplikasi dan periksa logo tetap.
4. Buka pemilih lagi kemudian batalkan; logo yang sudah disimpan tidak hilang.
5. Periksa foto/logo berlatar putih tetap memiliki outline avatar yang terlihat di navbar.

**PASS:** dialog OS bisa digunakan, logo bertahan dan pembatalan tidak menghapus pengaturan lama.

### N10 — Backup dan restore lokal yang benar-benar memulihkan data

**Hanya pada instalasi/database QA. Restore mengganti isi database tujuan. Jangan lakukan pada data usaha untuk mencoba-coba.**

1. Siapkan kondisi A: satu draft `QA CADANGAN A`, satu nota final QA, tarif layanan dan total piutang yang dicatat. Screenshot semuanya.
2. Pengaturan > Cadangan data. Windows: pilih folder QA. Android: gunakan Cadangkan sekarang dan pemilih tujuan dokumen yang tersedia.
3. Simpan backup bernama/checkpoint A. Windows memakai file SQLite dan manifest JSON pasangannya; simpan keduanya bersama. Android memakai paket `.notacopy` dari aplikasi.
4. Pastikan file memang ada melalui Explorer/File Manager, bukan hanya pesan sukses.
5. Buat kondisi B: ubah **catatan draft uji** menjadi `QA CADANGAN B`, lalu simpan draft. Jangan memakai transaksi usaha atau mengubah pembayaran final demi tes ini.
6. Pilih Pulihkan data, pilih backup A yang baru dibuat dan baca konfirmasi. Lanjutkan hanya pada QA.
7. Setelah aplikasi dimuat ulang, draft harus kembali `QA CADANGAN A`. Nota, tarif dan piutang cocok kondisi A. Kondisi B tidak boleh diam-diam tetap aktif.
8. Periksa adanya cadangan pengaman/hasil konfirmasi yang disediakan aplikasi. Jika status pengaman tidak terlihat, catat untuk diperiksa, jangan langsung menyatakan seluruh restore gagal.
9. Tutup/buka aplikasi. Hasil restore tetap ada. Buat nota QA baru; nomor final tidak boleh memakai ulang nomor final yang pernah diterbitkan, termasuk nomor yang mungkin hanya ada di kondisi lebih baru.

**PASS:** data benar-benar kembali ke checkpoint A, tersimpan setelah restart, tidak ada duplikat/pemakaian ulang nomor, dan operasi bisa dilakukan dari pemilih file OS. Pengujian rollback/manifest rusak otomatis tetap pekerjaan pengembang.

### N11 — Membatalkan backup/restore dan izin tujuan

1. Catat daftar transaksi dan total piutang QA sebelum tes.
2. Klik Cadangkan sekarang, lalu batalkan pemilih file OS.
3. Klik Pulihkan data, pilih file A, tetapi batalkan pada konfirmasi sebelum pemulihan dilaksanakan.
4. Pada Windows, batalkan Pilih folder. Android, coba kembali dari pemilih dokumen menggunakan tombol Kembali.
5. Periksa transaksi/piutang tetap. Jika OS benar-benar menolak akses ke folder pilihan Anda, catat pesan yang muncul; tidak perlu sengaja merusak izin sistem.

**PASS:** batal kembali normal, tidak mengubah data dan tidak mengklaim berhasil. Uji pada folder QA yang wajar; tidak perlu mencoba folder sistem.

### N12 — Offline di perangkat yang dipakai sehari-hari

1. Pastikan aplikasi native sudah terpasang dan dapat dibuka. Aktifkan mode pesawat di Android; Windows putuskan koneksi internet.
2. Buka aplikasi, layanan, Kalkulator, draft dan nota lama.
3. Buat satu nota QA baru, simpan tanpa cetak. Buka lagi dari Transaksi.
4. Ekspor PDF ke penyimpanan lokal jika jalur OS tersedia offline. Jangan menilai printer jaringan yang memerlukan Wi-Fi sebagai kegagalan engine offline.
5. Tutup/buka aplikasi dan periksa nota tetap. Sambungkan internet kembali.

**PASS:** fungsi lokal tidak meminta login/server/koneksi untuk menghitung atau menyimpan. Tes offline browser dengan server development dimatikan tidak membuktikan kemampuan native.

### N13 — Cadangan otomatis dan penggunaan berulang

1. Pada QA, pilih jadwal Setiap 24 jam dan jumlah cadangan yang disimpan. Catat waktu awal dan file manual A dari N10.
2. Gunakan aplikasi seperti biasa pada sesi QA selama beberapa hari. Buka aplikasi melewati jadwal; jangan berharap scheduler berjalan ketika aplikasi sepenuhnya tertutup bila hal itu tidak dijanjikan.
3. Periksa waktu Cadangan terakhir dan riwayat. Harus ada cadangan otomatis ketika jadwal terpenuhi dan aplikasi berjalan.
4. Jangan mengubah jam OS untuk mempercepat tes. Retensi sejumlah file tidak bisa dinyatakan PASS hanya dengan satu file; pengembang sudah memiliki tes otomatis untuk logika retensi.
5. Selama 3–7 hari sebagai pengamatan awal, catat nota/draft/pembayaran yang dibuat, lalu cek setelah tutup/buka dan restart normal.
6. Catat jeda, crash, kehilangan sesi, nomor ganda, atau saldo yang berubah tanpa tindakan.

**PASS terbatas:** perilaku yang benar-benar diamati sesuai. Ini bukan bukti tahan semua jenis gangguan atau pemakaian berbulan-bulan. Jika belum cukup waktu, tulis BELUM DIUJI atau laporan pengamatan sementara; jangan memalsukan durasi.

## 7. Yang tidak perlu Anda uji ulang sendiri

Pengembang menangani unit test hitungan, validasi angka, batas grosir, override independen, snapshot, rollback, migration, idempotency, registry K01–K05, lint/typecheck/build dan pemeriksaan struktur PDF. Anda cukup melaporkan jika penggunaan nyata menunjukkan hasil berbeda.

Jangan mencabut listrik, memenuhi disk OS, memodifikasi database asli, atau merusak file usaha untuk menguji ketahanan. Uji gangguan berisiko memerlukan lingkungan laboratorium terpisah. Keterbatasan power-loss nyata tetap dicatat, bukan ditutup dengan tes restart normal.

Fitur Drive Backup, sinkronisasi PC–HP, Smart Voice/model dan lisensi nyata tetap ditunda/belum tersedia. Tidak ada checklist pengguna untuk menutup fitur yang belum dibangun. Jika menu masih menyatakan simulasi, jangan tandai integrasi nyata PASS.

## 8. Kapan pekerjaan dapat dinyatakan selesai?

1. W01–W04 disetujui pada web terbaru atau masalahnya diperbaiki.
2. Build QA baru yang memuat perubahan tersebut dibuat setelah persetujuan/perintah Anda, kemudian identitas build dicatat.
3. **N01/T08** selesai atau keterbatasannya diputuskan secara eksplisit. Tidak otomatis lulus karena installer berhasil di PC pengembangan.
4. Uji native baru yang terdampak perubahan tidak memiliki GAGAL yang memblokir: terutama penyimpanan, backup/restore, pembayaran, input HP dan hasil cetak yang Anda gunakan.
5. Hasil lama tetap dirujuk sesuai cakupannya; perangkat/driver yang tidak dicoba tetap BELUM DIUJI, bukan klaim kompatibel universal.
6. Pengamatan panjang dan gangguan nyata dicatat sebagai batas jika belum selesai, lalu status penutupan ditinjau bersama. Panduan ini tidak otomatis menutup Goal 4 dan tidak memberi izin memulai goal baru.

## 9. Lembar laporan

File pasangan: `HASIL_UJI_MANUAL_PENUTUPAN.csv`. Semua isian baru dimulai BELUM DIUJI. Ini lembar uji build terbaru, bukan pembatalan hasil PASS historis.

Anda boleh mengirim hasil bertahap, misalnya W01–W04 dulu. Tidak perlu menunggu seluruh daftar selesai untuk melaporkan satu bug.
