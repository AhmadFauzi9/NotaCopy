# NotaCopy QA 0.1.4 — satu pintu pembayaran dan keamanan transaksi

Tanggal implementasi: 29 Desember 2026. Dokumen ini mengikuti spesifikasi terbaru pemilik produk, menggantikan keputusan lama yang bertentangan pada `QA_0_1_4.md`. Versi ini belum dinyatakan diterima pengguna.

## Hasil QA sebelumnya yang dipertahankan

- Uji 08 Windows offline/retry: **PASS pengguna**.
- Uji 12 Android/Windows untuk transaksi, draft/DRF, pembayaran, backup manual, restore merge dan tidak ada transaksi hilang/ganda: **PASS pengguna**, sesuai cakupan laporan.
- Empat skenario konkurensi SQLite/repository/Native Backup Engine: **PASS otomatis pada host Windows x64**. Runtime aplikasi terpasang dan Google nyata tidak dibuktikan oleh harness tersebut.
- Error 403 akun kedua telah teratasi setelah pengguna menambahkan Test User. OAuth tetap External/Testing. Ini bukan bukti bug account picker dan tidak mengubah konfigurasi Cloud.
- Uji 11 lengkap—pergantian akun, persetujuan jadwal ulang dan isolasi jurnal—tetap **NOT VERIFIED** sampai hasil manual lengkap tersedia.
- Baseline 51 Rust/349 Vitest adalah hasil terdahulu. Source sudah memiliki pekerjaan sesudah baseline tersebut; angka hasil terbaru dilaporkan terpisah.

## Implementasi

### Pembayaran hanya melalui Pembayaran & Piutang

Tab existing pada Transaksi tetap digunakan, tanpa menu sidebar baru. Empat ringkasan dan pencarian pelanggan/nomor nota tetap. Tombol **Lihat tagihan** membuka daftar nota pelanggan, termasuk akses riwayat nota lunas melalui pilihan **Semua nota dan riwayat**.

Satu dialog pembayaran menyediakan identitas, Total/Sudah dibayar/Sisa, Lunasi/Sebagian, nominal, tanggal/metode existing, sisa setelah pembayaran, Batal dan Simpan pembayaran. Lunasi mengisi sisa otomatis. Nominal positif, integer, tidak melebihi sisa; submit berulang ditahan dan ID operasi yang sama tidak menghasilkan pembayaran kedua.

Repository menerima perintah `addPayment`/`cancelPayment`, bukan penimpaan seluruh nota dari dialog. Native memuat data terbaru, memakai mutex transaksi existing dan validasi ulang di transaksi SQLite. Jika data berubah bersamaan, pembayaran lama tidak dapat hilang/ditimpa; operasi gagal dengan pesan untuk memuat ulang. Penyimpanan atomik tetap memakai repository existing.

Edit Nota final hanya menyimpan perubahan isi yang diizinkan dan mempertahankan pembayaran historis. Nota lunas/batal/di Tempat Sampah ditolak saat membuka editor dan pada repository. DP boleh diedit jika total baru minimal pembayaran aktif. Pembayaran pertama pada nota baru dan finalisasi draft tetap tersedia.

Daftar Transaksi, Detail dan Pesanan tidak menyediakan tombol Bayar. Riwayat dari Detail hanya baca; tombol pembatalan pembayaran tidak tersedia di sana. Hak cetak/PDF/detail/duplikat tetap tersedia sesuai kondisi.

### Pembatalan dan Tempat Sampah

Pembatalan pembayaran hanya di Pembayaran & Piutang: alasan pilihan wajib, penjelasan wajib untuk Alasan lainnya, metadata waktu/alasan/catatan dan riwayat disimpan. Pembayaran asli tetap terlihat sebagai Dibatalkan. Status pengerjaan tidak berubah dan tindakan ini bukan refund uang nyata. Data lama tanpa alasan ditampilkan sebagai alasan tidak tercatat, bukan dibuatkan alasan palsu.

Pembatalan nota wajib alasan, ditolak bila ada pembayaran aktif, tidak dapat diaktifkan kembali. Dropdown Dibatalkan pada Pesanan memanggil dialog/validasi yang sama. Model existing memakai satu `status` pesanan dengan nilai Dibatalkan yang juga menonaktifkan nota finansial; tidak dibuat model/status baru. Status pengerjaan lain tetap independen dari pembayaran.

