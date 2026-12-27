# Android NotaCopy

## Status terkini — 26 Desember 2026

APK internal ARM64 release telah dipasang pada Redmi Note 9 (Android 12) dengan identifier terpisah id.notacopy.app.goal04qa. SQLite, kalkulasi, override dua tarif, pelanggan/piutang, draft tersimpan, pembayaran, pesanan, laporan, PDF, backup/restore, pemilih logo dan share sheet memiliki bukti perangkat QA. Matriks terkini: docs/GOAL04_ACCEPTANCE.md.

Artifact: src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk. Ukuran/checksum terakhir yang diaudit ada pada docs/testing/android/apk-size-current.json; setiap build baru wajib diaudit kembali. APK internal memakai debug signing dan inspeksi QA, bukan kunci distribusi produksi. Tidak ada emulator atau model suara/AI yang disertakan.

Pemeriksaan keyboard/form dan lifecycle menyeluruh belum lengkap. Draft yang sengaja disimpan telah diuji setelah restart; pemulihan input yang belum disimpan belum tersedia/terverifikasi. Preview cetak dan pembatalan teruji, tetapi hasil printer fisik serta semua ukuran/driver belum diverifikasi. Perbaikan latar pembungkus cetak sedang dibangun ulang untuk pemeriksaan HP.

Bagian berikut merupakan riwayat audit/setup. Pernyataan belum tersedia atau belum diuji dalam riwayat tidak menggantikan matriks penerimaan terkini.

## Status audit

NotaCopy memakai React/Vite dan Tauri 2 yang sama untuk rencana Android. Belum tersedia proyek hasil `tauri android init`, APK, atau uji runtime Android. Pemeriksaan host menemukan:

- Android Studio, Android SDK/NDK, JDK, Gradle, `adb`, `ANDROID_HOME`, dan `ANDROID_SDK_ROOT`: belum ditemukan.
- Rust target terpasang: `x86_64-pc-windows-msvc`; target Android belum tersedia.
- Karena itu, build, SQLite perangkat, SAF/file picker, share sheet, print, tombol kembali, dan lifecycle Android belum diverifikasi.

## Setup yang diperlukan

