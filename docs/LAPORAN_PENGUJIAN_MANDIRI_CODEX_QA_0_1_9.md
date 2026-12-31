<!-- android-third-success -->
> **Pembaruan Android:** uji jadwal alami code1013 sesudah restart dan aktivasi Mulai otomatis oleh pemilik sekarang **PASS_SCHEDULER_RUNTIME**. File Drive, checksum, manifest dan SQLite diverifikasi; data tetap utuh dan jadwal nonaktif kembali. Hasil BLOCKED di bawah adalah riwayat kondisi sebelumnya. Lihat [hasil Android sesudah restart](HASIL_SCHEDULER_ANDROID_SETELAH_RESTART_QA_0_1_9.md).

<!-- scheduler-closed-followup -->
# Pembaruan pengujian scheduler tertutup

Windows r4 dan r6 sekarang **PASS_SCHEDULER_RUNTIME** pada skenario jadwal alami yang diuji. Android code1013 **BLOCKED**: Ditunggu 25.4 menit lewat target dengan NotaCopy tertutup normal. Izin background membuat koneksi terpenuhi, tetapi OS terus menahan job karena thermal throttling status3. Tidak ada eksekusi/upload background yang berhasil dibuktikan.

Lihat [laporan scheduler lanjutan](LAPORAN_UJI_SCHEDULER_TERTUTUP_QA_0_1_9.md) untuk bukti dan paket r6. Semua hasil di bawah merupakan laporan sebelum tindak lanjut scheduler;pernyataan Windows masih terhambat OAuth telah digantikan hasil baru.

---

# Pengujian mandiri NotaCopy QA 0.1.9

Tanggal: 31 Desember 2026. Hasil aktual Windows dan Android fisik. Laporan ini menggantikan laporan berjalan sebelumnya; salinan historis tetap berada di diagnostics.

## Kesimpulan

Dua masalah P1 ditemukan dan diperbaiki: fitur Drive tidak ikut dikompilasi pada paket r3, serta restore snapshot internal Android terhalang pemeriksaan izin file. Windows koreksi r4 dan Android koreksi r5/code1013 sudah dipasang pada lingkungan QA dan diuji. Tidak ada P0 atau P1 yang diketahui masih terbuka pada cakupan yang diuji; ini bukan jaminan seluruh fungsi native lulus.

Login akun Google non-penguji yang semula terkena 403 berhasil setelah proyek resmi diubah menjadi External/In production. Pengguna memilih akun pada HP dan mengonfirmasi keberhasilan; pemeriksaan native membuktikan binding akun berubah, tetap connected, serta riwayat akun baru tidak berisi file backup uji akun lama. Tidak menambahkan akun B ke Test users.

Scheduler Google saat aplikasi tertutup **belum terbukti berhasil pada kedua platform**. Windows masih terhambat OAuth profil QA. Android sudah benar-benar ditunggu sekitar 47 menit setelah target alami saat aplikasi ditutup normal; OS memblokir konektivitas background. Tidak ada klaim PASS_SCHEDULER_RUNTIME. Semua jadwal percobaan telah dinonaktifkan dan konfigurasi Android semula dipulihkan.

## Lingkungan dan perlindungan

- Windows 10 build19045 x64, akun standar khusus NotaCopyQA019 dengan Known Folders/AppData terpisah. Instalasi di C:/Users/Public/NotaCopy-QA019-20261231/installed. Transaksi percobaan tidak memakai database usaha akun utama.
- Android fisik M2003J15SC/Android12/ARM64. Pengguna secara eksplisit menyatakan HP khusus QA dan menyetujui code1012, code1013, transaksi percobaan serta upload ke akun Google QA.
- ADB, WebView CDP, SQLite inspection, Android SDK, PowerShell, Task Scheduler dan printer virtual tersedia. Emulator ARM64 tidak tersedia. Dialog sistem Windows tidak dapat diotomatisasi karena alat Computer Use dibatasi/tidak tersambung. Input sistem Android ditolak MIUI dengan INJECT_EVENTS; keamanan perangkat tidak diubah.
- Original 25 nota Android, pelanggan existing, pengaturan dan katalog tetap identik setelah pengujian. Data kini 30 nota dan 26 record pembayaran, termasuk data QA tambahan. Sembilan file cadangan internal tersedia; file lama tidak dihapus.
- Akun Google akhir adalah akun B yang dipilih pengguna. Jadwal weekly Sabtu07:00 tetap nonaktif/backgroundfalse/registeredfalse. Satu file backup Google QA dibuat pada akun A; file lama tidak dihapus.
- Worker dan aplikasi Windows QA sudah ditutup normal. Profil dan data QA tetap disimpan. Tidak uninstall/reset, tidak mengganti identitas/signing, tidak melakukan migrasi schema.

