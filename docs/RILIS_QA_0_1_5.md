# NotaCopy Drive QA 0.1.5 — catatan penyerahan

## Paket dan cakupan

Paket QA Windows x64 dan Android ARM64 menggunakan source terbaru setelah QA0.1.4. Android versionCode naik dari1005 menjadi1006. Identitas Windows `id.notacopy.driveqa`, Android `id.notacopy.app.goal04qa`, dan sertifikat Android QA dipertahankan. Versi/identitas production tidak diubah. Tidak menjalankan installer, uninstall, reset database, atau login Google nyata untuk membuat delivery ini.

Folder hasil: `src-tauri/target/qa-delivery/qa-0.1.5-2026-12-29/`. Kedua paket telah berhasil dibangun dan diperiksa. Source, panduan dan manifest masuk GitHub; EXE/APK dan bukti QA tetap di folder lokal, tidak dimasukkan sebagai source Git.

## Perubahan yang ikut dibawa

- Palet mode gelap bersama pada `styles/theme/`, jembatan Tailwind dan kontrol/status/dialog. Warna kertas nota dipertahankan putih.
- Fokus form gelap memakai border/halo sesuai tema, termasuk wrapper pencarian dan keadaan invalid.
- Pertanyaan, form edit dan hasil Smart Input mengikuti tema. Editor Ubah Harga di item nota memakai permukaan gelap yang benar.
- Tombol Buat Nota aktif di sidebar tidak memakai halo pucat permanen. Fokus keyboard tetap tersedia.
- Label menu tindakan nota menjadi **Buang ke Sampah**; judul konfirmasi dan perlindungan data tetap.
- Profil usaha menampung pengunggahan logo, kartu foto/identitas, kategori usaha. Penomoran berada di Desain nota; header/footer lebih ringkas.
- Tema dipilih melalui toggle bar atas. Riwayat cadangan lokal dirapikan. Ruang footer kosong yang tidak dibutuhkan dihapus.
- Pengaturan Windows membaca printer terpasang melalui spooler Windows, menyimpan pilihan, dan mengirim cetak melalui WebView2 setelah konfirmasi.
- Installer NSIS QA melewati pilihan maintenance uninstall/don't uninstall saat memperbarui instalasi yang sama; downgrade tetap ditolak.
- Source QA0.1.4 yang belum dipush juga disertakan: pembatalan OAuth, pembayaran tambahan/koreksi satu pintu, perlindungan edit/batal/Sampah, laporan lintas periode, metadata dan tombstone draft, serta pengujian konkurensi engine.

Tidak menambah scheduler background, Task Scheduler, WorkManager, licensing, AI, Voice atau cloud sync. Calculation engine dan semantik restore merge tidak diubah dalam persiapan rilis ini.

## Hasil otomatis

- Typecheck, lint, build frontend: PASS. Warning ukuran chunk frontend existing tetap ada.
- Vitest:393 PASS,53 file.
- Rust host Windows x64:67 PASS,1 Credential Manager ignored.
- Empat skenario konkurensi penyimpanan nota/backup: PASS pada SQLite dan engine sebenarnya di host Windows, dengan barrier/adapter eksternal terisolasi. Bukan bukti runtime Android terpasang atau Google nyata.
- Browser bisnis:320/399/768/1440 terang;399/1440 gelap, PASS.
- Browser OAuth: adapter uji Windows/Android,399/768/1440, PASS. Tidak memakai akun Google nyata.
- Smart Input:20 pemeriksaan keadaan terang/gelap; editor tarif4 varian, PASS. Perbandingan CSS menjaga layout/mode terang.
- Pemilihan printer dalam browser memakai daftar contoh; tes Win32 host membaca printer nyata tanpa mencetak. Pengujian cetak fisik dan margin tetap belum diverifikasi.
- Pengaturan, riwayat cadangan dan printer mock, serta alur kartu layanan: PASS320/399/768/1440.
- Windows x64 NSIS0.1.5: PASS build dan pemeriksaan versi internal/aset frontend. Ukuran4.798.909byte; unsigned.
- Android ARM64 versi0.1.5/code1006: PASS package QA, sertifikat lama, signature, alignment ZIP dan ELF16KB, JNI TLS, nativeDrive, aset frontend. Ukuran16.705.014byte; tidak ditemukan nama file data/config privat di APK.
- Aset frontend bersama `index-Bhm1kZK7.js`;273 hash input source tetap sejak pembekuan. Source build adalah commit `eb596ed`; commit dokumentasi berikutnya hanya mencatat hasil delivery/harness.

