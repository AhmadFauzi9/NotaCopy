# Rancangan Hapus Transaksi dan Tempat Sampah

Status: **K01–K05 disetujui; implementasi dan pengujian browser/Windows/Android QA selesai**. Lihat PROGRESS.md dan TESTING.md untuk hasil aktual. Pembatalan tetap terpisah; tidak memakai data pengguna untuk QA.

## Audit sebelum implementasi (riwayat)

| Area | Temuan aktual | Dampak rancangan |
| --- | --- | --- |
| Transaksi | InvoiceList menggunakan XCircle untuk mengubah status menjadi Dibatalkan dan menyimpan histori. Trash2 hanya menghapus draft. | Kedua tindakan final harus terpisah, bukan mengganti ikon dari pembatalan. |
| Repository | TransactionRepository hanya menyediakan removeDraft; native delete_draft memeriksa is_draft dalam database dan menolak nota final. Mock juga hanya menghapus draft. | Tambahkan operasi khusus, jangan memperluas delete_draft agar bisa menghapus final. |
| Penyimpanan | persist_transaction menyimpan tabel transactions/items/payments/history dan JSON app_settings `transaction:<id>`. load_transactions membaca JSON tersebut. | Tanda hapus di satu tabel saja tidak cukup; metadata dan payload harus konsisten dalam satu commit. |
| Pembayaran | Pembayaran dibatalkan dengan cancelled=true dan event histori; paid hanya menjumlahkan pembayaran valid. | Syarat hapus harus diperiksa ulang native dari data tersimpan, bukan hanya tombol UI atau saldo nol. |
| Laporan | Dashboard mengecualikan draft sebelum summarize; summarize mengecualikan Dibatalkan. Reports dan Payments mempunyai filter aktif sendiri; piutang berdasarkan customer ID. Orders mengecualikan draft dan memilih status pesanan. | Seluruh konsumen perlu filter soft-delete bersama agar tidak ada kebocoran transaksi terhapus ke laporan/piutang/pesanan. |
| Nomor nota | Generator mengalokasikan sequence monoton secara atomik, memeriksa invoice_number dan unique constraint. invoice_request menjaga idempotensi simpan final. | Purge tidak boleh menghilangkan satu-satunya bukti nomor pernah terbit atau membuat retry menyimpan nota baru. |
| Backup | Native membuat snapshot SQLite dengan manifest; Windows memakai pasangan sqlite/json, Android arsip notacopy. Browser sebelumnya hanya placeholder. | Snapshot harus membawa metadata hapus dan daftar nomor terbit. Tampilan demo kini disamakan, tetap tidak menjalankan backup. |
| Restore | Pemulihan memakai daftar tabel eksplisit dan transaction, memeriksa integritas/versi serta membuat cadangan pengaman. | Tabel baru harus ikut daftar restore, validasi versi, kompatibilitas cadangan lama dan rollback. Tidak cukup menambah migration saja. |

Sumber audit: src/features/invoice/InvoiceList.tsx, orders/OrdersPage.tsx, payments/PaymentsPage.tsx, reports/ReportsPage.tsx, dashboard/Dashboard.tsx; src/domain/calculations.ts; TransactionRepository dan mock repository; src-tauri/src/lib.rs, backup.rs, migrations/001_initial.sql sampai 003; docs/DATABASE_SCHEMA.md dan BACKUP_RESTORE.md. Ini audit source; fitur soft delete belum diuji karena belum diimplementasikan.

Perhatian integrasi: PaymentsPage saat ini mengecualikan transaksi Dibatalkan, sedangkan pembatalan nota tidak mensyaratkan pembayaran dibatalkan dahulu. Untuk nota Dibatalkan yang masih mempunyai pembayaran aktif, rancangan perlu membuka riwayat pembayaran melalui detail dan memakai prosedur pembatalan pembayaran yang sama; jangan mengaktifkan nota kembali atau menambahkan pembayaran baru. Manifest backup saat ini memeriksa schemaVersion tepat3; dukungan restore sumber lama setelah migration baru harus ditambahkan secara eksplisit dan diuji, bukan dianggap otomatis kompatibel.

## Perbedaan tindakan

- **Batalkan transaksi**: ikon silang. Tetap berada dalam arsip dengan status Dibatalkan dan histori/pembayaran tersimpan. Perilaku yang ada dipertahankan.
- **Hapus transaksi**: ikon tempat sampah. Memindahkan final yang memenuhi syarat ke Tempat Sampah, tanpa mengubah status pesanan/pembayaran atau snapshot.
- **Pulihkan transaksi**: menghapus tanda soft delete pada baris yang sama. Tidak membuat nota, pembayaran, tanggal transaksi atau nomor baru.
- **Hapus permanen**: hanya dari Tempat Sampah, dengan konfirmasi tambahan. Data detail tidak dapat dipulihkan lewat aplikasi sesudah purge; nomor terbit tetap dicadangkan.
- **Hapus draft**: perilaku yang ada dipertahankan. Draft tidak memperoleh nomor final; perubahan perilaku draft di luar rancangan ini.

