# Panduan uji Android QA0.1.8/code1010

Tanggal: 30 Desember 2026. [Laporan perbaikan](PERBAIKAN_STARTUP_ANDROID_QA_0_1_8_CODE1010.md). Gunakan APK **code1010**, bukan code1009 yang mengalami crash.

## HF01 - Memperbarui aplikasi tanpa menghapus data

**Tujuan:** pembaruan kompatibel dengan aplikasi QA lama.

**Kondisi awal:** aplikasi QA lama masih terpasang, data penting telah dicatat/disimpan. Pada HP yang tersambung, langkah pemasangan ini sudah dilakukan pengembang tanpa uninstall.

1. Jika HP sudah memakai hotfix dari pengujian USB, tidak perlu memasang ulang.
2. Untuk perangkat lain, buka NotaCopy-Drive-QA-0.1.8-Android-arm64-code1010.apk.
3. Pilih pembaruan/pemasangan di atas aplikasi QA yang sama. Jangan uninstall, hapus data atau reset.
4. Jika ada pesan package/signature tidak cocok atau diminta uninstall, hentikan dan catat pesannya.

**Hasil yang diharapkan:** pembaruan berhasil dan aplikasi tetap memakai data lama.

**Platform:** Android ARM64. **PASS/FAIL:** ______ **Catatan:** ______

## HF02 - Membuka halaman utama

**Tujuan:** aplikasi tidak langsung tertutup atau hanya berkedip.

**Kondisi awal:** code1010 terpasang.

1. Buka NotaCopy dari ikon HP.
2. Tunggu Dashboard selesai ditampilkan.
3. Biarkan terbuka sekitar 30 detik.
4. Buka menu Transaksi lalu kembali ke Beranda tanpa membuat/mengubah data.
5. Periksa versi 0.1.8 di Tentang aplikasi. Code1010 dibedakan melalui nama APK atau metadata paket.

**Hasil yang diharapkan:** Dashboard dan navigasi dapat dibuka; tidak tertutup sendiri.

**Platform:** Android. **PASS/FAIL:** ______ **Catatan:** ______

## HF03 - Memeriksa data dan pengaturan lama

**Tujuan:** data pengguna dipertahankan setelah update.

**Kondisi awal:** ada nomor nota/draft/profil yang dikenali sebelum update.

1. Buka Daftar Transaksi dan cari dua nomor nota lama yang dikenali.
2. Buka detail dan riwayat pembayaran secara read-only. Tidak perlu membayar atau mengoreksi apa pun.
3. Periksa draft lama bila tersedia.
4. Periksa logo, profil, tema, dan identitas koneksi Google di Cadangan data.
5. Jangan memakai angka Dashboard Hari ini saja sebagai bukti data hilang: nota tanggal lain tidak dihitung pada filter hari ini.

**Hasil yang diharapkan:** data lama dan pengaturan sesuai catatan; tidak ada nota duplikat.

**Platform:** Android. **PASS/FAIL:** ______ **Catatan:** ______

## HF04 - Membuka pengaturan cadangan

**Tujuan:** inisialisasi WorkManager dan validasi folder tidak membuat error.

**Kondisi awal:** hotfix terbuka; jadwal background belum diaktifkan.

1. Buka Pengaturan ? Cadangan data.
2. Baca status jadwal/akun dan riwayat yang tersedia.
3. Bila jadwal nonaktif, biarkan nonaktif untuk uji ini.
4. Periksa tidak muncul pesan WorkManager gagal hanya karena lokasi folder salah.

**Hasil yang diharapkan:** halaman terbuka; status nonaktif/tidak terdaftar sesuai pengaturan, bukan klaim sukses upload.

**Platform:** Android. **PASS/FAIL:** ______ **Catatan:** ______

## HF05 - Tutup normal lalu buka kembali

**Tujuan:** startup normal dapat diulang.

**Kondisi awal:** tidak ada isian belum disimpan, backup/restore atau transaksi sedang diproses.

1. Kembali ke Beranda.
2. Tutup aplikasi secara normal.
3. Buka lagi melalui ikon HP.
4. Pastikan Dashboard dan data lama masih dapat dibuka.

**Hasil yang diharapkan:** aplikasi kembali terbuka tanpa berkedip/tertutup sendiri.

**Platform:** Android. **PASS/FAIL:** ______ **Catatan:** ______

## HF06 - Melanjutkan pengujian scheduler

**Tujuan:** menguji background Google nyata secara terpisah dari perbaikan startup.

**Kondisi awal:** HF01?HF05 diterima, akun/data QA siap, internet tersedia.

1. Ikuti S01, S03, S05?S07 pada [panduan gabungan QA0.1.8](UJI_NOTACOPY_QA_0_1_8.md), tetapi gunakan APK code1010.
2. Aktifkan background hanya jika memang ingin menjalankan skenario ini.
3. Catat waktu ketika aplikasi ditutup normal dan waktu backup terverifikasi.
4. Jangan menjanjikan Android tepat menit atau berjalan sesudah force stop.

**Hasil yang diharapkan:** hasil Google/background dibuktikan oleh waktu/status/riwayat perangkat; startup PASS tidak otomatis berarti scheduler PASS.

**Platform:** Android. **PASS/FAIL:** ______ **Catatan:** ______

Catat hasil pada [CSV](HASIL_UJI_STARTUP_ANDROID_CODE1010.csv). Hasil pengembang yang sudah diamati pada perangkat diberi lingkup terbatas; jangan mengisi PASS untuk bagian lain hanya berdasarkan tes otomatis.