Percobaan Android awal gagal karena sandbox tidak boleh menjalankan clang NDK. Build yang sama diulang dengan izin eksekusi sesuai dan berhasil, tanpa pemasangan toolchain baru. Log awal dan authorized disimpan terpisah. Warning fungsi Rust tidak dipakai, Java source/target8 dan ukuran chunk frontend existing tidak dihilangkan dengan mematikan pemeriksaan.

Skrip pengaturan diperbarui karena masih mengharapkan footer lama. Fixture pengujian memakai ekspor tunggal agar provider/komponen tidak berasal dari instance modul Vite berbeda. Pemeriksaan versi web development dapat memakai `NOTACOPY_QA_EXPECTED_VERSION`; versi yang benar-benar terkemas diverifikasi pada delivery. Ini perubahan harness pengujian, bukan perubahan alur aplikasi.

## Batas dan hal yang masih perlu diuji

1. Update di atas aplikasi QA lama tanpa kehilangan data/config/koneksi Google. Kompatibilitas identitas/signature bukan pengganti uji pemasangan langsung.
2. Tema dan fokus pada runtime Windows/Android, termasuk sentuh editor Ubah Harga yang pada salah satu tes browser tertutup bar bawah saat auto-scroll.
3. Cetak Windows fisik: tujuan, satu pekerjaan, ukuran/margin, pembatalan, antrean offline. API sukses mengirim tidak menjamin kertas sudah keluar.
4. Android memakai layanan cetak sistem; belum koneksi printer thermal Bluetooth/USB langsung.
5. Pembatalan OAuth, akun A/B, persetujuan ulang jadwal dan isolasi jurnal dengan Google nyata. Error403 yang dahulu terjadi sudah diselesaikan pengguna melalui Test users; itu tidak mengesahkan seluruh uji pergantian akun.
6. Penerimaan aturan pembayaran/arsip QA0.1.4 jika belum dilakukan di perangkat. Hasil lama tetap riwayat dan tidak ditandai ulang secara otomatis.
7. Draft yang dipurge oleh versi lama tanpa bukti persisten tidak dapat dikenali secara retrospektif. Data QA yang mempunyai tombstone baru diuji terpisah.
8. Beberapa label kecil mode terang existing mempunyai kontras sekitar4,37; tidak diubah pada revisi khusus mode gelap.
9. Windows belum memakai Authenticode production; SmartScreen/reputasi aplikasi dan peringatan sideload Android dapat tetap muncul. Jangan menganggap peringatan itu telah dihilangkan oleh build ini.

## Cara memulai pengujian

Baca [laporan perkembangan](LAPORAN_PERKEMBANGAN_QA_0_1_5.md) sebagai ringkasan status sebelum mengikuti langkah uji.

Baca [panduan langkah demi langkah](UJI_NOTACOPY_QA_0_1_5.md), lalu isi [CSV hasil](HASIL_NOTACOPY_QA_0_1_5.csv). Terdapat21 skenario,41 baris perangkat. Kolom hasil awal semuanya BELUM DIUJI. Panduan memprioritaskan tampilan dan pengaturan terbaru serta memisahkan skenario lanjutan.

SHA-256 dan ukuran file tersedia pada [manifest](QA_0_1_5_MANIFEST.json) serta [daftar checksum](SHA256SUMS_QA_0_1_5.txt). Pemeriksaan yang masih memerlukan perangkat tidak ditandai PASS hanya karena kompilasi berhasil.
