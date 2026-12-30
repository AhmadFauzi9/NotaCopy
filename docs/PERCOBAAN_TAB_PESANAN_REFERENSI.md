# Percobaan tab Pesanan sesuai referensi

Tinjau pada http://localhost:5174/pesanan. Revisi terbaru sesuai referensi kedua: seluruh tujuh tab tetap satu baris pada HP, tanpa geser atau potongan tombol. Ikon di atas label, tombol aktif biru. Label Proses/Diambil/Batal memakai nilai dan accessible label Dalam proses/Sudah diambil/Dibatalkan yang sama. Lebar kolom Menunggu dibuat sedikit lebih besar dan font mengikuti lebar layar. Desktop/tablet tetap. Kartu, pilihan status pengerjaan, pembayaran, data dan tab Transaksi tetap.

Revisi label terbaru memakai Tunggu, sehingga seluruh tujuh kolom HP kini sama lebar; tidak ada lagi kolom Menunggu yang diperbesar. Nilai filter tetap Menunggu. Pada HP sangat sempit, lebar tombol menjadi kurang dari48px untuk memenuhi permintaan satu baris; tinggi tetap minimal54px. Ini merupakan kompromi kepadatan referensi. Ketujuh label tetap terlihat; tidak memakai elipsis atau menyembunyikan status.

## Checkpoint sebelum percobaan

Lokasi: `artifacts/checkpoints/orders-tabs-reference-v1/`.

- `OrdersPage.tsx`: snapshot seluruh source halaman tepat sebelum percobaan, termasuk perubahan pengguna sebelumnya.
- `before.json`: checksum SHA256 snapshot.
- `after.json`: checksum dua file hasil percobaan.
- `after-v1.json` dan `orders-status-tabs-v1.css`: salinan varian percobaan satu baris sebelum revisi 4+3. Snapshot awal `before.json`/`OrdersPage.tsx` tetap utuh; manifest `after.json` mengikuti source terbaru agar rollback ke tampilan awal tetap dapat dipakai.
- `rollback.ps1` dan `README.md`: pemulihan terbatas dengan pengecekan checksum.

Jalankan dari root proyek jika ingin kembali:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File artifacts/checkpoints/orders-tabs-reference-v1/rollback.ps1
```

Rollback mengembalikan OrdersPage dan menghapus CSS khusus percobaan. Jika ada perubahan lanjutan pada dua file itu, skrip berhenti agar revisi baru tidak tertimpa. Tidak ada git reset/stash atau perubahan database. Catatan dokumentasi tetap menjadi riwayat. Checkpoint ini tersimpan lokal, bukan commit/push Git.

Rollback sudah diuji pada salinan proyek terisolasi: checksum halaman kembali ke snapshot, CSS percobaan terhapus, file lain tetap. Source utama masih menampilkan percobaan. Belum dilakukan rollback pada source utama.

## Hasil aktual

PASS otomatis: 451 Vitest/60 file, typecheck, lint, frontend build. Warning ukuran chunk PDF existing tetap ada.

PASS browser pada 320/399/768/1440 px, terang dan gelap: ikon di atas label, tombol aktif biru, tujuh filter berfungsi, keyboard Tab/Enter, tidak ada overflow halaman, geometri/warna kartu tetap dan panah tab Transaksi tetap tersedia. Bukti screenshot dan hasil JSON: `artifacts/orders-tabs-reference/`.

Varian 4+3 sebelumnya tersimpan pada `orders-status-tabs-4plus3.css`, `OrdersPage-4plus3.tsx` dan `after-4plus3.json` di checkpoint. Bukti historis: `artifacts/orders-tabs-all-visible/`.

Revisi terbaru satu baris: pemeriksaan browser320/360/390/399/768/1440px terang/gelap mencakup tujuh tombol/label muat, satu baris, filter dan keyboard. Bukti: `artifacts/orders-tabs-single-row/`. Manifest rollback diperbarui dan pemulihan diuji pada salinan terisolasi; snapshot awal tetap utuh.

Perangkat Windows/Android terpasang: NOT VERIFIED. Tidak build EXE/APK atau push.

Ukuran desktop terbaru (>=1024px): kelompok maksimal600px, tombol minimum52px, ikon19px dan font11px. HP/tablet tetap. Bukti: artifacts/orders-tabs-desktop-size/.
