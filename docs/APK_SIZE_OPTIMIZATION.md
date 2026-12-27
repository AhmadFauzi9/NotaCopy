# Audit ukuran APK Android — 26 Desember 2026

## Hasil ukuran

Satuan MB pada tabel menggunakan 1.000.000 byte. APK debug awal 352.114.473 byte = 352,11 MB atau 335,80 MiB. APK release ARM64 QA 13.006.781 byte = 13,01 MB atau 12,40 MiB. Pengurangan 96,31%. Target awal <=50 MB tercapai dan hasil lebih kecil dari sasaran 15–25 MB, tanpa membuang fitur.

| Komponen | Debug sebelum (byte tersimpan ZIP) | Release ARM64 sesudah (byte tersimpan ZIP) |
| --- | ---: | ---: |
| Native Rust + SQLite + frontend tertanam | 172.057.968 | 10.368.792 |
| DEX seluruh kelas Android/plugin | 6.105.338 | 1.452.660 |
| Resource Android | 1.677.589 | 1.025.100 |
| Assets ZIP tersendiri | 1.368 | 1.368 |
| Payload lain | 27.948 | 27.851 |
| Area archive selain payload aktif | 172.244.262 | 131.010 |
| **APK total** | **352.114.473** | **13.006.781** |

Metode: System.IO.Compression.ZipArchive membaca seluruh central directory, ukuran terkompresi dan ukuran asli setiap entry; LLVM readelf dari NDK memeriksa ELF. Laporan mesin: `testing/android/apk-size-before.json` dan `apk-size-after.json`. Script reproduksi: `scripts/apk-size-report.ps1`.

Area archive non-payload dihitung sebagai ukuran APK dikurangi jumlah CompressedLength entry aktif. Nilai ini mencakup header, alignment, signing block, dan kemungkinan data lama yang tidak dirujuk central directory. Audit tidak mengklaim seluruh area itu debug symbol atau membuktikan asal setiap byte. Release baru meniadakan selisih besar tersebut. DWARF di native debug sendiri terukur **136.509.671 byte**; simbol/debug dan kode tanpa optimasi merupakan penyebab utama ukuran native.

## Audit komponen

- APK awal adalah debug, bukan release. Hanya satu ABI `arm64-v8a`; multi-ABI bukan penyebab ukuran awal. Debug config mempertahankan symbols JNI dan Rust dev menambahkan DWARF.
- Native `libnotacopy_lib.so` mendominasi. SQLite dan frontend Tauri tertanam di library yang sama, sehingga angka `assets/` tidak mewakili keseluruhan frontend.
- DEX sebelum shrinking 15.226.440 byte asli; sesudah 3.071.480 byte asli. Kelas tidak terpakai disusutkan oleh R8; mapping/usage tersedia di `src-tauri/gen/android/app/build/outputs/mapping/arm64Release/`.
- Frontend production: JS aplikasi 502.239 byte, CSS 73.902 byte, pdfmake 1.322.040 byte, font PDF 830.014 byte sebelum kompresi embedding. PDF/font memakai lazy import yang sudah tersedia. Keduanya dipertahankan untuk PDF offline dan karakter yang didukung. Tidak melakukan subset font atau mengganti generator PDF yang berisiko mengubah hasil.
- Tidak ada model Whisper/STT/AI, GGUF/ONNX/TFLite di archive. Smart Voice tetap rancangan paket model opsional.
- Tidak ada dependency bisnis dihapus secara spekulatif. Resource/kelas yang tidak dipakai dibuang oleh optimizer. Aset source yang tidak diimpor sudah tidak masuk bundel Vite; menghapus file source tersebut tidak mengurangi APK ini.

## Konfigurasi

Rust `[profile.release]`: opt-level `s`, LTO `thin`, codegen-units `1`, strip `symbols`, debug `0`. `s` dipilih untuk ukuran dengan vectorization tetap tersedia; `z` dan fat LTO belum dibenchmark sehingga tidak diklaim lebih baik. Strategi panic, business rules, database dan schema tetap sama. Profil release juga berlaku pada build Windows berikutnya, sehingga verifikasi Windows release tetap bagian release gate, bukan diasumsikan selesai dari Android.

AGP 9.5.2 menggunakan `optimization { enable = true }`, DSL resmi untuk optimasi kode dan resource pada AGP >=9.3. Tidak menonaktifkan R8 agar build terlihat berhasil. Keep rule hanya mempertahankan method bertanda `@JavascriptInterface` untuk bridge cetak; aturan bawaan/plugin Tauri tetap diterapkan. Peringatan deprecation template Gradle tetap dicatat.

Perintah internal (environment JAVA_HOME/ANDROID_HOME/NDK_HOME sesuai instalasi):