## Aturan yang disetujui K01–K05

1. Basic dan Pro mendapat fungsi yang sama; tanpa fitur berbayar tambahan.
2. Final aktif maupun Dibatalkan boleh masuk Tempat Sampah **hanya jika tidak memiliki pembayaran valid**. Periksa keberadaan pembayaran aktif, bukan paid=0 semata. Tidak membatalkan pembayaran otomatis. Bila terhalang, tampilkan “Batalkan pembayaran aktif terlebih dahulu.” dan tautan ke workflow pembayaran yang sudah ada.
3. Transaksi belum lunas tanpa pembayaran boleh dihapus: pengguna harus mengonfirmasi bahwa piutang terkait akan dikeluarkan dari ringkasan aktif. Soft delete dapat dipulihkan.
4. Soft delete mempertahankan item, diskon, tarif aktual/override, ukuran kertas, snapshot, customer ID/nama historis, pembayaran dibatalkan dan histori. Tambahkan event masuk Tempat Sampah dengan waktu dan alasan opsional.
5. Transaksi terhapus tidak tampil di daftar aktif, pencarian utama, Dashboard, nilai transaksi/omzet, penerimaan aktif, piutang atau Pesanan. Tempat Sampah menampilkan identitas, total, waktu hapus dan tindakan yang relevan; tidak menawarkan edit, tambah pembayaran atau perubahan status selama terhapus.
6. Pemulihan mengembalikan transaksi dengan status dan tanggal asli; Dibatalkan tetap Dibatalkan. Rekap diperbarui untuk periode tanggal transaksi asli, bukan tanggal pemulihan. Deadline lama boleh kembali memunculkan pengingat terlambat. Pemulihan berulang idempoten dan tidak menambah item/pembayaran duplikat.
7. Hapus permanen hanya jika masih di Tempat Sampah dan tidak ada pembayaran aktif; periksa ulang di native. Dialog kedua meminta mengetik nomor nota persis serta menjelaskan bahwa pemulihan dari Tempat Sampah tidak tersedia lagi. Tidak ada “kosongkan semua” atau purge otomatis dalam lingkup awal.
8. Purge menghapus item, pembayaran yang sudah dibatalkan, histori rinci, payload JSON dan baris transaksi secara atomik sesuai foreign key RESTRICT. Simpan penanda audit minimum tanpa nama pelanggan/snapshot finansial di registry nomor; konfirmasi harus menjelaskan bahwa rincian historis akan hilang. Rincian tindakan destruktif ini disetujui dalam K04; pengujian hanya dilakukan pada QA/temp.
9. Nomor terbit tidak dipakai ulang, termasuk setelah ganti prefix, purge, restart dan restore cadangan lama pada instalasi yang sama. Nomor historis tetap utuh. Cadangan lama dapat memuat data yang sudah dipurge; purge tidak menghapus salinan cadangan yang telah dibuat. Jangan mengklaim penghapusan menyeluruh dari semua backup.
10. Tidak ada retention/masa tunggu yang diasumsikan. Jangan menetapkan periode otomatis tanpa keputusan baru.

## Schema dan kontrak yang disetujui

Migration **004_transaction_trash.sql (v4)**, additive dan tanpa drop/recreate:

- transactions: `deleted_at` nullable UTC dan `deletion_reason` nullable; model JSON memakai deletedAt/deletionReason. Kolom default NULL memastikan semua transaksi lama tetap aktif.
- Registry `issued_invoice_numbers`: invoice_number primary key, transaction_id unique, issued_at, purged_at nullable. Tidak memakai FK yang hilang saat purge. Isi awal dari final historis yang masih ada, termasuk Dibatalkan. Registry mempertahankan nomor dan identitas minimum; invoice_request tetap dicadangkan untuk retry dan dicegah menghidupkan transaksi yang sudah dipurge.
- Pendaftaran nomor, sequence dan transaksi final berada dalam commit yang sama. Generator memeriksa registry selain tabel transaksi, unique constraint tetap perlindungan terakhir.
- Repository: `moveToTrash(id, reason?)`, `restoreFromTrash(id)`, `purgeFromTrash(id, confirmation)`, dan pembacaan arsip/trash yang eksplisit. Mock memiliki semantik sama; tidak ada akses storage dari UI. Native tidak mempercayai metadata hapus pada generic save; tolak update/edit/pembayaran untuk baris terhapus atau terpurge.
- Mutasi khusus memakai lock native yang ada + transaction database. Validasi syarat dari data terkini, perbarui tabel/JSON/histori secara atomik, lalu reload state. Kegagalan mempertahankan semua data dan tidak menampilkan pesan sukses.
- Gunakan predicate dasar `isTrashed` bersama. Arsip utama tetap dapat menampilkan draft dan Dibatalkan menurut filter yang ada, hanya mengecualikan trash; selector keuangan menambahkan syarat bukan draft dan bukan Dibatalkan; selector Pesanan mempertahankan filter status pesanan saat ini. Dashboard, Transactions, Payments, Customer Receivables, Orders dan Reports tidak menulis aturan soft delete sendiri-sendiri. Perhitungan harga/snapshot tidak diubah.

