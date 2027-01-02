# Perbaikan validasi grosir nonaktif

Tanggal: 1 Januari 2027. Tahap B/UI. Bug P2: harga satuan valid tidak dapat disimpan setelah grosir dinyalakan lalu dimatikan.

## Penyebab dan perubahan

Reproduksi browser sebelum perbaikan: tambah Barang ATK, nama Pensil QA, harga Rp2.000; nyalakan Harga grosir lalu matikan kembali; Simpan. Pesan **Pensil QA: Isi tarif terlebih dahulu.** muncul karena template dua rentang grosir masih tersimpan dalam draft dan rentang kedua belum memiliki tarif. Harga satuan sebenarnya sudah valid.

Ketika grosir dimatikan, template rentang yang belum lengkap kini dibuang dari draft. Bila ada rentang valid yang sudah tersimpan sebelumnya, rentang tersebut dipertahankan. Perubahan rentang yang sudah lengkap juga dipertahankan. Harga dasar tidak diubah; harga kosong/negatif tetap ditolak dan grosir aktif tetap harus lengkap. Tidak mengubah validator keuangan global, database, nota, snapshot harga, pembayaran, layout atau CSS.

File produk: `src/features/services/ServicesPage.tsx`, `serviceDraft.ts`; regresi pada `serviceDraft.test.ts`.

## Pengujian

Typecheck, lint, 606 Vitest/72 file dan frontend build dijalankan ulang. Empat regresi tambahan mencakup harga satuan valid, pemulihan rentang tersimpan, pelestarian rentang lengkap termasuk Rp0, dan tarif per ukuran kertas.

Bukti sebelum: `src-tauri/target/wholesale-off-2027-01-01/before.json` dan `before.png`. Bukti sesudah: delapan kombinasi 320/399/768/1440 piksel, terang/gelap, pada folder yang sama. Skenario browser menyimpan harga Rp2.000 setelah on/off grosir dan memverifikasi data tetap benar setelah reload. Data memakai konteks browser QA terisolasi; bukan database usaha pengguna.

## Panduan web

1. Buka Pengaturan → Layanan & harga → Barang ATK/Jasa.
2. Tambah barang, isi nama serta harga satuan Rp2.000.
3. Nyalakan Harga grosir, lalu matikan tanpa melengkapi tarif rentang kedua.
4. Simpan perubahan. Penyimpanan harus berhasil tanpa pesan tarif kosong.
5. Buka Edit kembali atau muat ulang halaman. Harga satuan tetap Rp2.000 dan grosir nonaktif.

Tahap B/UI menunggu tinjauan. Rekomendasi berikutnya QA native source terbaru setelah persetujuan; revisi ini belum diuji sebagai EXE/APK. Tidak build distribusi, menaikkan versi atau push GitHub.
