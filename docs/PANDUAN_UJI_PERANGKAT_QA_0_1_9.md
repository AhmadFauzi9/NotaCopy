# Panduan pengujian NotaCopy QA 0.1.9

Panduan utama paket terbaru: Windows x64 dan Android ARM64 code1011. Gunakan nama file dan SHA256 pada manifest paket. Jangan memakai APK code1009 yang pernah gagal dibuka.

## Apa yang perlu Anda uji

Tes hitungan, validasi pembayaran, tombol, pengelompokan dan alur formulir sudah diuji otomatis/browser. Anda **tidak perlu mengulang seluruh tes tersebut**. Bagian berikut memeriksa hal yang belum dibuktikan pada paket baru di perangkat nyata: pemasangan, penyimpanan setelah tutup-buka, tampilan WebView, dan backup yang benar-benar dijalankan sistem operasi.

Semua status perangkat paket baru mula-mula **NOT VERIFIED**. Hasil versi lama tidak otomatis berlaku. Gunakan CSV hasil yang disertakan; bila tidak punya lingkungan aman, isi SKIPPED dan alasannya. Jangan mengisi PASS hanya karena langkah berhasil di browser.

## Persiapan — cukup sekali

1. Siapkan perangkat/profil khusus QA. Jangan membuat pembayaran percobaan pada tagihan pelanggan sebenarnya.
2. Baca laporan dan daftar paket. Pastikan Android ARM64; catat model HP, versi Android/Windows, versi NotaCopy lama, serta tanggal uji.
3. Untuk update, catat tiga nomor nota beserta total/dibayar/sisanya; jumlah pelanggan; dua layanan dan harganya; logo; dan keadaan akun/jadwal backup. Ambil screenshot bila lebih mudah.
4. Buat cadangan yang aman sebelum update bila perangkat berisi data penting. Jangan menguji pemulihan atau perubahan akun pada data usaha satu-satunya.
5. Jangan uninstall, Hapus data, reset database, mengganti sertifikat atau memasang aplikasi dengan identitas lain. Bila installer meminta uninstall, **berhenti dan catat FAIL**, jangan diteruskan.
6. Satu alur dapat mengisi beberapa baris CSV. Jika suatu pemeriksaan pada paket/perangkat yang sama sudah PASS, tidak perlu dikerjakan dua kali.

## N01 — Pasang sebagai pembaruan, lalu cocokkan data

**Windows:** simpan pekerjaan dan tutup NotaCopy. Jalankan installer x64 dari paket baru. Ikuti installer biasa dengan lokasi/akun pengguna yang sama. Buka dari shortcut NotaCopy QA yang sama.

**Android:** salin APK code1011 ke HP. Buka file dan pilih pemasangan pembaruan pada NotaCopy QA existing. Jangan pilih uninstall. Bila Android menyatakan paket/sertifikat tidak cocok, catat pesannya dan hentikan.

Setelah terbuka:

1. Pastikan halaman tampil; tidak hanya berkedip lalu hilang.
2. Cocokkan tiga nota, pelanggan, harga layanan, logo dan keadaan akun/jadwal dari persiapan.
3. Katalog pengguna lama **tidak boleh** ditambah sembilan layanan default atau dikosongkan harganya. Halaman Buat Nota lama tidak dipaksa setup ulang hanya karena ada harga0 yang sudah sah sebelumnya.
4. Tutup normal, buka ulang sekali dan cocokkan data lagi.

**PASS:** pembaruan berhasil, startup stabil dan data/config lama tetap. **FAIL:** crash, data hilang atau harga berubah sendiri. Kirim pesan kesalahan, model/OS dan waktu kejadian; jangan mencoba reset sebagai perbaikan.

## N02 — Layanan default pada instalasi yang benar-benar baru

Kerjakan **hanya pada profil/perangkat QA yang belum memiliki data NotaCopy**. Jika tidak ada perangkat seperti itu, tandai SKIPPED. Jangan menghapus data existing agar terlihat seperti instalasi baru.