## Paket dan checksum

| Paket yang benar-benar diuji | SHA256 |
|---|---|
| Windows r3 final asli | C4817AE941103FE3C46A8CCE98FD61175014259298FC50FDE1F893164E333734 |
| Android r3/code1011 asli | AA9C8CB83CAC50D55BA9C20B48FDB04AEB559D9306866A50BE00BEBE53344547 |
| Windows koreksi r4 installer | C84E6ED2DCC6303EB266037C6BA5B3B37596F964B34DA09A426A371635E5CC46 |
| Android koreksi r4/code1012 | CBA61F88C1C6EF57D3EF900638B7A7B61E728FF9A33281C88D294CF045C01E15 |
| Android koreksi r5/code1013, terpasang sekarang | DA6032597C7D3318CB65027CF91E7654D63361161BF6C822332DE58EA14797CE |

Artefak terpisah berada di src-tauri/target/qa-delivery. Manifest dan SHA256SUMS r4/r5 tersedia per folder; r3 tidak ditimpa. Android tetap id.notacopy.app.goal04qa dengan signer QA SHA1 D2:2F:29:F0:40:B5:72:EC:AD:95:51:83:36:5E:81:A6:F1:25:31:8A. Pemeriksaan ARM64, signature, ZIP/ELF16KB, JNI, TLS, Worker/constructor dan aset frontend lulus.

Paket perbaikan memakai frontend r3 beku index-Cyxm1DsZ.js/index-BZ6b4ssB.css. Perubahan UI/CSS lain yang berlangsung di working copy dipertahankan dan tidak dimasukkan diam-diam ke paket native koreksi. Tidak ada CSS produk yang diubah oleh perbaikan QA ini.

## Pengujian otomatis dan regresi

- Pemeriksaan akhir working copy: typecheck, lint, **501 Vitest/67 file**, frontend build semuanya exit0. Log *-final-verified.log dan final-source-checks.json. Peringatan ukuran chunk build existing tetap ada.
- Rust setelah fix restore: **78 lulus/1 diabaikan**. Tes Credential Manager yang diabaikan sudah dijalankan terpisah sebelumnya dan lulus, memakai entri dummy acak yang kemudian dihapus; 79 tes unik dijalankan. Log rust-managed-restore-regression.log dan windows-credential-isolated.log.
- Kotlin JVM:3 lulus berdasarkan log snapshot r3 yang source Kotlin-nya tidak berubah. Ini bukan bukti WorkManager alami.
- Tes konfigurasi fitur QA lulus; Android harus memakai flag CLI eksplisit dan pemeriksaan fingerprint. Konfigurasi produksi tidak diberi fitur QA.
- Diagnostik host SQLite terisolasi:50nota/30pembayaran/20status/20reopen/10snapshot/5salinan restore lulus. Jangan menyamakannya dengan native UI atau upload background nyata.

## N01–N08: hasil berdasarkan cakupan

