# Build ulang NotaCopy QA 0.1.9 — r7/code1014

Tanggal: 31 Desember 2026. Pengguna meminta build ulang dan push setelah pengujian scheduler Windows dan Android. Kedua paket baru berhasil dibuat dari source terbaru yang dibekukan menjadi 401 input. Versi aplikasi tetap 0.1.9; Android memakai versionCode 1014.

## Perubahan yang dikemas

Paket menggabungkan seluruh revisi tampilan, tombol, logo dan pengaturan layanan terbaru yang tersedia di workspace, serta perbaikan fitur Drive QA, restore cadangan internal Android, dan status Task Scheduler Windows. Perubahan pengguna dipertahankan. Tidak melakukan redesign tambahan atau mengembalikan tampilan ke snapshot r3.

Windows dan Android memakai frontend beku yang sama: **index-DbOSi2uU.js** dan **index-m40ciKQz.css**. Hash seluruh input diperiksa sebelum dan sesudah build; tidak ada input yang berubah atau terlewat dari snapshot. Manifest input SHA256: E1E3235E220A8272E27442C1A2E8369DB16D8795480AC761E156329CFD56DA67.

Identitas tetap Windows id.notacopy.driveqa dan Android id.notacopy.app.goal04qa. Sertifikat Android QA tetap D2:2F:29:F0:40:B5:72:EC:AD:95:51:83:36:5E:81:A6:F1:25:31:8A. Windows tetap NotSigned seperti paket QA sebelumnya. Build ini tidak mengubah schema, aturan pembayaran, data pengguna, identitas, atau sertifikat signing. Paket lama disimpan terpisah.

## Hasil pemeriksaan aktual

| Pemeriksaan | Hasil |
|---|---|
| Typecheck dan lint | Lulus |
| Vitest | 501 lulus, 67 file |
| Rust dengan fitur Windows QA | 81 lulus, 1 diabaikan |
| Frontend build | Lulus; warning ukuran chunk existing tetap ada |
| Browser frontend r7 | 40 kombinasi halaman/lebar/tema lulus |
| Lebar dan tema browser | 320, 399, 768, 1440 piksel; terang dan gelap |
| Hasil browser | Tidak ada overflow horizontal, gambar rusak, atau error JavaScript |
| Paket Windows | Versi, identitas, aset, runner dan 3 proses headless terisolasi dengan jadwal nonaktif lulus |
| APK Android | Versi/code1014, signer QA, ARM64, ZIP/ELF 16 KB, JNI/TLS, Worker, constructor DEX release dan aset lulus |
| Fitur Drive Android | CLI eksplisit drive-android-qa dan fingerprint hasil kompilasi terverifikasi |

Satu tes Rust Credential Manager yang diabaikan sudah pernah dijalankan terpisah pada siklus QA sebelumnya; tidak dijalankan ulang di r7. Bukti tiga tes Kotlin JVM sebelumnya masih relevan karena source Kotlin tidak berubah, tetapi tidak diklaim dijalankan ulang pada pengemasan ini.

Build Android memberikan warning existing tentang fungsi yang tidak dipakai pada target tersebut, identifier untuk macOS, dan fallback penyalinan library ketika symlink Windows ditolak. Jalur fallback berhasil; hasil paket tetap melewati pemeriksaan. Warning tersebut tidak disembunyikan dan tersimpan dalam log build.

## Batas bukti runtime

Windows r4/r6 dan Android code1013 telah lulus jadwal alami saat UI tertutup pada skenario yang diuji. Android berhasil setelah restart normal membersihkan status thermal yang tidak sinkron dan pemilik mengaktifkan Mulai otomatis yang sebelumnya mati. Hasil tersebut tetap merujuk paket serta hash yang benar-benar diuji.

**Installer r7 dan APK code1014 belum dipasang pada siklus build ini.** Hasil PASS perangkat sebelumnya tidak disalin menjadi PASS untuk artefak baru. Pemeriksaan browser, build, APK, atau runner dengan jadwal nonaktif tidak menggantikan pengujian runtime paket terpasang. Seluruh matriks restart dengan jadwal aktif, offline/retry, pencabutan izin dan fault injection S04–S08 belum selesai dibuktikan.

## Artefak dan checksum

| Berkas | SHA256 |
|---|---|
| NotaCopy-QA-0.1.9-Windows-x64-r7-setup.exe | D78800A6A8C987AD635912E60B740B3667EC47AF672C5957CD2273953D0359A9 |
| notacopy-qa019-r7.exe | ACF46949DF4EE78F4481D9682C133DFD90A12D4AD9A8CA4A2FFE3FFFD0415CB1 |
| NotaCopy-QA-0.1.9-Android-ARM64-code1014-r7.apk | 81B82BADE449C98418391F7255D987DFA309563B9942AEB8CF8127EDFB046B24 |

Lokasi paket: src-tauri/target/qa-delivery/qa-0.1.9-r7-code1014-2026-12-31. Semua hasil memiliki manifest QA_0_1_9_R7_MANIFEST.json, SHA256SUMS_QA_0_1_9_R7.txt, catatan rilis, panduan, dan CSV. Diagnostics serta screenshot berada di src-tauri/target/qa019-final-r7.

GitHub menerima source, dokumentasi dan skrip QA yang telah diperiksa. APK/EXE, diagnostics mentah, database, signing key dan token tidak dimasukkan ke commit. Berkas distribusi tersedia secara lokal pada folder paket di atas.
