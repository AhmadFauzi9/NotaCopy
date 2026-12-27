# Stack dan struktur

React, Vite, TypeScript strict, Tailwind v4/plugin Vite, React Router, Lucide. Tombol pola shadcn/ui source-owned dengan CVA/Slot/cn; dialog aksesibel Radix. Konfigurasi components.json tersedia. Oxlint mengikuti template Vite resmi, Vitest menguji domain dan repository. Versi persis ada di pnpm-lock.yaml.

## Goal 03 Windows receipt

Tauri 2/WebView2 membundel frontend Vite untuk desktop; runtime native tetap menggunakan SQLite. PDF offline dibuat dengan pdfmake/font lokal. Print memakai WebView2 `window.print()` dan driver Windows. Executable standalone dibuat dengan `pnpm.cmd exec tauri build --no-bundle`; installer distribusi final tetap Phase 09. Bukti dan batas perangkat ada di `TESTING.md` dan `PRINTING.md`.

Node teruji 24.21.0; pnpm 12.23.0. Referensi: https://vite.dev/guide/ dan https://tailwindcss.com/docs/installation/using-vite.

- src/components: UI umum dan layout.
- src/features: Dashboard dan navigation.
- src/domain: model dan kalkulasi murni.
- src/domain/calculationEngine.ts: engine fotokopi/print/layanan satuan, tier all-units, diskon, validasi, warnings dan snapshot.
- src/features/calculator: UI interaktif kalkulator; state tarif demo lokal halaman.
- src/repositories: interface dan mock, snapshot clone.
- src/state: shared React Context; Zustand belum diperlukan.
- src/platform: receipt PDF dan receipt actions Windows/browser; backup/licensing tetap adapter/fase terpisah.
- src/lib: format dan utility.

UI tidak membaca storage. Browser memakai mock repositories. Tauri Windows memakai Tauri SQL plugin 2.7.0 untuk migration v1/v2 dan custom Rust commands dengan SQLx 0.9 untuk transaksi atomik; transaction, catalog, dan settings adapter dipilih oleh App hanya dalam Tauri. SQLite pool memakai AppConfig `notacopy.db`, foreign keys aktif. Capability hanya `core:default`; perintah DB didaftarkan sebagai custom invoke dan permission SQL execute generik tidak diberikan. CSP production membatasi script ke self dan IPC; `devCsp` menambah host Vite hanya untuk development.

Native invoice number generator membaca prefix dan sequence tersimpan serta mengalokasikan nomor unik dalam transaction yang sama dengan simpan invoice/finalisasi draft. Customer CRUD memakai UUID permanen dan deactivation. Provider menyerialkan save katalog; error native tidak menjadi fallback localStorage.

Toolchain Windows terverifikasi lewat `pnpm tauri info` (PATH Cargo ditambahkan hanya dalam proses check): rustc/cargo 1.101.0 stable x86_64-pc-windows-msvc, VS Community 2026, Windows SDK 10.0.28000.0, WebView2 159.0.4402.78. Build runtime native berhasil. Target Android tidak diuji dan tetap Phase 07. RHF/Zod belum diperlukan. Next.js tetap website pemasaran terpisah.

## Goal 04 - security, backup, Android

Rustup/Cargo berada di `C:\Users\Jipau\.cargo\bin` dan berhasil diverifikasi dengan PATH lokal proses. `cargo fmt --manifest-path src-tauri/Cargo.toml --check`, `cargo check`, serta empat Rust test lulus. `rustup target list --installed` hanya mengembalikan `x86_64-pc-windows-msvc`. Android SDK, JDK, Gradle, Android Studio, dan adb tidak ditemukan. Tidak ada Android target/build yang diklaim.

Native backup belum tersedia. Rancangan yang harus diimplementasikan memakai snapshot SQLite konsisten terhadap WAL, manifest/checksum, validasi database sementara, backup pengaman dan pergantian database atomik. Detail ada pada `BACKUP_RESTORE.md`; audit kontrol aktual ada pada `SECURITY.md`.


# Tool dan persistensi terkini

Playwright adalah dev dependency untuk browser E2E; jalankan `pnpm.cmd run test:e2e`. Edge tersedia pada mesin pengembangan. Native UI WebView2 memakai `scripts/native-workflow.mjs` dan `scripts/native-reopen.mjs` dengan database test terpisah. Browser memakai mock transaction repository dan mock catalog localStorage. Tauri Windows memakai SQLite untuk transaksi/customer/katalog/settings; transaksi atomik dan reopen diuji di Rust dan runtime Tauri.

