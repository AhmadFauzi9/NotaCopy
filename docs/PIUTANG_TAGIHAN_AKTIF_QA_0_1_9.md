# Piutang hanya tagihan aktif

Revisi 30 Desember 2026 sesuai instruksi terbaru pemilik produk. Menggantikan bagian filter/riwayat melalui pilihan Semua nota pada panduan penggabungan sebelumnya.

- Dihapus: Filter lainnya, Status pengerjaan, Dari tanggal, Sampai tanggal, Urutkan di panel tambahan, dan pilihan Belum lunas/Semua nota.
- Dipertahankan: pencarian nama/nomor, Pelanggan/Nota, jumlah hasil, empat ringkasan, kartu/tabel dan seluruh tindakan pembayaran yang diizinkan.
- Daftar selalu memakai seleksi piutang aktif existing; tidak ada state filter tersembunyi. Draft, lunas, batal dan Sampah tidak masuk daftar aktif.
- Riwayat/koreksi tetap melalui menu existing. Kelompok riwayat tetap berisi riwayat utuh, termasuk nota lunas pelanggan tersebut; tidak diubah menjadi daftar aktif.
- Rumus ringkasan, identitas pelanggan, validasi pembayaran, database dan scheduler tidak diubah.

## Tinjauan web

1. Buka `/transaksi?tab=piutang`. Panel hanya menampilkan pencarian dan pilihan Pelanggan/Nota beserta jumlah hasil.
2. Cari nama atau nomor nota, lalu ganti pengelompokan. Isian tetap dan data cocok; ringkasan tidak berubah hanya karena pengelompokan.
3. Piutang menampilkan tagihan belum bayar/sebagian yang masih aktif. Nota lunas tersedia melalui tab Lunas pada navigasi Transaksi, bukan pilihan filter Piutang.
4. Pada pelanggan dengan tagihan aktif, menu Riwayat pembayaran tetap membuka riwayat dan akses koreksi existing. Akses riwayat berbasis identitas nota dari halaman lain dipertahankan.

## Bukti pengembang

`scripts/piutang-active-only-smoke.mjs`: 320/399/768/1440 terang/gelap, kontrol benar-benar dihapus dari DOM, pencarian/grouping tetap, summary sama, status aktif tepat, riwayat lunas/koreksi tetap ada dan tidak overflow. `scripts/piutang-unified-smoke.mjs` diperbarui untuk aturan aktif saja dan memeriksa batal/sebagian/lunas/klik ganda/riwayat.

Screenshot/log/checkpoint di `artifacts/piutang-active-only/`. Skrip visual lama yang mengasumsikan tombol Filter lainnya/Tampilkan adalah bukti historis, bukan skenario tampilan terbaru. Tes domain helper riwayat/filter tetap relevan untuk kompatibilitas existing; bukan berarti kontrolnya masih ditampilkan di Piutang.

Tidak build EXE/APK atau push. Hasil browser bukan PASS perangkat nyata.
