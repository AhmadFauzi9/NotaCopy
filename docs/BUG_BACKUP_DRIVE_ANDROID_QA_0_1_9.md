# Google Drive tidak muncul di Android QA 0.1.9

## Temuan 31 Desember 2026

Status: **P1 pada paket r3/code1011; konfigurasi source diperbaiki, APK perbaikan belum dibuat dan belum diuji pada Android.**

Pengguna melaporkan halaman Cadangan data hanya menampilkan backup lokal. Screenshot memperlihatkan bagian koneksi Google Drive tidak muncul.

Penelusuran source:

- `BackupPage.tsx` menampilkan panel Android hanya ketika `nativeDriveBackup.available()` mengembalikan `available: true`.
- `native_drive.rs` mensyaratkan fitur kompilasi `drive-android-qa` dan identitas paket QA yang benar.
- Fingerprint kompilasi Android r3 yang tersimpan menunjukkan fitur `[]`. Karena itu panel disembunyikan meskipun komponen dan plugin ada di paket.

Perbaikan mencakup konfigurasi QA dan jalur build: `tauri.android-driveqa.conf.json` menyertakan `build.features: ["drive-android-qa"]`. Verifikasi build berikutnya menunjukkan konfigurasi saja belum meneruskan fitur ke jalur Android/Gradle. Karena itu `scripts/build-android-driveqa.ps1` menggunakan CLI `--features drive-android-qa` secara eksplisit dan menolak hasil jika fingerprint kompilasi terbaru tidak memuat fitur tersebut. Tidak mengubah CSS, layout, database, akun, atau aturan backup. Konfigurasi Windows diperbaiki terpisah untuk masalah fitur kompilasi yang sama.

## Bukti dan batas verifikasi

- `src-tauri/target/qa019-independent/build-features-before.json`: fingerprint paket sebelum koreksi.
- `node scripts/qa-feature-config.test.mjs`: PASS, memastikan fitur QA Android/Windows ada, perintah build Android menyebut fitur eksplisit dan memiliki pemeriksaan fingerprint, serta konfigurasi produksi tetap. Tes statis ini bukan pengganti pemeriksaan hasil kompilasi atau runtime.
- Laporan pengguna mendukung gejala hilangnya panel; belum ada pemeriksaan perangkat melalui ADB untuk laporan ini.
- Tes konfigurasi bukan bukti bahwa login, upload, atau WorkManager berjalan di Android.
- APK r3/code1011 asli tidak ditimpa. Perbaikan konfigurasi tidak mengubah APK yang sudah terpasang.

## Verifikasi paket perbaikan berikutnya

1. Laporkan versionCode baru sebelum build; jangan memakai kembali atau menimpa artefak code1011.
2. Pastikan build menggabungkan konfigurasi identitas QA dan konfigurasi fitur Android yang diperbaiki.
3. Verifikasi fitur pada fingerprint kompilasi, hash APK, identitas paket, ABI ARM64, dan sertifikat signing QA existing.
4. Pada perangkat QA, lakukan pembaruan tanpa uninstall. Periksa panel Google Drive muncul serta backup lokal dan data lama tetap tersedia.
5. Dengan akun Google QA, uji autentikasi, backup, riwayat, dan jadwal alami WorkManager secara terpisah.

## Konfirmasi langsung pada Android fisik

Pada 31 Desember 2026 pukul 08.43 WIB, perangkat M2003J15SC/Android 12/ARM64 terhubung melalui ADB. Paket terpasang terverifikasi versi 0.1.9/code1011. Salinan APK terpasang memiliki SHA256 `AA9C8CB83CAC50D55BA9C20B48FDB04AEB559D9306866A50BE00BEBE53344547`, sama dengan APK final r3.

Pemanggilan baca-saja `native_drive` dengan `action: available` melalui WebView aplikasi native mengembalikan `{"available":false,"platform":"Android"}`. Ini mereproduksi kegagalan pada perangkat fisik, bukan browser development. Bukti: `src-tauri/target/qa019-independent/android-drive-readonly.json`. Status panel Drive pada paket asli: **FAIL**. Tidak mengubah akun, jadwal, transaksi, atau data aplikasi; belum memasang pembaruan.

## Hasil perbaikan perangkat

Pengguna mengonfirmasi HP khusus QA dan menyetujui code1012 serta transaksi percobaan. Baseline 25 nota dan konfigurasi disimpan sebelum pembaruan. Kandidat awal yang masih berfitur kosong tidak dipasang. Build dengan fitur CLI eksplisit diverifikasi dan dipasang tanpa uninstall. Native Drive menjadi tersedia; 25 nota, pelanggan, katalog dan pengaturan lama tetap identik.

SHA256 APK code1012: `CBA61F88C1C6EF57D3EF900638B7A7B61E728FF9A33281C88D294CF045C01E15`. Satu upload Google Drive QA nyata, download dengan verifikasi checksum, dan restore merge memakai tiket terverifikasi berhasil pada perangkat. Ini membuktikan fungsi foreground, bukan scheduler saat aplikasi tertutup.

WorkManager terdaftar tanpa duplikasi, tetapi percobaan alami melewati target 09.25 WIB selama sekitar 47 menit tidak berjalan. Proses aplikasi tidak hidup dan bukan force stop; OS melaporkan kebijakan jaringan UID `REJECT_ALL` serta syarat CONNECTIVITY belum terpenuhi. Status **BLOCKED**, bukan PASS scheduler. Konfigurasi awal nonaktif sudah dipulihkan.

Pengujian menemukan P1 terpisah pada restore snapshot internal, kemudian diperbaiki pada code1013 dengan persetujuan pengguna. Code1013 sekarang terpasang, tetap memakai fitur Drive dan frontend r3; lihat `BUG_RESTORE_INTERNAL_ANDROID_QA_0_1_9.md`. Paket code1011/code1012 asli tetap disimpan.