Unit test memakai Vitest; lint memakai Oxlint. Quality gates terakhir dan batas cakupan ada di `TESTING.md` dan `PROGRESS.md`. Schema SQLite migration v1-v3 dan adapter runtime Windows berjalan; Android dan backup native tetap fase berikutnya.

## Phase 04/05 Windows

- `@tauri-apps/plugin-dialog` untuk open/save/message dialogs. Capability hanya mengizinkan open, save dan message; tidak menambah permission filesystem generik.
- Command Rust terarah membaca logo yang dipilih (image ≤2 MiB), memvalidasi lalu menulis PDF ke path yang diberikan native save dialog, mengecek PDF marker, serta membuka file hasil melalui Explorer. SQL database tetap SQLite AppConfig.
- `src/domain/receiptDocument.ts` membangun satu data document dari `Transaction` snapshot dan `AppSettings`; `ReceiptView` menangani preview/print CSS; `receiptPdf.ts` menghasilkan PDF teks secara offline dengan pdfmake dan Roboto yang dibundel.
- Bundle Tauri diaktifkan untuk NSIS. `tauri.internal.conf.json` memakai app ID uji; production app ID tidak diubah. Package script `tauri:build:internal` membuat installer unsigned untuk pengujian.
- Plugin dialog JS/Rust memakai versi minor yang sejalan. Build target Windows tetap memerlukan Rust MSVC, VS C++ dan WebView2. Tidak menambah backend atau layanan cloud.



## Goal 04 — backup, security, dan Android

Windows backup/restore native diimplementasikan lewat `src-tauri/src/backup.rs`, command Tauri, `src/features/settings/BackupPage.tsx`, dan scheduler aplikasi. Backup database mengambil snapshot konsisten dengan SQLite `VACUUM INTO`, menyimpan manifest SHA-256, memvalidasi integrity/schema sebelum restore, membuat backup pengaman, lalu memulihkan tabel dalam transaksi. Pengaturan jadwal berada dalam SQLite; backup otomatis hanya berjalan saat aplikasi aktif. Lihat `BACKUP_RESTORE.md` untuk alur dan batasnya.

Rust tests untuk snapshot WAL, manifest/checksum/schema, retensi, restore data banyak tabel, dan rollback: 10/10 PASS. Cargo check/fmt juga PASS. Pengujian native UI untuk dialog backup dan restore belum dapat dilakukan karena WebView2 QA gagal start (`0x800700AA`).

Android belum dapat dibangun di host saat ini: Android Studio, SDK/NDK, JDK, Gradle, adb, environment SDK, dan Rust Android targets belum tersedia. Tidak ada APK yang diklaim. Setup dan acceptance checklist ada di `ANDROID.md`. Jangan memasang toolchain atau mengubah environment sistem secara otomatis.

Validasi Goal 04 terakhir: TypeScript typecheck/lint, build produksi, 47 unit test, browser workflow E2E, settings E2E, Cargo check/fmt, dan 10 Rust test lulus. Build frontend menyisakan peringatan chunk PDF/font besar. Tauri QA UI backup/restore belum terverifikasi karena WebView2 gagal startup `0x800700AA`. Android APK/runtime belum dibangun karena toolchain Android tidak tersedia pada host.

### Android entry point dan filesystem

Rust `run` ditandai mobile entry point untuk Tauri. Uji desktop fmt/check sesudah perubahan lulus; belum ada validasi target Android. Tauri Android dialog menggunakan content URI dan tidak mendukung folder picker. Aksi NotaCopy yang memakai Rust `std::fs` path desktop belum compatible SAF. Scaffold Android belum terbentuk karena `tauri android init --ci --skip-targets-install` berhenti pada pemeriksaan Java/JBR yang hilang. Periksa `ANDROID.md` sebelum menyatakan Android siap.

### Runtime scope Tauri untuk file pilihan

`tauri-plugin-fs` ditambahkan sebagai dependency dan plugin internal agar Rust dapat memeriksa scope path yang diberikan dialog Tauri. Capability frontend tetap tidak memberi permission `fs:allow-*`. Command PDF/logo/restore/backup yang menerima path menolak path di luar scope dialog. Scheduler hanya memakai folder cadangan yang sudah tersimpan setelah pemilihan pengguna. Cargo fmt/check/test memvalidasi code desktop; UI dialog belum terverifikasi secara native.

