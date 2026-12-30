# NotaCopy Drive QA 0.1.8 - paket pengujian gabungan

> **Temuan perangkat setelah penyerahan:** Android QA0.1.8/code1009 mengalami crash startup pada HP Android12. Log menunjukkan constructor WorkDatabase_Impl terhapus pada build release. Status startup paket Android ini kini **FAIL perangkat nyata**. [APK hotfix code1010](PERBAIKAN_STARTUP_ANDROID_QA_0_1_8_CODE1010.md) sudah dibangun dan startup lulus pada HP Android12 yang tersambung. Windows tidak terdampak aturan R8 Android. Jangan menyalin hasil packaging PASS menjadi PASS startup.

Tanggal: **30 Desember 2026**. Windows x64 dan Android ARM64 **versionCode 1009**. Status paket: **build dan verifikasi final selesai**, siap diuji pemilik produk. Bukan rilis production atau penerimaan manual.

## Isi

Native Background Scheduler Windows Task Scheduler/Android WorkManager, opt-in melalui Pengaturan ? Cadangan data, engine/jurnal/riwayat existing. Seluruh revisi tampilan terbaru termasuk Antigravity ikut dibekukan bersama. Tidak ada reset database, uninstall, perubahan identitas, sertifikat atau aturan pembayaran/restore merge.

## Cara memasang

1. Baca [panduan pengujian](UJI_NOTACOPY_QA_0_1_8.md) dan catat data/versi lama.
2. Simpan pekerjaan dan cadangan QA yang aman.
3. Windows: tutup UI lalu jalankan NotaCopy-Drive-QA-0.1.8-Windows-x64-setup.exe. Android: pasang NotaCopy-Drive-QA-0.1.8-Android-arm64-code1009.apk di atas aplikasi QA existing.
4. **Jangan uninstall/hapus data.** Jika diminta uninstall atau paket tidak cocok, hentikan dan laporkan.
5. Buka Tentang aplikasi, pastikan 0.1.8. Cocokkan nota, draft, profil, pengaturan dan koneksi akun lama.
6. Di Pengaturan ? Cadangan data, aktifkan jadwal dan pilihan **Jalankan juga saat aplikasi ditutup normal** bila ingin menguji background. Pilihan baru default nonaktif untuk konfigurasi lama.
7. Simpan, baca konfirmasi akun/waktu/batas OS, lalu Setujui & simpan. Pastikan status OS terdaftar sebelum menutup UI.

## Batas yang perlu diketahui

Windows harus memakai pengguna pemilik kredensial yang sudah login; logout menunggu login berikutnya. Android dapat tertunda oleh OS dan tidak dijanjikan setelah force stop. Jika izin Google perlu diperbarui, background tidak membuka dialog sendiri; hubungkan ulang melalui UI. Jangan menganggap penundaan OS sebagai bukti sukses atau gagal tanpa memeriksa waktu/status.

Windows QA tetap tanpa Authenticode signing seperti baseline; Android memakai sertifikat QA existing, bukan production. WorkManager/Gradle dan frontend masih dapat menghasilkan warning toolchain/chunk. Tidak menghapus backup Drive, menambah retensi, sync, licensing, AI/Voice, stok atau printer thermal langsung.

## Bukti dan hasil

[Laporan perkembangan](LAPORAN_PERKEMBANGAN_QA_0_1_8.md) memisahkan hasil otomatis/host/JVM dari perangkat nyata. Isi [CSV manual](HASIL_NOTACOPY_QA_0_1_8.csv) setelah menjalankan langkah yang berlaku. Seluruh baris awal BELUM DIUJI. [Manifest final](QA_0_1_8_MANIFEST.json) dan [SHA256SUMS](SHA256SUMS_QA_0_1_8.txt) menyertai folder **src-tauri/target/qa-delivery/qa-0.1.8-2026-12-30/**. Dua paket memakai JS/CSS dari snapshot yang sama; signer QA Android serta identity Windows/Android dipertahankan.
