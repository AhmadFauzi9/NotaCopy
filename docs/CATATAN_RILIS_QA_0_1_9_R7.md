# Catatan rilis QA 0.1.9 r7

- Windows x64 tetap versi 0.1.9; Android ARM64 memakai versionCode 1014.
- Menggabungkan revisi tampilan, tombol, logo dan pengaturan layanan terbaru di source pengguna.
- Memastikan fitur Google Drive QA ikut dikompilasi pada kedua platform; Android menggunakan fitur CLI eksplisit dan pemeriksaan fingerprint.
- Memperbaiki restore cadangan internal Android dengan validasi direktori, berkas, manifest dan checksum. Path eksternal tetap memerlukan izin dialog file; restore merge dan aturan data existing dipertahankan.
- Memperbaiki status Task Scheduler Windows ketika ekspor XML menghilangkan nilai default Enabled=true. Task yang sudah sesuai tidak perlu didaftarkan ulang.
- Mempertahankan identitas aplikasi, sertifikat QA Android, schema dan seluruh aturan keuangan.
- Menggunakan frontend beku identik pada Windows dan Android.

Paket baru belum dipasang otomatis. Keberhasilan scheduler normal tertutup sebelumnya berlaku untuk Windows r4/r6 dan Android code1013; bukan klaim runtime r7/1014. Android mengikuti batas sistem dan tidak dijamin berjalan setelah Force stop.
