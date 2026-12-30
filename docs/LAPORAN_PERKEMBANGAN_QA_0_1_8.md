# Laporan perkembangan NotaCopy QA 0.1.8

> **Temuan perangkat setelah penyerahan:** Android QA0.1.8/code1009 mengalami crash startup pada HP Android12. Log menunjukkan constructor WorkDatabase_Impl terhapus pada build release. Status startup paket Android ini kini **FAIL perangkat nyata**. [APK hotfix code1010](PERBAIKAN_STARTUP_ANDROID_QA_0_1_8_CODE1010.md) sudah dibangun dan startup lulus pada HP Android12 yang tersambung. Windows tidak terdampak aturan R8 Android. Jangan menyalin hasil packaging PASS menjadi PASS startup.

Tanggal: **30 Desember 2026**. Native Background Scheduler sudah diimplementasikan. **EXE Windows x64 dan APK Android ARM64 final selesai dibangun dan diverifikasi. Penerimaan perangkat tetap NOT VERIFIED.**

Pengguna telah menyatakan pekerjaan Antigravity selesai dan mengizinkan kelanjutan. Seluruh perubahan tampilan Antigravity dipertahankan. Source dan frontend gabungan dibekukan pada **src-tauri/target/qa018-final**; verifikasi hash memastikan 345 file source input tetap sama setelah kedua build. Daftar pembekuan awal mencakup dua keluaran generated Android (assets/tauri.conf.json dan jniLibs/arm64-v8a/libnotacopy_lib.so); perubahan keduanya selama build dicatat terpisah, bukan dianggap perubahan source. Daftar awal dipertahankan untuk penelusuran. Tidak melakukan uninstall, reset database atau menghapus data pengguna.

## 1. Hasil implementasi

| Bagian | Perilaku |
| --- | --- |
| Windows | Task Scheduler unik per pengguna Windows, InteractiveToken/LeastPrivilege, IgnoreNew, trigger login dan pemeriksaan satu menit. Entrypoint --background-backup dieksekusi sebelum Tauri/single-instance; tidak membuka UI/WebView. Kalender harian/mingguan dan retry tetap ditentukan Rust existing. |
| Android | Unique WorkManager: one-time wake pada due/retry berikutnya dan periodic reconcile 15 menit sebagai pengaman. Application Context mengambil izin tanpa dialog; JNI menjalankan runner Rust tanpa Activity/WebView. |
| Pengaturan | Tetap satu pintu Pengaturan ? Cadangan data. Pilihan Jalankan juga saat aplikasi ditutup normal adalah opt-in; konfigurasi lama memiliki default background=false. Status terdaftar diperiksa melalui OS, bukan sekadar mengikuti checkbox. |
| Deduplikasi | Manual, scheduler UI dan OS memakai execution.lock/upload.lock serta jurnal ID remote yang sama. Tidak ada mesin upload/pembayaran baru. |
| Pembatalan | Penanda generation persisten membatalkan pekerjaan saat jadwal/akun berubah lintas proses. Pembatalan Worker dibatasi job tersebut dan tidak membatalkan backup manual lain. |
| SQLite | Snapshot VACUUM INTO, fingerprint dari snapshot, manifest/checksum dan verifikasi readback tetap. Snapshot/restore memakai maintenance lock yang dipatuhi antar-koneksi dan antar-proses. |
| Retry/crash | Retry persisten dan jurnal remote ID existing dipakai kembali setelah proses terputus. Operasi ambigu tetap terikat akun asal. Perubahan jam mundur dinormalisasi sebelum menilai due. |
| Akun | Identitas Google diperiksa sebelum upload. Pergantian akun/putus akun mencabut jadwal; akun baru memerlukan persetujuan lagi. Identitas offline tidak ditimpa oleh hasil background dari akun yang ditolak. |
| Credential | Credential Manager Windows dan Google Play Services Android tetap. Token hanya di memori/kanal native; tidak masuk React, WorkData, argumen task, jurnal atau log. Worker yang memerlukan resolusi login berhenti dan meminta hubungkan ulang dari UI. |
| Riwayat/tampilan | Kartu lokal/Drive terbaru dan alur pemeriksaan sebelum pemulihan dipakai. Viewport, mode gelap, feedback solid, tombol modal, kartu piutang, tab Pesanan, profil dan semua perubahan Antigravity tidak dikembalikan ke versi lama. |

