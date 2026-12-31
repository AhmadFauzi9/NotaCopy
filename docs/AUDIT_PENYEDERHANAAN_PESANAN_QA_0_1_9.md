> **Keputusan lanjutan pemilik produk:** opsi1 disetujui. Implementasi selain pemisahan pembatalan sudah dilanjutkan. Lihat [laporan hasil aktual](PENYEDERHANAAN_PESANAN_QA_0_1_9.md). Isi audit berikut tetap sebagai catatan baseline sebelum perubahan.

# Audit sebelum penyederhanaan Pesanan

30 Desember 2026. Baseline: source lokal aktual, termasuk perubahan pengguna yang belum di-commit. Tidak mengubah Piutang atau melakukan rollback. Versi tidak dinaikkan. Tidak build EXE/APK, tidak push.

## Baseline visual

Skrip `scripts/orders-simplification-baseline.mjs` mengambil 16 halaman baseline: Pesanan dan Piutang pada320/399/768/1440 piksel, terang/gelap. Screenshot kartu Pesanan dan computed style header/sidebar/bottom-nav/kartu juga disimpan. Bukti: `artifacts/orders-simplification/before/`. Hash file src dan native sebelum perubahan: `artifacts/orders-simplification/source-before.json`.

## Source aktual

| Bagian | Temuan |
|---|---|
| OrdersPage.tsx | Tujuh tab, awal Aktif; judul Pesanan Aktif. Filter nama/item/nomor, status bayar, status pesanan, tanggal dan pengurutan dalam Disclosure. |
| Tampilan | Tabel desktop dan kartu <=1023px existing. orders-layout.css mengatur tombol/detail/dropdown/sematan; tombol Detail/Bayar disembunyikan padaHP. Semua informasi kartu harus dipertahankan. |
| Status | OrderStatus menyimpan Menunggu, Dalam proses, Selesai, Sudah diambil, Dibatalkan. Menunggu dapat dipetakan operasional ke Dalam proses tanpa menulis ulang record/riwayat. Nilai tampilan Diambil tetap dapat menyimpan Sudah diambil. |
| Database | migrations/001_initial.sql menyimpan order_status dengan CHECK lima nilai existing. Payload native juga memakai status tunggal. Tidak ada status pembatalan pengerjaan terpisah. |
| Transisi | OrdersPage.save menulis status/timestamps/history. Tidak ada tabel larangan transisi maju/mundur normal pada domain; repository menjalankan transactionPolicy. Dibatalkan diarahkan ke CancelTransactionDialog. |
| Pembatalan | CancelTransactionDialog adalah Batalkan nota: wajib alasan, menolak pembayaran aktif, menulis status Dibatalkan dan history dibatalkan. Nota keluar dari tagihan/laporan dan tidak bisa diaktifkan lagi. |
| Sematan | togglePin menyimpan pinned beserta history dipin, lock ref mencegah operasi paralel. Posisi ikon existing dipertahankan agar tidak digandakan di menu. |
| Tenggat | deadline, completedAt, collectedAt existing; badge Terlambat dan pengingat Selesai >24jam. Sort sekarang sematan lalu urutan pilihan, belum prioritas deadline otomatis. |
| Pembayaran | PaymentShortcut memakai PaymentDialog bersama, label Lunasi jika sudah DP. Domain appendPayment dan policy native melarang perubahan status melalui operasi pembayaran. |
| Detail | InvoiceDetailDialog existing; kartuHP/nama dan tombol desktop dapat membukanya. Detail berisi informasi, riwayat baca saja dan Bayar eligible. |
| Nota baru | InvoiceBuilder default Selesai untuk transaksi langsung. Centang pesanan dikerjakan nanti saat ini menyimpan Menunggu. Hanya jalur pekerjaan tertunda ini yang perlu memakai Dalam proses; transaksi langsung tidak boleh ikut berubah. |
| Beranda/ringkasan | calculations.summary.active sudah menghitung Menunggu dan Dalam proses bersama. Beranda menampilkan label lama serta daftar status mentah. Mengubah StatusBadge bersama akan mengubah Piutang, sehingga tidak boleh dilakukan sembarangan. |
| Navigasi lama | OrdersPage sekarang tidak membaca query/state filter dari Router. Pemetaan alias Menunggu/Aktif ke Proses perlu dibuat terpusat untuk kompatibilitas. |
| Backup/restore | Nilai Menunggu harus tetap diterima; tidak perlu migrasi destruktif untuk pemetaan presentasi. Pemisahan pembatalan memerlukan rancangan persistensi tersendiri sebelum diimplementasikan. |

## Konflik yang memerlukan keputusan

Instruksi baru mewajibkan pembatalan pengerjaan tidak menghapus tagihan, sedangkan aturan existing menyatukan keduanya:

- `src/domain/transactionLifecycle.ts`: isFinancialTransaction mengecualikan status Dibatalkan.
- `src/domain/transactionPolicy.ts`: appendPayment menolak Dibatalkan; transisi ke Dibatalkan menolak pembayaran aktif dan wajib alasan; status batal baca saja.
- `src/features/invoice/CancelTransactionDialog.tsx`: menulis pembatalan nota dan menjelaskan nota keluar dari tagihan/laporan.
- `src-tauri/src/transaction_policy.rs`: active dan validasi pembayaran/pembatalan menerapkan aturan sama di native.

Karena itu mengganti label Batalkan nota menjadi Batalkan pesanan tidak menyelesaikan masalah dan akan menyesatkan. Menambahkan pembatalan pengerjaan independen perlu pemisahan model/persistensi serta kompatibilitas native/backup; tidak boleh disamarkan sebagai perubahan UI.

Sesuai instruksi pemilik produk bagian9/19/26, keputusan ini dilaporkan sebelum implementasi. Pilihan yang diajukan:

1. Lanjutkan penyederhanaan selain pembatalan pengerjaan terpisah; bagian pembatalan tetap ditunda secara eksplisit, jangan diklaim selesai.
2. Susun rancangan pemisahan pembatalan terlebih dahulu untuk ditinjau sebelum implementasi.

Tidak mengubah aturan keuangan, schema, status data lama atau riwayat sambil menunggu keputusan.

## Pengujian tahap audit

PASS pengambilan16baseline halaman dan hash source. Belum ada implementasi produk sehingga Vitest/Rust/typecheck/lint/build belum dijalankan ulang pada tahap audit ini. Tidak ada klaim PASS perangkat nyata. Setelah ruang lingkup pembatalan diputuskan, implementasi akan dibandingkan terhadap baseline dan Piutang diverifikasi tetap.
