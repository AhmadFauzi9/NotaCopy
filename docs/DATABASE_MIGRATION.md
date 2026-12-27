# Migrasi database — rencana Phase 03

Status: migration v1 (`001_initial.sql`), v2 (`002_business_profile_logo.sql`), dan v3 (`003_receipt_custom_dimensions.sql`) terdaftar pada Tauri SQL plugin untuk `sqlite:notacopy.db`. Migration memakai ALTER TABLE tanpa drop/recreate. V2 menambah `business_profile.logo_data_url`; v3 menambah ukuran receipt custom dengan default 210×330 mm. Tidak ada migrasi data mock/localStorage.

## Kontrak migrasi

1. Buka SQLite dari adapter platform lokal Tauri yang sudah disetujui; tidak membuat server web atau endpoint HTTP.
2. Plugin SQL menangani migration database. SQLx pool yang dipakai adapter mengaktifkan `foreign_keys(true)` pada setiap koneksi.
3. Jalankan migrasi versi berikutnya berurutan dalam transaksi transaction dari migration plugin Tauri; satu migrasi gagal harus rollback seluruh DDL/DML versinya.
4. Setiap migrasi mempunyai nomor monoton, metadata migration sesuai plugin. Jangan mengubah migrasi lama yang sudah rilis; buat migrasi baru.
5. Biarkan migration plugin mencatat versi hanya setelah migrasi berhasil. Startup harus menolak versi DB lebih tinggi dari versi aplikasi dengan pesan pemulihan yang jelas, bukan menghapus DB.
6. Validasi foreign key dan integritas setelah migrasi. Error harus dicatat tanpa memasukkan data sensitif ke log.

## Perubahan skema

Migrasi awal membuat tabel pada `DATABASE_SCHEMA.md`, indeks, unique keys dan check constraints. Migration tambahan menyimpan logo usaha. Migration fresh database dan startup Windows telah diverifikasi. Android belum diuji. Tidak ada migrasi dari localStorage mock; katalog awal Tauri tidak mengambil data demo browser.

## Cadangan dan pemulihan

Backup dan restore berada pada fase backup lokal yang dijadwalkan terpisah. Rencana migrasi tidak menyalin file DB mentah ketika transaksi sedang berjalan; mekanisme konsisten harus menggunakan dukungan backup SQLite/adapter. Restore memerlukan konfirmasi, validasi versi dan integritas sebelum mengganti database aktif, serta cara kembali ke file sebelum restore. Belum diimplementasikan dan belum ada klaim aman/teruji.

## Uji yang wajib sebelum rilis

- Migrasi fresh database v1/v2/v3 telah dijalankan oleh plugin ketika runtime native pertama kali membuka AppConfig. Tes Rust v3 memeriksa data template lama tetap utuh dan kolom baru memakai nilai default.
- Upgrade antarversi, kegagalan DDL di tengah migrasi, versi DB lebih baru, file rusak, disk penuh, dan pemulihan belum diuji.
- Migrasi gagal di tengah langkah, rollback, dan retry.
- DB lebih baru dari aplikasi, file rusak, disk penuh, izin ditolak, dan foreign key rusak.
- Atomicitas simpan item/pembayaran/histori dan rollback diuji pada adapter SQLx.
- Alur UI native pengelolaan customer, pengaturan, template, invoice, DP/pelunasan, piutang, laporan dan dashboard telah diuji dengan database terpisah serta proses close/reopen. Pembatalan pembayaran diuji pada frontend/repository dan constraint rollback di test SQLx; native klik pembatalan belum diuji.
- Snapshot tidak berubah saat master diubah/nonaktif.
- Uji adapter target Windows/Tauri dan strategi Android terpisah.
- Uji backup/restore baru pada fase yang menyetujuinya.


### Migration4 additive dan restore v3/v4

Metadata default NULL mempertahankan baris lama. Uji pada salinan QA v3 ke v4 menjaga8transaksi dan seluruh payload;6nomor final masuk registry. Runtime Android juga mempertahankan transaksi, pengaturan, katalog, pelanggan dan sesi sesudah migrasi.

Manifest4 menerima sumber3/4 yang valid. Sumber3 diverifikasi lalu dimigrasikan pada salinan sementara; file asal tidak berubah. Registry, invoice_request dan sequence tertinggi digabung atomik. Konflik identitas nomor/metadata menolak restore dan melakukan rollback. Riwayat SQLx target tetap dikelola aplikasi. Bukti: TESTING.md dan testing/transaction-lifecycle.


## Workflowv2.1 - migration005 disetujui
Migration005 menambah price_tiers.maximum_quantity nullable dan explicit_range default0, plus trigger penolakan overlap insert/update. explicit_range0 mempertahankan konfigurasi legacy;1 menggunakan batas maksimum eksplisit. Kolom dan data lama tidak dihapus. JSON katalog menyimpan maximumQuantity saat konfigurasi eksplisit; ketiadaan field tetap legacy. Snapshot baru opsional tierMaximumQuantity/freePriceConfirmation dan JSON editor opsional customService untuk item unit sekali-pakai. Tidak menambah tabel chat/transaksi.

Backup format tetap1, schemaVersion5. Pemulihan v3/v4 membuat salinan staging, menerapkan migration yang kurang, menulis manifest staging, lalu restore atomik yang sudah ada. Berkas sumber tidak diubah. SQL integration menguji legacy preservation/overlap/rollback; Rust menguji backupv3/v4 dan registry nota.
