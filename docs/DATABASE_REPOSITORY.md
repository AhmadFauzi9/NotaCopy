# Repository SQLite Phase 03

## Adapter aktif

`App.tsx` memilih mock repository di browser dan `SqliteTransactionRepository` / `SqliteCatalogRepository` / `SqliteSettingsRepository` saat runtime Tauri terdeteksi. Provider melakukan load async, menyimpan error ke UI, dan modul tetap berinteraksi lewat context. Komponen tidak membuka storage langsung.

`SqliteTransactionRepository` memakai invoke commands untuk transaksi dan pelanggan (`load_customers`, `save_customer`, `deactivate_customer`). Pelanggan punya ID UUID tetap; perubahan nama tidak memperbarui snapshot transaksi. Pelanggan yang pernah dipakai hanya dapat dinonaktifkan. Piutang dikelompokkan oleh customer ID; nota anonim ditampilkan terpisah.

Repository transaksi menyimpan payload JSON lossless serta proyeksi relasional. Penomoran nota final dihasilkan dalam SQL transaction yang sama dengan transaksi: membaca prefix dan sequence, mencari collision, memperbarui sequence, lalu menyimpan header, item, pembayaran, histori dan payload. Draft tidak menerima nomor final dan finalisasi draft mengalokasikan nomor. Nomor dibatalkan tetap dipakai; prefix baru melanjutkan sequence tanpa reset. Mutex aplikasi menyerialkan save invoice dan settings; unique constraint invoice tetap menjadi perlindungan database terakhir.

`SqliteCatalogRepository` memakai `load_catalog` dan `save_catalog`. Payload katalog tersimpan di `app_settings`; pada transaksi atomik yang sama tabel `paper_sizes`, `services`, `service_prices`, dan `price_tiers` dibangun ulang dari data katalog. Katalog awal runtime Windows berisi ukuran kertas dasar aktif tetapi tanpa layanan/harga demo. Satuan tarif dan harga grosir tetap bisa diatur pada katalog sebelum digunakan pada nota.

`SqliteSettingsRepository` memuat dan menyimpan profil usaha/logo, preferensi aplikasi/prefix, dan semua setelan Receipt Designer. Perintah Rust menulis ketiga tabel/key tersebut secara atomik. Settings provider menampilkan error jika commit gagal dan tidak menganggap data tersimpan.

Rust menggunakan SQLx `SqlitePool` ke `app_config_dir()/notacopy.db`, dengan foreign keys aktif. Plugin Tauri SQL menjalankan migration v1 dan v2 pada database yang sama; v2 menambahkan data logo. Browser tidak menjalankan command Tauri dan tidak memakai fallback browser saat Tauri command gagal.

## Invarian snapshot

- Calculation Engine tetap menentukan jumlah, total, tier dan harga; adapter menyimpan snapshot tanpa lookup ulang master.
- JSON snapshot transaksi adalah representasi lossless dari domain; kolom item mengekspose tarif otomatis/aktual/override dan harga tier yang digunakan untuk query/integrity.
- Edit master katalog tidak menulis baris transaksi lama.
- Pembayaran batal, histori dan status nota tetap disimpan bersama payload; item transaksi final tidak dihapus.
- Pembatalan draft memeriksa penanda draft di SQLite. Nota final konflik dan tidak dihapus permanen.

## Metadata dan batas fase berikutnya

- Snapshot item kanonik lengkap tersimpan dalam JSON; sebagian kolom metadata kategori/kode pada tabel relasional saat ini kosong karena model `LineItem` tidak mengandung field tersebut. Ini tidak mengubah tampilan/nominal JSON historis.
- Android belum memakai adapter ini; targetnya Phase 07. Installer, print/PDF produksi dan backup filesystem juga tetap berada di fase berikutnya.

## Pengujian

`cargo test` menjalankan uji SQLite SQLx pada file temporer: validasi constraint pembayaran, rollback, snapshot dan alokasi nomor. Runtime Tauri Windows diuji melalui klik UI WebView2 menggunakan database test dengan application identifier terpisah, termasuk customer, katalog, settings/template/logo, draft/final, DP/pelunasan, piutang, dashboard/laporan dan close/reopen. Detail evidence ada di `TESTING.md`.

## Receipt assets dan template

Receipt settings berada di SQLite (`paper_format`, margin, header/footer/visibility, custom width/height). Migration v3 menambah dimensi custom tanpa mengganti tabel. Logo dipersistenkan sebagai data URL pada profil lokal; native file picker dibatasi ke gambar maksimal 2 MiB. Receipt renderer memakai transaction payload dan snapshot tarif, tidak memanggil service repository untuk menghitung nota lama. PDF dan lokasi ekspor bukan data transaksi dan tidak ditulis ke SQLite.


## Workflowv2.1 - migration005 disetujui
Migration005 menambah price_tiers.maximum_quantity nullable dan explicit_range default0, plus trigger penolakan overlap insert/update. explicit_range0 mempertahankan konfigurasi legacy;1 menggunakan batas maksimum eksplisit. Kolom dan data lama tidak dihapus. JSON katalog menyimpan maximumQuantity saat konfigurasi eksplisit; ketiadaan field tetap legacy. Snapshot baru opsional tierMaximumQuantity/freePriceConfirmation dan JSON editor opsional customService untuk item unit sekali-pakai. Tidak menambah tabel chat/transaksi.

Backup format tetap1, schemaVersion5. Pemulihan v3/v4 membuat salinan staging, menerapkan migration yang kurang, menulis manifest staging, lalu restore atomik yang sudah ada. Berkas sumber tidak diubah. SQL integration menguji legacy preservation/overlap/rollback; Rust menguji backupv3/v4 dan registry nota.
