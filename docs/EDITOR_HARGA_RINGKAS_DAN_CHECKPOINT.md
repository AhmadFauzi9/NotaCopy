# Editor harga ringkas — 1 Januari 2027

Permintaan pemilik: terapkan usulan harga langsung terlihat, informasi jarang diubah dilipat, dengan checkpoint terlebih dahulu.

Checkpoint dibuat sebelum edit dan checksum disimpan: [services-price-first-2027-01-01](../checkpoints/services-price-first-2027-01-01/README.md). Jangan menggantikan checkpoint percobaan layout sebelumnya. Rollback belum dijalankan; pemulihan terbatas pada file terkait, tanpa reset data atau seluruh Git.

## Perilaku baru

1. Tekan baris layanan; editor tetap terbuka tepat di bawah baris itu.
2. Harga layanan terlihat pertama: ukuran kertas dan tarif satu/dua sisi. Barang ATK/Jasa hanya harga satuan.
3. Harga grosir nonaktif hanya menampilkan judul dan sakelar. Aktifkan untuk mengatur tier existing.
4. Simulasi tarif grosir menjadi disclosure tertutup saat memilih layanan. Bukalah bila ingin mencoba jumlah/sisi.
5. Ubah informasi layanan menjadi disclosure tertutup berisi nama/kode/jenis/satuan/favorit. Saat Tambah, bagian ini otomatis terbuka dan nama mendapat fokus existing.
6. Simpan perubahan/Batal berada di bawah editor yang dipilih. Keduanya tetap berlaku untuk seluruh draft katalog sesuai proses existing. Bila editor ditutup, terfilter atau seluruh item dihapus dari draft, kontrol cadangan tetap tersedia agar draft tidak kehilangan akses Simpan/Batal.
7. Judul identitas layanan yang berulang dihapus. Sakelar Aktif dipindah ke baris layanan, tanpa mengubah data sampai Simpan. Klik sakelar membuka editor terkait agar kontrol simpan langsung tersedia.

Tidak mengubah warna/token, tinggi32px, aturan tarif, engine hitung, validasi, repository, data bisnis, schema, Smart Input atau scheduler. Perubahan produk hanya ServicesPage.tsx; stylesheet yang di-checkpoint tidak perlu diubah. Disclosure memakai komponen existing. Tidak membuat EXE/APK atau push.

## Pengujian dan panduan peninjauan

Typecheck, lint, 584 Vitest/70 file dan frontend build lulus; warning chunk existing. Browser terisolasi menguji 320/399/768/1440 × terang/gelap: panel harga, informasi/simulasi awal tertutup, buka informasi, buka simulasi, grosir nonaktif menyembunyikan tier/simulasi, Batal mengembalikan harga dan pengaturan grosir, tambah barang/simpan/reload, editor per baris, tinggi32 dan tanpa overflow halaman.

Bukti screenshot/hasil lokal: src-tauri/target/service-lists-2027-01-01/. Log pemeriksaan otomatis: src-tauri/target/catalog-groups-2027-01-01/. Tes browser historis diperbarui untuk membuka informasi sebelum mencari kontrol Jenis layanan; ini penyesuaian terhadap disclosure yang memang diminta, bukan menghapus fitur. Native/Drive/printer tidak diuji ulang untuk perubahan UI ini.

Tinjau http://localhost:5173/pengaturan?bagian=services. Tekan Fotokopi A4, ubah harga, pilih Batal untuk mencoba pembuangan draft atau Simpan untuk menerapkan ke data demo. Coba buka Informasi dan Simulasi; coba Tambah barang, isi nama/harga, lalu simpan. Jangan menghapus data usaha untuk peninjauan.

Posisi: penyempurnaan B/UI menunggu tinjauan. Berikutnya A QA native sesuai izin paket, sisa C Smart Input, D/E AI, F/G VN/model, H stabilisasi, I lisensi ditunda, J beta, K peluncuran, L pemeliharaan. Tidak mengaktifkan milestone berikut otomatis.