## 2. Pengujian aktual

| Pemeriksaan | Hasil | Batas bukti |
| --- | --- | --- |
| Vitest seluruh suite | **404 PASS / 55 file** | Source gabungan akhir. |
| Rust seluruh tes library yang tersedia | **74 PASS / 1 SKIPPED** | Host Windows x64; tes Credential Manager ignored. Termasuk transaksi, pembayaran, snapshot, DRF/nomor, restore merge/idempotensi, tombstone, isolasi akun, retry/jurnal, konkurensi existing dan maintenance lintas proses. |
| Rust doc tests | **Selesai, 0 tes tersedia** | Tidak menambah jumlah 74 PASS library. |
| Kotlin WorkManager | **2 PASS** | JVM/Robolectric: daftar/update/cancel unik, deduplikasi wake. Bukan Android native/Google nyata. |
| Android Rust ARM64 check | **PASS** | Toolchain existing, JNI compile. Pemeriksaan source final juga dilakukan oleh build APK. |
| Task Scheduler Windows API host | **PASS** | Task sementara: register/update unik/hidden probe/disable/cleanup. Tidak memakai DB/Google pengguna. |
| Windows headless bootstrap | **PASS host pada executable final QA0.1.8** | Profil temporer, jadwal disabled, tidak membuka database usaha; tidak membuktikan upload Google nyata. |
| Typecheck | **PASS** | TypeScript source/test. |
| Lint | **Selesai, 1 warning existing** | Variabel name tidak dipakai di scripts/bottom-visibility-smoke.mjs. |
| Frontend build | **PASS** | Warning chunk besar dan timing bundler tetap dicatat. |
| Visibilitas bawah | **77 PASS / 21 route** | Browser, termasuk adapter viewport terisolasi; bukan keyboard/inset HP nyata. |
| Kartu piutang | **10 PASS** | Browser fixture, nilai/grup/filter/menu tetap. |
| Kartu backup dan feedback | **48 kartu / 8 layar-tema PASS; 40 feedback PASS** | Browser data/adapter terisolasi. |
| Aksi kartu backup | **PASS** | Batal, file terpilih, verifikasi gagal dan penguncian saat proses; tidak memulihkan data pengguna. |
| Pengaturan background | **8 layar-tema PASS** | Persetujuan, batal/simpan, opt-in, status pratinjau jujur dan disable. |
| Regresi transaksi browser | **PASS** | 320/399/768/1440 terang, 399/1440 gelap, source terbaru. |
| Modal ringkas | **176 PASS** | Source gabungan akhir, browser fixture; tombol/alur tetap dan tidak melakukan mutasi bisnis. |
| Tema interaktif | **4 ukuran PASS** | Kertas nota tetap identik terang/gelap, fokus/hover/pilihan/kontras dan token tema diuji. Pembanding warna invalid harness diperbarui dari RGB lama ke token tema aktif, tanpa mengubah CSS Antigravity. |
| Kategori usaha | **4 kasus PASS** | Validasi kosong, pindah kategori, simpan/buka ulang kategori custom dan bawaan dalam sesi browser. Persistensi native tetap menunggu uji. |

Percobaan awal yang gagal (izin clang sandbox, adaptasi API JNI dan selector dialog harness) disimpan pada log. Perbaikan dan rerun terkait sudah dilakukan. Tes gagal historis tidak dihapus atau disamakan dengan PASS akhir.

## 3. Batas runtime dan risiko tersisa

