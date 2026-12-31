# Panduan pengujian logo dan backup lokal NotaCopy

Tanggal: 31 Desember 2026. Untuk revisi source setelah paket QA 0.1.9 r7/code1014.

## 1. Baca ini terlebih dahulu

Panduan ini memisahkan pemeriksaan web yang dapat ditinjau sekarang dari pengujian aplikasi terpasang yang menunggu paket baru. **Panduan bukan bukti bahwa semua langkah sudah dijalankan.** Hasil aktual ada di [laporan](LAPORAN_PENGEMBANGAN_DAN_UJI_LOGO_BACKUP_LOKAL_2026_12_31.md) dan CSV pendamping.

Pemilik produk tidak perlu mengulang tes yang sudah lulus otomatis. Bagian web di bawah dapat dipakai untuk menilai kenyamanan tampilan. Bagian aplikasi terpasang merupakan panduan kerja pengembang pada data QA, bukan daftar pekerjaan yang diserahkan kembali kepada pemilik produk.

Arti beberapa istilah:

- **Retensi:** jumlah cadangan otomatis terakhir yang disimpan.
- **Cadangan manual:** dibuat dengan menekan Cadangkan sekarang.
- **Cadangan otomatis:** dibuat ketika jadwal lokal jatuh tempo dan aplikasi memeriksa jadwal tersebut.
- **Cadangan pengaman:** salinan yang dibuat sebelum pemulihan data.
- **Manifest:** berkas pendamping untuk memeriksa identitas dan keutuhan snapshot.

Satu cadangan pada riwayat boleh memiliki snapshot dan manifest pendamping. Jangan menghitung keduanya sebagai dua cadangan.

## 2. Pemeriksaan web — dapat ditinjau sekarang

### W01 — Logo aplikasi

Sudah diperiksa pengembang pada browser dalam delapan kombinasi ukuran dan tema. Penilaian pemilik produk di bagian ini bersifat tinjauan visual.

1. Buka alamat web development NotaCopy yang sedang digunakan.
2. Lihat logo di header. Pada desktop, periksa juga sidebar jika ditampilkan.
3. Bandingkan dengan gambar NotaCopy yang Anda berikan.
4. Pastikan gambar tidak gepeng, terpotong atau menimpa tulisan di sebelahnya.
5. Gunakan sakelar tema untuk melihat mode terang dan gelap.
6. Lihat pada jendela desktop dan lebar ponsel.

Hasil yang diharapkan: gambar terbaca dan proporsional; susunan header serta halaman tidak berubah. Header dapat terlihat sama seperti sebelumnya karena aset header sudah memakai gambar yang sama sebelum ikon native diganti.

Ini belum memeriksa ikon shortcut Windows atau ikon pada layar utama Android.

### W02 — Penjelasan satu backup per jadwal

Sudah diperiksa pengembang pada 320, 399, 768 dan 1440 piksel, masing-masing terang dan gelap.

1. Buka Pengaturan.
2. Pilih Cadangan data.
3. Cari bagian Cadangan otomatis pada panel backup lokal.
4. Tekan ikon informasi di samping judul Cadangan otomatis.
5. Baca pesan yang muncul.
6. Tekan Mengerti untuk menutup pesan.

Hasil yang diharapkan:

> Setiap jadwal membuat satu cadangan baru. Riwayat sebelumnya disimpan sesuai jumlah file terakhir yang dipilih. Cadangan manual dan cadangan pengaman tidak dihapus otomatis.

Teks tidak terpotong dan tombol penutup dapat dijangkau. Pada mode browser, kontrol SQLite lokal dapat nonaktif. Itu perilaku yang diharapkan; browser tidak membuat file backup SQLite native.

## 3. Persiapan pengujian aplikasi terpasang — pengembang

Bagian berikut **belum dijalankan pada paket baru**. Jangan mencoba membuktikan revisi terbaru dengan installer/APK r7 lama.

1. Setelah build disetujui, identifikasi nama paket, versi, versionCode Android dan hash paket yang benar-benar diuji.
2. Pastikan paket tersebut berisi penggantian ikon dan modul backup lokal terbaru.
3. Gunakan perangkat/profil QA dan data percobaan; jangan memakai database usaha aktif.
4. Catat jumlah nota, pembayaran, nominal dan cadangan sebelum pengujian.
5. Catat jadwal dan retensi awal agar dapat dikembalikan setelah selesai.
6. Perbarui aplikasi tanpa uninstall atau menghapus data.
7. Buka aplikasi dan cocokkan data awal.

Pada Android, panel Google Drive dan panel backup lokal dapat berada di halaman yang sama. Pastikan bagian yang diubah benar-benar Cadangan otomatis **lokal**, bukan jadwal Google Drive.

