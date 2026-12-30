# Rancangan Native Background Scheduler NotaCopy ? tahap 2

> **Disetujui pemilik produk pada 30 Desember 2026.** Instruksi eksplisit memperbolehkan implementasi scheduler sebelum seluruh uji manual tampilan selesai. Catatan rancangan awal di bawah adalah acuan historis; hasil implementasi/build aktual dicatat pada LAPORAN_PERKEMBANGAN_QA_0_1_8.md. CSS Antigravity pengguna dipertahankan.

Tanggal: **30 Desember 2026**. Status: **rancangan untuk persetujuan, belum diimplementasikan**.

## 1. Temuan source yang terverifikasi

| Bagian | Source | Kondisi aktual |
| --- | --- | --- |
| Pemicu jadwal | src/platform/driveSchedule.ts, startDriveScheduleTriggers | Timer 60 detik, focus, online dan visibilitychange; berhenti memeriksa saat dokumen hidden. Bergantung UI. |
| Kebijakan kalender/retry | src-tauri/src/drive_schedule.rs | Config harian/mingguan, jadwal berikutnya, retry, akun, slot, jurnal dan kunci file sudah tersedia. |
| Eksekusi backup terjadwal | src-tauri/src/native_drive_scheduler.rs | Memakai BackupEngine, namun fungsi run masih menerima AppHandle, Database, state runtime dan adapter OAuth UI. |
| Windows entrypoint | src-tauri/src/main.rs | Selalu memanggil notacopy_lib::run(); belum ada cabang headless sebelum Tauri/single-instance. |
| Android otorisasi | src-tauri/gen/android/app/src/main/java/id/notacopy/app/GoogleDriveAuthPlugin.kt | Plugin membutuhkan Activity. Belum ada Worker yang memakai Application Context tanpa Activity. |
| Android dependency | src-tauri/gen/android/app/build.gradle.kts | Play Services dan Tauri tersedia; belum mendeklarasikan WorkManager. |
| Snapshot | src-tauri/src/backup.rs, native_backup_engine.rs | Snapshot SQLite memakai VACUUM INTO, arsip/manifest/checksum, validasi dan fingerprint sudah tersedia. |
| Isolasi | src-tauri/src/native_drive.rs, native_drive_oauth.rs | Guard feature/QA identifier, folder app_config_dir/drive-qa; Windows Credential Manager. |

Nama native_drive_scheduler berarti policy/eksekusi berada di Rust; **bukan bukti scheduler OS telah tersedia**. Task Scheduler dan WorkManager belum dibuat. Pengujian runtime scheduler OS belum dilakukan.

## 2. Batas dan keputusan yang diajukan

1. Cakupan hanya backup Google Drive otomatis existing, harian/mingguan. Backup lokal, restore, retensi, harga dan alur pembayaran dipertahankan. Tidak membuat service/server/sinkronisasi.
2. Satu engine dan satu jurnal menjadi sumber kebenaran bagi manual, pemicu UI dan pemicu OS. Pemicu OS tidak memiliki hitungan retry atau aturan kalender bisnis sendiri.
3. Windows berjalan ketika pengguna Windows pemilik data sudah login, termasuk saat jendela NotaCopy ditutup atau layar terkunci. **Tidak dijanjikan berjalan saat pengguna logout.** Setelah restart/logout, pekerjaan menyusul saat pengguna itu login. Ini menghindari penyimpanan password Windows dan pemakaian akun SYSTEM yang salah untuk kredensial pengguna.
4. Android memakai WorkManager; waktu eksekusi dapat terlambat karena kebijakan OS. Tidak menjanjikan eksekusi sesudah force stop. Saat pengguna membuka aplikasi lagi, pekerjaan direkonsiliasi dengan jadwal tersimpan.
5. Aktivasi background tidak dilakukan diam-diam pada update. Jadwal lama dipertahankan; pengguna mengaktifkan kemampuan berjalan saat aplikasi ditutup melalui halaman Cadangan data yang sama. Tidak menambah sidebar.
6. Build EXE/APK baru dilakukan setelah implementasi dan pemeriksaan otomatis selesai. Uji akun/perangkat nyata tetap dicatat terpisah, bukan disimpulkan dari compile/mock.

## 3. Arsitektur bersama

Alur: pemicu OS/UI/manual ? validasi identity dan konfigurasi ? kunci operasi ? policy existing ? autentikasi tanpa interaksi bila background ? snapshot existing ? upload dengan jurnal ID remote existing ? download/verifikasi ? hasil terpusat ? rencanakan pemicu berikutnya.