Tauri 2 mensyaratkan Android Studio/JBR, Android SDK Platform, Platform-Tools, Build-Tools, Command-line Tools, NDK Side by side, dan Rust target Android. Ikuti panduan [Prerequisites Tauri untuk Android](https://v2.tauri.app/start/prerequisites/) dan [NDK/CMake Android Studio](https://developer.android.com/studio/projects/install-ndk). Jangan memilih versi NDK/JDK sembarang; gunakan konfigurasi yang dibuat CLI Tauri dan Gradle wrapper proyek setelah Android project diinisialisasi.

1. Pasang Android Studio dari [halaman resmi Android Developers](https://developer.android.com/studio), lalu buka sekali agar JBR tersedia.
2. Di **Tools → SDK Manager → SDK Tools**, pilih Android SDK Platform-Tools, Android SDK Build-Tools, Android SDK Command-line Tools (latest), dan **NDK (Side by side)**. Pilih Android SDK Platform yang ditandai recommended untuk proyek/CLI tersebut.
3. Pada PowerShell sesi build, isi environment sesuai lokasi instalasi. Nilai contoh default Android Studio Windows:

   ```powershell
   $env:JAVA_HOME = "$env:ProgramFiles\Android\Android Studio\jbr"
   $env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
   $ndkVersion = Get-ChildItem "$env:ANDROID_HOME\ndk" -Directory | Sort-Object Name | Select-Object -Last 1 -ExpandProperty Name
   $env:NDK_HOME = Join-Path "$env:ANDROID_HOME\ndk" $ndkVersion
   $env:PATH = "$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\cmdline-tools\latest\bin;$env:PATH"
   ```

   Perintah ini hanya mengatur terminal saat ini. Tutup/buka terminal setelah memasang SDK. Jangan gunakan `setx` atau ubah environment permanen tanpa persetujuan.

4. Jalankan `sdkmanager --licenses` dan setujui lisensi pada terminal milik pengguna. Instalasi package SDK/NDK dapat memakai SDK Manager; jangan jalankan pemasangan otomatis oleh agent.
5. Tambahkan target resmi yang disediakan Tauri melalui rustup, misalnya keempat target yang didokumentasikan di halaman Tauri:

   ```powershell
   $cargoBin = Join-Path $env:USERPROFILE '.cargo\bin'
   & (Join-Path $cargoBin 'rustup.exe') target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
   ```

6. Verifikasi `java -version`, `sdkmanager --list`, `adb version`, dan `rustup target list --installed`. Setelah toolchain tersedia, dari root proyek jalankan `pnpm tauri android init`, audit `src-tauri/gen/android`, lalu gunakan `pnpm tauri android dev` untuk emulator/perangkat.
7. Buat APK internal dengan `pnpm tauri android build --apk`. Jangan menyiapkan key signing produksi atau mempublikasikan app. Lokasi APK aktual harus dicatat dari hasil build; belum ada APK sekarang.

## Target data dan UX Android

- Database production direncanakan pada `app_config_dir()` Android melalui adapter Tauri/SQLite yang sama; tidak memakai localStorage sebagai database produksi. Perlu dibuktikan melalui close/reopen perangkat.
- Calculation engine tetap shared dari `src/domain`; seluruh fitur transaksi, customer ID, tarif per kertas, override, grosir, snapshot, DP/pelunasan, pesanan dan piutang wajib regression test pada SQLite perangkat.
- Tampilan web telah punya layout responsif 390 px, tetapi belum membuktikan keyboard native atau lifecycle. Uji tombol kembali, keyboard nominal, dialog, orientasi, draft saat background/kill-process, dan overflow 360–430 px.
- Backup/restore harus memakai Android document picker/scoped storage tanpa meminta izin akses seluruh penyimpanan. Current implementation Rust memakai path filesystem desktop dan perlu audit adaptasi Android sebelum dinyalakan.
- PDF harus disimpan lewat SAF/document picker. Android share sheet dan Android print service belum terhubung; jangan menyatakan berfungsi sampai komponen native diuji. Printer USB/Bluetooth/Wi-Fi hanya dinilai sesuai perangkat/driver yang benar-benar dicoba.

## Acceptance checklist setelah toolchain tersedia

1. Build internal APK dengan application identifier yang konsisten `id.notacopy.app`; tidak membuat signing key production.
2. Install di emulator dan minimal satu perangkat Android target. Pastikan SQLite lokal bertahan sesudah force-stop dan restart.
3. Uji nota anonim dan customer ID, halaman ganjil/genap, banyak rangkap, override masing-masing sisi, harga grosir, diskon, DP/pelunasan, piutang, draft, dan histori.
4. Uji customer, profil, katalog, template, gambar/logo, file picker scoped, backup/restore, PDF, share sheet dan print service.
5. Uji keyboard, navigasi kembali, dialog/bottom sheet, rotasi, resume/background, force-stop, 360/390/430 px, serta ketiadaan horizontal overflow.

Goal 03 pending verification tetap menjadi release gate. Fitur Android tidak dianggap PASS sebelum ada log build dan runtime yang dapat diulang.

## Audit tambahan — integrasi Android

- Entry point Rust `run` kini memakai `#[cfg_attr(mobile, tauri::mobile_entry_point)]`, sesuai struktur shared library yang dibutuhkan Tauri Android. Desktop `cargo check` dijalankan kembali setelah perubahan.
- Belum ada `src-tauri/gen/android`. Percobaan aman `pnpm tauri android init --ci --skip-targets-install` tidak membuat scaffold karena Java/JBR tidak ditemukan. Percobaan tidak memasang SDK, NDK, JDK, Gradle, atau target Rust.
- Dialog Tauri Android mengembalikan URI `content://`; picker folder tidak tersedia di plugin dialog. Perintah NotaCopy sekarang menerima path dan memakai `std::fs`, sehingga pemilihan/penulisan PDF dan backup lewat SAF belum didukung Android. Jangan mengaktifkan workflow itu di Android sampai adapter content URI/app-private storage dibuat dan diuji.
- Database SQLite tetap perlu dibuktikan pada Android melalui Tauri runtime, termasuk path `app_config_dir`, migrasi, transaksi dan persistensi restart. Menambahkan entry-point annotation saja bukan bukti Android bisa dibangun.

Setelah toolchain Android tersedia: jalankan `pnpm tauri android init --ci --skip-targets-install`, pasang target Rust, lalu audit hasil generated Android sebelum membuat adapter SAF. Panduan resmi menyebut Android file picker mengembalikan content URI dan dialog plugin tidak menyediakan folder picker ([Tauri Dialog](https://v2.tauri.app/plugin/dialog/)).

### Pemeriksaan toolchain terbaru

Pada host 25 Desember 2026, `ANDROID_HOME`, `ANDROID_SDK_ROOT`, `JAVA_HOME`, dan `NDK_HOME` tidak ditetapkan; Android SDK dan Android Studio/JBR tidak ada pada lokasi default; `java`, `adb`, `gradle`, `sdkmanager`, dan `avdmanager` tidak ditemukan; Rust hanya memiliki target `x86_64-pc-windows-msvc`. Percobaan `pnpm tauri android init --ci --skip-targets-install` (dengan Cargo ditambahkan hanya ke PATH proses) berhenti karena Java/JBR tidak ditemukan. Tidak ada scaffold Android atau software yang dipasang.

### Pembaruan adapter SAF Android

Adapter Android kini membaca dan menulis URI `content://` melalui `tauri-plugin-fs` tanpa izin akses penyimpanan luas. Cadangan lintas perangkat memakai satu arsip `.notacopy` yang memuat manifest, checksum, dan snapshot SQLite; impor memvalidasi arsip sebelum pemulihan. Cadangan terjadwal tetap berada pada direktori privat aplikasi. Pemilihan lokasi cadangan otomatis/folder belum tersedia di Android. Simpan PDF dan pilih logo menggunakan URI dokumen; logo dibatasi 2 MiB dan format gambar diverifikasi.

Ini baru implementasi source. Karena JDK, Android SDK/NDK, Gradle, adb, dan target Rust Android tidak tersedia pada host, cabang Android belum berhasil dibuild atau dijalankan. Integrasi SAF, SQLite Android, permission/runtime, lifecycle, PDF, dan berbagi file tetap NOT VERIFIED sampai APK diuji pada emulator/perangkat.
### Goal 04 — pemasangan Android diizinkan dan dimulai

Pengguna menyetujui instalasi/config toolchain dan mengutamakan HP fisik tanpa emulator/system image. Android Studio 2026.2.3.7 berhasil dipasang melalui WinGet Google.AndroidStudio; installer SHA-256 diverifikasi oleh WinGet. JBR bawaan terdeteksi OpenJDK 25.0.4.1. Target Rust aarch64-linux-android dan armv7-linux-androideabi terpasang. Command-line Tools 24 diunduh dari dl.google.com dan SHA-1 dicocokkan dengan metadata repository resmi; wrapper sdkmanager kini memakai Android CLI. Wrapper salah memecah path paket bertanda titik koma, sehingga instalasi paket dilanjutkan dengan path slash pada Android CLI resmi dan --no-metrics.

ADB 37.0.3 tersedia dan berjalan; `adb devices -l` belum menemukan HP. SDK Platform 36, Build Tools 36.0.0, NDK 27.2.12479018 dan CMake 3.22.1 masih dalam proses instalasi, belum diklaim lengkap. Environment JAVA_HOME/ANDROID_HOME/NDK_HOME dan PATH SDK pengguna dikonfigurasi tanpa menghapus PATH lama. Percobaan tauri android init sebelum NDK selesai ditolak karena NDK belum valid; scaffold/build belum diklaim. Tidak memasang emulator, system image, atau signing key production. Data pengguna tidak dipakai.
### Android scaffold dan HP fisik — progres aktual

Instalasi SDK/NDK/CMake selesai. `tauri android init --ci --skip-targets-install` PASS dan menghasilkan src-tauri/gen/android. Template CLI meminta compileSdk/targetSdk 37, Gradle 9.9.2 dan AGP 9.5.2; paket platform resmi bernama platforms/android-37.0 (bukan android-37), sudah dipasang bersama Build Tools 37.0.0. Tidak menurunkan versi template secara sembarang. JBR 25 bawaan Studio dipakai. HP Redmi Note 9/Android 12 terdeteksi ADB berstatus device setelah pengguna menyetujui RSA; ABI arm64-v8a.

Build debug ARM64 dimulai dengan `pnpm tauri android build --debug --apk --target aarch64 --ci`; frontend PASS dan Cargo sedang mengompilasi target Android, belum ada klaim APK berhasil. Debug applicationIdSuffix .goal04qa memisahkan database HP dari produksi. Manifest allowBackup=false menonaktifkan pencadangan OS/cloud otomatis; backup lokal NotaCopy tetap mengikuti alur produk. Tidak memasang emulator/system image dan tidak membuat signing key produksi.
### Goal 04 — toolchain tersedia, verifikasi APK berjalan

Hambatan toolchain sebelumnya sudah teratasi: Studio/JBR, Command-line Tools 24, Platform Tools 37.0.3, SDK Platform 36 dan 37.0, Build Tools 36/37, NDK 27.2.12479018, CMake 3.22.1 dan Rust target ARM64/ARMv7 terpasang. HP fisik berstatus ADB device (Android 12/API 31, ARM64). Tidak ada emulator/system image. Cargo ARM64 PASS; APK belum dinyatakan berhasil. Konfigurasi debug memakai id.notacopy.app.goal04qa, label NotaCopy QA (resValues diaktifkan), dan allowBackup=false. Environment pengguna dikonfigurasi sesuai persetujuan baru; larangan pemasangan otomatis pada catatan lama telah digantikan persetujuan tersebut. Goal 04 dilanjutkan; status BLOCKED karena toolchain pada bagian lama tidak lagi mencerminkan kondisi sekarang. Pengujian aplikasi/SQLite/SAF pada HP tetap harus dibuktikan setelah APK tersedia.
### APK QA dan batas instalasi HP

APK ARM64 debug berhasil dibangun. Percobaan pertama memperlihatkan suffix applicationIdSuffix dihapus oleh pembaruan Gradle CLI; paket itu tidak terpasang karena HP menolak instalasi. Konfigurasi kini memakai `this.applicationIdSuffix` dan aapt membuktikan paket `id.notacopy.app.goal04qa`, label NotaCopy QA. Skrip scripts/android-qa-install.ps1 memeriksa ID tersebut sebelum memasang, serta menghentikan proses jika ID tidak cocok. Percobaan pemasangan QA tetap ditolak HP dengan INSTALL_FAILED_USER_RESTRICTED; pengguna diminta mengizinkan instalasi via USB. Tidak menghapus/reset aplikasi/data HP.

Cache incremental Kotlin dinonaktifkan untuk mengatasi error path lintas C:/E:; build berikut berhasil tanpa fallback cache lintas drive. Peringatan deprecation template/plugin Gradle tetap dicatat, bukan disembunyikan. Adapter Android PrintManager ditambahkan lewat MainActivity (hanya origin tauri.localhost) dan platform receiptPrint.ts. Preview, cetak ulang, Simpan & Cetak dan desain nota memakai adapter sama; desktop/browser tetap window.print. Tidak mengklaim job atau hasil fisik berhasil. Build APK terbaru sedang memverifikasi adapter ini, dan runtime belum diuji karena instalasi dibatasi HP.
### Goal 04 — APK ARM64 siap, instalasi HP tertahan

Build terbaru `pnpm tauri android build --debug --apk --target aarch64 --ci` PASS. APK: `src-tauri/gen/android/app/build/outputs/apk/universal/debug/app-universal-debug.apk`, 352.114.473 byte (debug dengan simbol, bukan ukuran distribusi produksi), SHA-256 `10A8958ACBAA447FE8DECEFDCB1997BEB4529C65CD0EA3D9912F652672968872`. `aapt dump badging` membuktikan application ID `id.notacopy.app.goal04qa`, label NotaCopy QA, minSdk 24 dan targetSdk 37. Tidak ada signing key produksi dibuat.

Quality gate aktual: typecheck PASS, lint PASS, Vitest 52/52 PASS, frontend production build PASS, browser UX E2E PASS, ekspor PDF dan Chromium print pada tujuh ukuran PASS, Cargo fmt PASS dan Rust 11/11 PASS pada database test sementara. Kotlin adapter PrintManager berhasil dikompilasi; runtime dan hasil cetak belum diverifikasi. Peringatan chunk PDF/font dan deprecation template Gradle/Kotlin masih ada.

HP fisik terdeteksi ADB sebagai Android 12/API 31 ARM64, tetapi pemasangan ditolak dua kali dengan INSTALL_FAILED_USER_RESTRICTED. Tidak mem-bypass pembatasan perangkat. Pengguna diminta mengaktifkan izin instalasi via USB/mengizinkan dialog. Paket belum terpasang; startup, SQLite/persistensi HP, lifecycle/draft, SAF backup/restore/logo/PDF, share sheet dan dialog print masih NOT VERIFIED. Ini hambatan baru setelah toolchain teratasi, bukan klaim Goal 04 selesai. Lanjutkan dengan skrip `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/android-qa-install.ps1` setelah izin HP siap; skrip menolak paket non-QA. Jangan menghapus data perangkat.

Computer Use Windows sebelumnya masih gagal native pipe; checklist manual backup/restore pada BACKUP_RESTORE.md tetap berlaku. Smart Input tetap rancangan goal tersendiri; Phase 08 tidak dimulai.
### HP — instalasi ADB masih ditolak setelah Instal via USB aktif

Percobaan terbaru melalui scripts/android-qa-install.ps1 kembali berakhir INSTALL_FAILED_USER_RESTRICTED. Tidak menganggap pengaturan HP sebagai bukti instalasi. APK QA disalin ke `/sdcard/Download/NotaCopy-QA-0.1.0-20261226.apk` tanpa menimpa file sebelumnya. SHA-256 pada HP cocok dengan artifact desktop: 10a8958acbaa447fe8decefdcb1997beb4529c65cd0ea3d9912f652672968872. Pengguna diminta memasang manual melalui aplikasi File/Download lalu membuka NotaCopy QA. Pengecekan pm path sebelum konfirmasi manual belum menemukan paket QA. Pengujian startup/SQLite/SAF/lifecycle belum dimulai; menunggu hasil tindakan pengguna, tidak mem-bypass pembatasan MIUI atau menghapus data HP. Ruang tersedia /data sekitar 1,6 GB pada pemeriksaan ini.
### Pengujian HP fisik setelah pemasangan manual — 26 Desember 2026

Paket id.notacopy.app.goal04qa terpasang dan berjalan pada Redmi Note 9 Android 12. WebView debug terhubung melalui ADB forwarding + Playwright CDP, origin http://tauri.localhost. Ini runtime Tauri/SQLite, bukan mock browser. Lokasi database terkonfirmasi `run-as ... find`: /data/user/0/id.notacopy.app.goal04qa/notacopy.db.

Interaksi UI native berhasil menyimpan profil usaha dan membuat katalog Fotokopi Android QA (A4, otomatis 250/350). Item 3 lembar satu sisi dan 2 lembar dua sisi dengan override 777/888 menghasilkan Rp4.107; DP Rp1.000 dan sisa Rp3.107. Nota AQA-00000001 tampil di Transaksi. Pembacaan repository native membuktikan snapshot kedua override dan hanya satu nota final. Script UI lengkap sempat berhenti pada label select exact, lalu pada klik saat keyboard terbuka/viewport bergeser. Aktivasi tombol melalui keyboard melanjutkan simpan secara nyata; ini bukti keyboard/UI native parsial, bukan bukti seluruh sentuhan/lifecycle sempurna. MIUI menolak `adb shell input keyevent` dengan INJECT_EVENTS sehingga tidak mem-bypass pembatasan.

`am force-stop` dan buka ulang paket QA, kemudian pembandingan deepEqual transactions/settings/catalog dengan baseline PASS. Dashboard setelah reopen menunjukkan transaksi 1, nilai 4.107, penerimaan 1.000, piutang 3.107. Evidence: docs/testing/android/before-restart.json, after-restart.json, native-invoice.png.

Command native load/save config + run_scheduled_backup menghasilkan snapshot privat automatic yang lolos list_local_backups valid=true. Bukti automatic-backup.json. Ini pengujian command native, belum export/import SAF melalui UI.

Tombol Cetak ulang nota diaktifkan melalui UI dan Android PrintSpooler PrintActivity terkonfirmasi sebagai activity aktif. Screenshot native-print-dialog.png memperlihatkan isi nota QA dan nominal benar. Driver default dialog memakai A4 meski layout nota sempit; pemilihan ukuran printer dan kesesuaian semua ukuran Android belum diuji. Tidak mengirim cetakan fisik. Pengguna diminta membatalkan dialog; hasil pembatalan masih menunggu konfirmasi. Screenshot juga memperlihatkan ruang kosong/background setelah footer; perlu pemeriksaan layout Android berikutnya, bukan klaim layout cetak sempurna.

Goal 04 tetap belum selesai. Pending utama: SAF manual backup/restore dan PDF/logo, pemulihan native setelah perubahan data, piutang customer ID, draft/lifecycle/keyboard/back, share sheet, regresi perangkat lengkap dan penutupan checklist Windows. Smart Input tidak diimplementasikan; Phase 08 tidak dimulai.
### Optimasi ukuran APK — baseline dan konfigurasi

Permintaan pengguna: release ARM64 maksimal 50 MB, sasaran 15–25 MB jika stabil, tanpa menghapus fitur. Audit ZIP debug menunjukkan 352.114.473 byte (335,80 MiB), satu ABI arm64-v8a, native libnotacopy_lib.so 172.057.968 byte, DEX terkompresi 6.105.338 byte, resource terkompresi 1.677.589 byte. Selisih file APK dengan jumlah payload ZIP aktif 172.244.262 byte dicatat sebagai area archive non-payload (header/alignment/signature/data yang tidak dirujuk central directory); tidak seluruhnya diasumsikan symbol. DWARF native terukur 136.509.671 byte. Frontend/PDF/font tertanam dalam binary Tauri; bundle JS PDF 1.322.040 byte dan font 830.014 byte diperlukan untuk PDF offline dan tetap dipertahankan. Tidak ada model STT/AI dibundel.

Konfigurasi release Rust: opt-level=s, lto=thin, codegen-units=1, strip=symbols, debug=0; tidak mengubah panic strategy atau engine. AGP 9.5 memakai optimization.enable=true untuk code/resource optimization. Keep rule JavascriptInterface menjaga adapter print. Build release --target aarch64 --split-per-abi sedang berjalan, ukuran hasil belum diklaim. NOTACOPY_ANDROID_QA=1 hanya untuk build internal: ID .goal04qa, debug signing dan debuggable untuk pengujian; produksi tidak memperoleh flag QA otomatis. Baseline SQLite sebelum update disimpan di docs/testing/android/before-release-update.json. Typecheck/lint dan 52 unit test PASS.

Pengguna mengonfirmasi preview print Android terlihat dan dialog berhasil dibatalkan. Bukti pembatalan ini berasal dari pengujian manual pengguna pada APK debug sebelumnya, bukan bukti APK release teroptimasi atau printer fisik.
### APK size optimization — hasil release ARM64

Laporan lengkap dan rincian archive: [APK_SIZE_OPTIMIZATION.md](APK_SIZE_OPTIMIZATION.md). Baseline debug 352.114.473 byte (335,80 MiB) menjadi release ARM64 QA 13.006.781 byte (12,40 MiB), turun 96,31%. Sasaran <=50 MB tercapai tanpa menghapus fitur/model; model STT/AI memang tidak dibundel. Native 172.057.968 → 10.368.792 byte; DEX compressed 6.105.338 → 1.452.660; resource compressed 1.677.589 → 1.025.100. Laporan JSON before/after dan script apk-size-report.ps1 dapat diulang. Area archive non-payload dibedakan dari debug symbols; tidak mengklaim semua selisih berasal dari symbols.

Artifact: src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk. SHA-256 E5EDBC98EC22E3AF868386911A924726661EAAA81D4FAD6654C687196B88F418. Hanya ABI arm64-v8a; ARMv7 belum dibuild/diuji. QA memakai ID .goal04qa, debug signing dan debuggable hanya untuk inspeksi internal; native Rust/Gradle tetap release optimized dengan R8/resource optimizer. Bukan distribusi komersial/signing produksi.

Update adb install -r pada HP fisik PASS tanpa uninstall. Native SQLite data persis sama dengan baseline sebelum update (transactions, settings, catalog, customers); Dashboard 4.107/1.000/3.107 tetap benar. PDF disimpan lewat SAF di HP dan divalidasi dari file aktual: nominal, tarif snapshot dan tidak adanya metadata internal PASS. Backup manual SAF dan restore setelah marker perubahan profil PASS: data keuangan/settings/catalog/customer dipulihkan persis dan valid safety backup ada. Evidence release-restore-result.json, before/after-release-update.json, release-AQA-00000001.pdf. Typecheck/lint/52 Vitest, build frontend, Cargo fmt/check/11 Rust tests, PDF browser tujuh ukuran PASS. Uji logo picker release dan cetak ulang release masih berjalan; jangan dianggap lulus dari hasil debug sebelumnya.

Keputusan teknis: profile Rust s + thin LTO + codegen-units=1 + strip=symbols + debug=0; tidak mengubah panic strategy atau aturan bisnis. AGP >=9.3 optimization.enable mengaktifkan code/resource optimization. Keep JavascriptInterface mempertahankan bridge cetak. PDF/font tetap tersedia offline dan tidak dihapus demi ukuran. Optimasi ukuran tidak menandai seluruh Goal 04 selesai; pending lifecycle/keyboard/printer fisik dan Windows manual tetap release gate. Smart Input tetap rancangan; tidak memasuki goal/fase berikutnya.
### Logo dan dialog cetak APK release — verifikasi akhir optimasi ukuran

Pengguna memilih fixture NotaCopy-QA-logo.png melalui pemilih gambar native. Preview memuat logo valid (naturalWidth > 0), tombol Simpan desain nota diaktifkan melalui keyboard dan UI memberi pesan tersimpan. Setelah force-stop/reopen paket QA, logo tetap terbaca dari SQLite dan tampil di preview. Bukti release-logo-preview.png dan release-logo-reopen.png. Pengubahan template/logo tidak mengubah snapshot nominal transaksi historis.

Cetak ulang nota pada APK release teroptimasi membuka Android PrintSpooler PrintActivity. Screenshot release-print-dialog.png diperiksa: logo tampil, nomor AQA-00000001, tarif 777/888, total 4.107, DP 1.000 dan sisa 3.107 benar. Ini membuktikan bridge cetak tetap tersedia setelah R8; bukan bukti printer fisik atau seluruh ukuran driver. Preview memakai driver default A4 dan masih memperlihatkan ruang/background setelah footer; perapian Android dan pemilihan ukuran tetap pekerjaan Goal 04. Pengguna sebelumnya mengonfirmasi pembatalan dialog debug; pembatalan dialog release saat ini tidak diklaim tanpa tindakan pengguna.

Rancangan dan ukuran artifact release tidak berubah pada validasi ini (13.006.781 byte). Audit optimasi beserta seluruh hasil uji diperbarui di APK_SIZE_OPTIMIZATION.md. Goal 04 masih berlanjut pada checklist perangkat/lifecycle, customer ID/draft dan Windows manual; tidak memulai goal berikutnya.
### Pembatalan cetak release dan draft Android

Pengguna mengonfirmasi dialog cetak release sudah dibatalkan. Activity QA kembali aktif dan pembacaan transaksi SQLite dibanding baseline membuktikan seluruh nota, snapshot dan pembayaran tetap identik; tidak ada nota ganda akibat cetak ulang/batal.

Pada APK release 13 MB, UI menyimpan draft fiktif Draft lifecycle QA dengan 7 lembar satu sisi dan 3 lembar dua sisi (total otomatis Rp2.800), tanpa payment. Draft tersimpan dibanding deepEqual setelah force-stop/reopen dan identik. Draft dibuka dari daftar transaksi, Edit nota menampilkan kembali jumlah 7/3. Evidence release-draft-before-restart.json dan release-draft-resumed.png. Otomasi awal berhenti karena memakai role button untuk tab yang sebenarnya role tab; dilanjutkan melalui nota yang terlihat, bukan dianggap bug produk. Ini memverifikasi draft yang sengaja disimpan, bukan jaminan input belum disimpan tahan kill-process.

Tidak ada perubahan source aplikasi, schema, dependency atau artifact APK dalam pemeriksaan ini. Test yang dilakukan khusus interaksi UI native/repository dan restart QA; tidak mengklaim seluruh lifecycle/keyboard/back/driver fisik selesai. Goal 04 masih berjalan, Phase 08 dan implementasi Smart Input belum dimulai.
### Native grosir terverifikasi; Android share sheet fallback

APK dengan perbaikan sakelar grosir dipasang ulang pada HP QA tanpa uninstall. UI/katalog SQLite membuktikan off/on bertahan setelah reload. Pengujian 7 halaman x 3 rangkap bolak-balik menghasilkan Rp3.900 (tarif QA 250/350), dan batas 99/100/499/500 dengan harga QA 250/225/200 menghasilkan 24.750/22.500/112.275/100.000. Semua transaksi historis dibandingkan sebelum/sesudah perubahan tarif dan identik. Evidence release-wholesale-calculator.png dan release-wholesale-boundaries.json. Kontrol switch native diuji dengan Space; percobaan Enter yang tidak mengaktifkan kontrol tidak dianggap bukti bug penyimpanan.

WebView HP menyediakan CSS :has tetapi navigator.share/canShare tidak ada. Ditambahkan fallback native ACTION_SEND melalui bridge Android yang hanya menerima origin tauri.localhost. PDF disimpan ke cache shared-receipts, FileProvider hanya mengekspos subfolder cache tersebut dan memberi grant baca URI sementara melalui chooser. Tidak ada pengiriman otomatis atau klaim terkirim. Tauri/frontend stack dan business rules tetap sama. Typecheck/lint PASS; build release baru dan test sedang berjalan, runtime chooser belum diklaim. Tidak mengubah schema atau database pengguna.
### Share sheet native dan navigasi HP — hasil aktual

APK release dengan ACTION_SEND berhasil dibangun dan dipasang melalui adb install -r. Tombol Bagikan PDF pada nota AQA-00000001 membuka android/com.android.internal.app.MiuiChooserActivity. PDF nyata ditemukan di cache privat shared-receipts/AQA-00000001.pdf (142.211 byte, logo ikut tersedia). Screenshot release-share-sheet.png. Pengguna mengonfirmasi share sheet dibatalkan tanpa memilih tujuan. Tidak ada pengiriman yang diklaim.

Pengguna juga memverifikasi menu Lainnya → Pengaturan → Profil usaha → tombol Kembali Android kembali ke daftar kategori. Ini bukti manual perangkat, bukan ADB input (MIUI menolak injection). Audit WebView pada sembilan route /, kalkulator, buat-nota, transaksi, pesanan, laporan, pengaturan, backup, template: scrollWidth=clientWidth=399 PASS; evidence release-layout-audit.json. Tidak membuktikan semua keyboard/dialog/lifecycle.

Sesudah build incremental, audit APK mendeteksi 23.382.657 byte walau payload native tetap 10.368.920 byte; area archive non-payload naik menjadi 10.505.113 byte. Packaging cache packageArm64Release dan output APK release generated dibersihkan dengan pemeriksaan resolved path di bawah workspace/app/build, lalu build ulang berjalan untuk mengembalikan artifact ringkas. Tidak menyentuh database HP atau source. Laporan awal optimasi 13.006.781 byte tetap baseline historis, bukan checksum artifact terbaru; ukuran akhir berikutnya harus diverifikasi.

### Artifact Android terbaru — share sheet dan packaging bersih
Build release ARM64 selesai dan update QA melalui adb install -r PASS. Setelah membersihkan hanya cache/output packaging release, ukuran APK kembali 13.006.873 byte (13,01 MB); area archive non-payload 129.329 byte, native 10.368.920 byte. SHA-256: F34F67F0089B2B612F95E91B66E90F19C8A2B81602151F13276A45BDBE9F7356. Lokasi tetap src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk. JSON apk-size-current.json menjadi ukuran/checksum terkini; angka sebelumnya adalah riwayat audit. Ini membuktikan perlunya packaging bersih sebelum penyerahan, tanpa mengubah payload/fitur. Share sheet native telah diuji pada artifact kode yang sama; pembatalan dan navigasi Kembali dikonfirmasi pengguna, snapshot keuangan tetap utuh. Goal 04 belum dinyatakan selesai; pending Windows manual, lifecycle/keyboard menyeluruh dan kualitas ukuran/layout cetak tetap dicatat.


### APK QA setelah perbaikan latar cetak
Build release ARM64 dan packaging bersih PASS. Ukuran 13006873 byte; SHA-256 9C333C42B5C362B24779B2BA97630EEBFDB039CCB3486350AE1A6BB044615929. Laporan apk-size-current.json diperbarui. Artifact tetap di src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk. Native WebView2 Windows memverifikasi background pembungkus transparan, min-height nol dan shadow none dalam media print (print-wrapper-styles.json). APK baru belum dipasang pada saat catatan ini ditulis agar tidak memutus pemeriksaan keyboard pengguna di HP. Bukti PrintSpooler sesudah perubahan masih NOT VERIFIED. Tidak ada perubahan nominal, schema atau dependency.

### Tombol Pin Android — PASS pada APK terbaru
Pengujian ulang WebView native Android SQLite PASS: klik pin/lepas pin, badge/state aktif, urutan prioritas, dua aktivasi sinkron hanya satu histori, persistensi setelah reload, serta snapshot item/payment/status tetap. APK QA sudah terpasang dan ukurannya 13.007.385 byte (sekitar 13 MB). Screenshot Android baru tidak diklaim karena layar terkunci; screenshot desktop/mobile browser dan Windows native tersedia.

Key Enter dari CDP Android tidak mengaktifkan tombol lepas pin secara andal pada perangkat ini; tes native memakai klik DOM, sedangkan keyboard diverifikasi pada browser desktop. Timeout diagnostik tersebut bukan bukti tombol sentuh gagal. Pin fixture dari percobaan yang terhenti telah dikembalikan ke baseline dengan klik dan diverifikasi lewat load_transactions sebelum tes sukses dijalankan ulang. Ini tidak menghapus histori QA. Uji kegagalan save melalui override invoke Windows tetap tidak konklusif karena properti runtime tidak dapat ditimpa; tidak dilaporkan PASS. Tidak ada perubahan data produksi.
### Filter pesanan Android — PASS
APK release ARM64 13007769 byte, SHA-256 04CDB20BBC2543F66C75FBB6DB04EFC5A9765BC95DF59FA0CD0C9F6BDBC33F71 berhasil dipasang ke paket QA. Data transaksi/settings/katalog/pelanggan dibanding sebelum/sesudah dan identik (order-filters/android-before-update.json, android-after-update.json). scripts/order-filters-smoke.mjs native PASS untuk keenam status, aria-pressed tunggal, baris cocok, sinkronisasi dropdown dan transaksi SQLite tidak berubah. Regression pin browser desktop/mobile PASS. Pemeriksaan keyboard yang telah dikonfirmasi pengguna tidak diulang. Preview cetak native default-media sedang dilanjutkan terpisah; belum diklaim lulus dari test filter ini.
### Jarak kolom — verifikasi APK Android selesai
APK QA terbaru berhasil dipasang: 13.007.769 byte; SHA-256 B7177A4F78FBB73F1CDCF988FF86DE08460549BBC4247E98D48F9F7C23BCB91A. Native preview tabel A4 menunjukkan columnGap 12px (receipt-spacing/native-spacing.json); ukuran template awal dikembalikan tanpa menyimpan perubahan. Seluruh transaksi, settings/template, pelanggan dan katalog identik sebelum/sesudah pembaruan. Percobaan locator exact Ukuran nota timeout karena label membungkus teks opsi; diperbaiki menjadi pencocokan label seperti skrip PDF terdahulu, bukan perubahan aplikasi. QA hasil ekspor PDF/cetak tujuh ukuran tetap PASS. Hasil cetak printer fisik dan preview PrintSpooler saat layar mati tetap belum diklaim dari perubahan ini.
### APK gabungan terpasang — pemulihan editor dan margin A4
Artifact ARM64 internal QA: 13037977 byte (sekitar13,04MB), SHA-256 6682A857DAEC3B406DF06CA5E37E58D7F8179F8E78BB6F6C1CF8C05B686CD272. Lokasi src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk. adb install -r PASS tanpa uninstall; transaksi, settings/template/logo, pelanggan dan katalog identik sebelum/sesudah (invoice-recovery/android-before-update.json dan android-after-update.json). Tidak memakai database produksi.

scripts/android-invoice-recovery-qa.mjs PASS pada HP SQLite: membuka draft tersimpan, mengisi nama/catatan/DP sementara tanpa save, Home/resume, force-stop paket QA dan buka ulang. Startup kembali ke editor/checkout dengan raw input/item yang sama. Seluruh transaksi/payment tetap deepEqual; sesi uji dibersihkan tanpa membuat nota/DP. Bukti android-session-result.json. Ini controlled process restart, bukan klaim telah mengulangi Instagram/Reels pengguna persis.

scripts/native-reprint-margin-qa.mjs PASS: renderer cetak ulang A4 lebar210mm dan padding10mm pada empat sisi dalam media print, transaksi tidak berubah (native-reprint-margin.json). latest-ui-native.json PASS untuk label Cetak ulang nota satu baris, Simpan Draft di luar/sejajar Bayar/Simpan, dan margin 4 dihapus kosong lalu10. Pengaturan margin disimpan kembali dengan nilai awal10; semua settings/transaksi identik. Kini tiga perbaikan UI yang sebelumnya belum masuk APK sudah terpasang di HP QA.

Quality gates kode akhir: typecheck/lint tanpa warning kode,58 Vitest, build frontend, Cargo fmt/check dan12 Rust tests PASS. Browser UX, draft action desktop/mobile320–1366, inputmargin, guardlink/Back dan PDF/cetak7ukuran PASS. Run PDF awal gagal pada Custom ketika source/HMR berubah di tengah test; run ulang setelah source stabil PASS semua ukuran dengan assertion tetap. Build Android pertama milik QA dibatalkan karena kode masih direvisi dan memori bebas sekitar600MB sementara cargo Windows pengguna berjalan; compiler/daemon Gradle QA yang idle dihentikan, proses pengguna tidak dihentikan. Build final kode stabil PASS, ukuran tetap sekitar13MB.

File implementasi baru: src/domain/invoiceSession.ts; src/repositories/InvoiceSessionRepository.ts beserta test; src/platform/invoiceNavigationGuard.ts; src/features/invoice/InvoiceSessionGate.tsx. Integrasi pada App.tsx, InvoiceBuilder.tsx dan src-tauri/src/lib.rs; CSS margin detail diperbaiki. Skrip QA baru invoice-recovery-smoke.mjs, android-invoice-recovery-qa.mjs, native-reprint-margin-qa.mjs; skrip UX/PDF mengonfirmasi discard saat berpindah fixture. Tidak ada dependency/tabel/migration baru atau perubahan engine/bisnisfinansial.

Pending pengguna: retest preview PrintSpooler A4 margin10mm, kembali dari Instagram/Reels, dan dialog konfirmasi saat meninggalkan input. Cetakfisik masih BELUMDIUJI. GOAL04_ACCEPTANCE.md diperbarui tanpa menutup pendingdriver/Goal03/semuaform. Goal04 belum dinyatakan selesai dan Phase08 belum dimulai.
### Input angka bersama — perbaikan awalan nol di seluruh formulir
Kolom angka pada layanan/harga grosir, kalkulator, item nota/override/diskon/pembayaran, pencatatan pembayaran serta ukuran/margin nota kini memakai NumberInput bersama. Input 0 dapat dikosongkan; mengetik 5 setelah 0 dirapikan langsung menjadi5 tanpa awalan05. Normalisasi memakai operasi teks, bukan Number()/pembulatan, sehingga digit nominal besar tidak diam-diam berubah. Kolom numerik master/dimensi yang kosong sementara tidak dikirim sebagai0/NaN ke repository; bila ditinggalkan kosong, nilai sah sebelumnya ditampilkan kembali. Kolom model teks tetap menerima kosong sesuai aturan (termasuk override kosong berarti otomatis). Update eksternal Uang Pas/reset disinkronkan walaupun input masih fokus. Nomor WhatsApp dan awalan nomor nota tidak dinormalisasi.

File baru: src/components/ui/number-input.tsx; src/lib/numberInput.ts dan numberInput.test.ts; scripts/number-input-smoke.mjs; scripts/android-number-input-qa.mjs. Integrasi pada ServicesPage, CalculatorPage, InvoiceBuilder, PaymentsPage dan PersistentPreferences. Tidak mengganti calculation engine, schema/migration, aturan harga/DP/validasi atau dependency.

Quality gates PASS: typecheck, lint,68 Vitest, frontend build, UX V1.3 browser, margin desktop/mobile, kalkulator/laporan browser. Audit browser menguji37 kolom pada masing-masing lebar1366/399: hapus0, ketik5 sesudah0, isi ulang setelah kosong, master kosong tidak berubah0, Uang Pas dan awalan WhatsApp tetap. Percobaan awal fixture tidak menunggu route selesai sehingga kolom belum ditemukan; skrip diperbaiki menunggu input visible lalu seluruh assertion lulus. Tidak menganggap timeout fixture sebagai bug produk.

APK ARM64 release dibangun dan dipasang pada paket QA lewat install-r tanpa uninstall. Ukuran13.038.233 byte (13,04MB), SHA-256 9AB88B9EB1A77C641AEF3A72E1F69948BF02341BC039639AA998926DD054B678; path src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk. before-update.json dan after-update.json di testing/number-input membuktikan transaksi, settings, katalog, pelanggan dan sesi identik setelah update. Native Android PASS untuk master tarif kosong tanpa write0, normalisasi05, jumlah/pembayaran kosong, dan Uang Pas saat input fokus (android-result.json). Tes menggunakan katalog QA lalu memulihkannya; cleanup restart membuktikan katalog/settings/transaksi/pelanggan/sesi asli kembali identik. Tidak menyentuh database produksi.

Perbaikan input angka sekarang sudah masuk Android yang terpasang. Pending Goal04 untuk retest pengguna terhadap margin PrintSpooler A4, skenario Instagram/Reels dan dialog konfirmasi navigasi serta hasil cetak fisik tetap tidak ditutup oleh pengujian ini. Phase08 tidak dimulai.
### Tab Transaksi Android — terpasang dan PASS
APK ARM64 release terbaru 13038361 byte (sekitar13,04MB), SHA-256 760C16B2D1EEE3341885C6D38F162B24D7713DF0F09B1E4F01697B2486CDDB1D, tersedia di src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk. Update QA install-r PASS tanpa uninstall. Perbandingan transaksi/settings/katalog/pelanggan/sesi sebelum-sesudah identik (transaction-tabs/android-before-update.json, android-after-update.json). scripts/transaction-tabs-smoke.mjs native PASS kelima tab, ikon, pilihan aktif tunggal, panel/filter sesuai dan data transaksi tidak berubah (native-result.json). Screenshot browser desktop/mobile tersimpan; tidak mengklaim screenshot native baru. Tidak ada perubahan business rules/engine/schema/dependency. Perbaikan tampilan ini selesai dan sudah berada pada APK di HP QA; pending Goal04 lainnya tidak otomatis ditutup.
### Padding laporan Android — PASS dan terpasang
APK QA ARM64 terbaru 13038489 byte, SHA-256 F783B923D458B0CDDB9490C079F5FA076BF568976208E278464778DBDD8DEFF1, berhasil update install-r. Native WebView Android memverifikasi padding kartu Rincian layanan16px dan pesan kosong16px; seluruh transaksi/settings/katalog/pelanggan/sesi identik sebelum-sesudah update maupun sesudah filter rentang kosong (report-padding/android-before-update.json, android-after-update.json, native-result.json). Tidak membuat perubahan nominal atau data produksi. Source perbaikan padding sudah masuk ke HP QA; Goal04 lainnya tetap mengikuti matriks penerimaan dan belum dinyatakan selesai.
### Perbaikan status bar Android — APK terpasang, bounds native PASS
APK QA ARM64 13038509 byte (sekitar13,04MB), SHA-256 ECC702991F9927F610DA20CBD0D6C25774FA40D4DDB5D44873B4DE5CC77A3F83, berhasil update install-r tanpa uninstall. Data transaksi/settings/katalog/pelanggan/sesi identik sebelum-sesudah (android-insets/before-update.json dan after-update.json). Penanganan inset di MainActivity.kt dan windowSoftInputMode=adjustResize di AndroidManifest.xml; tidak menambah dependency atau mengedit generated WryActivity. Kotlin memakai SystemBarStyle terang dan root padding systemBars/displayCutout/IME. Nilai yang sudah ditangani dinolkan ke WebView agar tidak ganda.

Bukti native dumpsys activity top QA: ContentFrameLayout0,0–1080,2340; RustWebView0,100–1080,2340; statusBarBackground0,0–1080,100. Assertion top overlap PASS: WebView mulai100px, tepat sesudah statusbar100px. Bukti android-insets/activity-layout-after.txt dibatasi hanya blok aplikasi QA dan native-bounds.json. Dump uiautomator/screenshot awal setelah update tidak menemukan WebView karena layarAsleep; screenshot hitam bukan bukti bug layout. Upaya wake via input224 tidak menyalakan HP, pengguna diminta hanya membuka layar/kunci untuk screenshot, tanpa input transaksi. Hasil visual akhir, rotasi dan keyboard sesudah perubahan inset belum diklaim PASS.

Typecheck/lint,68 unit test, frontend build serta native release build PASS. Warning Kotlin dari generated RustWebView.databaseEnabled/WryActivity.onBackPressed dan Java target8 masih ada pada toolchain; tidak disembunyikan. Penggunaan API adjustResize Kotlin yang menambah warning deprecated dipindah ke konfigurasi manifest dan build final diulang. Identitas, engine, database dan snapshot tidak berubah. Goal04 belum selesai; pemeriksaan manual/driver/cetak fisik sebelumnya tetap ada.
### Posisi tab di bawah judul — Android PASS
APK QA ARM64 13038381 byte, SHA-256 76C3D59ECF805F28601DE0161AEE313E33326EA06CFEB15C5CEB00177EE864F1, terpasang melalui install-r. Baseline semua transaksi/settings/katalog/pelanggan/sesi identik setelah update (transaction-tab-position/after-update.json). Native scripts/transaction-tabs-smoke.mjs PASS posisi tab di bawah heading dan sejajar kiri pada lima tab, tanpa perubahan data. Screenshot browser diulang dengan wrapper aktual .dashboard; locator awal main.page-content/.page-content tidak sesuai InvoiceList sehingga timeout, bukan kegagalan aplikasi. Bukti after-1366.png/after-399.png tersedia setelah locator diperbaiki. Tidak mengubah aturan bisnis atau menutup pending Goal04 lainnya.
### Navigasi Pengaturan bawah — Android PASS
APK QA ARM64 13038381 byte, SHA-256 71E7397FE37679BC72BF7F7FBBC2CB9F7CD9F1A1CD99F8F1C82CD0E55FE2C834, terpasang via install-r. Native Android PASS lima tautan bawah, Pengaturan langsung membuka kategori dengan indikator aktif, tidak membuka sidebar; tombol atas tetap membuka sidebar dan Laporan tetap bisa diakses. Seluruh transaksi/settings/katalog/pelanggan/sesi deepEqual baseline (mobile-settings-navigation/native-result.json). Percobaan count awal berjalan sebelum AppShell selesai dimuat sehingga0 tautan; diperbaiki menunggu nav/settings terlihat, lalu seluruh assertion yang sama PASS. UX V1.3 browser regression dan lint ulang PASS. Tidak ada perubahan data/schema/business rules. Perubahan sudah ada pada HP QA, pending Goal04 lain tetap dicatat.
### Padding bersama — Android terpasang dan PASS
APK QA ARM64 13038381 byte, SHA-256 778A72FA3C958C8C2F9B115FFFD84B52771AB4EEA733EA83E4BB0B7D0D48583C, update install-r PASS. Seluruh data transaksi/settings/katalog/pelanggan/sesi identik sebelum-sesudah (page-spacing/after-update.json). Native page-spacing-smoke PASS enam route pada lebar399px: paddingTop16px, paddingLeft/Right12px, posisi judul dan lebar container identik (page-spacing/native-result.json). Run awal memberi perbedaan lebar sesaat pada Laporan; diagnosis sesudah transisi menunjukkan semua route399,076px dan inset judul11,998px, lalu rerun dengan assertion identik PASS. Tidak melemahkan tolerance atau mengubah rumus/data demi tes. Tidak mengklaim screenshot fisik dari pengukuran WebView ini.

Modul layout src/styles/page-layout.css menjadi satu sumber aturan container root; aturan khusus panel tertanam/tombol nota dipertahankan. Semua perubahan padding sudah ada pada APK HP QA. Goal04 keseluruhan belum ditutup, pending retest manual sebelumnya tetap berlaku.
### Navbar tetap dan avatar logo usaha — selesai
AppShell menggunakan BusinessAvatar reusable untuk navbar/sidebar, membaca businessProfile yang sama. Logo tersimpan tampil dengan object-fit contain; bila kosong/gagal dibaca memakai inisial nama usaha dinamis. Navbar memakai sticky top0 z20, di bawah sidebar/overlay agar dialog tidak tertutup. Tidak mengubah logo identitas NotaCopy atau penyimpanan bisnis.

File: src/components/layout/BusinessAvatar.tsx, AppShell.tsx dan src/index.css; scripts/shell-avatar-smoke.mjs. Browser1366/399/320px PASS scroll navbar tetap, dua avatar memakai logo sama, hapus logo dan perubahan nama menjadi inisial dinamis. Percobaan awal test memakai goto yang mereset mock in-memory dan role nav tersembunyi mobile; skrip diperbaiki memakai navigasi SPA/settings tanpa mengubah assertion. Typecheck/lint,68unit, build frontend/release PASS.

APK QA 13038765 byte SHA-256 F5C645C7BC4C6E6E92906D6D3DC222C00AA93F0828D1FDDB45A0304D004FA914 terpasang. Native shell-avatar/native-result.json PASS scrollY positif/navbar tetap top0, dua logo SQLite valid, sidebar membuka logo sama. Seluruh transaksi/settings/katalog/pelanggan/sesi identik sebelum/sesudah update dan pengujian. Goal04 keseluruhan/pendingmanual sebelumnya tetap belum ditutup.
### UI font/transaksi/Pin — Android PASS dan terpasang
APK QA ARM64 13039149 byte, SHA-256 9479C7EF72B2AB5436CB5CBADDF9484A0F19285C868AEA8024ACDE5C6304A754, update install-r PASS. Data transaksi/settings/katalog/pelanggan/sesi identik terhadap baseline sesudah update dan pemeriksaan layout (ui-consistency/native-result.json). Native membuktikan font UI sama,8informasi transaksi tetap ada, tabel mobile menjadi kartu dengan scrollWidth=clientWidth374px, detail nota tetap terbuka, tombol pin ikon-only tanpa badgePrioritas dengan ukuranCSS44px. WebView melaporkan43,9954px karena skala/density; validasi ukuran memakai toleransi0,1px, bukan mengubah target44px. Tes awal sebelum layoutsettle memberi overflow sesaat; diagnosis menunjukkan halaman399px dan tabel374/374tanpa elemenmelebar, lalu tes menunggu layoutsiap dengan assertionoverflow tetap.

Regresi native orders-pin-smoke PASS pin/lepas,pengurutan,duaclicksinkron tidak menggandakanhistori,persistensireload serta item/payment/status tidak berubah. Tes pin menambah histori QA yang disengaja, lalu pinned dikembalikan; tidak menghapus histori atau memakai databaseproduksi. Browser1366/399/320,UXV1.3,tabtransaksi,padding6route danPDF/cetak7ukuran PASS. Typecheck/lint,68unit/buildfrontend/native-release PASS. Perbaikan font UI,kartu transaksi mobile danPin ikon kini ada di HPQA; printerfisik/semua driver danpendingGoal04lain tetap tidak ditutup.
### Kebab dan SQLite4

Paket QA tetap id.notacopy.app.goal04qa (ARM64). Migration4, registry nomor, kebab kanan atas, Tempat Sampah, pemulihan dan purge sudah diterapkan. Salinan DB/WAL sebelum migrasi ada di testing/transaction-lifecycle/pre-migration-android. Delapan transaksi lama beserta pengaturan/katalog/pelanggan/sesi tetap sama setelah update.

Lifecycle native melalui CDP lulus untuk pembayaran/pembatalan, trash/restore/purge, laporan/pesanan, menu399px dan snapshot lama. Force-stop/reopen mempertahankan data/registry; nomor baru setelah restart tidak memakai ulang nomor terbit. Ini uji WebView Tauri+SQLite melalui CDP, bukan sentuhan fisik baru. Artifact/checksum: testing/android/apk-size-current.json.

### Smart Input — optimalisasi UI dan data bersama
APK ARM64 QA terbaru dibangun ulang dan diupdate tanpa uninstall. Final13.303.041byte (sekitar13,30MB), SHA-25692CDB472153F691FE8A8AB2D48B35A273E68FEE2BBA27CFD0267DD36135E5D4E. Dibanding baseline13.302.017byte, bertambah1.024byte (+0,0077%). Model suara tidak disertakan. Packaging incremental sempat membengkak23.973.633byte karena padding/nonpayload; cache generated packageArm64Release dan output APK dibersihkan dengan guard path, lalu packaging ulang menghasilkan payload sama tanpa pembengkakan. Tidak ada fitur/dependency yang dihapus untuk menurunkan ukuran.

Smart Chat Android kini satu area chat/form, composer tetap di bawah, satu total/rekap lipat, Undo tanpa spam, dan Voice Note disembunyikan. Form hanya meminta parameter yang kurang; override independen tetap tersedia. Pengujian native UI/SQLite melalui CDP, perubahan tarif melalui UI master, perbandingan manual/chat, draft/DP/preview/final-save, restart dan data historis tercatat pada TESTING/PROGRESS. Keyboard fisik PASS berdasarkan ketukan pengguna, status IME sistem, pengukuran DOM dan screenshot. Rotasi sensor fisik tidak diklaim dari tes viewport portrait/landscape.

Artifact: src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk. Paket internal id.notacopy.app.goal04qa, debug signing dan debuggable untuk QA, bukan distribusi produksi. NativeWindowsQA diperbarui juga. Detail audit: SMART_INPUT_UX_AUDIT.md; bukti docs/testing/smart-ux/. Data produksi tidak digunakan; tidak mengunduh model atau memulai Goal05.
## APK workflow v2 final - 26 Desember 2026
ARM64 release QA berhasil dibangun dan dipasang melalui install-r pada Redmi Note9 Android12, package id.notacopy.app.goal04qa. Ukuran13.307.009byte (sebelumnya13.303.041; +3.968byte/0,030%), tanpa model suara. Salinan stabil: src-tauri/target/lifecycle-qa/notacopy-workflow-v2-arm64-qa.apk. Keluaran Gradle: src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk. Hash dan isi: testing/workflow-v2/apk-size-final.json.

Native UI/SQLite PASS untuk navigasi, form riwayat/konteks, draft, pembayaran, master bersama, snapshot, kalkulator handoff, lifecycle K01-K05, restart dan Simpan & Cetak tanpa nota ganda (request diintersepsi, bukan klaim cetak fisik). Seluruh data bisnis QA identik sebelum/sesudah update. Keyboard fisik final dikonfirmasi pengguna dan diobservasi IME=true dengan kolom/tindakan terlihat. Screenshot aktual tanpa emulasi: testing/workflow-v2/android-native-actual.png dan android-keyboard-device.png. Viewport landscape diuji, rotasi sensor fisik v2 belum diuji ulang. Detail: WORKFLOW_V2.md.

### Pembaruan ringkasan chat
APK terbaru src-tauri/target/lifecycle-qa/notacopy-chat-history-arm64-qa.apk berukuran13.307.265byte (+256byte), ARM64 release QA tanpa model. Sudah dipasang melalui install-r. Ringkasan pilihan layanan selalu terlihat per baris dan ikon Kalkulator sudah diperbarui. Pemeriksaan native read-only memastikan input50lembar pengguna tetap sama, tidak dibuat ulang/dihapus, nominal12.500 sesuai snapshot, serta transaksi/katalog/settings/sesi utuh. Screenshot testing/smart-form-history/android-current-history.png; detail/hash delivery-manifest.json pada folder yang sama. Tidak mengulang klaim keyboard fisik/cetak pada pembaruan UI ini.

### Pembaruan Rekap piutang
APK terkini: src-tauri/target/lifecycle-qa/notacopy-payments-recap-arm64-qa.apk,13.308.545byte, ARM64 release QA. Sudah terpasang dengan data tetap. Rekap memakai satu panel, pencarian dan kebab per kartu. Detail/riwayat/catat/batalkan tersedia sesuai kondisi, lunas/dibatalkan dapat ditemukan melalui Semua nota dan riwayat. Native HP diuji read-only, termasuk konfirmasi pembatalan yang ditutup tanpa commit. Screenshot aktual dan checksum: testing/payments-recap/android-actual-menu.png serta delivery-manifest.json. Transaksi/settings/katalog/sesi sama sebelum dan sesudah pembaruan.


## Pembaruan chat: satu ketukan Kirim
APK QA ARM64: src-tauri/target/lifecycle-qa/notacopy-chat-send-arm64-qa.apk,13.309.057byte (+512byte). Terpasang install-r; workflow native Android melalui CDP PASS. Petunjuk tarif kosong/Rp0 dan urutan pengantar form termasuk paket ini. Bukti dan hash docs/testing/smart-chat-send/. Pengujian IME fisik dicatat terpisah.

Verifikasi fisik akhir Android PASS: pengguna mengonfirmasi Langsung terkirim sekali ketuk. IME teramati terbuka sebelum dan sesudah Kirim, fokus tetap textarea, teks kosong setelah kirim, tepat satu pesan baru. Bukti android-send-verified.json dan android-send-ime.png. Observer pertama melaporkan FAIL karena dua listener mencatat setiap event identik dua kali; raw android-send-ime-result.json dipertahankan. Timestamp pointerdown/click/submit menunjukkan masing-masing satu event unik; skrip observer diperbaiki dengan AbortController agar tidak memasang listener ganda. Ini koreksi harness, bukan mengubah assertion aplikasi.


## Tabel piutang dan modal aplikasi
Paket QA ARM64 terbaru: src-tauri/target/lifecycle-qa/notacopy-table-modals-arm64-qa.apk,13.309.697byte. Terpasang install-r. Rekap tetap kartu pada HP; desktop tabel. Modal aplikasi menggantikan alert/confirm/prompt. Native Android CDP PASS; bukti/hash docs/testing/payment-table-modals/. Dialog file/printer sistem tetap tersedia. Rincian batas pengujian dan selisih katalog saat pembaruan tercatat di TESTING/PROGRESS.


## Workflowv2.1
ARM64 release QA13.323.009byte (+13.312byte) sudah dipasang melalui install-r. Artifact src-tauri/target/lifecycle-qa/notacopy-workflow-v21-arm64-qa.apk. Conversation-first, form opsional, tarif gratis terkonfirmasi dan rentang eksplisit/migration005 termasuk paket ini. Native CDP/SQLite/final build PASS; restart/screenshot fisik mengikuti hasil aktual di TESTING/PROGRESS. Tidak ada model suara.

Native Android v2.1 restart PASS: customService/jumlah/tarif/total dan pertanyaan pending pulih persis. Data transaksi/katalog/settings identik sebelum/sesudah QA. Bukti android-restart-result.json dan android-delivery.json. Screenshot layar aktif dan sentuh/IME fisik baru belum diverifikasi karena layar tidur; jangan memakai screenshot hitam sebagai bukti PASS.
# Patch tarif layanan — 27 Desember 2026

APK QA ARM64 terbaru: `src-tauri/target/lifecycle-qa/notacopy-service-pricing-fix-arm64-qa.apk` (13.323.265 byte, arm64-v8a). Build release dan install-r berhasil pada paket QA terpisah. Tarif satu/dua sisi dan pilihan ukuran editor diperbaiki tanpa schema/migration baru. Katalog, transaksi, dan settings tetap identik baseline setelah pemasangan. Uji editor native Android patch ini belum diverifikasi: sesi chat aktif ditemukan dan dipertahankan. Browser responsif serta native Windows CDP/SQLite lulus. Bukti `docs/testing/service-paper-isolation/`.

# Patch Pengaturan responsif & modal - 27 Desember 2026

Artifact `src-tauri/target/lifecycle-qa/notacopy-settings-responsive-arm64-qa.apk`,13.328.513byte,arm64-v8a, build release QA PASS. Patch mematikan beforeunload pada native sehingga navigasi memakai modal aplikasi existing; layout grosir mengikuti lebar container. Tidak mengubah schema/tarif. Awalnya perangkat tidak terdeteksi; setelah HP disambungkan kembali, versi QA lama diperbarui melalui install-r tanpa uninstall/clear data. Pengujian native CDP PASS: modal Batal/buang, catatan pulih setelah reload WebView, layout grosir399/760 dan checkbox. Katalog/transaksi/settings identik baseline dan sesi QA kosong. Screenshot native dan laporan: docs/testing/settings-responsive-modal/DELIVERY.md. Ketukan/keyboard fisik serta restart proses baru tidak diklaim diuji pada patch ini.

# Tombol ringkas - 27 Desember 2026

APK QA `src-tauri/target/lifecycle-qa/notacopy-compact-buttons-arm64-qa.apk`,13.329.025byte arm64-v8a, berhasil dibangun dan install-r. Native CDP PASS: ukuran tombol Buat Nota header identik baseline, kontrol lain ringkas dengan area sentuh44px, modal navigasi dan integritas data. Screenshot/result di docs/testing/compact-buttons/. Tidak ada perubahan schema/engine/master; ketukan fisik baru tidak diklaim. Baseline sesi kosong sebelum update dan sesudah cleanup uji.



## Android: tombol chat32px dan gap Desain Nota telah dipasang
27 Desember 2026: APK ARM64 QA notacopy-smart-short-buttons-arm64-qa.apk13.329.025byte berhasil release build dan install-r pada id.notacopy.app.goal04qa. Asset final diverifikasi sesuai dist. Native CDP PASS: tombol quick reply31,998px (minimumCSS32), padding3px 10px; Buat Nota header identik baseline; modal Batal/buang berfungsi. Jarak tombol Desain Nota margin-top16px/gap12px terverifikasi pada APK. Katalog/transaksi/settings identik baseline pra-update dan sesi QA kosong. Bukti/screenshot/hash docs/testing/smart-short-android/. Tidak mengklaim ketukan fisik baru; pengujian melalui CDP/SQLite. Tidak ada perubahan source tambahan;206unit/typecheck/lint frontend patch sebelumnya tetap hasil run terdahulu, build frontend kembali dijalankan oleh Tauri. EXE Windows belum dibuild untuk dua patch CSS ini.


## Instalasi Windows dan Android ikon roda gigi - 27 Desember 2026
Permintaan pengguna memasang kedua paket telah selesai. Android latest QA install-r PASS, startup/asset index-DRAHhgpK.js dan ikon Lucide Settings pada navbar terverifikasi melalui CDP; katalog/transaksi/settings/sesi identik baseline. Windows installer NSIS QA dibentuk memakai tauri bundle dari EXE terbaru, kemudian dipasang current-user di C:\Users\Jipau\AppData\Local\Programs\NotaCopy Lifecycle QA\notacopy.exe. Startup/asset/gear PASS, shortcut Start Menu NotaCopy Lifecycle QA.lnk tersedia. Seluruh tabel database id.notacopy.lifecycleqa identik baseline sebelum/sesudah instalasi. Bukti docs/testing/settings-gear/install/. Paket data produksi tidak disentuh. Pengujian startup UI melalui CDP, bukan klaim seluruh workflow atau clean-machine install. Tidak ada perubahan source/aturan/schema.


## Build grosir tabel klasik dan Tanpa batas terakhir - 27 Desember 2026
Persetujuan build pengguna telah dikerjakan: Windows QA no-bundle PASS; Android ARM64 release QA PASS. File latest diperbarui ke source tabel ringkas dengan Tanpa batas hanya baris terakhir, batas atas tetap editable dan workflow eksplisit tetap. NotaCopy-latest-qa.exe 11766784byte; NotaCopy-latest-arm64-qa.apk 13329025byte, keduanya di src-tauri/target/lifecycle-qa/. Asset final index-ClnBwGBE.js; hash/manifest docs/testing/wholesale-classic-table/build-manifest.json. Typecheck/lint,206unit/23file dan frontend build kembali PASS. Proses ini build dan menyiapkan artifact; tidak memasang ulang atau mengklaim uji runtime native baru. Tidak mengubah database/schema/master tarif.


## Penyelesaian tombol hapus & layout Android ringkas
Windows EXE/installer NSIS dan APK ARM64 QA berhasil build serta dipasang ulang tanpa uninstall/clear data. Native CDP Windows/Android PASS: asset final index-DrtnohwM.js, ikon hapus32px muat di sel, tidak terpotong, satu Tanpa batas di baris terakhir, tanpa overflow halaman. Android data katalog/transaksi/settings/sesi identik baseline sebelum pemasangan. Windows katalog berubah dari baseline awal selama proses sehingga perbandingan semua tabel baseline awal FAIL; tidak menimpa perubahan terkini. Pengujian final membandingkan sebelum/sesudah run yang sama dan identik, memakai rentang draft lokal tanpa simpan lalu membuangnya lewat modal bila master belum punya rentang. Jangan mengklaim seluruh tabel Windows identik baseline awal.
Typecheck/lint/build frontend,206unit/23file dan browser terfokus PASS. Screenshot native/result/hash docs/testing/wholesale-delete-compact/. File latest sudah diperbarui; Windows terpasang current-user NotaCopy Lifecycle QA, Android id.notacopy.app.goal04qa. Pengujian native via CDP, bukan sentuh fisik baru. Scope terbatas pada UI, tanpa perubahan engine/schema.
