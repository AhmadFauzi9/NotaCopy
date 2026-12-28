# Goal 05 Phase 08 — Google Drive Android QA manual

## Hasil penerimaan pengguna terbaru

28 Desember 2026: **G01-G09 dan RESTORE BARU pada data QA PASS** dilaporkan pengguna pada HP/akun Google nyata. Lihat [HASIL_UJI_ANDROID_DRIVE_2026_12_28.md](HASIL_UJI_ANDROID_DRIVE_2026_12_28.md). Catatan penyerahan di bawah yang menyebut belum diuji merupakan status sebelum laporan. Notifikasi/nama backup yang dikerjakan setelah laporan ini belum masuk APK terpasang.

**Pembaruan penyerahan:** setelah pratinjau web dilaporkan PASS dan package Cloud dikoreksi pengguna, APK QA ARM64 berhasil dibuild dan diverifikasi. File: `src-tauri/target/qa-delivery/android-drive-2026-12-28/NotaCopy-GoogleDrive-Android-QA-arm64.apk` (16.306.518 byte). Panduan awal: [MULAI_UJI_ANDROID_DRIVE.md](MULAI_UJI_ANDROID_DRIVE.md). Login/transfer Android nyata tetap BELUM DIUJI. Bagian “belum build” di catatan awal di bawah merupakan riwayat sebelum penyerahan ini.

Pengguna mengizinkan kelanjutan Google Drive Android. Cakupan: hubungkan/putuskan akun, upload snapshot SQLite `.notacopy`, riwayat, unduh dan verifikasi, serta restore manual. Tidak memulai WorkManager, Task Scheduler, cloud sync, lisensi atau model AI. Tampilan tetap ditinjau melalui web sebelum build APK.

## Konfigurasi OAuth

- Proyek Google yang sama dengan browser/Windows, Drive API aktif, OAuth External dan scope `https://www.googleapis.com/auth/drive.file`.
- Jenis client **Android**, package QA `id.notacopy.app.goal04qa`.
- SHA-1 sertifikat QA yang diperiksa melalui keytool: `D2:2F:29:F0:40:B5:72:EC:AD:95:51:83:36:5E:81:A6:F1:25:31:8A`.
- Android Client ID yang diberikan pengguna: `217919245890-ir15bhmgarnb20por7cko46fjt852lol.apps.googleusercontent.com`. Pengguna semula memakai package `id.notacopy.app`, lalu mengonfirmasi sudah mengeditnya menjadi `id.notacopy.app.goal04qa`. Ketidakcocokan package yang dilaporkan telah dikoreksi; kecocokan Cloud dan sertifikat secara nyata tetap dibuktikan saat login HP. Tidak perlu mengganti package APK atau menghapus client lain yang sudah bekerja.
- Android AuthorizationClient mengenali package/signing certificate. Client ID tersebut merupakan catatan konfigurasi publik, bukan Client Secret yang harus diimpor ke frontend. Tidak memakai client Desktop/Web untuk menggantikan Android, tidak memakai loopback OAuth Desktop pada HP, dan tidak meminta server auth code/offline backend.
- Akun Gmail penguji harus diizinkan pada consent screen Testing. Konfigurasi yang diberikan belum membuktikan login berhasil pada HP.
- Sertifikat produksi/Google Play berbeda dari debug QA: memerlukan registrasi package/SHA-1 tersendiri. Jalur production ditolak pada tahap ini.

