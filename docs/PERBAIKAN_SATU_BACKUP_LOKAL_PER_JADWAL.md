# Satu cadangan lokal per jadwal — 31 Desember 2026

## Keputusan pengguna

Setiap jadwal membuat satu cadangan baru. Cadangan jadwal sebelumnya tetap disimpan sesuai retensi yang dipilih. Ini tidak mengubah retensi menjadi satu dan tidak menimpa semua riwayat dengan satu file tetap.

## Audit dan perubahan

Sebelumnya `run_scheduled_backup` sudah membuat satu snapshot pada pemeriksaan yang jatuh tempo. Namun, snapshot selesai dan pencatatan waktu jadwal dilakukan terpisah: jika proses terputus di antaranya, pemeriksaan berikutnya dapat membuat cadangan lain untuk jadwal yang sama. Mutex existing juga hanya melindungi satu proses aplikasi.

Perubahan terbatas pada scheduler **lokal**:

- Kunci berkas OS mencegah dua pemeriksaan lokal berjalan bersamaan. Pengaturan dibaca ulang setelah memperoleh kunci.
- Jurnal kecil menyimpan identitas cadangan yang sedang dikerjakan. Setelah gangguan, pemeriksaan berikutnya melanjutkan identitas tersebut, bukan membuat cadangan selesai kedua.
- Snapshot dan manifest disiapkan dalam folder sementara milik aplikasi, kemudian dipindahkan ke folder riwayat. Gangguan antara pemindahan keduanya dapat dipulihkan.
- Waktu keberhasilan jadwal dan informasi cadangan terakhir disimpan bersama dalam satu transaksi SQLite pada tabel pengaturan existing.
- Cadangan selesai yang gagal verifikasi dipertahankan dan dilaporkan sebagai kesalahan; tidak ditimpa atau digandakan secara diam-diam.
- Bantuan “Cadangan otomatis” menjelaskan satu cadangan per jadwal dan penyimpanan riwayat sesuai retensi.

Jadwal harian/mingguan, pilihan retensi 3/5/7/10/14/30, nilai default, serta perlindungan cadangan manual dan pengaman tetap. Pemeriksaan setelah beberapa interval terlewat membuat satu cadangan susulan, bukan satu cadangan untuk setiap interval yang terlewat.

Format existing tetap: satu entri cadangan berupa snapshot `.sqlite` beserta manifest pendamping. Kunci, jurnal dan folder sementara adalah kontrol internal, bukan entri cadangan tambahan.

## File terdampak

- `src-tauri/src/local_backup_schedule.rs`: deduplikasi lokal dan 10 tes regresi.
- `src-tauri/src/lib.rs`: delegasi command existing ke modul lokal, tetap memakai mutex dan penanganan kesalahan existing.
- `src/features/settings/BackupPage.tsx`: teks bantuan saja; tidak mengubah CSS atau layout.
- Dokumen ini dan `docs/PROGRESS.md`.

Perubahan ikon dari permintaan sebelumnya tetap dipertahankan sebagai pekerjaan terpisah. Tidak ada perubahan pada schema, pembayaran, data pengguna, backup manual, Google Drive, Windows Task Scheduler atau Android WorkManager.

## Hasil aktual

| Pemeriksaan | Hasil |
|---|---|
| Typecheck, lint, frontend build | PASS_AUTO |
| Vitest | PASS_AUTO: 501 tes, 67 file |
| Seluruh Rust `--features drive-windows-qa --lib` | PASS_AUTO: 91 lulus, 1 diabaikan |
| Sepuluh regresi lokal baru | PASS_AUTO; termasuk dalam 91 Rust |
| Bantuan halaman cadangan: 320/399/768/1440, terang/gelap | PASS_BROWSER: 8 kombinasi, teks sesuai, tidak ada overflow horizontal |
| Jadwal alami pada aplikasi Windows/Android terpasang dengan revisi ini | NOT VERIFIED |

Sepuluh regresi baru mencakup harian, mingguan dan jadwal terlewat; pemeriksaan bersamaan melalui dua koneksi database; gangguan setelah publikasi; gangguan antara snapshot dan manifest; snapshot sementara belum lengkap; metadata sudah tersimpan tetapi cleanup terputus; retensi; jadwal nonaktif/kunci sibuk; serta cadangan selesai rusak.

Pengujian menggunakan database dan direktori sementara terisolasi. Simulasi gangguan dilakukan dengan menyiapkan kondisi perantara secara deterministik; bukan bukti penghentian proses pada perangkat nyata. Tes konkurensi memakai dua koneksi dan task dalam proses pengujian, bukan dua aplikasi terpasang yang dijalankan bersamaan.

Bukti lokal:

- `src-tauri/target/local-one-per-schedule/rust-targeted.log`
- `src-tauri/target/local-one-per-schedule/rust-full.log`
- `src-tauri/target/local-one-per-schedule/web-results.json`
- `src-tauri/target/local-one-per-schedule/web-{lebar}-{light|dark}.png`
- `src-tauri/target/qa019-independent/local-backup-one/final-source-checks.json` dan log masing-masing pemeriksaan.

Satu tes Rust diabaikan sesuai konfigurasi existing karena mengakses entri sementara Windows Credential Manager. Tidak diklaim lulus.

## Batas dan langkah tinjauan

Scheduler lokal tetap mengikuti mekanisme runtime existing yang memeriksa saat aplikasi aktif. Varian Windows Drive QA tetap mempertahankan pembatasan local-manual-only existing. Perubahan ini tidak menambahkan scheduler lokal headless atau mengubah scheduler native Google Drive.

Untuk meninjau teks di web: buka Pengaturan → Cadangan data → ikon informasi di samping Cadangan otomatis. Pesan harus menjelaskan satu cadangan per jadwal, riwayat mengikuti retensi, serta cadangan manual/pengaman tidak dihapus otomatis. Browser tidak menjalankan pencadangan SQLite native; karena itu pengujian browser tidak digunakan sebagai bukti jadwal lokal perangkat.

Belum membuat atau memasang EXE/APK baru dan belum push GitHub. Paket r7/code1014 sebelumnya belum memuat perubahan ini. Verifikasi jadwal alami pada paket baru tetap diperlukan setelah build yang disetujui.