Ekstrak konteks headless dari AppHandle: jalur database/config/cache, penyedia token, pembatalan, clock, dan akses engine. UI tetap memakai adapter Tauri. Worker tidak membuat WebView, membuka browser OAuth, atau memanggil dialog.

Headless membuka **database existing** dengan create_if_missing=false dan schema yang didukung. Database tidak ada/schema belum siap: tunda dengan pesan aman; jangan membuat DB baru atau menjalankan bootstrap/reset. Jalur dihitung dari identitas QA/pengguna platform yang tetap, bukan argumen path bebas dari task. Entry point hanya menerima mode dan metadata nonsecret yang telah divalidasi.

## 4. Windows Task Scheduler

- Cabang argumen terkontrol pada executable yang sama, misalnya --background-backup, dieksekusi sebelum inisialisasi Tauri/single-instance. Tidak membuat helper yang membutuhkan installer terpisah.
- Task dimiliki pengguna Windows saat ini, least privilege, InteractiveToken; tidak meminta password dan tidak memakai SYSTEM/S4U untuk akses Google.
- Task bernama berdasarkan identifier QA dan identitas pengguna Windows; nama unik dan update idempotent. Program menunjuk jalur executable terpasang, argument di-quote terpisah, bukan command shell dari isian pengguna.
- Trigger waktu mengikuti jatuh tempo kalender atau retry terdekat; trigger login menangani jadwal terlewat. StartWhenAvailable diaktifkan. Instance OS ganda diabaikan; kunci engine tetap wajib.
- Worker menjalankan satu pemeriksaan/operasi terbatas, menyimpan hasil lalu keluar. Tidak ada proses daemon. Retry berikutnya berasal dari retry_at persisten. Trigger pemulihan berkala yang ringan dapat dipakai sebagai pengaman jika proses mati sebelum menjadwalkan ulang; tetap mengecek policy sebelum HTTP.
- Registrasi/update/cancel task dilakukan dari adapter native pada simpan jadwal, aktivasi/nonaktif, pergantian akun dan rekonsiliasi startup. Kegagalan registrasi ditampilkan; jangan menulis status seolah background aktif.
- Setelah upgrade, perbaiki referensi path executable dan trigger milik NotaCopy QA saja. Uninstall hook, bila diperlukan untuk task QA, hanya membersihkan task tersebut tanpa menghapus data. Tidak melakukan uninstall selama pengembangan.

## 5. Android WorkManager

- Tambah Worker non-UI dalam proses aplikasi default. Tidak menggunakan Activity, foreground service baru atau alarm presisi.
- Worker menginisialisasi library Rust/JNI dan TLS dengan Application Context, membuka konteks headless serta menjalankan policy/engine bersama. Tidak menginisialisasi Tauri Activity/WebView.
- Ambil izin/token melalui Play Services menggunakan Context dan akun yang telah dipilih secara eksplisit pada UI. Jika authorize membutuhkan resolution, tulis perlu hubungkan ulang lalu berhenti; jangan membuka account picker dari background. Verifikasi accountId Drive sebelum upload; email hanya petunjuk, bukan identitas final.
- Access token hanya di memori/kanal Kotlin?Rust; tidak dikirim ke React, WorkData, task arguments, file jadwal atau log. Tidak menambah client secret, server auth-code flow, scope atau credential baru.
- Gunakan unique work dengan nama milik package QA. One-time work untuk due/retry terdekat dan pekerjaan rekonsiliasi periodik unik sebagai pengaman crash/penjadwalan ulang. Keduanya hanya pemicu engine yang sama. Tidak mengandalkan rantai one-time saja karena bisa putus jika proses mati setelah commit tetapi sebelum enqueue berikutnya.
- Terapkan constraint jaringan pada pekerjaan transfer. Jika offline, pekerjaan menunggu jaringan; setelah aktif policy memeriksa ulang status akun, slot dan jadwal. Backoff OS tidak boleh mereset atau menambah jatah retry engine.
- WorkManager menyimpan metadata pekerja dalam storage internalnya sendiri. Ini metadata AndroidX, bukan database bisnis baru atau penggantian SQLite NotaCopy. Backup bisnis tidak mengekspor database internal WorkManager.
- Cancellation dari WorkManager diteruskan ke Rust; berhenti pada batas tahap yang aman, tutup pool/handle, simpan jurnal ambigu untuk rekonsiliasi.
- Restore setelah reboot ditangani WorkManager. Perubahan waktu/zona dan update aplikasi memicu rekonsiliasi pemicu; waktu asli policy tetap dibaca saat worker berjalan.