Pada Windows Drive QA dengan identitas `id.notacopy.driveqa`, jadwal lokal memang dinonaktifkan dan panel yang terlihat dapat berbeda. Jika kontrol lokal tidak tersedia, catat BLOCKED untuk pengujian jadwal lokal Windows. Jangan mengubah identitas, memaksa perintah atau mengubah source hanya supaya pengujian tersebut dapat dijalankan.

## 4. Ikon pada aplikasi terpasang

### N01 — Windows

1. Sesudah update paket yang benar, tutup aplikasi secara normal.
2. Periksa ikon shortcut NotaCopy yang dibuat installer.
3. Buka aplikasi dari shortcut itu.
4. Lihat ikon jendela atau taskbar jika tersedia.
5. Pastikan aplikasi dapat dibuka kembali dan datanya tetap.

Hasil yang diharapkan: ikon baru proporsional dan utuh, aplikasi tetap dapat dijalankan. Jika shortcut lama masih menampilkan ikon cache, catat lokasi dan screenshot terlebih dahulu; jangan uninstall atau mereset aplikasi untuk menghilangkan cache.

### N02 — Android

1. Sesudah update APK yang benar, kembali ke layar utama atau daftar aplikasi.
2. Cari NotaCopy QA.
3. Periksa ikon pada launcher yang benar-benar digunakan HP.
4. Buka aplikasi dari ikon tersebut.
5. Periksa kembali jumlah data QA.

Hasil yang diharapkan: gambar utama tidak terpotong oleh bentuk ikon launcher. Data tetap ada. Screenshot simulasi bentuk lingkaran tidak menggantikan langkah perangkat ini.

## 5. Jadwal lokal satu cadangan baru

### N03 — Jadwal pertama dan pemeriksaan berulang

1. Gunakan lingkungan yang memang mendukung jadwal lokal, misalnya APK Android baru dengan data QA.
2. Buka Pengaturan → Cadangan data.
3. Catat cadangan otomatis yang sudah ada, termasuk nama dan waktunya.
4. Pada Android, gunakan penyimpanan internal NotaCopy yang ditampilkan aplikasi. Jangan mencari tombol Pilih folder yang memang tidak ditampilkan pada Android.
5. Pilih Jadwal → Setiap 24 jam.
6. Pilih Simpan cadangan otomatis → 3 file terakhir.
7. Biarkan aplikasi aktif dan tunggu pemeriksaan jadwal. Implementasi memeriksa ketika aplikasi mulai aktif dan secara berkala sekitar 30 menit selama aktif; memilih jadwal tidak berarti backup langsung selesai saat itu juga.
8. Muat ulang riwayat dengan kontrol yang tersedia dan catat hasilnya.
9. Buka kembali halaman tersebut beberapa kali sebelum interval berikutnya jatuh tempo.

Hasil yang diharapkan: satu pemeriksaan jatuh tempo menghasilkan satu entri otomatis baru. Membuka halaman berulang tidak menambah cadangan otomatis untuk interval yang sama. Ukuran file lebih dari nol dan file lolos pemeriksaan aplikasi.

Jika sudah ada waktu backup otomatis sebelumnya, jadwal pertama dalam pengujian ini dapat belum jatuh tempo. Pengembang harus mencatat kondisi itu, bukan menganggapnya gagal atau memajukan jam HP/PC.

Menekan Cadangkan sekarang menghasilkan **cadangan manual** dan tidak boleh dipakai sebagai bukti langkah jadwal otomatis ini.

### N04 — Interval berikutnya dan retensi

1. Lanjutkan dari N03 pada lingkungan QA yang sama.
2. Tunggu interval 24 jam berikutnya; jangan mengubah jam sistem atau menulis ulang catatan jadwal di database.
3. Pastikan aplikasi aktif ketika memeriksa jadwal.
4. Catat satu entri otomatis baru dan bandingkan dengan entri sebelumnya.
5. Lanjutkan sampai tersedia empat keberhasilan jadwal dengan retensi 3.
6. Bandingkan daftar cadangan otomatis pada setiap siklus.

Hasil yang diharapkan: setiap siklus berhasil menambah satu cadangan baru. Pada siklus keempat, tiga cadangan otomatis terakhir dipertahankan. Cadangan otomatis tertua dibersihkan sesuai aturan retensi. Cadangan manual dan pengaman tetap ada.

Pengujian ini memerlukan beberapa hari. Logika empat siklus sudah lulus otomatis pada data sementara; pemilik produk tidak perlu menunggu dan mengulangnya sendiri. Pengembang mencatat jumlah siklus alami yang benar-benar selesai, bukan langsung memberi PASS seluruh rangkaian.

### N05 — Jadwal nonaktif

1. Catat jumlah cadangan otomatis saat ini.
2. Pilih Jadwal → Nonaktif.
3. Tunggu pemeriksaan berkala berikutnya saat aplikasi aktif.
4. Muat ulang riwayat.

Hasil yang diharapkan: tidak ada cadangan otomatis baru dari jadwal lokal yang dinonaktifkan. Cadangan manual tetap dapat dibuat melalui alur existing. Jangan menilai file Google Drive sebagai hasil scheduler lokal.