- **Windows:** pengguna Windows pemilik credential harus sudah login, termasuk jika layar terkunci dan jendela NotaCopy ditutup. Saat logout pekerjaan menunggu login berikutnya. Tidak menyimpan password Windows atau menjalankan sebagai SYSTEM.
- **Android:** pekerjaan dapat tertunda karena Doze, baterai, constraint jaringan atau OEM. Tidak menjanjikan tepat menit atau eksekusi setelah Force stop. Setelah dibuka kembali, pekerjaan direkonsiliasi.
- HTTP yang sudah diterima Google bisa selesai walau pengguna membatalkan; worker tidak boleh melanjutkan tahap baru setelah perubahan generation. Jurnal disimpan untuk pemeriksaan akun asal.
- Background transfer nyata saat UI tertutup, proses Android tanpa Activity pada perangkat, revoke nyata, restart/OEM, upgrade inplace/data/koneksi serta restore melalui kartu final masih **NOT VERIFIED** sampai pengujian perangkat.
- Build/package verification hanya membuktikan isi paket, bukan penerimaan runtime. Tidak ada PASS perangkat baru yang disalin dari browser, mock, host atau Robolectric.

## 4. Data dan keputusan teknis

Tidak ada migrasi tabel bisnis, database usaha baru, reset data atau perubahan aturan restore merge. Flag background dibaca additive dengan default false; generation/status task berada di direktori konfigurasi existing. AndroidX WorkManager memakai metadata internal sendiri; bukan pengganti SQLite usaha, tidak ikut backup bisnis. Credential dan task/work OS tidak diekspor untuk diaktifkan dari restore perangkat lain.

Dipilih pemicu pemeriksaan Windows satu menit dan rekonsiliasi WorkManager 15 menit agar policy tunggal menangani kalender, perubahan zona waktu serta pemulihan chain yang terputus. One-time wake Android memberi pemicu due/retry lebih dekat, tetap tanpa janji waktu presisi. Task/work bernama stabil dan rekonsiliasi idempotent menghindari duplikasi setelah update. Build tetap QA0.1.8/code1009; production0.1.0 tidak diubah.

## 5. File utama

- Rust: background_backup.rs, windows_background_scheduler.rs, android_background.rs, native_drive.rs, native_drive_scheduler.rs, drive_schedule.rs, backup.rs, main.rs/lib.rs.
- Android Kotlin: BackgroundBackupBridge.kt, DriveBackupWorker.kt, DriveBackgroundScheduler.kt, GoogleDriveAuthPlugin.kt; dependency dan shrinker menjaga Worker/JNI.
- UI: driveSchedule.ts, DriveSchedulePanel.tsx, driveSchedulePreview.ts. Tidak membuat halaman/sidebar baru atau mengedit CSS Antigravity.
- Tes/build: driveScheduleNative.test.ts, DriveBackgroundSchedulerTest.kt, windows-background-registration-test.ps1, headless-background-probe.mjs, background-settings-smoke.mjs, freeze-qa018-source.mjs, qa018-delivery.mjs.

## 6. Dokumen dan penyerahan

[Catatan rilis](RILIS_QA_0_1_8.md), [panduan gabungan 35 skenario](UJI_NOTACOPY_QA_0_1_8.md), [CSV 64 baris manual](HASIL_NOTACOPY_QA_0_1_8.csv), dan [rancangan disetujui](RANCANGAN_NATIVE_BACKGROUND_SCHEDULER.md). CSV tetap **BELUM DIUJI**.

Folder penyerahan: **src-tauri/target/qa-delivery/qa-0.1.8-2026-12-30/**. File: NotaCopy-Drive-QA-0.1.8-Windows-x64-setup.exe dan NotaCopy-Drive-QA-0.1.8-Android-arm64-code1009.apk. [Manifest paket](QA_0_1_8_MANIFEST.json) dan [SHA256SUMS](SHA256SUMS_QA_0_1_8.txt) menyertakan hash final serta identitas. Windows internal 0.1.8/NotSigned; Android id.notacopy.app.goal04qa, code1009, signer SHA-1 D2:2F:29:F0:40:B5:72:EC:AD:95:51:83:36:5E:81:A6:F1:25:31:8A tetap. Signature, ZIP/ELF alignment 16KB, TLS JNI, Worker background dan kesamaan JS/CSS PASS. Tidak ditemukan nama file credential/database pribadi dalam APK. Kedua paket memuat index-DM8NPQst.js dan index-DuhO-_3V.css yang sama. Paket QA0.1.7 historis tidak ditimpa. Tidak push GitHub atau memasang aplikasi dalam tugas ini. Native Background Scheduler sudah diimplementasikan untuk pengujian, tetapi QA0.1.8 **belum diterima** sebelum pengujian pemilik produk selesai.