Referensi resmi: [Google AuthorizationClient Android](https://developer.android.com/identity/authorization), [plugin mobile Tauri](https://v2.tauri.app/develop/plugins/develop-mobile/).

## Arsitektur dan penyimpanan

- `GoogleDriveAuthPlugin.kt` meminta izin lewat Google Play Services AuthorizationClient; dialog Google tampil hanya untuk Hubungkan Akun. Aksi berikutnya meminta token secara silent; jika perlu interaksi lagi, minta pengguna menghubungkan ulang.
- Token hanya berada di memori Kotlin/Rust melalui kanal plugin internal. Tidak diberikan ke React, localStorage, SQLite, file metadata, backup atau log aplikasi. Pembaruan otorisasi/cache token dikelola Google Play Services; aplikasi tidak menyimpan refresh token atau client secret Android.
- HTTPS Rust memakai verifier sertifikat sistem Android. Dukungan JVM `org.rustls:rustls-platform-verifier` diselaraskan dengan versi companion dalam Cargo.lock, dan JNI diinisialisasi sebelum permintaan Drive. Tidak menonaktifkan pemeriksaan sertifikat/hostname atau mengganti dengan trust-all. Pemeriksaan compile saja tidak membuktikan handshake TLS pada HP.
- SharedPreferences hanya menyimpan penanda terhubung dan email pemilih akun setelah email diperiksa melalui Drive `about`. Status “Izin tersimpan” bukan hasil pemeriksaan jaringan. Putus akun membersihkan penanda/email dan token cache yang dimiliki sesi aplikasi; tidak menghapus file Drive maupun akun Google pada HP. Ini bukan pencabutan seluruh izin proyek Google dari akun.
- Kotlin menolak package selain QA. Rust juga mensyaratkan feature `drive-android-qa`. Capability frontend tidak diberi izin memanggil plugin token secara langsung; UI hanya memanggil command Rust `native_drive` yang mengembalikan status/file/ticket, tanpa token.
- `native_backup_engine` dan REST Drive adapter digunakan bersama Windows. Google Drive browser tetap memakai lingkungan QA JSON tersendiri. Backup lokal Android/SAF existing tetap tersedia di bawah panel Drive; bukan dipaksa melalui dialog file Windows.
- Root `NotaCopy QA`; subfolder `Android-<deviceId>` terpisah dari `Windows-<deviceId>`. Metadata folder dipisahkan per akun, device ID di penyimpanan aplikasi (bukan di backup). Tidak ada penghapusan file Drive.
- Status sukses upload baru muncul setelah readback, ukuran, SHA-256, manifest dan SQLite lolos pemeriksaan. Riwayat menunjukkan status verifikasi lokal; unduhan diverifikasi lagi sebelum restore. Unduhan hanya diizinkan dari folder QA perangkat tersebut.
- Restore memakai engine bersama dan konfirmasi: rekaman yang belum ada ditambahkan, versi sekarang dipertahankan sebagai paket nota/item/pembayaran/riwayat, safety backup dibuat dan konflik membatalkan operasi. Tidak mengubah schema atau calculation engine.

## Tinjauan web sekarang

Buka `http://localhost:5173/backup?drivePreview=android`. Pratinjau hanya development, memakai adapter contoh terisolasi, tidak membaca data aplikasi dan tidak menghubungi Google.

1. Hubungkan Akun Google → status akun contoh tampil.
2. Backup Sekarang → satu riwayat contoh muncul.
3. Unduh & periksa → tombol pemulihan tersedia.
4. Pulihkan backup ini → konfirmasi menjelaskan versi sekarang dipertahankan. Coba Batal, lalu ulangi konfirmasi.
5. Putuskan Akun → tombol hubungkan kembali; riwayat file contoh tetap ada sesudah hubung ulang.

Pratinjau tidak membuktikan autentikasi atau transfer akun nyata. Periksa ponsel/tablet/desktop. Hasil pemeriksaan aktual dicatat pada PROGRESS.md/TESTING.md.

Pengguna telah melaporkan kelima langkah pratinjau di atas **PASS**. Login/upload/download/restore Android nyata tetap belum diverifikasi. Ini menerima alur web; belum merupakan instruksi otomatis untuk build atau memasang APK.

## Pemeriksaan kompilasi tanpa build APK

- Kotlin: Gradle `:app:compileArmDebugKotlin -x :app:rustBuildArmDebug` pada varian ARM existing. Tidak menjalankan assemble/package/install. Dependensi Google `play-services-auth:22.0.0` mengikuti dokumentasi resmi.
- Rust ARM64: `cargo check --manifest-path src-tauri/Cargo.toml --target aarch64-linux-android --features drive-android-qa --lib`, menggunakan clang/llvm-ar NDK existing dan target API24. Compiler NDK memerlukan eksekusi di luar sandbox pada host ini.
- Rust Windows QA: `cargo test --manifest-path src-tauri/Cargo.toml --lib --features drive-windows-qa` untuk regresi engine/HTTP bersama.
- Frontend: typecheck/lint/Vitest/build; `scripts/android-drive-web-smoke.mjs` dan `scripts/native-drive-ui-smoke.mjs` memeriksa fixture UI Android serta Windows, bukan login Google nyata.

Build APK kelak memerlukan feature `drive-android-qa`, paket/signing QA yang sama, dan persetujuan eksplisit pengguna. Tidak menjalankan build APK atau instalasi pada tahap tinjauan ini.

## Uji HP setelah APK terbaru disetujui

Gunakan NotaCopy QA. Simpan/batalkan isian sebelum pemasangan, buat cadangan lokal dan pasang sebagai update; jangan uninstall untuk memaksa update.

| ID | Langkah | Hasil yang benar |
| --- | --- | --- |
| AD01 | Buka Pengaturan → Cadangan Data | Panel Android Drive dan backup lokal tersedia; tidak ada impor JSON Desktop |
| AD02 | Hubungkan Akun, batalkan dialog Google; coba lagi lalu setujui | Pembatalan jelas, data lokal tetap; akun yang benar ditampilkan setelah berhasil |
| AD03 | Buat nota QA, Backup Sekarang | File `.notacopy` aktual pada `NotaCopy QA/Android-...`; sukses sesudah verifikasi, riwayat tanggal/ukuran benar |
| AD04 | Backup lagi, muat riwayat | Folder perangkat tidak ganda; kedua file tampil |
| AD05 | Unduh & periksa salah satu backup | Checksum/SQLite valid; restore hanya dari file terverifikasi |
| AD06 | Setelah backup, edit nota dan tambah pembayaran; buat nota/draft baru; restore backup lama | Versi sekarang dan pembayaran baru tetap; nota/draft baru tidak hilang; safety backup dibuat; restore kedua tidak menggandakan |
| AD07 | Tutup penuh/buka aplikasi, muat riwayat; coba lagi setelah >1 jam | Izin masih tersedia atau meminta hubung ulang dengan jelas; token dapat diperoleh tanpa secret aplikasi; folder sama |
| AD08 | Matikan jaringan, coba backup; sambungkan dan ulangi | Tidak mengaku sukses saat gagal; data lokal tetap; muat riwayat sebelum retry jika upload sempat terkirim |
| AD09 | Putuskan akun, restart, hubungkan lagi akun sama | Status terputus setelah restart, file Drive tetap, folder dipakai kembali |
| AD10 | Pilih akun Google berbeda setelah putus | Riwayat/folder memakai akun baru; ticket unduhan sesi akun lama tidak dipakai |
| AD11 | Putar layar/buka-tutup dialog Google dan aktifkan keyboard pada nota | Tidak membekukan aplikasi; isian lokal tidak hilang; kegagalan/pembatalan dapat dicoba ulang |

Semua uji akun/perangkat di atas **BELUM DIVERIFIKASI** sampai dijalankan pada APK/HP. Akses Google Play Services, konfigurasi Cloud dan koneksi internet tidak dapat dibuktikan oleh pratinjau web atau compile.
