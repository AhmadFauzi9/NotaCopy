# Kartu rekap tagihan lebih ringkas

Tanggal: **30 Desember 2026**. Status: **source/web; belum masuk EXE/APK baru**.

## Perubahan tampilan

Kartu pelanggan pada Pembayaran & Piutang sebelumnya memakai baris terpisah untuk identitas, dua kolom informasi, dan tindakan. Baris tindakan menyisakan area kosong besar di sebelah kiri.

Pada ponsel/tablet dengan lebar di bawah 1024px:

- Nama pelanggan mendapat lebar kartu, dengan ruang aman untuk menu tiga titik di kanan atas.
- Jumlah nota dalam riwayat dan jumlah belum lunas ditampilkan berdekatan. Contoh: `6 nota dalam riwayat · 2 belum lunas`.
- Sisa tagihan di kiri dan tombol **Lihat tagihan** di kanan berada dalam baris yang sama.
- Pemisah dan padding berlebihan dikurangi; nama panjang dan nominal besar tetap dapat membungkus.
- Tombol utama dan menu tetap memiliki target sentuh minimal 44px.

Tabel desktop, empat kartu ringkasan, pengelompokan pelanggan, nilai uang, pencarian/filter, menu, dan alur pembayaran existing dipertahankan. Logika domain/repository tidak diubah. Aturan hanya untuk kartu rekap, dalam modul `src/styles/receivable-cards.css`.

## Hasil pengujian

`scripts/receivable-cards-smoke.mjs` menggunakan PaymentsPage dan AppShell sebenarnya, data contoh terisolasi, serta kasus enam nota MTsA (dua belum lunas, sisa Rp741.200), nota tanpa pelanggan master, nama panjang, nominal Rp9.999.999.999, dan pelanggan lunas.

PASS **10 kombinasi**: 320/399/768/914/1440 × terang/gelap. Tema pada fixture diverifikasi benar-benar aktif sebelum pengukuran. Label, nominal, jumlah, menu dan tombol diperiksa; nama tidak tertutup menu, tombol sejajar nominal, serta tidak ada overflow horizontal. Lihat tagihan membuka enam nota yang benar; pencarian nomor, filter Semua nota dan riwayat, dan menu tiga titik tetap berfungsi. Data contoh tidak berubah dan tidak ada callback mutasi dipanggil.

Pada contoh MTsA, perbandingan DOM yang sama menggunakan CSS paket QA 0.1.7 menghasilkan tinggi kartu **194px → 121px** pada lebar 320–914, untuk kedua tema. Pada desktop 1440 tinggi baris tetap **65px**. Angka ini hasil browser dengan data/font uji, bukan pengukuran pada HP pengguna.

Regresi bisnis PASS pada 320/399/768/1440 terang serta 399/1440 gelap. Typecheck, lint, **401 Vitest / 54 file**, dan build frontend PASS; peringatan ukuran chunk existing tetap ada. Rust/database tidak diubah dan tes Rust tidak diulang untuk revisi layout ini.

Bukti: `artifacts/receivable-cards/results.json`, screenshot per tema/ukuran, dan log `src-tauri/target/receivable-cards-*.log`. Pengujian Android/Windows terpasang tetap **NOT VERIFIED**. Tidak membangun/memasang paket, mereset data, atau mengakses database pengguna.

## Cara meninjau

1. Buka `http://localhost:5173/pembayaran`, atau Transaksi → Pembayaran & piutang.
2. Periksa kartu pelanggan: riwayat dan jumlah belum lunas berada di atas; sisa tagihan sejajar tombol.
3. Coba Lihat tagihan, lalu Tutup. Buka menu tiga titik dan coba pencarian nama/nomor nota.
4. Ganti filter ke Semua nota dan riwayat untuk memastikan pelanggan lunas tetap dapat ditemukan.
5. Ulangi pada tema terang/gelap dan ukuran ponsel/tablet/desktop. Tidak perlu menerima, membatalkan pembayaran atau menghapus nota untuk menguji tata letak.

EXE/APK QA 0.1.7 yang sudah diserahkan belum memuat revisi ini.