1. Pasang paket baru dengan identitas yang sama. Buka Layanan & harga.
2. Periksa9 layanan: FC-A4, FC-F4, PR-BW-A4, PR-BW-F4, PR-C-A4, PR-C-F4, JLD-SP, LM-A4, SC-DOC. Harga satu/dua sisi atau dasar awal harus kosong, bukan harga demo.
3. Buka Buat Nota sebelum mengisi harga. Harus ada pesan **Isi harga layanan terlebih dahulu**. Tombol Isi harga layanan membawa ke editor existing.
4. Pada FC-A4, isi satu sisi250 dan dua sisi400. Tekan Batal → Buang perubahan. Tarif harus kembali kosong.
5. Isi lagi dan tekan Simpan perubahan. Tutup normal lalu buka ulang. Tarif250/400 harus tetap, layanan lain yang belum diisi tetap kosong; bukan berubah menjadi harga demo.
6. Lengkapi layanan aktif lainnya dengan tarif QA yang Anda pilih. Contoh: FC-F4 Rp300/Rp500; PR-BW-A4 dan PR-BW-F4 Rp500/Rp800; PR-C-A4 dan PR-C-F4 Rp2.500/Rp4.000; JLD-SP Rp12.000; LM-A4 Rp5.000; SC-DOC Rp1.000. Pasangan angka berarti satu sisi/dua sisi. Ini contoh uji, bukan saran harga usaha.
7. Layanan yang belum dipakai dapat dinonaktifkan lalu simpan. Jangan menghapusnya hanya untuk melewati pesan.
8. Setelah semua layanan **aktif** lengkap, buka Buat Nota. Form nota harus dapat digunakan. Tutup-buka lagi; pesan setup tidak kembali tanpa alasan.

**PASS:** kosong dibedakan dari tarif yang sengaja diisi, Batal tidak menyimpan, Simpan bertahan setelah restart, dan pembatas terangkat setelah lengkap. Pengujian logika harga0 sudah otomatis; tidak wajib diulang manual.

## N03 — Pembayaran bertahan setelah aplikasi ditutup

Gunakan satu nota QA final yang sah dan masih bersisa pada profil pengujian. Jangan bayar utang nyata sekadar untuk mencoba tombol.

1. Catat nomor, sisa dan status pengerjaannya. Pada kartu Transaksi/Pesanan, Bayar berada di panel nominal sebelah titik tiga. Ketuk kartu untuk membuka Detail bila perlu.
2. Simpan **satu** pembayaran sebagian pada nota itu. Catat nominal dan sisa baru. Tidak perlu menguji ulang semua kombinasi nominal; validasi sudah otomatis.
3. Tutup normal lalu buka lagi. Cocokkan nomor/sisa/riwayat dari Transaksi, Detail, Pesanan dan Piutang. Tidak boleh ada pembayaran tambahan karena tutup-buka. Pengerjaan tetap seperti sebelumnya.
4. Jika nota itu kemudian dilunasi sebagai bagian uji QA yang sama, indikator kartu menjadi Lunas hijau nonaktif, tanpa badge Bayar:Lunas berulang.

**PASS:** pembayaran tersimpan satu kali dan konsisten lintas halaman setelah restart. **FAIL:** hilang/ganda, sisa salah atau pengerjaan berubah karena pembayaran.

## N04 — Status pengerjaan dan sematan bertahan

Gunakan nota QA yang sama bila statusnya sesuai agar tidak membuat banyak nota percobaan.

1. Pesanan memiliki Semua, Proses, Selesai, Diambil, Batal; awal Proses. Menunggu lama tetap terlihat sebagai Dalam proses tanpa membuat riwayat baru hanya karena membuka halaman.
2. Titik tiga → Tandai selesai. Di tab Selesai → titik tiga → Tandai diambil. Catat hasil lalu tutup-buka.
3. Status harus tetap tersimpan. Nominal/riwayat pembayaran tidak bertambah akibat tindakan ini.
4. Sematkan/lepas sematan lewat titik tiga, tutup-buka dan lihat prioritasnya. Tenggat lama tetap tampil.
5. Jika Anda perlu koreksi, Ubah status manual tetap di menu. Batalkan nota berarti membatalkan transaksi dengan aturan existing; **bukan** pembatalan pengerjaan terpisah. Jangan membatalkan nota berbayar untuk mencoba hal ini.

**PASS:** status/sematan bertahan. Aturan penolakan pembatalan nota berbayar sudah diuji otomatis dan tidak wajib dicoba pada data nyata.

## N05 — Sentuhan, keyboard, dialog dan tampilan perangkat

Ini tinjauan singkat pada Windows/HP aktual, bukan mengulang semua screenshot browser.