Cargo fmt/check dan 10 Rust test lulus setelah penambahan validasi path melalui Tauri file scope. Runtime behavior saat dialog memberi scope belum diuji melalui UI Tauri, jadi tetap NOT VERIFIED.

### Adapter dokumen Android

`src-tauri/src/android_files.rs` menjadi adapter platform untuk URI `content://` melalui `tauri-plugin-fs`. Arsip cadangan portabel dibuat/diekstrak oleh helper domain backup yang sama-sama dipakai untuk validasi; tidak menambah database atau backend baru. Adaptor source tersedia, sedangkan Android target build dan runtime masih menunggu JDK, Android SDK/NDK, Gradle, adb, serta target Rust Android.
## Rancangan modular Smart Input

Pisahkan secara konseptual Chat UI, Voice Input, Speech-to-Text Adapter, Input Normalizer, Intent Parser, Dynamic Form, Business Rules Adapter, Calculation Engine dan Transaction Engine. Parser/normalizer berupa inti lokal yang tidak bergantung React/Tauri; aturan NotaCopy dan katalog di adapter. Reuse `src/domain/calculationEngine.ts`, model, application provider dan repository saat ini; Transaction Engine bukan engine pengganti. Prioritaskan parser aturan offline. Whisper.cpp multilingual adalah kandidat evaluasi Tiny/Base beserta kuantisasi, belum keputusan dependency/teknologi. Paket suara opsional. Pembaruan ini hanya dokumentasi, tanpa dependency atau database baru. Detail di SMART_INPUT.md.
### Goal 04 — toolchain tersedia, verifikasi APK berjalan

Hambatan toolchain sebelumnya sudah teratasi: Studio/JBR, Command-line Tools 24, Platform Tools 37.0.3, SDK Platform 36 dan 37.0, Build Tools 36/37, NDK 27.2.12479018, CMake 3.22.1 dan Rust target ARM64/ARMv7 terpasang. HP fisik berstatus ADB device (Android 12/API 31, ARM64). Tidak ada emulator/system image. Cargo ARM64 PASS; APK belum dinyatakan berhasil. Konfigurasi debug memakai id.notacopy.app.goal04qa, label NotaCopy QA (resValues diaktifkan), dan allowBackup=false. Environment pengguna dikonfigurasi sesuai persetujuan baru; larangan pemasangan otomatis pada catatan lama telah digantikan persetujuan tersebut. Goal 04 dilanjutkan; status BLOCKED karena toolchain pada bagian lama tidak lagi mencerminkan kondisi sekarang. Pengujian aplikasi/SQLite/SAF pada HP tetap harus dibuktikan setelah APK tersedia.
### Optimasi ukuran APK — baseline dan konfigurasi

Permintaan pengguna: release ARM64 maksimal 50 MB, sasaran 15–25 MB jika stabil, tanpa menghapus fitur. Audit ZIP debug menunjukkan 352.114.473 byte (335,80 MiB), satu ABI arm64-v8a, native libnotacopy_lib.so 172.057.968 byte, DEX terkompresi 6.105.338 byte, resource terkompresi 1.677.589 byte. Selisih file APK dengan jumlah payload ZIP aktif 172.244.262 byte dicatat sebagai area archive non-payload (header/alignment/signature/data yang tidak dirujuk central directory); tidak seluruhnya diasumsikan symbol. DWARF native terukur 136.509.671 byte. Frontend/PDF/font tertanam dalam binary Tauri; bundle JS PDF 1.322.040 byte dan font 830.014 byte diperlukan untuk PDF offline dan tetap dipertahankan. Tidak ada model STT/AI dibundel.

Konfigurasi release Rust: opt-level=s, lto=thin, codegen-units=1, strip=symbols, debug=0; tidak mengubah panic strategy atau engine. AGP 9.5 memakai optimization.enable=true untuk code/resource optimization. Keep rule JavascriptInterface menjaga adapter print. Build release --target aarch64 --split-per-abi sedang berjalan, ukuran hasil belum diklaim. NOTACOPY_ANDROID_QA=1 hanya untuk build internal: ID .goal04qa, debug signing dan debuggable untuk pengujian; produksi tidak memperoleh flag QA otomatis. Baseline SQLite sebelum update disimpan di docs/testing/android/before-release-update.json. Typecheck/lint dan 52 unit test PASS.

