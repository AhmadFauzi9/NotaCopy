# Pengujian paket QA — Android pribadi dan Windows baru

Tanggal paket: 28 Desember 2026. Gunakan **data percobaan**, bukan data usaha. Catat hasil setiap ID secara terpisah untuk Android dan Windows: **PASS**, **GAGAL**, atau **BELUM DIUJI**. Formulir tersedia di [HASIL_UJI_WINDOWS_BARU_DAN_ANDROID.csv](HASIL_UJI_WINDOWS_BARU_DAN_ANDROID.csv).

## 1. Pilih file yang benar

| Perangkat | File | Nama aplikasi | Fitur backup yang diuji |
| --- | --- | --- | --- |
| Windows baru, x64 | `NotaCopy Drive QA_0.1.0_x64-setup.exe` | NotaCopy Drive QA | Google Drive manual dan file lokal `.notacopy` |
| HP Android ARM64 | `NotaCopy-QA-Android-ARM64.apk` | NotaCopy QA | Backup/pemulihan lokal `.notacopy` |

Kedua file final dikumpulkan dalam `src-tauri/target/qa-delivery/2026-12-28/`. Ukuran, SHA-256, dan hasil pemeriksaan paket dicatat di `manifest.json` dalam folder itu setelah build selesai.

**Google Drive native Android belum tersedia.** Jangan menganggap tombol login Drive harus ada pada APK ini. Belum ada sinkronisasi Windows–HP, Task Scheduler, atau WorkManager baru; jangan menguji backup Google otomatis ketika aplikasi ditutup sebagai syarat lulus paket ini.

Paket Android memakai ID `id.notacopy.app.goal04qa`, sama dengan APK QA sebelumnya. Windows Drive QA memakai identitas `id.notacopy.driveqa` dan data terpisah dari NotaCopy usaha maupun Lifecycle QA lama. Data lama aplikasi lain tidak otomatis muncul di Windows baru; itu bukan kegagalan pemulihan.

## 2. Persiapan aman