1. Buka Transaksi, Pesanan, Piutang, Layanan & harga dalam tema yang Anda pakai. Jika ada waktu, ganti tema satu kali.
2. Coba ketuk area kartu untuk Detail, titik tiga untuk menu, Bayar pada nota QA. Tidak boleh tertukar, tertutup bilah bawah atau tidak dapat dijangkau saat scroll.
3. Periksa Tagihan ungu dengan teks/ikon putih tanpa garis dekoratif. Detail pada dialog tagihan mengikuti warna Tutup; kotak nominal menyatu dengan abu kartu. Nilai tetap terbaca.
4. Tekan area luar dialog dan tombol kembali Android saat dialog tidak menyimpan: harus menutup lapisan yang benar. Saat sedang menyimpan jangan memaksa proses berhenti.
5. Ketik nama panjang, buka keyboard, lalu tutup keyboard. Form/tombol harus tetap dapat dijangkau, tanpa halaman bergeser melewati sisi layar.
6. Draft, Dihapus dan Batal memakai indikator nonaktif di slot Bayar. Menekan indikator tidak membuka pembayaran. Tidak perlu membuat/hapus/batalkan nota nyata agar semua indikator muncul; gunakan arsip QA yang memang sudah tersedia atau SKIPPED untuk status yang tidak ada.
7. Pada Laporan, empat pilihan periode tetap satu baris. Tombol lebih pendek dan tulisan Rentang tanggal muat di dalamnya. Pilih Rentang tanggal untuk melihat kolom tanggal. Ini pemeriksaan tampilan perangkat, bukan mengulang tes hitungan laporan.

**PASS:** tidak ada kontrol tertutup, ketukan salah atau teks terpotong yang menghalangi penggunaan. Screenshot masalah lebih berguna daripada mengisi banyak baris PASS yang sama.

## N06 — Piutang dan tiga nota Budi pada demo

**Di mode demo/browser:** Budi Santoso(demo) tersedia dengan3 nota: Total200.000, Dibayar50.000, Sisa150.000. Satu kartu pelanggan, Lihat tagihan membuka3 nota. Ini sudah otomatis sehingga tidak wajib dilunasi lagi oleh Anda.

**Pada native dengan data QA sendiri:** pengelompokan mengikuti ID pelanggan existing. Jangan menambahkan Budi otomatis ke database usaha; seed Budi memang hanya untuk demo. Bila Anda punya pelanggan QA dengan beberapa nota, buka daftar tagihan, Detail dan Riwayat pembayaran. Pastikan pelanggan/nota yang dibuka benar setelah restart. Jika hanya1 tagihan aktif, kartu memakai Bayar langsung.

Baseline UI Piutang saat ini hanya pencarian pelanggan/nomor; pilihan Pelanggan/Nota sudah dihapus. Kontrol filter lama yang tidak ada pada source tidak dibuat kembali. Kemampuan filter domain dan akses riwayat/koreksi yang existing tetap dipertahankan.

## N07 — Cetak/PDF yang terhubung sistem operasi

1. Dari menu nota QA di Daftar Transaksi, pilih Cetak atau Simpan PDF. Detail Nota tidak menjadi kumpulan tindakan dokumen.
2. Windows: periksa dialog printer OS dan pratinjau. Tidak wajib mencetak ke kertas; boleh Batal. Jika memakai printer virtual QA, periksa file yang dihasilkan.
3. Android: Simpan PDF lalu buka file pada aplikasi pembaca PDF. Bila tersedia Bagikan PDF, pilih tujuan QA atau Batal.
4. Periksa nomor, item, total, dibayar dan sisa sesuai nota QA. Jangan kirim dokumen uji ke pelanggan.

**PASS:** jalur file/dialog OS berhasil dan dokumen dapat dibuka. Tes hitungan/penyusunan dokumen otomatis bukan pengganti pengujian tujuan file dan dialog OS.

## N08 — Cadangan lokal dan pemulihan pada lingkungan aman

1. Pakai data QA. Cadangkan sekarang, lihat riwayat, periksa ukuran/tanggal file.
2. Pilih periksa file/restore melalui alur existing. Pastikan aplikasi menjelaskan isi sebelum perubahan diterapkan.
3. Pemulihan hanya pada profil QA yang memang boleh dipulihkan. Jangan mencoba pada database usaha aktif satu-satunya. Jika lingkungan tidak aman, tandai SKIPPED.
4. Setelah pemulihan, cocokkan nomor nota dan pembayaran QA. Jangan menilai hanya dari pesan sukses. Aturan merge tetap existing; bukan mengganti seluruh database tanpa penjelasan.

**PASS:** file dapat diperiksa dan hasil pemulihan cocok tanpa menggandakan pembayaran. Validasi/checksum/merge host sudah otomatis; runtime akses file/perangkat masih perlu bukti.

## Scheduler — S01 sampai S08 tetap dipertahankan

Semua perubahan akun/jaringan/jadwal berikut **hanya akun dan perangkat QA**. Backup background nyata belum dinyatakan PASS hanya dari tes Rust/JVM. Jangan menjanjikan Android berjalan tepat menit atau setelah Force stop.