| ID | Windows terpasang | Android fisik |
|---|---|---|
| N01 instalasi/update | Fresh0.1.8→r3→r4 tanpa uninstall;5nota/config/logo/katalog/pelanggan/preferensi printer identik | Code1011→1012→1013 tanpa uninstall;data/config/cadangan tetap |
| N02 katalog instalasi awal | NOT VERIFIED untuk fresh0.1.9;tes host/browser katalog9layanan sudah ada | NOT VERIFIED untuk fresh0.1.9;HP dipakai update existing, tidak direset |
| N03 pembayaran | UI sebagian/pelunasan/batal,empatakses,guard,duplikat ID,koreksi lulus | UI sebagian/pelunasan/batal serta native guard/duplikat/koreksi lulus;status pengerjaan tidak berubah |
| N04 Pesanan | Lima tab/defaultProses,legacyMenunggu,progress/manual,pin/search lulus | LegacyMenunggu→Selesai→Diambil→Dalamproses dan pin melalui native command lulus; bukan seluruh ketukan UI sistem |
| N05 visual/interaksi | 24 screenshot aplikasi terpasang:Pesanan/Piutang/Backup×320/399/768/1440×terang/gelap;tidak overflow horizontal;ketuk kartu membuka detail | Interaksi WebView UI nyata dan viewport399 tanpa overflow diperiksa;keyboard/rotasi/BackOS/fontscale belum lengkap |
| N06 Piutang | Tiga nota QA melalui UI:jumlah3→2→1→0,sisa150rb→100rb→25rb→0;aksi Tagihan→Bayar | Alur sama melalui UI HP lulus;identitas nota benar;25nota lama tetap |
| N07 cetak/PDF | BLOCKED dialog OS;printer virtual ada;belum bukti cetak/PDF native | BLOCKED dialog OS/share;tidak diklaim lulus |
| N08 backup/restore | BLOCKED UI dialog file;grant tidak dilewati | Satu snapshot lokal internal dibuat;5restore internal code1013 lulus;Drive upload/download/restore nyata lulus;SAF eksternal SKIPPED karena dialog dibatalkan |

Windows:50nota/30pembayaran/20status melalui native command dan **20 siklus tutup-buka GUI normal** lulus. Tiap restart mempertahankan55nota/36record pembayaran serta konfigurasi pada tahap tersebut; tiga nota skenario Budi ditambahkan kemudian. Pengukuran resource hanya parentprocess, bukan bukti bebas kebocoran seluruh WebView.

Android restore internal5siklus mempertahankan30nota/26payments dan menambah safety backup sesuai aturan existing. Path luar,manifest hilang,symlink ditolak tanpa mengubah transaksi. Inspeksi akhir salinan DB+WAL code1013 yang hash sumbernya stabil:integrity_checkok/FK0,30nota/26payments;arsip Google yang diunduh juga diverifikasi checksum/manifest/SQLite dengan29nota/26payments pada waktu pengambilan. Bukti akhir:android-code1013-sqlite-inspection.json. Tidak mengklaim byte database akhir identik dengan tahap sebelum penambahan data QA.

Bukti utama: windows-native-functional-resume.json, windows-native-additional.json, windows-native-restart-cycles.json, windows-budi-sequence.json, windows-native-visual*.json, android-native-functional-resume.json, android-native-workflow.json, android-managed-restore-code1013.json, android-google-restore-verified.json, android-cloud-archive-inspection.json, android-final-code1013.json. Semua relatif terhadap direktori diagnostics.

## S01–S08: scheduler dan akun

| ID | Hasil aktual |
|---|---|
| S01 aktivasi/registrasi | Validasi/simpan konfigurasi native diuji. Android satu periodic+satulake/wake aktif terverifikasi WorkManagerDB; bukan dua periodic duplikat. Alur persetujuan UI lengkap belum dibuktikan ulang. |
| S02 Windows Task Scheduler | Satu task diagnostik OS dipicu alami dan dibersihkan, tanpa Google. Runner koreksi20kali saat jadwalnonaktif exit0/receiptdisabled. Backup Google alami Windows BLOCKED OAuthQA; bukan PASS runtime. |
| S03 Android WorkManager | Target09:25WIB,aplikasi ditutup normal/disingkirkanrecentoleh pengguna. Sampai47.19menit lewat target:prosesabsen,stoppedfalse,workerENQUEUED/runattempt0,receiptabsen,OSUIDREJECT_ALL/CONNECTIVITYunsatisfied. BLOCKED. Tidak ada forcedjob. |
| S04 restart/jadwal terlewat/zona waktu | Host regression ada;runtime restart OS/timezone belum dibuktikan. Tidak mengubah zona waktu perangkat pengguna. |
| S05 offline/retry | Kondisi jaringan background ditolak teramati;belum membuktikan recovery/retry upload alami. BLOCKED runtime. |
| S06 perubahan/nonaktif | Konfigurasi harian/mingguan/validasi/nonaktif diuji;konfigurasi asli dipulihkan/registeredfalse. Seluruh race cancellation runtime belum dibuktikan. |
| S07 akun/izin | Penolakan akun B non-penguji403 direproduksi;A tetap aman saat gagal. Setelah publikasi resmi,loginB lulus pada code1013,binding berubah,riwayat0 dan fileujiA tidak muncul. Revocation/reauth runtime belum diuji. |
| S08 fault/concurrency | Host locking/journal/merge/snapshot dan native duplikat pembayaran/restore diperiksa. Kill proses tepat setelah upload,konkurensi upload nyata,restore vs scheduler dan recovery jurnal runtime belum lengkap. |

