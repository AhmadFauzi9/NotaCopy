# Penyelarasan ulang Piutang dengan tema aplikasi

30 Desember 2026. Revisi atas umpan balik pemilik produk setelah penggabungan tab.

- Lepas opt-in ActionSurfacesProvider dari PaymentsPage. Tab, tombol, pilihan, menu dan dialog Piutang kembali mengikuti tema aplikasi existing; tidak memaksakan palet abu terang/hijau baru. Pilihan dan proses pembayaran tetap.
- Tab Transaksi memakai warna, ukuran teks, tinggi, radius dan padding yang sama dengan Pesanan. Lima tab tetap satu baris.
- Empat ringkasan dipadatkan, termasuk ikon dan jarak. Semua label, nilai dan keterangan tetap tampil. Total piutang/jumlah belum lunas tetap lebih menonjol.
- Pada HP, pencarian dan Tampilkan sejajar. Filter status, tanggal dan urutan tetap tersedia melalui Filter lainnya. Pengelompokan, jumlah pelanggan/nota dan penjelasan cakupan tetap tersedia dengan jarak lebih rapat.
- Kartu mempertahankan nama, jumlah nota, Total/Dibayar/Sisa, menu, Lihat tagihan serta Bayar bila memenuhi syarat. Tombol berada berdekatan di kanan bawah. Tabel desktop dipertahankan.
- Tidak mengubah seleksi data, rumus, repository, policy pembayaran, native scheduler atau database.

## Hasil aktual

466 Vitest/62 file PASS; typecheck, lint, frontend build PASS (warning chunk besar PDF existing). Browser: 8 kombinasi pembandingan computed style tab dengan Pesanan (320/399/768/1440, terang/gelap), 8 alur pembayaran gabungan, 8 kasus tambahan/tautan kompatibilitas PASS. Pemeriksaan viewport dua pengelompokan sebelumnya16kasus PASS, dan pemeriksaan layout terbaru tetap tidak menemukan overflow halaman. Detail informasi dan seluruh empat keterangan ringkasan diperiksa tetap ada. Perangkat nyata belum diuji pada revisi ini.

Regresi baru `node scripts/piutang-layout-theme-smoke.mjs` membandingkan computed style tab aktif/nonaktif dengan Pesanan, memastikan lima tab satu baris, ringkasan ringkas, pencarian/filter sejajar dan detail tetap. Jalankan kembali setelah perubahan sistem yang menyentuh halaman ini agar gaya tab tidak menyimpang lagi.

Bukti terbaru: `artifacts/piutang-refinement/`, termasuk screenshot dan results.json. Checkpoint tiga file sebelum revisi juga berada di folder tersebut. Galeri: http://localhost:5174/artifacts/piutang-refinement/review.html.

Audit palet/kontras `action-surfaces` dalam laporan penggabungan sebelumnya adalah hasil historis sebelum penolakan warna oleh pemilik produk. Bukan bukti warna final ini. Skrip audit palet khusus lama tidak menjadi kriteria desain terbaru; tema existing dan keselarasan dengan Pesanan menjadi acuannya. Assertion disabled pada regresi tambahan kini menerima opacity tema existing, sambil tetap memeriksa validasi disabled dan tidak ada penyimpanan saat batal.

Tidak build EXE/APK, tidak install, tidak reset data dan tidak push GitHub.

## Revisi lanjutan - panel kontrol menyatu dan kartu lebih pendek

Pencarian/filter/pengelompokan/cakupan disatukan dalam satu panel. Pada kartu HP Sisa tagihan berada di kiri dan tombol Lihat/Bayar di kanan pada satu baris; Total/Dibayar tetap di atasnya. Lihat tetap memiliki accessible label Lihat tagihan, sementara teks desktop tetap lengkap. Menu dan semua akses pembayaran dipertahankan. Tabel desktop, warna dan tab tidak diubah.

Bukti terbaru: artifacts/piutang-layout-v2/; checkpoint source sebelum revisi berada di folder yang sama. Skrip piutang-layout-theme-smoke.mjs kini menguji lokasi pengelompokan dalam panel dan tetap membandingkan gaya tab dengan Pesanan. Periksa kedua pengelompokan pada320/399/768/1440 terang/gelap. Bukti historis pada piutang-refinement tetap tersedia.

Hasil revisi lanjutan:466Vitest/62file,typecheck,lint,frontend build PASS (warning PDF existing);8kombinasi layout/tema dan8alur pembayaran gabungan PASS. Tidak build EXE/APK atau push; perangkat nyata NOT VERIFIED.

## Revisi panel filter berikutnya

Panel kontrol dirapikan menjadi dua baris: pencarian/Tampilkan, kemudian pengelompokan/Filter lainnya. Jumlah hasil berada pada keterangan cakupan sehingga tidak mengambil tempat di kanan segmented control. Semua filter tetap tersedia saat dibuka. Bukti dan checkpoint: artifacts/piutang-controls-v3/. Kartu dan palet existing dipertahankan.

## Koreksi filter terbuka

Perbaikan struktur mengganti details display:contents dengan toolbar flex dan panel advanced terpisah. Tes lama belum memeriksa overlap pada keadaan terbuka; regresi terbaru memeriksa containment, hit target dan toolbar tidak bergeser pada8kombinasi ukuran/tema. Bukti aktual: artifacts/piutang-filter-fix/filters-open-*.png. PASS466Vitest/62file,typecheck,lint,frontend build,8layout dan8kasus tambahan/kompatibilitas. Tidak ada perubahan aturan pembayaran.

## Kartu mengikuti referensi terbaru

Kartu HP/tablet navy, nomor nota sebagai teks sekunder, jumlah nota dalam chip, Total/Dibayar berikon, Sisa amber di kiri tombol Lihat/Bayar. Semua angka dan tindakan tetap. Screenshot: artifacts/piutang-card-reference/card-pelanggan-dark-399.png. PASS466Vitest/62file,typecheck,lint,frontend build,8kombinasi layout terang/gelap. Desktop tetap tabel. Tidak build EXE/APK atau push.
