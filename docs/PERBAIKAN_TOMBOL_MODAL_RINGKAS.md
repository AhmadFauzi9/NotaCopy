# Tombol modal lebih ringkas

Tanggal: **30 Desember 2026**. Status: **source/web; belum ada EXE/APK baru**.

## Perubahan

Tombol detail nota sebelumnya sebagian besar memakai satu baris penuh. Saat ada Simpan PDF, Cetak Ulang, Edit, Riwayat pembayaran dan Bagikan PDF, area tindakan menjadi tinggi dan mengurangi ruang baca nota.

- Detail nota sekarang memakai grid dua kolom. Empat tombol menjadi dua baris; lima tombol menjadi tiga baris, dengan tombol terakhir mengisi sisa baris.
- Modal dengan tombol umum memakai grid yang mengikuti ruang tersedia. Preview nota tetap dapat menampilkan tiga tombol dalam satu baris jika muat, sehingga modal yang sudah ringkas tidak dipaksa menjadi lebih tinggi.
- Padding/jarak footer dipadatkan. Ukuran sentuh tetap minimal 44px pada layar kecil atau pointer sentuh; desktop memakai minimal 40px. Label boleh membungkus jika ruang sempit.
- Aturan bersama berada di `src/styles/modal-actions.css`. Detail transaksi, pembayaran tambahan, pembatalan pembayaran, riwayat, detail Beranda, konfirmasi umum, pengaturan rentang grosir, dan modal yang memakai `invoice-actions` mengikuti aturan tersebut. Checkout utama mempertahankan susunan tindakan utamanya yang sudah ringkas.

Tombol, hak edit, callback, penutupan modal, pembayaran satu pintu, dan isi dokumen nota tidak diubah. Cetak/PDF tidak mengikuti aturan baru karena CSS dibatasi `@media screen`.

## Pengujian

`scripts/modal-actions-smoke.mjs` menggunakan komponen aplikasi sebenarnya, repository contoh terisolasi, dan variasi user-agent Android/Windows. Ini **pengujian browser**, bukan aplikasi Android/Windows terpasang.

PASS **176 kasus**: empat lebar 320/399/768/1440 × dua tema × dua cabang UI platform × sebelas keadaan. Keadaan yang diperiksa: detail lunas/belum bayar/draft/Sampah, riwayat pembayaran, pembatalan nota, pemindahan ke Sampah, konfirmasi, informasi, isian umum, dan preview dari Buat Nota. Pemeriksaan mencakup jumlah/hak tombol, baris grid, ukuran tombol, batas viewport, tanpa overflow horizontal, penutupan dialog, kembali dari riwayat ke detail, dan tidak memanggil operasi simpan/hapus/pembayaran dalam tampilan baca.

Regresi bisnis PASS pada 320/399/768/1440 terang dan 399/1440 gelap. Typecheck, lint, **401 Vitest / 54 file**, dan build frontend PASS. Peringatan ukuran chunk frontend existing tetap ada. Tidak ada perubahan Rust, database, akun Google, atau data pengguna; tidak membangun atau memasang paket native.

Bukti: `artifacts/modal-actions/results.json`, screenshot per platform/tema/ukuran, dan log `src-tauri/target/modal-actions-*.log`.

## Tinjauan web

1. Buka `http://localhost:5173/transaksi`.
2. Buka detail nota lunas. Periksa tombol PDF, cetak, riwayat, dan berbagi jika tersedia pada platform tersebut.
3. Buka detail nota yang masih dapat diedit. Tombol Edit tetap ada, tetapi susunannya lebih ringkas.
4. Buka Riwayat pembayaran, lalu Tutup. Detail/halaman asal tetap sesuai alur existing.
5. Coba tema terang/gelap dan jendela ponsel/desktop. Tidak perlu menyimpan, menghapus, membayar atau mencetak untuk memeriksa tata letak.

Opsi Bagikan PDF Android diuji melalui cabang UI dengan adapter/konteks contoh. Pengujian sentuh native dan berbagi/cetak file nyata tetap **NOT VERIFIED** untuk revisi ini. Paket QA 0.1.7 yang sudah diserahkan belum memuat perubahan ini.