### N06 — Cadangan manual dan pemulihan

1. Pada database QA, tekan Cadangkan sekarang.
2. Pilih nama/lokasi ekspor melalui dialog sistem yang tampil.
3. Pastikan aplikasi menyatakan cadangan berhasil dibuat dan diperiksa.
4. Buka kembali aplikasi dan periksa apakah cadangan/data tetap tersedia sesuai tempat penyimpanannya.
5. Jika menjalankan uji pemulihan, gunakan file QA yang valid dan catat kondisi data sebelum restore.
6. Baca konfirmasi pemulihan, lalu lanjutkan hanya pada database QA tersebut.
7. Setelah selesai, bandingkan nomor nota, jumlah pembayaran dan nominal. Jangan hanya mengandalkan pesan sukses.

Hasil yang diharapkan: restore mengikuti aturan gabung existing, tidak menggandakan pembayaran atau menimpa data sekarang yang dilindungi. Cadangan pengaman dibuat sesuai alur existing. Tidak semua file ekspor ke lokasi luar otomatis menjadi entri riwayat internal; periksa tempat penyimpanannya.

## 6. Pemulihan gangguan dan pemeriksaan teknis — pengembang saja

Sepuluh tes otomatis sudah membuktikan kondisi perantara dan retensi. Jika diperlukan bukti runtime tambahan setelah build:

1. Siapkan salinan database QA dan catat seluruh kondisi awal.
2. Jalankan cadangan yang benar-benar jatuh tempo.
3. Ganggu hanya proses QA pada titik yang dapat diamati; simpan log tahap yang tercapai.
4. Buka kembali aplikasi QA dan biarkan pemeriksaan berikutnya berjalan.
5. Periksa apakah pekerjaan yang belum tercatat selesai menggunakan identitas cadangan yang sama.
6. Periksa snapshot, manifest, jumlah entri dan catatan waktu keberhasilan.
7. Periksa integritas SQLite dan kecocokan nota/pembayaran pada salinan file.
8. Untuk dua proses aplikasi, gunakan profil QA yang sama-sama mengakses lingkungan uji yang diizinkan; bedakan hasil nyata dari tes dua koneksi dalam satu proses.

Hasil yang diharapkan: tidak ada dua snapshot selesai untuk satu pekerjaan yang sama; metadata konsisten. File selesai yang rusak dipertahankan dan dilaporkan gagal, bukan dianggap sukses.

Jangan meminta pemilik produk menghapus jurnal, mengedit SQLite, menghentikan proses usaha atau menghapus file tersembunyi sebagai langkah percobaan.

## 7. Cara mencatat hasil dengan mudah

Untuk setiap skenario, tulis:

1. ID langkah, misalnya N03.
2. Windows atau Android, jenis perangkat dan versi sistem.
3. Paket yang diuji beserta hash dan versionCode bila Android.
4. Waktu mulai dan selesai.
5. Kondisi sebelum: jumlah cadangan otomatis/manual dan waktu backup terakhir.
6. Tindakan yang benar-benar dilakukan.
7. Kondisi sesudah: nama, waktu dan jumlah cadangan baru.
8. Hasil beserta screenshot/log pendukung.

Gunakan PASS_AUTO untuk tes otomatis, PASS_BROWSER untuk browser, PASS_NATIVE_WINDOWS atau PASS_PERANGKAT_ANDROID untuk aplikasi terpasang, FAIL jika dijalankan dan gagal, BLOCKED jika lingkungan menghalangi, SKIPPED jika sengaja dilewati, dan NOT VERIFIED jika belum ada bukti. Eksekusi jadwal alami perlu bukti waktu dan file yang sesuai, bukan hanya pesan sukses atau hasil build.

Jika menemukan masalah, tulis satu contoh yang jelas: “N03, Android, paket ..., sebelum 2 otomatis, sesudah pemeriksaan yang sama menjadi 4; dua nama file berikut ...”. Jangan menyertakan password, token, isi akun Google atau data pelanggan nyata.

## 8. Sesudah pengujian

1. Simpan bukti hasil sebelum merapikan lingkungan.
2. Kembalikan jadwal dan retensi QA ke kondisi semula bila pengujian mengubahnya.
3. Jangan hapus cadangan pengguna atau reset database.
4. Catat langkah yang belum selesai, terutama interval alami yang masih menunggu.
5. Pemilik produk menilai pengalaman penggunaan; pemeriksaan teknis tetap dilanjutkan pengembang.

Panduan menyeluruh fitur lain tetap tersedia di [panduan QA 0.1.9](PANDUAN_UJI_PERANGKAT_QA_0_1_9.md). Untuk menentukan tindakan yang benar-benar tersedia, utamakan source/paket terbaru; jangan mengembalikan layout atau kontrol historis demi mengikuti panduan lama.