Pindahkan ke Tempat Sampah: draft boleh dengan alasan opsional; final wajib alasan dan tanpa pembayaran aktif. Final tidak boleh dihapus permanen. Purge hanya draft di Tempat Sampah tanpa riwayat pembayaran. Restore mempertahankan identitas, tanggal, snapshot, pembayaran, history dan status batal. Tidak ada pengosongan massal atau penghapusan berdasarkan umur.

### Restore merge dan kompatibilitas

Tidak ada migrasi atau schema baru. `payments.cancellation_reason`/`cancelled_at` existing dipakai, catatan tambahan dan metadata nota berada dalam aggregate JSON `app_settings` existing yang ikut backup. Tidak mengganti SQLite, calculation engine, master katalog/tarif, identity production, scheduler atau format backup.

Penanda `purged_draft:<ID>` dalam `app_settings` disimpan atomik saat purge draft. Merge hanya mengecualikan draft yang mempunyai bukti purge; aggregate lokal tetap menang. Tombstone ikut backup dan fingerprint bisnis. Tombstone dari backup tidak boleh menghapus aggregate lokal yang sudah ada. Restore berulang diuji idempotent. Draft yang dihapus oleh versi lama tanpa bukti persisten tidak dapat dibedakan dari record yang memang hilang; aplikasi tidak mengarang bukti penghapusan historis.

### Kolom Sisa

Pada source yang diterima di awal pekerjaan ini, mapping sudah menggunakan `debt(t)`—total dikurangi pembayaran aktif—dan fixture Rp151.200 lunas menghasilkan Rp0. **Penyebab historis screenshot salah belum dapat dibuktikan dari source/data yang tersedia; tidak diklaim telah ditemukan bug aritmetika.** Tidak dibuat rumus pengganti atau menyembunyikan nominal lunas. Ditambahkan regresi repository/UI/receipt/ringkasan/laporan serta pemeriksaan kolom desktop dan nominal mobile. Nota batal menampilkan tanda — pada Sisa arsip, bukan tagihan aktif.

Tabel desktop dipertahankan; kartu responsive Android/tablet tetap, tanpa redesign Beranda. Aturan CSS percobaan kartu semua ukuran dibatasi ke viewport sempit. Pencarian, filter, pin dan duplikat tetap memakai komponen existing.

### Laporan

Rasio Pelunasan Transaksi memakai kelompok nota aktif berdasarkan tanggal nota periode terpilih: pembayaran aktif terkini + sisa kelompok nota. Penerimaan kas periode tetap berdasarkan tanggal pembayaran, termasuk pembayaran dari nota bulan lain. Nilai nol menghasilkan rasio nol. CSV kini tersedia pada tombol ekspor existing, dengan baris ringkasan/nota/penerimaan dan definisi tanggal terpisah. Nilai teks CSV dilindungi dari awalan formula spreadsheet.

### OAuth

Mekanisme cancellation native existing dipertahankan: satu lease sesi, timeout tiga menit, pembatalan task/listener, callback lama tidak dapat commit credential, credential akun sebelumnya tidak dihapus oleh cancel. Prompt account chooser Windows dan AccountPicker Android serta isolasi akun scheduler tetap. Label tombol sekarang **Batal**. Pesan access_denied menyebut kemungkinan penyebab tanpa menyatakan Test User pasti penyebabnya. Tidak mengubah client ID, scope, Cloud project atau publishing status.

## Pengujian aktual

| Jenis | Hasil |
| --- | --- |
| Vitest | PASS 393 tes / 53 file |
| Rust host Windows x64 dengan fitur Drive QA Windows | PASS 67; SKIPPED 1 Credential Manager |
| Empat tes konkurensi native shared engine | PASS otomatis, termasuk dalam suite Rust |
| Typecheck/lint/build frontend | PASS; warning ukuran chunk existing |
| Browser UI repository mock actual | PASS 320/399/768/1440: tabel desktop/kartu mobile, Sisa lunas nol, bayar sebagian/lunasi/cancel, double submit, read-only Detail, edit final tanpa pembayaran baru, route lock, cancellation Pesanan, trash/restore |
| Browser OAuth adapter terisolasi | PASS Windows/Android pada 399/768/1440: cancel/reconnect/callback lama/penolakan/timeout/satu sesi |
| OAuth Google nyata, update paket, printer fisik, runtime Android/Windows terpasang | NOT VERIFIED pada revisi ini |