## 6. Keamanan data dan konkurensi

- Gunakan execution.lock dan upload.lock existing dari direktori identitas yang sama. Semua jalur memakai urutan lock yang sama; tidak mengantre snapshot/upload kedua saat jalur lain aktif.
- Tambahkan koordinasi maintenance lintas proses untuk snapshot, restore dan perubahan schema. Backup memegang perlindungan maintenance selama snapshot; restore/migrasi membutuhkan akses eksklusif. Integrasikan ke jalur existing agar worker tidak membaca schema setengah berubah atau restore yang belum selesai. Jangan hanya menambah lock pada worker yang tidak dihormati UI.
- Nota memakai transaksi SQLite atomik existing. Snapshot konsisten berasal dari SQLite, bukan menyalin file .db mentah sambil mengabaikan WAL. Busy timeout terbatas menghasilkan tunda/retry; jangan menahan lock penyimpanan nota selama transfer jaringan.
- Fingerprint diambil dari snapshot yang benar-benar diunggah. Nota yang disimpan ketika upload berjalan tetap terdeteksi berubah untuk backup berikutnya.
- Generation akun/jadwal persisten harus dibaca ulang sebelum snapshot, upload, verifikasi dan commit status. AtomicU64 dalam proses tidak cukup untuk membatalkan proses Windows lain. Penonaktifan terlebih dahulu mengubah generation/consent, kemudian membatalkan task/work; worker lama tidak boleh melanjutkan tahap baru.
- HTTP yang sudah diterima Google tidak dapat dijanjikan batal. Simpan operasi akun asal dan remote ID; jangan pindahkan jurnal ke akun baru atau membuat upload baru untuk respons ambigu.
- Perlu hubungkan ulang menghentikan retry transfer sampai pengguna menghubungkan akun dan menyetujui jadwal. Akun sebelumnya dan jurnal antar-akun tetap terisolasi.
- Bersihkan staging milik operasi hanya ketika tidak aktif dan aman direkonsiliasi; tidak menambah retensi/penghapusan backup Drive.

## 7. Metadata, migrasi dan riwayat

- Hindari migrasi tabel bisnis. Extend konfigurasi jadwal di luar SQLite secara additive/versioned: izin background, generation persisten, status registrasi, identitas task/work nonsecret dan waktu eksekusi OS terakhir.
- Baca schedule lama dengan default background belum diaktifkan; frekuensi, jam, consent akun, retry, slot dan jurnal lama tetap. Lakukan atomic write; jangan mengganti file rusak dengan jadwal kosong.
- Pisahkan kunci perubahan generation yang perlu segera ditulis dari execution lock upload panjang; uji interleaving agar disable/account-switch tidak menunggu HTTP selesai hanya untuk mencatat pembatalan.
- Riwayat file Drive tetap dari mekanisme existing; status backup dan bukti verifikasi memakai jurnal yang sama. Tambahkan label pemicu/status OS seperlunya pada halaman existing, bukan riwayat bisnis kedua.
- Backup lama/restore merge tetap kompatibel; task/work OS serta kredensial tidak ikut diekspor ke backup dan tidak boleh diaktifkan melalui restore backup dari perangkat lain.
- Production identity, package QA, signing certificate, lokasi data dan koneksi pengguna tetap. Next versionCode dipilih setelah verifikasi aktual menjelang build; jangan menimpa paket historis.

## 8. File terdampak (rencana)

