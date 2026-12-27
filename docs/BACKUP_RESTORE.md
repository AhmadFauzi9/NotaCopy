# Cadangan dan pemulihan lokal

## Status terverifikasi — 26 Desember 2026

Backup/restore lokal tersedia untuk Basic dan Pro. Windows QA: pilih folder, save dialog, restore dengan konfirmasi pengguna, backup pengaman dan restart PASS. Dataset baseline mencakup 13 transaksi, settings, katalog dan pelanggan; penyebutan database kosong pada catatan lama tidak benar. Android QA: ekspor .notacopy melalui SAF, restore setelah marker profil, serta kesamaan data setelah update/restart PASS. Backup otomatis native membuat snapshot ketika jatuh tempo dan tidak menggandakan snapshot segera sesudahnya. Manual dan backup pengaman tidak dihapus oleh retensi otomatis. Jadwal berjalan selama aplikasi aktif; penyimpanan privat Android dapat hilang saat uninstall, jadi ekspor cadangan ke dokumen pengguna tetap diperlukan. Bukti: TESTING.md dan GOAL04_ACCEPTANCE.md. Gunakan paket QA terpisah untuk checklist, jangan database produksi.

Bagian berikut menyimpan riwayat rancangan/pengujian; pernyataan lama bahwa SAF/toolchain belum tersedia telah teratasi.

## Implementasi native Windows

Halaman **Pengaturan → Sistem → Cadangan data** memakai command Tauri dan SQLite production pada runtime native. Browser tetap menjelaskan bahwa operasi cadangan browser tidak aktif dan tidak memakai file maupun mock untuk meniru keberhasilan native.

- Cadangan manual dibuat dengan `VACUUM INTO`, sehingga snapshot konsisten dengan transaksi commit termasuk halaman yang masih berada di WAL. File yang sudah ada ditolak.
- Satu cadangan terdiri dari `nama.sqlite` dan sidecar `nama.notacopy.json`. Manifest menyimpan format dan versinya, versi aplikasi, versi schema (3), timestamp Unix, nama database, jenis cadangan, dan SHA-256. Kedua file harus disimpan bersama.
- Logo usaha tersimpan sebagai data di SQLite. Profil, pengaturan, template nota, katalog, pelanggan, transaksi, draft, item beserta snapshot, pembayaran, dan histori ikut tercakup dalam snapshot database.
- Riwayat membaca folder yang dipilih. Status siap dipulihkan baru diberikan setelah manifest/checksum, `integrity_check`, dan `foreign_key_check` lulus.
- Pemulihan menolak checksum/format/schema/tabel yang tidak cocok sebelum menyentuh data aktif. Aplikasi membuat cadangan pengaman terlebih dahulu, lalu mengganti tabel data dalam satu transaksi SQLite. Tabel pencatatan migration tidak ditimpa. Kegagalan sebelum commit di-rollback.
- Jadwal harian/mingguan dijalankan ketika aplikasi terbuka: diperiksa saat startup dan setiap 30 menit. Jika jadwal terlewat saat aplikasi tertutup, satu cadangan dibuat saat startup. Tidak ada klaim proses background ketika aplikasi tertutup.
- Retensi otomatis default 7 dan dapat diatur 1–30. Hanya file dengan manifest berjenis `automatic` yang dapat dihapus. Cadangan manual dan pengaman tidak pernah masuk retensi otomatis.
- Semua jenis backup lokal tersedia untuk Basic dan Pro. Google Drive tetap Phase 08.

## File dan pengaturan

Pilih folder di layar Cadangan data untuk jadwal otomatis dan riwayat. Cadangan manual memakai dialog simpan Windows; folder yang dipakai menjadi folder riwayat/jadwal. Manifest `.notacopy.json` harus disimpan berdampingan dengan file `.sqlite`. Pengaturan backup tersimpan pada `app_settings` sehingga ikut dalam snapshot. Backup otomatis berjalan hanya saat aplikasi aktif.

## Validasi yang sudah dijalankan

- Snapshot saat SQLite memakai WAL memuat data commit, dapat dibuka read-only, lolos `integrity_check`, dan menolak overwrite.
- Manifest berhasil diverifikasi; perubahan bytes dan versi schema yang tidak didukung ditolak.
- Restore memulihkan profil/logo, template, ukuran/tarif bertingkat, customer, transaksi, snapshot override, pembayaran, histori, serta setting. Pengujian menutup lalu membuka pool SQLite QA dan memeriksa data customer tetap ada.
- Trigger QA yang menggagalkan insert saat restore membuktikan transaksi rollback mempertahankan marker dan tabel aktif sebelumnya.
- Retensi membuang hanya satu dari dua cadangan otomatis dan mempertahankan file manual (meskipun namanya berawalan `auto-`) serta file pengaman.
- Seluruh pengujian memakai file SQLite di direktori temporary test; database AppData pengguna tidak dipakai.

## Batas yang masih berlaku

- Native UI dialog dan klik pengguna belum dapat diverifikasi pada sesi ini: startup Tauri QA berhenti karena WebView2 mengembalikan `0x800700AA` (resource sedang dipakai). Computer-use bridge native juga tidak tersedia. Rust integration tests bukan bukti klik UI Tauri.
- Cadangan manual terdiri dari dua file yang perlu dijaga bersama. File yang dipindahkan tanpa manifest akan ditolak saat dipulihkan.
- Risiko disk penuh, power loss, pemulihan kerusakan database production, pergantian aplikasi lintas versi schema, dan physical storage failures tetap perlu pengujian terencana pada fase keamanan/release berikutnya.
- Tidak ada backup selama aplikasi tertutup.