Tes lama yang mengharapkan pembayaran tambahan dari Edit atau purge final diperbarui mengikuti keputusan terbaru; bukan diabaikan. Tes restore schema/backup lama, rollback, registry nomor, DRF, snapshot, scheduler dan konkurensi tetap dijalankan.

## File utama

- `src/domain/transactionPolicy.ts`, `transactionLifecycle.ts`, `transactionEditing.ts`, `financialReport.ts` dan tes.
- Repository mock/SQLite, `TransactionRepository.ts`, provider/context untuk operasi pembayaran khusus.
- `PaymentsPage.tsx`, `PaymentGroupDialog.tsx`, `InvoiceBuilder.tsx`, `InvoiceList.tsx`, `InvoiceActionMenu.tsx`, `CancelTransactionDialog.tsx`, `TransactionLifecycleButton.tsx`, `OrdersPage.tsx`, `ReportsPage.tsx`.
- `src-tauri/src/transaction_policy.rs`, `transaction_policy_tests.rs`, `lib.rs`, `transaction_trash.rs`, `restore_merge.sql`, `business_fingerprint.rs`.
- `src/platform/reportExport.ts`, `src/styles/qa014.css`, label pembatalan pada `NativeDriveBackupPanel.tsx`.
- Skrip browser `qa014-business-web-smoke.mjs`, `qa014-business-oauth-smoke.mjs` dan fixture.

## Delivery

Windows x64 QA tetap 0.1.4, identifier `id.notacopy.driveqa`. Android ARM64 tetap versionName 0.1.4, package `id.notacopy.app.goal04qa`, **versionCode 1005** karena source/paket QA 0.1.4/code1004 sudah tersedia sebelumnya. Sertifikat QA existing dipertahankan; tidak uninstall/reset. Peningkatan code ini melampaui perkiraan1004 pada prompt dan diperlukan agar paket revisi dapat menggantikan paket sebelumnya.

**PASS build kedua paket dan verifikasi artifact.** Folder: src-tauri/target/qa-delivery/qa-0.1.4-single-door-2026-12-29/.

- Windows x64: NotaCopy-Drive-QA-0.1.4-Windows-x64-setup.exe, 4.800.313 byte, SHA-256 8D5E69B90FF3910594FDB13EC75ABA81808ED134CC826C0E4AF94FD85BA3DF8C.
- Android ARM64/code1005: NotaCopy-Drive-QA-0.1.4-Android-arm64-code1005.apk, 29.257.154 byte, SHA-256 4504616FA54B669C0F97281390B4A362DA5AF8D5AB314FE584FB54E8152C1E97.
- Identitas/package/sertifikat QA lama, alignment16KB, JNI Drive/TLS, pemeriksaan nama file privat dan aset frontend tertanam index-LGuDXLKd.js PASS.
- Windows belum ditandatangani Authenticode seperti paket QA sebelumnya. Build Android memerlukan eksekusi NDK di luar sandbox; tidak memasang software atau aplikasi.
- Percobaan packaging dengan path aset absolut ditolak saat verifikasi karena terbaca URL; dikoreksi menjadi path relatif. Paket percobaan tersebut tidak diserahkan.
- Frontend dibekukan pada snapshot source pada waktu yang tercatat di manifest. Perubahan kosmetik workspace lain sesudah freeze tidak dimasukkan diam-diam; daftar perbedaannya ada di diagnostics/workspace-after-freeze.json.

Manifest menyertakan versi, hash, sumber beku, hasil otomatis dan batas uji. Checklist: `UJI_NOTACOPY_QA_0_1_4.md`. Penerimaan native tetap menunggu pengguna. Tidak melanjutkan background scheduler, WorkManager, refund, licensing, AI atau sync.

`MASTER_CONTEXT.md` tidak ditemukan pada daftar file repository saat pemeriksaan; pedoman `AGENTS.md`, `Master_Prompt.md` dan dokumentasi aktual dalam `docs/` digunakan. Tidak membuat pengganti konteks yang mengubah keputusan produk.