Pengguna mengonfirmasi preview print Android terlihat dan dialog berhasil dibatalkan. Bukti pembatalan ini berasal dari pengujian manual pengguna pada APK debug sebelumnya, bukan bukti APK release teroptimasi atau printer fisik.
### APK size optimization — hasil release ARM64

Laporan lengkap dan rincian archive: [APK_SIZE_OPTIMIZATION.md](APK_SIZE_OPTIMIZATION.md). Baseline debug 352.114.473 byte (335,80 MiB) menjadi release ARM64 QA 13.006.781 byte (12,40 MiB), turun 96,31%. Sasaran <=50 MB tercapai tanpa menghapus fitur/model; model STT/AI memang tidak dibundel. Native 172.057.968 → 10.368.792 byte; DEX compressed 6.105.338 → 1.452.660; resource compressed 1.677.589 → 1.025.100. Laporan JSON before/after dan script apk-size-report.ps1 dapat diulang. Area archive non-payload dibedakan dari debug symbols; tidak mengklaim semua selisih berasal dari symbols.

Artifact: src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk. SHA-256 E5EDBC98EC22E3AF868386911A924726661EAAA81D4FAD6654C687196B88F418. Hanya ABI arm64-v8a; ARMv7 belum dibuild/diuji. QA memakai ID .goal04qa, debug signing dan debuggable hanya untuk inspeksi internal; native Rust/Gradle tetap release optimized dengan R8/resource optimizer. Bukan distribusi komersial/signing produksi.

Update adb install -r pada HP fisik PASS tanpa uninstall. Native SQLite data persis sama dengan baseline sebelum update (transactions, settings, catalog, customers); Dashboard 4.107/1.000/3.107 tetap benar. PDF disimpan lewat SAF di HP dan divalidasi dari file aktual: nominal, tarif snapshot dan tidak adanya metadata internal PASS. Backup manual SAF dan restore setelah marker perubahan profil PASS: data keuangan/settings/catalog/customer dipulihkan persis dan valid safety backup ada. Evidence release-restore-result.json, before/after-release-update.json, release-AQA-00000001.pdf. Typecheck/lint/52 Vitest, build frontend, Cargo fmt/check/11 Rust tests, PDF browser tujuh ukuran PASS. Uji logo picker release dan cetak ulang release masih berjalan; jangan dianggap lulus dari hasil debug sebelumnya.

Keputusan teknis: profile Rust s + thin LTO + codegen-units=1 + strip=symbols + debug=0; tidak mengubah panic strategy atau aturan bisnis. AGP >=9.3 optimization.enable mengaktifkan code/resource optimization. Keep JavascriptInterface mempertahankan bridge cetak. PDF/font tetap tersedia offline dan tidak dihapus demi ukuran. Optimasi ukuran tidak menandai seluruh Goal 04 selesai; pending lifecycle/keyboard/printer fisik dan Windows manual tetap release gate. Smart Input tetap rancangan; tidak memasuki goal/fase berikutnya.
### Native grosir terverifikasi; Android share sheet fallback

APK dengan perbaikan sakelar grosir dipasang ulang pada HP QA tanpa uninstall. UI/katalog SQLite membuktikan off/on bertahan setelah reload. Pengujian 7 halaman x 3 rangkap bolak-balik menghasilkan Rp3.900 (tarif QA 250/350), dan batas 99/100/499/500 dengan harga QA 250/225/200 menghasilkan 24.750/22.500/112.275/100.000. Semua transaksi historis dibandingkan sebelum/sesudah perubahan tarif dan identik. Evidence release-wholesale-calculator.png dan release-wholesale-boundaries.json. Kontrol switch native diuji dengan Space; percobaan Enter yang tidak mengaktifkan kontrol tidak dianggap bukti bug penyimpanan.

