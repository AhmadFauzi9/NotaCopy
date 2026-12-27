# Skema SQLite — rancangan Phase 03

Status: migration v1 dan v2 tersedia dan dijalankan oleh Tauri SQL plugin saat runtime Windows membuka `notacopy.db`. V2 menambah `business_profile.logo_data_url`. SQLx memakai tabel transaksi, item snapshot, pembayaran, histori, pelanggan, layanan, tarif, tier, ukuran kertas, profil, template dan app_settings.

## Prinsip

- Seluruh nominal dalam integer Rupiah (`INTEGER`), kuantitas item integer positif, timestamp disimpan sebagai UTC ISO-8601 dan disajikan menurut locale perangkat Indonesia.
- SQLite lokal menjadi sumber data transaksi setelah adapter aplikasi diimplementasikan dan diuji. Tidak ada HTTP backend, server database, IndexedDB, atau localStorage sebagai penyimpanan produksi.
- Master layanan dan harga dapat berubah; `transaction_items` harus menyimpan snapshot mandiri dan tidak menghitung ulang dari master ketika dibaca.
- Pembayaran yang dibatalkan tetap tersimpan dengan penanda dan event riwayat. Nota final dibatalkan sebagai status arsip, bukan dihapus permanen.
- Draft menggunakan tabel transaksi yang sama dengan penanda draft, agar model repository konsisten.
- Aktifkan foreign keys di setiap koneksi dan uji lewat adapter Tauri. Operasi mutasi multi-tabel menggunakan transaksi database.

## Tabel yang direncanakan

- `schema_migrations(version, applied_at, checksum)` — riwayat migrasi.
- `business_profile(id, name, address, whatsapp, logo_data_url, updated_at)` — profil satu toko lokal; kolom logo ditambahkan pada migration v2.
- `customers(id, name, kind, phone, created_at, updated_at)` — pelanggan opsional, `kind` perorangan/sekolah/kantor/instansi.
- `paper_sizes(id, code, label, width_mm, height_mm, is_custom, is_active, is_default, is_favorite, sort_order)`.
- `services(id, code, name, category, unit, is_active, is_favorite, volume_pricing_enabled, sort_order, created_at, updated_at)`.
- `service_prices(id, service_id, paper_size_id nullable, one_side_price, two_side_price nullable, updated_at)` dengan unique pasangan service/ukuran (ukuran null khusus layanan nonkertas).
- `price_tiers(id, service_price_id, minimum_quantity, one_side_price, two_side_price nullable)` dengan unique `(service_price_id, minimum_quantity)` dan check minimum positif/tarif nonnegatif. Tier pertama minimum 1 divalidasi domain sebelum commit.
- `transactions(id, invoice_number, customer_id nullable, customer_name_snapshot nullable, order_status, is_draft, is_pinned, note, due_at nullable, subtotal, discount_kind nullable, discount_value, total, created_at, updated_at, cancelled_at nullable)`.
- `transaction_items(id, transaction_id, service_id nullable, service_code_snapshot, service_name_snapshot, category_snapshot, unit_snapshot, paper_size_id nullable, paper_size_snapshot, quantity, pages nullable, copies nullable, one_side_sheets, two_side_sheets, selected_tier_minimum nullable, automatic_one_side_price_snapshot, automatic_two_side_price_snapshot nullable, actual_one_side_price_snapshot, actual_two_side_price_snapshot nullable, one_side_override_snapshot nullable, two_side_override_snapshot nullable, pricing_rule_snapshot_json, subtotal, discount_kind nullable, discount_value, total, position)`.
- `payments(id, transaction_id, amount, method, paid_at, cancelled_at nullable, cancellation_reason nullable)`; jumlah positif dan `cancelled_at` berarti tidak ikut pembayaran valid.
- `transaction_history(id, transaction_id, occurred_at, event_type, reason nullable, before_json nullable, after_json nullable)`; event operasi create/edit/status/payment/pin/cancel.
- `receipt_settings(id, paper_format, margin_json, header, footer, show_customer, show_note, custom_width_mm, custom_height_mm, updated_at)` dan `app_settings(key, value_json, updated_at)` untuk preferensi lokal nonsecret, termasuk prefix/nomor nota berikutnya. `custom_width_mm` 30–500, `custom_height_mm` 50–2000; default 210×330 mm. Alokasi nomor harus berada dalam transaction bersama unique `invoice_number`.

`app_settings` menyimpan `invoice_prefix`, `invoice_sequence`, preferensi UI dan payload JSON transaksi/katalog. Generator menggunakan sequence monoton yang tidak di-reset saat prefix berubah. ID pelanggan UUID menjadi relasi transaksi; `customer_name_snapshot` dan payload transaksi mempertahankan nama historis. Pelanggan bertransaksi dinonaktifkan, tidak dihapus.