Sumber:android-natural-runtime-result.json,android-workmanager-registration.json,natural-task-result.json,fixed-headless-20.json,android-public-google-login-verified.json. Receipt nonaktif setelah aplikasi dibuka untuk cleanup bukan bukti eksekusi background sukses.

## Login umum, website dan Branding

Homepage https://ahmadfauzi9.github.io/notacopy-info/ dan privasi https://ahmadfauzi9.github.io/notacopy-info/privacy.html sudah HTTP200. Repositori publik AhmadFauzi9/notacopy-info hanya berisi halaman informasi,style,README dan berkas verifikasi Google;source aplikasi tidak dipush. Email dukungan existing dipublikasikan sesuai persetujuan pengguna.

Branding Google tersimpan dengan nama NotaCopy,URL nyata dan authorizeddomain. Audience External/Inproduction;scope yang dideklarasikan hanya drive.file/non-sensitive. Search Console mengonfirmasi kepemilikan URLprefix menggunakan berkas HTML resmi. Google meminta menunggu24jam sebelum verifikasi Branding diulang. **Verifikasi Branding belum selesai**, walaupun login akun non-penguji telah berhasil. Bukti cloud-audience-published.txt,cloud-scopes-published.txt,cloud-branding-issues.txt,google-site-ownership.txt/png dan github-site-publication.json.

## Bug dan perubahan source

1. P1 fitur Drive r3: konfigurasi QA Windows/Android dan build helper explicitfeature/fingerprint. Asli r3 tetap FAIL historis;paket koreksi terpisah.
2. P1 restore internal: backup.rs/lib.rs hanya jalur Android memverifikasi snapshot milik aplikasi sebelum izin grant eksternal;empat tes Rust ditambahkan. Schema/merge/keuangan tidak berubah.
3. 403 akun non-penguji: konfigurasi Audience proyek Google diperbaiki secara resmi;tidak menonaktifkan keamanan SDK atau menambah testuser sebagai jalan pintas.

File produk terkait QA:src-tauri/tauri.driveqa.conf.json,src-tauri/tauri.android-driveqa.conf.json,src-tauri/src/backup.rs,src-tauri/src/lib.rs. File pendukung:scripts/build-android-driveqa.ps1,scripts/qa-feature-config.test.mjs,scripts/qa019-*,src/domain/qa019IndependentSoak.test.ts,dokumentasi QA dan docs/oauth-public-draft. Perubahan komponen/tampilan lain di gitstatus adalah pekerjaan lain yang dipertahankan, bukan klaim perbaikan QA ini. Tidak merombak scheduler.

## Rekap status dan batas kesiapan

Rekap berikut berisi **74 sub-skenario QA mandiri**,status terbaru per ID logis Q2/Q3;baris CSV historis tidak dihapus. Bukan jumlah seluruh assertion atau seluruh baris historis CSV.

| Status | Jumlah |
|---|---:|
| PASS_AUTO | 19 |
| FAIL | 3 |
| PASS_NATIVE_WINDOWS | 13 |
| PASS_PERANGKAT_ANDROID | 18 |
| NOT VERIFIED | 2 |
| BLOCKED | 17 |
| SKIPPED | 2 |

Tiga FAIL adalah rekam reproduksi bug paket lama (Windowsr3,Androidr3,restorecode1012),semuanya mempunyai retest paket koreksi yang lulus. BLOCKED/NOTVERIFIED tetap harus dibaca sesuai cakupannya;belum ada PASS_SCHEDULER_RUNTIME. Bukti hitung:independent-latest-scenarios.json.

Siap untuk peninjauan hasil perbaikan dan penggunaan QA terbatas. **Belum cukup bukti untuk menjamin backup background produksi end-to-end pada Windows maupun Android**,cetak/share/PDFnative,freshinstall0.1.9,kebijakan izin dicabut,dan fault runtime menyeluruh. Tidak perlu meminta pemilik mengulang skenario yang sudah dibuktikan pada paket/lingkungan yang sama. Panduan lanjutan ada di PANDUAN_LANJUTAN_QA_MANDIRI_0_1_9.md.
