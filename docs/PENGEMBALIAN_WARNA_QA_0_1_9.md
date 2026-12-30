# Pengembalian warna QA 0.1.9

Keputusan pemilik produk pada 30 Desember 2026 menggantikan persetujuan palet V3: kembalikan warna sebelum V3, pertahankan pilihan tombol dan layout terbaru.

Lapisan override warna global `--act-*` dihapus. Tema NotaCopy/Antigravity kembali menentukan background, teks, border, hover, fokus, loading dan disabled. `actions.css` hanya mempertahankan ukuran kontrol dan susunan kelompok tindakan. Tombol sekunder baru memakai varian outline existing; pintasan pembayaran kembali memakai varian outline seperti sebelum V3. Metadata fungsi dan ikon tetap tersedia, tanpa memaksakan palet warna per fungsi.

Tidak ada perubahan pada alur pembayaran bersama, kelayakan Bayar/Lunasi, isi Detail Nota, tindakan dokumen pada Daftar Transaksi, layout kartu/modal, scheduler native, storage, database atau identitas aplikasi. Feedback solid dan perbaikan blok gelap sebelum V3 dipertahankan.

## Tinjauan web

Buka http://localhost:5174 lalu periksa Transaksi, Detail, Pesanan, Pembayaran & Piutang dan setiap kategori Pengaturan dalam mode terang/gelap. Susunan tindakan mengikuti V3; warna mengikuti tema sebelum V3. Galeri hasil terbaru: http://localhost:5174/artifacts/color-restored/review.html.

Bukti browser ditempatkan pada `artifacts/color-restored/`. Perbandingan computed style memakai baseline sebelum V3 untuk navigasi dan kontrol existing yang identitasnya sama; ini bukan klaim bahwa semua piksel sama, karena layout dan tindakan baru tetap dipertahankan. Warna teks baseline yang masih dalam transisi oklab tidak dipakai sebagai acuan RGB final.

Paket EXE/APK tidak dibuat. Pengujian perangkat nyata setelah revisi ini NOT VERIFIED. Hasil audit palet V3 terdahulu merupakan catatan historis dan tidak dipakai untuk memaksa warna baru kembali.

## Hasil pengujian revisi warna

- PASS otomatis: 427 Vitest / 57 file, typecheck, lint, build frontend. Build mencatat warning ukuran chunk PDF existing.
- PASS browser/adapter: 32 alur pembayaran bersama pada empat akses, 176 regresi modal, 4 ukuran interaksi tema (320/399/768/1440). Dialog, data nota, pelunasan/sebagian, pengaman pembayaran dan layout modal tetap bekerja.
- Hasil tersebut bukan PASS perangkat nyata. Rust/native tidak dijalankan ulang pada revisi warna karena source native tidak diubah; hasil Rust tahap V3 terdahulu tetap catatan historis.
- PASS browser: 128 kombinasi dari 16 halaman/kategori, empat lebar dan dua tema; tidak ada overflow, token palet V3 tidak ada. 64 screenshot tersedia di galeri.
- Perbandingan baseline: 636 warna kontrol cocok. 78 perbedaan berada pada sidebar desktop gelap karena baseline menangkap warna transisi tema. Pemeriksaan ulang seluruh route terkait memastikan warna final sidebar mengikuti token tema original --nc-accent-bg/ink dan --nc-text-muted (PASS); hasil tercatat pada baseline-review.json. Tidak mengklaim screenshot identik secara piksel.