Daftar favorit direpresentasikan oleh `services.is_favorite` dan `paper_sizes.is_favorite`; tabel terpisah belum diperlukan. Kategori masih berupa string layanan karena saat ini belum ada kebutuhan pengelolaan kategori independen.

Migration aktif sampai v3; v3 menambah dimensi nota Custom menggunakan `ALTER TABLE` dan default agar setelan lama tetap terbaca. Receipt settings tidak mengubah snapshot transaksi.

## Indeks dan aturan integritas

Indeks unik `transactions.invoice_number`; indeks `transactions(created_at)`, `(order_status, due_at)`, `(customer_id, created_at)`, `payments(transaction_id, paid_at)`, `transaction_items(transaction_id, position)`, serta indeks pencarian kode/nama layanan dan pelanggan. Jangan memakai penghapusan cascade pada transaksi, item, pembayaran dan histori. Relasi master item dapat null setelah master dinonaktifkan/dihapus secara aman; snapshot tetap cukup untuk tampilkan riwayat.

Semua write transaksi, item, pembayaran awal, dan event histori harus atomik. Repository/domain memvalidasi total snapshot dan diskon sebelum database write; constraints SQLite jadi lapisan tambahan, bukan pengganti validasi domain. Pembatalan pembayaran mengubah tanda batal dan menambah event histori secara atomik.

## Catatan implementasi

Gunakan adapter lokal Tauri 2 tanpa server HTTP. Verifikasi dukungan Windows dan Android pada build target yang benar-benar tersedia. Jangan menganggap driver native berfungsi di browser. Skema ini tidak menetapkan enkripsi, backup, atau migrasi data demo.


### Key sesi editor (tanpa migration baru)
Tabel app_settings yang sudah tersedia memakai key invoice_workspace untuk JSON InvoiceSession version=1. Tidak ada perubahan skema atau schemaVersion. JSON menyimpan raw input editor dan editingId/requestId; bukan sumber nilai keuangan. Command load_invoice_session/save_invoice_session memakai query berparameter, validasi versi/ID/items dan batas 1 MiB/500 item. Nilai null menghapus key. Commit persist_transaction menghapus key yang cocok secara atomik; rollback mempertahankannya. Backup SQLite mencakup key ini sebagai bagian data aplikasi, tanpa mengubah snapshot nota.
### Usulan additive soft delete (belum migration)
Lihat TRANSACTION_DELETE.md: deleted_at/deletion_reason pada transaksi, metadata sama dalam payload JSON, serta registry issued_invoice_numbers untuk menjaga nomor setelah purge. Registry/sequence dan invoice_request harus tetap atomik termasuk backup/restore lama. Belum membuat SQL migration atau mengubah schemaVersion3; menunggu persetujuan eksplisit.
### Schema aktif v4 - metadata hapus dan registry

004_transaction_trash.sql menambah deleted_at/deletion_reason nullable dan indeks pada transactions. issued_invoice_numbers menyimpan invoice_number (PK), transaction_id (UNIQUE), issued_at dan purged_at nullable, tanpa FK yang hilang saat purge. Backfill mencakup final historis termasuk Dibatalkan, bukan draft.

Metadata JSON app_settings transaction:id, tabel dan histori diperbarui atomik. Generic save menolak transaksi terhapus; mutasi khusus memeriksa data terkini. Registry tidak menyimpan nama pelanggan/rincian keuangan. Runtime mendaftarkan migration4 setelah1-3, tanpa drop/recreate database pengguna. Lihat DATABASE_MIGRATION.md dan TRANSACTION_DELETE.md.


## Workflowv2.1 - migration005 disetujui
Migration005 menambah price_tiers.maximum_quantity nullable dan explicit_range default0, plus trigger penolakan overlap insert/update. explicit_range0 mempertahankan konfigurasi legacy;1 menggunakan batas maksimum eksplisit. Kolom dan data lama tidak dihapus. JSON katalog menyimpan maximumQuantity saat konfigurasi eksplisit; ketiadaan field tetap legacy. Snapshot baru opsional tierMaximumQuantity/freePriceConfirmation dan JSON editor opsional customService untuk item unit sekali-pakai. Tidak menambah tabel chat/transaksi.

Backup format tetap1, schemaVersion5. Pemulihan v3/v4 membuat salinan staging, menerapkan migration yang kurang, menulis manifest staging, lalu restore atomik yang sudah ada. Berkas sumber tidak diubah. SQL integration menguji legacy preservation/overlap/rollback; Rust menguji backupv3/v4 dan registry nota.