```powershell
$env:NOTACOPY_ANDROID_QA = '1'
pnpm.cmd tauri android build --apk --target aarch64 --split-per-abi --ci
```

Ini benar-benar Rust/Gradle **release optimized**, bukan debug binary yang sekadar diganti nama. Flag QA mengaktifkan ID `id.notacopy.app.goal04qa`, signing debug internal dan debuggable untuk observasi CDP; bukan distribusi komersial final. Tanpa flag QA, konfigurasi produksi tidak mendapat suffix/signing QA. Tidak membuat production signing key. ABI APK yang dibuktikan: **ARM64 saja**. Target Rust ARMv7 terpasang tetapi APK ARMv7 belum dibangun/diuji; x86/emulator tidak dibundel.

Artifact:

`src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk`

Signature APK diverifikasi dengan apksigner (v2, satu signer). Skrip android-qa-install.ps1 memeriksa ID QA sebelum instalasi. Pembaruan `adb install -r` berhasil tanpa uninstall, sehingga data lama dipertahankan. Checksum aktual disimpan pada apk-size-after.json.

## Pengujian

| Area | Status | Bukti dan batas |
| --- | --- | --- |
| Typecheck, lint, frontend build | PASS | Build sebelum Rust release lulus; warning chunk PDF/font tetap ada. |
| Unit domain/repository | PASS | 52/52 Vitest; termasuk engine/override dan validasi yang ada. |
| Cargo fmt/check/test | PASS | 11/11 test database sementara; rollback, checksum/schema dan snapshot. |
| APK release ARM64 | PASS | Build selesai, ABI/ID/size/signature diverifikasi. |
| Update pada HP Android 12 ARM64 | PASS | adb install -r Success; paket QA tetap terpisah produksi. |
| SQLite, transaksi, DP/piutang, snapshot, katalog/settings | PASS | Deep equality terhadap baseline sebelum update; data QA identik. |
| PDF offline melalui native picker | PASS | Pengguna menyimpan AQA-00000001.pdf; file dari HP dibaca pdfjs, tarif 777/888, total 4.107, DP 1.000, sisa 3.107 dan tanpa metadata override. |
| Backup/restore SAF release | PASS | Ekspor arsip, ubah profil QA, restore melalui dialog; data dibandingkan ke baseline dan valid safety backup ditemukan. |
| PDF tujuh ukuran browser | PASS | Ekspor dan Chromium print; A6 50 item tujuh halaman. Bukan bukti semua driver Android. |
| Logo/image picker release | PASS | Pengguna memilih fixture PNG lewat picker; decode/preview/save UI dan logo SQLite setelah force-stop/reopen terverifikasi. |
| Print dialog release setelah R8 | PASS | Cetak ulang UI membuka PrintSpooler; screenshot release-print-dialog.png menunjukkan logo, tarif dan nominal. Ukuran driver default A4 dan printer fisik belum diverifikasi menyeluruh. |
| Printer fisik, semua lifecycle/keyboard/tombol kembali | NOT VERIFIED | Tetap checklist Goal 04; belum dinyatakan selesai oleh optimasi ukuran. |

Data QA/pemilihan dialog dilakukan pada HP fisik; tidak menghapus data pengguna. Assertion, engine, workflow dan snapshot tidak dilemahkan untuk mencapai target ukuran.

## Referensi teknis

- [Cargo profiles](https://doc.rust-lang.org/cargo/reference/profiles.html)
- [Android R8 dan resource optimization](https://developer.android.com/topic/performance/app-optimization/enable-app-optimization)

Optimasi ukuran tidak menutup seluruh Definition of Done Goal 04. Roadmap utama dilanjutkan dari pending verification yang tercatat pada PROGRESS.md; Smart Input tetap goal rancangan tersendiri dan Phase 08 belum dimulai.


### Artifact Android terbaru — share sheet dan packaging bersih
Build release ARM64 selesai dan update QA melalui adb install -r PASS. Setelah membersihkan hanya cache/output packaging release, ukuran APK kembali 13.006.873 byte (13,01 MB); area archive non-payload 129.329 byte, native 10.368.920 byte. SHA-256: F34F67F0089B2B612F95E91B66E90F19C8A2B81602151F13276A45BDBE9F7356. Lokasi tetap src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk. JSON apk-size-current.json menjadi ukuran/checksum terkini; angka sebelumnya adalah riwayat audit. Ini membuktikan perlunya packaging bersih sebelum penyerahan, tanpa mengubah payload/fitur. Share sheet native telah diuji pada artifact kode yang sama; pembatalan dan navigasi Kembali dikonfirmasi pengguna, snapshot keuangan tetap utuh. Goal 04 belum dinyatakan selesai; pending Windows manual, lifecycle/keyboard menyeluruh dan kualitas ukuran/layout cetak tetap dicatat.