## Backup, restore dan migration

Snapshot baru memuat tanda soft delete, isi Tempat Sampah, registry dan invoice_request. Perbarui versi manifest/schema dan daftar tabel restore secara bersamaan. Backup sumber lama divalidasi lalu dimigrasikan pada staging/salinan; jangan mengubah file sumber pengguna. Data tanpa deleted_at dianggap belum dihapus.

Untuk mencegah penggunaan ulang nomor setelah restore lama, usulan: gabungkan registry nomor yang sudah diketahui instalasi aktif dengan registry cadangan, lalu ambil sequence tertinggi dari keduanya. Identitas nomor yang sama harus konsisten; jika bentrok ke transaksi berbeda, hentikan restore dengan error spesifik dan rollback. Pemulihan transaksi dari trash tetap UPDATE ID yang sama. Restore penuh mengganti keadaan data sesuai isi cadangan, sehingga dapat mengembalikan data yang dihapus setelah cadangan dibuat; tampilkan penjelasan sebelum restore. Registry minimum tetap menyimpan reservasi nomor. Tidak menjanjikan pengetahuan nomor yang tidak pernah tersedia pada perangkat/backup tujuan baru.

Usulan penggabungan registry ini adalah perubahan perilaku restore yang perlu persetujuan, bukan implementasi sekarang. Pertahankan cadangan pengaman, integrity_check, foreign_key_check, manifest, validasi payload dan rollback. Uji database berisi data, sumber v3 dan versi baru. Jangan memakai database pengguna untuk pengujian.

## Acceptance dan regresi setelah disetujui

- Silang membatalkan, tempat sampah menghapus; label, konfirmasi dan histori berbeda.
- Pembayaran DP/lunas aktif memblokir soft delete/purge, termasuk klik ulang/race dengan pembayaran baru. Pembatalan pembayaran tetap eksplisit dan historinya utuh.
- Soft delete tanpa pembayaran: hilang dari semua ringkasan aktif dan Pesanan, terlihat di Tempat Sampah; seluruh snapshot/ID utuh.
- Restore berkali-kali, restart dan retry IPC: satu transaksi, satu nomor, total/piutang sesuai periode asli. Restore nota Dibatalkan tidak mengaktifkannya kembali.
- Purge menolak salah nomor/belum masuk trash; konfirmasi batal tidak mengubah data. Sesudah purge detail hilang dan nomor tetap tidak dapat digunakan lagi.
- Simpan final berdekatan, prefix berubah, retry request lama, restore cadangan lama dan pergantian versi tidak menimbulkan duplikasi/collision.
- Trigger QA gagal di tengah setiap mutasi, migration dan restore membuktikan rollback tabel/JSON/histori/registry/sequence.
- Uji laporan periode, DP, pembatalan pembayaran/transaksi, anonymous/customer ID, harga grosir/override dan snapshot; hasil aktif tetap konsisten.
- Uji backup/restore Windows dan Android dengan database QA, browser mock, native SQLite, unit/domain, E2E, typecheck, lint dan build. Jangan mengklaim PASS sebelum dijalankan.

## Riwayat persetujuan

Setujui/ubah aturan kelayakan final tanpa pembayaran, pemulihan memakai status/tanggal asli, penghilangan rincian historis saat purge dengan mengetik nomor nota, metadata registry minimum yang dipertahankan, serta perilaku restore yang menggabungkan reservasi nomor. Setelah disetujui, jadwalkan pekerjaan sebagai subpekerjaan terpisah tanpa mengganti checklist Goal 04 yang belum selesai. Tidak ada schema/fitur penghapusan final yang diaktifkan oleh dokumen ini.


26 Desember 2026: pengguna menyetujui K01-K05. Rincian usulan di atas menjadi keputusan yang diizinkan; pengujian hanya QA/temp, bukan izin menghapus data pengguna. Arsipkan/Keluarkan dari arsip ditunda sesuai jawaban pengguna; tidak menambah status/skema arsip.


Implementasi: migration4 additive; metadata deletedAt/deletionReason, registry issued_invoice_numbers, mutasi lifecycle khusus, selector isTrashed/isFinancialTransaction, menu3titik, tabTempatSampah dan riwayatpembayaran termasuknotaDibatalkan. Backupmanifest4 menerima3/4, sumberv3dimigrasikan pada salinan staging; registry/requestmap/sequence highwaterdigabung atomik saatrestore. Snapshot dan pembatalan lama dipertahankan. Arsip terpisah ditunda sesuai keputusan pengguna.
