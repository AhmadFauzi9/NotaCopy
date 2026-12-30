# Perbaikan startup Android QA0.1.8/code1010

Tanggal: **30 Desember 2026**. Status: **APK hotfix dibangun, dipasang sebagai update, dan startup lulus pada HP Android12 yang tersambung.**

## Penyebab terkonfirmasi

APK code1009 mengalami **FAIL perangkat nyata** sebelum MainActivity terbuka. Log HP menunjukkan InitializationProvider ? WorkManagerInitializer ? Room.getGeneratedImplementation dengan NoSuchMethodException pada constructor tanpa argumen androidx.work.impl.WorkDatabase_Impl. Kelasnya ada, tetapi constructor yang dipanggil melalui reflection terpangkas pada optimasi release. Tes JVM sebelumnya tidak menjalankan R8 sehingga tidak menangkapnya. Pemeriksaan paket sebelumnya juga belum memeriksa constructor ini.

## Perbaikan

1. Aturan keep pada proguard-rules.pro mempertahankan constructor public tanpa argumen WorkDatabase_Impl. Optimasi release lain tetap aktif.
2. Validasi lokasi WorkManager disesuaikan dengan Tauri Android aktual: folder konfigurasi sama dengan dataDir privat aplikasi, bukan subfolder tambahan bernama bundle identifier. Kotlin hanya menerima canonical dataDir milik aplikasi QA; Rust memeriksa identitas folder QA yang benar. Database tidak dipindah.
3. Ditambahkan regresi **DEX APK release** pada scripts/verify-workmanager-release-constructor.mjs/.ps1, dan pemeriksaan APK utama memanggilnya. Ini menguji hasil R8 yang benar-benar dikirim.
4. Nomor Android dinaikkan ke **1010**, versi tetap **0.1.8**, package **id.notacopy.app.goal04qa** dan signer QA tetap. Windows tidak dibangun ulang karena perbaikan ini khusus Android.
5. Tampilan Antigravity, JS/CSS, aturan transaksi/pembayaran, snapshot dan restore merge tidak diubah. APK menggunakan aset index-DM8NPQst.js dan index-DuhO-_3V.css yang sama dengan paket gabungan sebelumnya.

## Hasil aktual

| Pemeriksaan | Hasil | Batas |
| --- | --- | --- |
| Log startup code1009 | **FAIL perangkat nyata** | Android12, model M2003J15SC; constructor hilang sebelum MainActivity. |
| Regresi DEX terhadap APK code1009 | **FAIL sesuai reproduksi** | Pemeriksaan menolak APK lama karena constructor tidak tersedia. |
| Regresi DEX terhadap APK code1010 | **PASS otomatis** | Constructor public tanpa argumen memiliki implementasi pada DEX release. |
| Kotlin/Robolectric | **3 PASS** | Registrasi/cancel/deduplikasi dan folder privat benar; bukan transfer Google. |
| Vitest | **404 PASS / 55 file** | Seluruh suite frontend. |
| Typecheck/lint/frontend build | **PASS** | Lint satu warning existing; build/toolchain memiliki warning existing. |
| APK signature/identity/ZIP+ELF16KB/JNI/TLS/Worker/aset | **PASS otomatis** | Signer SHA-1 D2:2F:29:F0:40:B5:72:EC:AD:95:51:83:36:5E:81:A6:F1:25:31:8A tetap. |
| Update ke HP | **PASS perangkat nyata** | adb install -r; tidak uninstall/reset/menghapus data. |
| Keutuhan file selama install | **PASS perangkat nyata** | Hash DB, WAL, pengaturan selector Google dan schedule sama sebelum/sesudah install, sebelum hotfix pertama dibuka. Tidak menyatakan semua byte DB harus tetap sama setelah aplikasi beroperasi normal. |
| Cold startup code1010 | **PASS perangkat nyata** | Status launch ok, MainActivity resumed, Dashboard terlihat, PID tetap hidup setelah observasi, tidak ada fatal crash pada PID baru. |
| Rekonsiliasi folder/jadwal nonaktif | **PASS perangkat nyata** | Native invoke berhasil dari WebView pada HP; background=false dan schedule=false dipertahankan, WorkManager registered=false sesuai kondisi. |
| Backup Google saat aplikasi ditutup | **NOT VERIFIED** | Tidak mengaktifkan jadwal atau menjalankan transfer Google pada pengujian hotfix ini. |
| Seluruh alur pembayaran/restore pada HP | **NOT VERIFIED untuk hotfix** | Tes bisnis otomatis sebelumnya tetap sesuai cakupannya; tidak membuat/mengubah transaksi untuk uji startup. |

Rust common/Windows tidak diubah. Hasil 74 Rust host/1 Credential Manager ignored adalah hasil QA0.1.8 sebelumnya, tidak diklaim sebagai eksekusi ulang hotfix. Modul Rust Android yang diubah dikompilasi dalam build APK dan jalur startup/native rekonsiliasi diuji pada perangkat.

## File penyerahan

Folder: **src-tauri/target/qa-delivery/qa-0.1.8-android-hotfix-code1010-2026-12-30/**.

- NotaCopy-Drive-QA-0.1.8-Android-arm64-code1010.apk.
- [Manifest hotfix](QA_0_1_8_ANDROID_CODE1010_MANIFEST.json).
- [SHA256SUMS](SHA256SUMS_ANDROID_CODE1010.txt).
- [Panduan langkah demi langkah](UJI_STARTUP_ANDROID_CODE1010.md) dan [CSV hasil](HASIL_UJI_STARTUP_ANDROID_CODE1010.csv).

APK ini sudah terpasang pada HP yang tersambung saat pengujian. Paket code1009 tetap disimpan sebagai riwayat dan ditandai bermasalah. Gunakan **code1010**, jangan downgrade ke code1009. Tidak ada perubahan identity production atau credential. Startup hotfix yang lulus tidak berarti seluruh QA atau background Google nyata sudah diterima.