### S01 — Aktifkan secara sadar, satu pengaturan

1. Buka Pengaturan → Cadangan data. Hubungkan akun Google QA bila belum.
2. Catat akun/folder tujuan yang tampil. Coba Batal pada persetujuan background terlebih dahulu; jangan dianggap aktif.
3. Setujui dan atur jadwal harian. Simpan, tutup-buka; status registrasi harus sesuai keadaan sistem dan hanya satu pekerjaan.

### S02 — Windows, aplikasi tertutup

1. Jadwalkan pada waktu dekat yang aman; catat jam dan akun.
2. Tutup seluruh jendela NotaCopy. Pengguna Windows pemilik akun tetap login.
3. Setelah jadwal lewat, periksa file backup Google dan timestamp-nya. Buka aplikasi untuk melihat riwayat, jangan tekan backup manual lalu menganggap itu hasil background.

### S03 — Android, aplikasi ditutup normal

1. Siapkan jadwal dan akun QA, koneksi tersedia. Tutup normal/keluarkan dari recent apps.
2. Biarkan OS menjadwalkan pekerjaan; bisa tertunda karena baterai/jaringan.
3. Periksa file dan timestamp saat aplikasi tidak sedang dibuka. Force stop tidak menjadi janji eksekusi; jangan gunakan itu sebagai satu-satunya alasan FAIL.

### S04 — Restart dan jadwal terlewat

1. Pada perangkat QA, restart atau biarkan jadwal terlewat, lalu login/unlock dan sambungkan jaringan.
2. Periksa apakah pekerjaan menyusul secara wajar tanpa menghasilkan banyak file pengganti yang sama.
3. Uji perubahan zona waktu hanya pada perangkat QA khusus. Jangan mengubah jam perangkat usaha. Jika tidak aman, SKIPPED untuk bagian zona waktu.

### S05 — Offline lalu online

1. Gabungkan dengan S02/S03: putus jaringan melewati jadwal, lalu sambungkan lagi.
2. Periksa satu backup untuk operasi tersebut dan status tertunda/retry yang masuk akal. Tidak boleh menampilkan sukses sebelum file benar-benar tersedia.

### S06 — Ubah dan matikan jadwal

1. Ubah harian menjadi mingguan, pilih hari/jam dan simpan. Tutup-buka; nilai tetap.
2. Matikan jadwal dan simpan. Pastikan status tidak tetap mengklaim aktif.
3. Setelah waktu lama lewat, tidak ada pekerjaan baru dari jadwal yang telah dibatalkan. Upload yang sudah diterima Google sebelum pembatalan perlu dicatat waktunya, bukan dianggap otomatis dapat ditarik kembali.

### S07 — Akun dan izin

1. Pada akun QA A, catat tujuan backup. Putuskan A, hubungkan B dan aktifkan kembali hanya dengan persetujuan sadar.
2. Pastikan data/jurnal akun A tidak diunggah ke B secara diam-diam.
3. Bila menyiapkan uji pencabutan izin, cabut izin akun QA. Aplikasi harus meminta login ulang dengan jelas; background tidak membuka form login sendiri.

### S08 — Gangguan proses setelah upload

Bagian kegagalan upload/lock/jurnal/snapshot sudah diuji deterministik. Uji pemutusan proses di tengah operasi Google adalah tugas pengembang pada lingkungan khusus, **SKIPPED untuk pengguna**. Jangan mematikan proses saat restore usaha. Kebutuhan bukti runtime Google nyata tetap dicatat sebagai NOT VERIFIED, bukan dianggap selesai.

## Cara mengisi hasil

Gunakan `HASIL_UJI_QA_0_1_9.csv`. Untuk setiap skenario perangkat, tulis platform, hasil, tanggal dan catatan. Pilih:

- **PASS_PERANGKAT:** dilakukan pada paket ini di perangkat dan hasil sesuai.
- **FAIL:** benar-benar dicoba dan menyimpang; tulis langkah yang gagal.
- **SKIPPED:** sengaja dilewati karena tidak aman/tidak tersedia; tulis alasan.
- **NOT VERIFIED:** belum dikerjakan atau belum ada bukti.

Kolom hasil pengguna awalnya **BELUM ADA HASIL TERCATAT**. Baris PASS_AUTO adalah bukti pengembang; tidak perlu ditandai ulang sebagai PASS perangkat. Bila ada crash, catat waktu/model/OS dan simpan screenshot/pesan; pengembang dapat meminta log spesifik tanpa menghapus data.