## Pengujian penerimaan manual Windows

1. Jalankan build QA dengan identifier QA, pilih folder test yang kosong, buat nota/customer/profile/template contoh, lalu pilih **Cadangkan sekarang**. Pastikan `.sqlite` dan `.notacopy.json` muncul.
2. Ubah customer, profil, tarif atau transaksi QA, kemudian pulihkan file backup dan setujui dialog. Pastikan cadangan pengaman juga muncul.
3. Tutup dan buka ulang aplikasi QA; cek histori, customer, nota, pembayaran, tarif dan preview tetap sama dengan cadangan.
4. Ubah satu byte salinan file backup atau hilangkan manifest. Pemulihan harus ditolak dan data aktif QA tetap utuh.
5. Aktifkan jadwal; setelah batas waktu lewat saat aplikasi hidup, satu file `auto-*.sqlite` harus tercatat. Uji retensi dengan beberapa backup otomatis; manual dan pengaman harus tetap ada.

Jangan jalankan skenario pemulihan pada identifier/database production.

### Batas Goal 04 untuk Android storage

Dialog Android memberikan URI `content://`; folder picker Android tidak tersedia pada plugin dialog. Perintah filesystem NotaCopy sekarang menerima string path dan mengaksesnya melalui Rust `std::fs`, sehingga tidak boleh disebut kompatibel dengan Android SAF. Implementasi adaptor SAF dan pengujian untuk export/import backup/PDF/logo tetap pending, bersama toolchain dan uji perangkat. Panduan sumber: [Tauri Dialog](https://v2.tauri.app/plugin/dialog/) dan [Tauri File System](https://v2.tauri.app/plugin/file-system/).

### Adapter Android SAF — status implementasi

Android menggunakan URI `content://` dari document picker melalui `tauri-plugin-fs`; tidak menggunakan picker folder atau izin akses seluruh penyimpanan. Ekspor manual menghasilkan satu arsip `.notacopy` yang menggabungkan manifest, checksum, dan snapshot SQLite. Impor mengekstrak ke cache privat, memvalidasi manifest/checksum serta integritas/schema database, lalu memakai alur restore transaksional dan backup pengaman yang sama. Cadangan terjadwal berada di penyimpanan privat aplikasi dan dapat hilang saat aplikasi dihapus. Kode dan uji arsip Rust tersedia, tetapi alur Android belum dibuild atau diverifikasi pada runtime karena toolchain Android tidak tersedia.
### Windows backup/restore UI dan restart — PASS

Pengguna menyelesaikan pemilihan file manual dan dialog konfirmasi restore Windows QA. Runtime sesudah reload dibanding baseline: settings, transactions, customers dan catalog deepEqual, lastBackup.kind=restore, serta valid safety backup tersedia. Evidence windows-goal04/ui-restore-result.json dan ui-restore.png. Aplikasi QA kemudian ditutup normal lewat CloseMainWindow pada PID QA yang dimiliki pengujian dan dibuka kembali; data hasil restore tetap identik. Evidence restore-reopen.json. Ini bukti UI native (aksi dialog pengguna + pemeriksaan WebView2), invoke runtime dan restart Windows yang dibedakan, bukan sekadar test helper Rust. Baseline Windows QA tidak berisi transaksi; cakupan pemulihan transaksi/pembayaran lengkap dibuktikan terpisah pada Rust dan HP QA, tidak diklaim dari dataset kosong ini.

Pending Goal 04 masih mencakup keyboard/lifecycle HP menyeluruh, input belum disimpan/recovery, pengujian perubahan status pesanan/laporan native, kualitas layout/ukuran print, serta release gates Goal 03 yang tetap berlaku. Tidak menandai seluruh goal selesai berdasarkan backup UI saja. Data produksi tidak dipakai.
### Tampilan demo dan rancangan soft delete
Browser kini memakai panel BackupPage lengkap dengan semua aksi/jadwal/retensi dinonaktifkan, guard native pada handler, dan label Mode demo. Tidak ada file backup/pemulihan di browser.

Rancangan TRANSACTION_DELETE.md mengusulkan soft-delete metadata/registry nomor yang harus ikut snapshot dan restore; usulan penggabungan reservasi nomor saat memulihkan cadangan lama belum disetujui. Versi manifest3 serta implementasi backup/restore native tetap tidak diubah pada pekerjaan ini. Penghapusan permanen di aplikasi tidak menghapus isi cadangan yang sudah disimpan.
### Backup/restore sesudah K01-K05

Backup4 mencakup Tempat Sampah dan registry nomor. Restore sumber3 menggunakan migrasi salinan sementara. Reservasi nomor/invoice_request yang sudah dikenal digabung dengan cadangan dan sequence memakai nilai tertinggi. Konflik identitas/request atau metadata hapus menyebabkan rollback.

Restore penuh bisa mengembalikan nota yang dihapus setelah cadangan dibuat; dialog menjelaskan hal ini. Purge tidak menghapus cadangan lama. Uji Rust mencakup restore3 ke4 tanpa mengubah sumber, roundtrip trash4, registry dan konflik atomik. Uji lifecycle CDP bukan pengulangan dialog SAF/restore manual pengguna.