1. Pada HP yang sudah berisi data QA penting, buat cadangan lokal dahulu dari versi yang masih terpasang dan simpan file di luar penyimpanan internal aplikasi, misalnya folder Downloads pilihan Anda. Jangan uninstall versi lama untuk memasang pembaruan.
2. Pasang APK dengan membuka file dari pengelola berkas. Jika pemasangan ditolak, catat pesan lengkap dan berhenti; jangan menghapus aplikasi lama sebagai jalan pintas. Paket hanya ARM64, `minSdk` 24/Android 7 sesuai manifest. Nama file bukan bukti arsitektur: hasil pemeriksaan build ada di manifest paket.
3. Pada Windows baru, salin installer ke komputer tersebut, lalu jalankan installer. Jangan menjalankannya dari folder source di komputer pengembangan. Tidak diperlukan XAMPP, Vite, Node.js, Rust, atau terminal untuk penggunaan aplikasi.
4. Lakukan instalasi Windows pertama dengan internet tersedia. Installer Tauri dapat memerlukan unduhan Microsoft WebView2 jika runtime belum terpasang. Setelah aplikasi berhasil dibuka, barulah lakukan uji offline. [Referensi installer Tauri/WebView2](https://v2.tauri.app/distribute/windows-installer/#webview2-installation-options).
5. Paket ini masih QA. Jika muncul SmartScreen, Play Protect, atau pesan deteksi lainnya, ambil screenshot dan catat teksnya; jangan menonaktifkan perlindungan keamanan untuk pengujian ini.
6. Untuk Google di Windows baru, salin **secara pribadi** JSON OAuth **Desktop app** yang benar. JSON dan secret tidak disertakan dalam EXE/APK. Client Desktop yang digunakan: `217919245890-b24to3a2m8n96c6jg4ae2popl1fi4qoq.apps.googleusercontent.com`. Jangan memakai dua client Web sebelumnya atau mengubah isi JSON secara manual. Jangan menyertakan secret/token dalam laporan.

## 3. Siapkan contoh hitungan yang sama pada masing-masing perangkat

Buka **Pengaturan → Layanan & harga**. Buat layanan percobaan berikut bila belum ada. Jika kode sudah dipakai, periksa isinya dahulu; jangan menggandakan atau mengubah layanan usaha.

| Nama | Kode | Jenis | Ukuran | Satu sisi | Dua sisi |
| --- | --- | --- | --- | ---: | ---: |
| Uji A4 | QA-A4 | Fotokopi | A4 | Rp250 | Rp350 |
| Uji F4 | QA-F4 | Fotokopi | F4 | Rp300 | Rp400 |

Gunakan satuan lembar, aktifkan layanan, dan matikan harga grosir untuk hitungan awal. Simpan pengaturan. Semua nilai uji di bawah mengasumsikan tidak ada diskon/override selain yang secara khusus diminta.

## 4. Uji dasar pada KEDUA perangkat

### C01 — Layanan adalah satu paket

1. Buka Buat Nota → Input manual, pilih QA-A4.
2. Pastikan nama, kode, ukuran A4, harga satu sisi Rp250 dan dua sisi Rp350 sesuai layanan.
3. Pastikan pilihan utama ukuran kertas global tidak mengganti A4 pada layanan ini dan ukuran paket tidak dapat diganti menjadi F4 dari item tersebut.
4. Pilih QA-F4 pada item lain: ukurannya F4 dan tarif Rp300/Rp400.

**PASS:** paket layanan tetap sesuai master; kartu tidak menampilkan Rp0 untuk tarif yang sudah diatur.

### C02 — Kalkulator satu form, perubahan sisi, dan input kosong

1. Buka Kalkulator dan pilih QA-A4. Isi jumlah **4**, lalu kosongkan Halaman/dokumen sehingga dianggap 0/tidak dipakai.
2. Pilih satu sisi: hasil **Rp1.000**. Ganti bolak-balik/dua sisi: hasil **Rp1.400**. Angka 4 di sini adalah jumlah lembar, bukan 4 halaman yang dibagi dua.
3. Isi Halaman/dokumen **3** dan jumlah/rangkap **2**. Satu sisi harus **Rp1.500**. Bolak-balik harus **Rp1.200**: dua lembar satu sisi × Rp250 + dua lembar dua sisi × Rp350.
4. Kosongkan jumlah dan halaman. Pastikan tidak crash, muncul arahan mengisi jumlah, dan item kosong tidak bisa ditambahkan sebagai layanan Rp0.

**PASS:** hasil berubah saat sisi/angka diubah; kolom yang tidak dipakai tidak menimbulkan error. Pada ponsel hasil berada di bawah dan dapat dijangkau tanpa tertutup tombol tetap.

### C03 — Nama pelanggan, diskon, DP dan nota

1. Mulai nota baru. Tambahkan QA-A4 sebanyak **10 lembar satu sisi**: subtotal **Rp2.500**.
2. Buka Bayar/Simpan. Coba simpan dengan nama pelanggan kosong: harus diminta mengisi nama. Isi **QA Diskon**.
3. Tekan Diskon: hanya isian diskon terbuka. Pilih persen dan isi **10**. Tekan lagi untuk menutup bagian diskon, lalu buka kembali: nilai tetap 10. Lakukan cara yang sama pada Catatan dan Tenggat; setiap tombol membuka bagiannya sendiri.
4. Total harus **Rp2.250**. Pilih **DP / Sebagian** dan isi pembayaran **Rp1.000**: sisa **Rp1.250**.
5. Simpan tanpa cetak. Buka detail transaksi/preview: nama pelanggan benar, Diskon (10%), total Rp2.250, dibayar Rp1.000 dan sisa Rp1.250.

**PASS:** hasil dan status Bayar sebagian benar. Jangan menambah pembayaran pada nota yang sama saat masih mencatat angka kontrol langkah ini.

### C04 — Smart Input dan nama item

1. Mulai nota Smart Input yang kosong, kirim `QA-A4 4 lembar satu sisi`.
2. Jika ditanya nama item, jawab **Latihan A**. Jika informasi belum lengkap, jawab pertanyaan yang diminta; angka/sisi yang sudah dikirim tidak perlu diulang.
3. Item harus ditambahkan satu kali dengan jumlah 4 dan subtotal **Rp1.000**. Nama Latihan A harus ada pada rincian/nota.
4. Uji item kedua dengan kode QA-F4, lalu gunakan tombol **Lewati** saat diminta nama. Tidak boleh muncul nama wajib palsu atau item ganda.
5. Buka Edit Item untuk item pertama, ubah jumlah 4 menjadi 5, lalu terapkan. Item yang sama berubah menjadi **Rp1.250**, bukan menambahkan salinan baru.
6. Uji pembatalan satu usulan yang belum selesai. Usulan batal tidak masuk total. Simpan draft dengan nama pelanggan **QA Chat** bila ingin melanjutkan nanti.

**PASS:** konteks dan riwayat tidak hilang; edit/pembatalan tidak menggandakan item. Uji keyboard khusus Android ada di A02.

### C05 — Kembali dari riwayat pembayaran

1. Buka Transaksi, cari **QA Diskon** dan buka detail.
2. Tekan Riwayat pembayaran, lalu Tutup/X.
3. Harus kembali ke detail nota yang sama. Tutup detail: kembali ke Transaksi dengan pencarian/filter tetap.

**PASS:** tidak tiba-tiba berpindah ke halaman Pembayaran & Piutang.

### C06 — Data bertahan setelah tutup/buka

1. Catat nomor, jumlah item dan total nota QA Diskon; pastikan sudah tersimpan.
2. Pada nota percobaan lain, simpan draft bernama **QA Draft** dengan satu item.
3. Tutup aplikasi sepenuhnya. Buka kembali, cari kedua nama tersebut.
4. Buka draft dan periksa itemnya. Simpan sekali dan pastikan tidak terjadi duplikasi nota/item.

**PASS:** nota final dan draft tetap tersedia, jumlah dan total sama. Jangan uninstall atau hapus data aplikasi pada langkah ini.

### C07 — Regresi grosir singkat, setelah hitungan awal selesai

1. Pada layanan QA-A4, aktifkan grosir. Tes ini memakai dua rentang: bila template menampilkan tiga baris, hapus baris ketiga **pada layanan percobaan ini** terlebih dahulu. Atur rentang pertama **1–100**, tarif Rp250/Rp350; baris kedua **101 ke atas**, tarif Rp200/Rp300. Pilihan Tanpa batas hanya pada baris terakhir. Pastikan awal baris kedua mengikuti batas pertama +1.
2. Coba simulator jumlah **100** satu sisi: **Rp25.000**. Jumlah **101**: **Rp20.200**, karena seluruh 101 lembar memakai tarif tier yang cocok.
3. Kosongkan tarif wajib salah satu baris. Peringatan harus terbaca penuh pada baris pesan, tidak terpotong atau mendorong kolom harga. Jangan simpan isian invalid.
4. Kembalikan tarif valid, simpan. Matikan grosir: tabel/simulator disembunyikan. Aktifkan kembali: rentang yang disimpan tidak hilang.
5. Setelah tes, matikan grosir kembali agar contoh hitungan lain tetap memakai tarif dasar.

**PASS:** validasi tetap ada, layout rapi, hitungan all-units sesuai angka di atas. Tidak perlu mengubah layanan usaha.

## 5. Khusus HP Android Anda

### A01 — Memasang pembaruan dan mempertahankan data

Catat satu nota QA lama sebelum memasang APK, lalu pasang APK baru **tanpa uninstall**. Buka NotaCopy QA dan cari nota tadi. Periksa total, pelanggan dan salah satu tarif layanan. **PASS:** data tetap sama; tidak masuk aplikasi NotaCopy usaha yang berbeda ID.

### A02 — Keyboard dan tombol Kirim

Pada Smart Input, ketuk composer hingga keyboard muncul. Ketik pesan, tunggu sekitar dua detik, lalu ketuk Kirim **satu kali**. **PASS:** pesan terkirim sekali, tidak perlu ketukan kedua, composer/tombol tidak tertutup keyboard. Ulangi saat keyboard tertutup dan setelah membuka Edit Item; gunakan juga quick reply.

### A03 — Tampilan, pilihan dropdown, dan rotasi

Buka Buat Nota, Kalkulator, Layanan & harga, Transaksi, dan Cadangan data dalam posisi tegak. Periksa tombol, option, pesan validasi grosir dan modal tidak keluar layar. Coba posisi mendatar lalu kembali tegak. **PASS:** isian tetap, tombol utama bisa diketuk, dropdown ukuran menampilkan dimensi yang terbaca, bottom navigation tidak menutup aksi. Jika salah satu layar rusak, catat nama menu dan orientasi; tidak perlu mengulang semua menu yang sudah lulus.

### A04 — PDF dan berbagi melalui aplikasi HP

Buka detail QA Diskon, simpan/bagikan PDF melalui fitur yang tersedia. Pilih penyimpanan lokal atau aplikasi percobaan Anda sendiri; tidak perlu mengirim ke pelanggan asli. Buka PDF dari aplikasi pembaca PDF. **PASS:** file benar-benar terbuka, nomor/nama/total sama, tidak kosong/terpotong. Jika mempunyai printer, cetak satu nota dan periksa hasil kertas; jika tidak, catat bagian printer **BELUM DIUJI**, bukan PASS.

### A05 — Backup dan restore lokal Android

1. Pastikan data QA tersimpan. Catat jumlah nota saat ini (**N**) dan total satu nota kontrol.
2. Buka Pengaturan → Cadangan data → **Cadangkan sekarang**. Pada pemilih file Android, pilih Downloads atau folder yang Anda inginkan. Pastikan file `.notacopy` benar-benar ada di pengelola berkas dan ukurannya tidak nol.
3. Buat nota tambahan bernama **QA SESUDAH BACKUP HP**, lalu simpan. Jumlah menjadi N+1.
4. Kembali ke Cadangan data → Pulihkan data, pilih file tadi, lalu **Batal** pada konfirmasi. Nota tambahan harus tetap ada.
5. Ulangi pemilihan file yang sama, lalu konfirmasikan pemulihan. **Hanya lakukan pada data QA.**
6. Pada versi perbaikan restore yang baru, jumlah tetap N+1 dan nota QA SESUDAH BACKUP HP tetap ada. Nota kontrol memakai versi sekarang, termasuk jika jumlah atau pembayarannya sudah berubah setelah backup. Ulangi restore: jumlah tidak bertambah dan pembayaran tidak ganda. Nomor nota tidak boleh mundur atau dipakai ulang. Installer lama masih memakai aturan snapshot; uji aturan baru setelah build berikutnya disetujui.

**PASS:** pemilih file Android bekerja, pembatalan aman, file valid dapat dipulihkan dan cadangan pengaman dilaporkan. Jika gagal, jangan uninstall/hapus data; catat pesan dan lokasi file cadangan.

### A06 — Operasi lokal tanpa internet

Aktifkan mode pesawat sementara. Buat dan simpan nota bernama **QA OFFLINE HP**, buka kembali, coba Kalkulator dan simpan PDF lokal. **PASS:** fitur lokal berjalan tanpa jaringan. Kembalikan koneksi setelah tes. Jangan menuntut Google Drive pada APK ini.

### A07 — Proses ditutup dan pemilih file dibatalkan

Simpan draft **QA TUTUP HP**, tutup NotaCopy dari daftar aplikasi terbaru, lalu buka lagi. Draft harus tersedia. Buka ekspor/pemulihan lokal dan batalkan pemilih file sebelum memilih apa pun. **PASS:** kembali ke aplikasi tanpa error palsu, tanpa mengubah data atau mengaku backup berhasil.

## 6. Khusus komputer Windows baru

### W01 — Instalasi pada komputer tanpa lingkungan pengembangan

Pasang installer, jalankan **NotaCopy Drive QA** dari Start Menu/shortcut, lalu tutup dan buka lagi. Tidak perlu membuka XAMPP, Vite, terminal, browser localhost, atau menyalin source proyek. **PASS:** jendela utama terbuka tanpa layar putih atau error dependensi. Catat versi/arsitektur Windows dan setiap permintaan WebView2/izin saat instalasi.

### W02 — Operasi lokal dan penyimpanan setelah reboot

Gunakan data contoh dan selesaikan C01–C06. Tutup aplikasi, restart komputer secara normal, buka lagi dan cari QA Diskon/QA Draft. **PASS:** data, total dan preferensi tersimpan. Jangan mencabut listrik untuk pengujian ini.

### W03 — Impor OAuth Desktop dan login Gmail

1. Buka Pengaturan → Cadangan data → Impor konfigurasi Desktop, pilih JSON Desktop pribadi yang disalin saat persiapan.
2. Tekan Hubungkan Akun Google. Login melalui **browser sistem** dan setujui akses akun penguji Anda sendiri.
3. Kembali ke aplikasi. **PASS:** status terhubung/izin tersimpan, tombol Backup Sekarang dan Muat riwayat tersedia; tidak ada origin_mismatch atau invalid_client.
4. Bila ada pesan Google/SmartScreen/antivirus yang menghentikan langkah ini, catat teks dan screenshot; jangan memasukkan password atau secret ke laporan. Akun lain mungkin perlu didaftarkan sebagai test user selama OAuth masih Testing.

Riwayat Windows baru hanya menampilkan subfolder perangkat baru tersebut. Riwayat kosong sebelum backup pertama bukan berarti backup di komputer lama hilang. Untuk memeriksa pemindahan cadangan antarkomputer, gunakan W12.

### W04 — Backup akun nyata dan folder perangkat baru

1. Buat dan simpan nota **QA SEBELUM BACKUP PC**. Catat jumlah nota N, nomor dan total nota ini.
2. Tekan Backup Sekarang dan tunggu pesan verifikasi berhasil. Jangan menutup aplikasi saat masih diproses.
3. Buka Drive akun yang sama. Cari folder **NotaCopy QA**, lalu subfolder **Windows-...** milik komputer ini. Cocokkan nama file dengan riwayat aplikasi, ekstensi `.notacopy`, tanggal dan ukuran.
4. Tekan Backup Sekarang sekali lagi. Kedua file harus berada di subfolder perangkat yang sama.

**PASS:** backup nyata muncul dan terverifikasi, bukan hanya pesan berhasil. Windows baru memang memperoleh subfolder perangkat berbeda dari PC pengembangan; itu pemisahan perangkat, bukan folder ganda akibat setiap klik.

### W05 — Unduh dan batalkan restore

Pada riwayat, pilih backup dari W04 → Unduh & periksa. Catat lokasi file dan tunggu hasil validasi. Buat nota **QA SESUDAH BACKUP PC** sehingga jumlah menjadi N+1. Tekan Pulihkan backup ini, lalu **Batal**. **PASS:** file unduhan ada dan valid; nota tambahan tetap tersedia setelah pembatalan.

### W06 — Restore nyata dan cadangan pengaman

Pada versi perbaikan restore yang baru, unduh backup W04, tekan Pulihkan backup ini, baca konfirmasi lalu pilih Pulihkan data QA. Jumlah tetap N+1; QA SESUDAH BACKUP PC tetap ada. Nota yang sama mempertahankan perubahan dan pembayaran sekarang. Ulangi restore: tidak menggandakan nota atau pembayaran. **PASS:** data sekarang dipertahankan, data yang hanya ada di backup ditambahkan, dan arsip pengaman terbentuk pada folder aplikasi QA `drive-qa/archives` dengan nama `NotaCopy-QA-safety-...notacopy`. Nomor nota tidak boleh mundur atau dipakai ulang. Gunakan build berikutnya setelah disetujui; installer lama masih memakai aturan snapshot. Rincian: [RESTORE_MEMPERTAHANKAN_DATA.md](RESTORE_MEMPERTAHANKAN_DATA.md).

### W07 — Izin bertahan setelah aplikasi/komputer dibuka kembali

Tutup aplikasi sepenuhnya, buka lagi → Cadangan data → Muat riwayat. Ulangi setelah restart normal komputer. **PASS:** jika izin Google masih sah, riwayat dimuat tanpa login ulang dan folder perangkat tetap sama. Status Izin tersimpan saja belum cukup: tombol Muat riwayat harus benar-benar berhasil.

### W08 — Jaringan gagal dan retry

Matikan Wi-Fi/koneksi sementara. Tekan Muat riwayat atau Backup Sekarang. **PASS:** muncul pesan koneksi yang mudah dipahami, tidak ada klaim backup baru berhasil/terverifikasi. Nyalakan koneksi dan muat ulang riwayat sebelum mencoba backup lagi: jika transfer sebelumnya sempat diterima Google, file dapat sudah ada. Retry harus dapat berhasil tanpa membuat folder baru. Jangan menghapus file Drive untuk merapikan hasil uji.

### W09 — Putuskan akun, reconnect, dan pembatalan login

Putuskan Akun, tutup dan buka aplikasi lagi: harus tidak terhubung. Hubungkan Akun Google tetapi batalkan persetujuan/izin pada browser bila tersedia; aplikasi harus menampilkan pembatalan/timeout yang jelas dan tetap bisa dipakai lokal. Setelah itu hubungkan kembali akun yang sama dan Muat riwayat. **PASS:** file lama tetap ada dan subfolder komputer yang sama dipakai kembali. Menutup tab login tanpa respons dapat memerlukan hingga tiga menit sebelum timeout.

### W10 — PDF, printer dan dialog Windows

Simpan PDF nota QA Diskon ke folder pilihan, buka lewat pembaca PDF, lalu bandingkan nomor/nama/total. Uji membatalkan dialog Simpan dan Cetak: tidak boleh membuat nota ganda atau pesan sukses palsu. Jika ada printer terpasang, cetak satu nota dan cocokkan hasil kertas. **PASS:** file/hasil cetak benar; bagian printer tanpa perangkat dicatat BELUM DIUJI.

### W11 — Backup lokal Windows tanpa Google

Putuskan internet sementara, pilih Ekspor .notacopy dan simpan dengan nama baru. Pastikan file ada dan tidak kosong. Pilih Pulihkan file lokal dan batalkan konfirmasi pertama kali untuk memastikan data tidak berubah. Bila ingin menguji restore final, ulangi pola checkpoint N/N+1 seperti W05–W06 pada **data QA saja**. **PASS:** ekspor/pemulihan file lokal tidak membutuhkan login Google. Kembalikan koneksi setelah tes.

### W12 — Opsional: memindahkan cadangan QA dari PC lama

1. Pada komputer lama, buat nota QA yang mudah dikenali dan catat nama, nomor, total serta satu tarif layanan. Ekspor `.notacopy` dari Drive QA, atau unduh file backup QA yang sudah tersedia melalui Google Drive Anda sendiri.
2. Salin **file backup QA itu saja** ke Windows baru melalui media pribadi. Kredensial Google tidak ikut dalam backup. Simpan cadangan kondisi Windows baru terlebih dahulu.
3. Pada Drive QA Windows baru pilih Pulihkan file lokal → file tadi → baca konfirmasi. Pada versi perbaikan restore terbaru, data yang belum ada ditambahkan dan versi sekarang tetap dipertahankan; bukan mengganti seluruh data QA baru.
4. Periksa nota, total dan tarif sesuai catatan PC lama, lalu tutup/buka aplikasi lagi. Tidak harus mewarisi status login Google PC lama. Jika belum terhubung, hubungkan akun melalui konfigurasi Desktop pada Windows baru.

**PASS:** salinan data QA dari perangkat lama bisa dipulihkan pada perangkat baru. Ini pemulihan snapshot secara manual; bukan sinkronisasi atau penggabungan dua database. Jika tidak ingin mengganti data QA baru, catat W12 BELUM DIUJI.

## 7. Cara melaporkan hasil

Gunakan satu baris CSV per ID dan perangkat. Contoh:

`W04 | Windows 11 x64 baru | PASS | 2 backup masuk subfolder Windows yang sama; ukuran file cocok`

`A02 | Android pribadi | GAGAL | setelah keyboard terbuka harus ketuk Kirim dua kali; satu pesan akhirnya terkirim`

Sertakan nama file installer/APK, versi OS, waktu, langkah terakhir sebelum gagal, hasil yang terlihat dan screenshot. Hindari screenshot password/secret/token. Jangan menandai seluruh fitur PASS hanya karena aplikasi berhasil terpasang.

Pengujian ini belum mencakup power-loss nyata, izin Google kedaluwarsa secara alami, pencabutan izin, semua printer, sinkronisasi, distribusi publik/penandatanganan produksi, atau scheduler background baru. Hasil tersebut tetap BELUM DIUJI sampai ada bukti terpisah.