| File/area | Rencana |
| --- | --- |
| src-tauri/src/main.rs, lib.rs, startup.rs | Entrypoint headless sebelum UI/single-instance; penyedia jalur DB/schema existing dan shutdown aman. |
| src-tauri/src/native_drive.rs, native_drive_scheduler.rs | Pisahkan konteks platform dari runner; pakai runner sama pada UI dan headless. |
| src-tauri/src/drive_schedule.rs, drive_transfer.rs, drive_identity.rs | Metadata additive, generation lintas proses, pembatalan, slot/retry/jurnal tetap. |
| src-tauri/src/native_backup_engine.rs, backup.rs | Integrasi maintenance lock bersama, snapshot dan cleanup aman; tidak mengganti format. |
| src-tauri/src/native_drive_oauth.rs, native_drive_android.rs | Auth headless noninteraktif; kredensial dan binding akun tetap. |
| Baru: background_backup.rs, windows_background_scheduler.rs, background_guard.rs | Bootstrap/runner headless, registrasi task Windows, koordinasi lintas proses. Nama dapat disesuaikan implementasi. |
| Android app/src/main/java/id/notacopy/app/GoogleDriveAuthPlugin.kt | Pisahkan layanan auth berbasis Context dari alur interaktif Activity. |
| Baru pada package Kotlin yang sama: DriveBackupWorker.kt, DriveBackgroundScheduler.kt, DriveAuthorizationService.kt, BackgroundBackupBridge.kt | WorkManager unik, auth noninteraktif, JNI runner dan pembatalan. |
| Android app/build.gradle.kts, AndroidManifest.xml, aturan shrinker bila perlu | Dependency WorkManager yang kompatibel toolchain, startup/permission minimum, pemeliharaan JNI/Worker. |
| src-tauri/Cargo.toml, Cargo.lock, build/packaging QA | Fitur Windows Task Scheduler/JNI yang diperlukan; headless tetap dalam paket yang ditandatangani sama. |
| src/platform/driveSchedule.ts, src/features/settings/DriveSchedulePanel.tsx | Status OS dan aktivasi pada halaman existing, rekonsiliasi foreground; tanpa aturan backup kedua. |
| Tes Rust/Vitest, harness Kotlin/Windows serta scripts packaging | Regresi deterministic dan verifikasi artifact/source. |
| docs/PROGRESS.md, DECISIONS.md, TESTING.md, laporan/panduan/CSV/manifest baru | Bukti aktual dan batas native. |

File Android berada di gen/android yang dipakai build existing. Perubahan harus menjadi input rilis yang dilacak dan terverifikasi hash; jangan bergantung file generated yang bisa hilang saat regenerasi.

## 9. Risiko dan mitigasi

| Risiko | Penanganan dan syarat lulus |
| --- | --- |
| Auth Android masih bergantung Activity | Spike headless Context/JNI dengan app tertutup; jika tidak berhasil, laporkan blocker dan jangan klaim WorkManager selesai. |
| Windows logout/reboot | InteractiveToken + login catch-up; pengguna menyetujui batas bahwa eksekusi menunggu login. Tidak menyimpan password. |
| Task/work terdaftar tetapi runner gagal | Status registrasi dan eksekusi dipisah; pengujian nyata tanpa UI, exit code dan pesan aman. |
| UI/manual/worker bersamaan | Kunci OS, policy tunggal dan ID remote; tes dua proses deterministik. |
| Disable/pergantian akun saat worker aktif | Generation persisten, cancel cooperative dan verifikasi akun sebelum tahap kritis. |
| Restore/migrasi saat snapshot | Maintenance lock yang dipatuhi seluruh entrypoint terkait; uji crash/restart. |
| Android OS/OEM menunda | Waktu tidak presisi dijelaskan dalam UI/panduan. Force stop tidak dijanjikan. |
| Worker mati sebelum enqueue berikutnya | Rekonsiliasi periodik unik dan startup, slot/jurnal tetap idempotent. |
| Upgrade memutus path task atau class Worker | Uji update inplace dengan identity dan signer sama; path/class yang stabil, perbaikan registrasi idempotent. |

## 10. Strategi implementasi setelah persetujuan

1. Bekukan checkpoint source terbaru tanpa menghapus perubahan pengguna. Jalankan baseline suite dan simpan hasil.
2. Ekstrak runner headless, generation dan lock; tambah tes deterministik sebelum menghubungkan scheduler OS.
3. Implementasi Windows Task Scheduler dan uji dengan data QA temporer; task pengujian terpisah dibersihkan setelah uji.
4. Implementasi auth Context/JNI dan WorkManager Android; validasi library native/TLS serta schema/path tanpa Activity.
5. Integrasi UI pengaturan/status; tinjau web desktop/ponsel/tema. Pertahankan semua perbaikan tampilan terbaru.
6. Jalankan seluruh Rust, Vitest, typecheck, lint dan frontend build; regresi transaksi, draft/DRF, snapshot, restore, scheduler QA 0.1.3 serta konkurensi wajib tetap lulus.
7. Build EXE Windows x64 dan APK ARM64 QA baru, cek signer/identity/versionCode, kesamaan aset, compatibility upgrade dan SHA-256. Buat manifest dan checklist/CSV baru. Build bukan penerimaan native.

## 11. Matriks pengujian yang wajib disiapkan