WebView HP menyediakan CSS :has tetapi navigator.share/canShare tidak ada. Ditambahkan fallback native ACTION_SEND melalui bridge Android yang hanya menerima origin tauri.localhost. PDF disimpan ke cache shared-receipts, FileProvider hanya mengekspos subfolder cache tersebut dan memberi grant baca URI sementara melalui chooser. Tidak ada pengiriman otomatis atau klaim terkirim. Tauri/frontend stack dan business rules tetap sama. Typecheck/lint PASS; build release baru dan test sedang berjalan, runtime chooser belum diklaim. Tidak mengubah schema atau database pengguna.
### Modul tampilan dan Font Awesome lokal
Tailwind tetap versi proyek yang ada; pola Disclosure/MetricCard/Lisensi menggunakan @apply dari Tailwind melalui ui-patterns.css. Font teks UI Segoe UI/Arial/sans-serif tetap, line-height1.5. Ikon tambahan Font Awesome Free Solid6.4.0 dari aset lokal Radister disimpan public/vendor/fontawesome/fa-solid-900.woff2 (150124byte), lisensi dan atribusi disertakan. Tidak ada CDN, layanan berbayar atau dependency package baru. Lucide tetap dipakai komponen stabil; renderer dokumen tidak menggunakan font ikon.
## Goal SI - modul tanpa dependency baru
features/smart-input berisi domain/types, normalizer, parser, adapter, entitlements, komponen Chat/DynamicForm/VoiceInput dan kontrak STT. calculationEngine tidak diduplikasi; helper kalkulasi item editor dipusatkan di domain/invoiceCalculation.ts. State/model/sesi/repository/SQLite4 tetap.

Recorder memakai MediaRecorder/getUserMedia bawaan WebView, CSP media-src self/blob dan Android RECORD_AUDIO/MODIFY_AUDIO_SETTINGS. Tidak memakai browser SpeechRecognition atau layanan cloud. Source/model STT tidak diunduh; whisper.cpp hanya kandidat yang belum dipilih. APK utama tidak memuat model. BuildWindows/Android dijalankan berurutan karena Tauri generate_context membundel dist; jangan menjalankan dua beforeBuild yang menulis dist bersamaan.
### Smart Input — optimalisasi UI dan data bersama
APK ARM64 QA terbaru dibangun ulang dan diupdate tanpa uninstall. Final13.303.041byte (sekitar13,30MB), SHA-25692CDB472153F691FE8A8AB2D48B35A273E68FEE2BBA27CFD0267DD36135E5D4E. Dibanding baseline13.302.017byte, bertambah1.024byte (+0,0077%). Model suara tidak disertakan. Packaging incremental sempat membengkak23.973.633byte karena padding/nonpayload; cache generated packageArm64Release dan output APK dibersihkan dengan guard path, lalu packaging ulang menghasilkan payload sama tanpa pembengkakan. Tidak ada fitur/dependency yang dihapus untuk menurunkan ukuran.

Smart Chat Android kini satu area chat/form, composer tetap di bawah, satu total/rekap lipat, Undo tanpa spam, dan Voice Note disembunyikan. Form hanya meminta parameter yang kurang; override independen tetap tersedia. Pengujian native UI/SQLite melalui CDP, perubahan tarif melalui UI master, perbandingan manual/chat, draft/DP/preview/final-save, restart dan data historis tercatat pada TESTING/PROGRESS. Keyboard fisik PASS berdasarkan ketukan pengguna, status IME sistem, pengukuran DOM dan screenshot. Rotasi sensor fisik tidak diklaim dari tes viewport portrait/landscape.

Artifact: src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk. Paket internal id.notacopy.app.goal04qa, debug signing dan debuggable untuk QA, bukan distribusi produksi. NativeWindowsQA diperbarui juga. Detail audit: SMART_INPUT_UX_AUDIT.md; bukti docs/testing/smart-ux/. Data produksi tidak digunakan; tidak mengunduh model atau memulai Goal05.
## Workflow v2 dan batas sinkronisasi
Stack/dependency tetap. Tambahan hanya modul TypeScript lokal (alias, konteks, validasi metadata sesi dan kartu form) yang memakai engine/katalog/repository lama. JSON editor/draft existing menyimpan konteks tanpa perubahan schema. Tidak ada API/cloud/SDK OAuth, dependency STT, model suara atau backend baru.

Drive Backup Pro masih rencana terpisah. Sinkronisasi Drive berbasis perubahan memerlukan riset kelayakan di masa depan; dilarang memakai overwrite SQLite untuk sinkronisasi. Tidak menjanjikan layanan gratis atau kapasitas/kuota tertentu sebelum evaluasi kebijakan saat implementasi.


Workflowv2.1 tetap memakai stack/dependency yang sama. Penambahan hanya modul pengisi slot TypeScript, validasi kesiapan bersama, metadata JSON item dan migration005 rentang eksplisit yang disetujui. Backup schema5 tetap mendukung upgrade staging v3/v4. Tidak ada API/cloud/model suara baru.