| ID | Skenario | Bukti otomatis | Bukti native/perangkat |
| --- | --- | --- | --- |
| B01 | Harian/mingguan, waktu terlewat dan restart | Clock/slot deterministik, tidak ada backfill ganda | Tutup UI, biarkan jadwal jatuh tempo; restart/login/reboot terkontrol. |
| B02 | Manual, UI timer dan worker bertabrakan | Dua proses/lock dan upload ID tunggal | Smoke operasi normal, bukan permintaan mengetuk bersamaan yang tidak realistis. |
| B03 | Nota tersimpan saat snapshot/upload | SQLite temporer, snapshot utuh, fingerprint snapshot | Simpan nota QA ketika transfer berjalan, pastikan nota tetap ada. |
| B04 | Offline, retry dan batas percobaan | Clock/jurnal tetap setelah process restart | Putus/sambung jaringan akun QA, tidak ada sukses palsu. |
| B05 | Ambiguous upload/crash | Remote ID sama setelah respons hilang | Terbatas lingkungan QA terkontrol, bukan database usaha. |
| B06 | Disable/account switch/revoke | Generation lintas proses, isolasi jurnal | Matikan jadwal; pindah akun QA; tidak upload ke akun salah. |
| B07 | Auth perlu interaksi | Worker mencatat reconnect tanpa dialog/token log | Izin dicabut pada akun uji, UI menghubungkan ulang secara eksplisit. |
| B08 | Snapshot vs restore/migrasi | Interleaving lock dan rollback deterministik | Smoke restore QA setelah operasi idle, data current-wins tetap. |
| B09 | Upgrade dan database lama | Parse konfigurasi lama, compatibility schema/backup, idempotent reconcile | Update tanpa uninstall: data, setting, identitas akun dan jadwal tetap. |
| B10 | Headless asli | Windows runner/Android worker boot tanpa UI | Windows tidak membuka jendela; Android tidak membuat Activity/WebView. |
| B11 | Force stop/Doze/logout | Policy recovery dan status tertunda | Catat batas OS; tidak menilai ketidaktepatan waktu sebagai janji yang dilanggar. |
| B12 | Metadata/secret/log | Tes sanitasi, tidak ada token di WorkData/argumen/jurnal | Inspeksi log QA tersanitasi; tidak mengunggah credential ke laporan. |

Semua skenario baru di atas saat ini **BELUM DIJALANKAN**. Hasil sebelumnya 401 Vitest dan 67 Rust host/1 Credential Manager ignored adalah baseline historis, bukan PASS implementasi background baru.

## 12. Dasar platform

- [Android: persistent work](https://developer.android.com/develop/background-work/background-tasks/persistent) ? WorkManager menyimpan pekerjaan dan menjadwalkan kembali setelah reboot.
- [Android: define work requests](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work) ? constraint, waktu tidak presisi dan retry.
- [Android: manage work](https://developer.android.com/develop/background-work/background-tasks/persistent/how-to/manage-work) ? unique work, pembatalan dan pelepasan resource.
- [Google: Identity Context overload](https://developers.google.com/android/reference/com/google/android/gms/auth/api/identity/Identity) dan [authorization](https://developer.android.com/identity/authorization) ? token tanpa interaksi jika izin masih berlaku; perlu resolusi tetap kembali ke UI.
- [Microsoft: logon type](https://learn.microsoft.com/en-us/windows/win32/api/taskschd/ne-taskschd-task_logon_type) ? InteractiveToken berbeda dari S4U; S4U tidak memberi akses jaringan/encrypted files.
- [Microsoft: StartWhenAvailable](https://learn.microsoft.com/en-us/windows/win32/taskschd/taskschedulerschema-startwhenavailable-settingstype-element) ? mengejar pemicu waktu yang terlewat.

## 13. Persetujuan yang diperlukan

Permintaan terbaru pengguna untuk menyelesaikan scheduler sebelum build dicatat sebagai prioritas pekerjaan dan izin build sesudahnya. Instruksi tahap 2 sebelumnya secara eksplisit mewajibkan penyajian rancangan ini untuk persetujuan sebelum implementasi. AGENTS.md juga menyatakan jangan melanjutkan fase/subfase tanpa persetujuan pengguna.

Mohon setujui rancangan ini, termasuk batas Windows menunggu login pengguna, Android tidak presisi/tidak dijanjikan setelah force stop, aktivasi background eksplisit pada update, dan metadata WorkManager internal. Penerimaan stabilitas perangkat belum boleh dianggap PASS hanya dari instruksi build. Setelah persetujuan, lanjut implementasi dan tes terlebih dahulu, kemudian build dua paket untuk pengujian pengguna.
