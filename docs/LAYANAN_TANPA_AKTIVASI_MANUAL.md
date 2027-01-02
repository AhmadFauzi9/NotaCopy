# Layanan tanpa Aktif/Nonaktif

Tanggal: 1 Januari 2027. Keputusan pemilik menggantikan alur aktivasi layanan sebelumnya.

## Perubahan

- Sakelar dan badge Aktif/Nonaktif dihapus dari kartu serta Detail layanan. Edit dan Hapus tetap pada area tindakan existing dengan ukuran 36 × 36 px.
- Layanan yang sudah diberi harga langsung tersedia pada katalog pemakaian bersama: Buat Nota, Kalkulator dan Smart Input. Layanan lama dengan flag nonaktif juga dapat dipilih tanpa aktivasi manual.
- ATK bawaan yang belum memiliki harga tetap terlihat di pengaturan; setelah Edit harga dan Simpan langsung dapat dipakai. Harga kosong tidak dianggap harga gratis; Rp0 eksplisit tetap sah.
- Fungsi Hapus tetap memakai konfirmasi dan perlindungan layanan yang telah dipakai transaksi. Penghapusan tidak dipaksa melewati validasi existing.
- Petunjuk setup tidak lagi menyuruh menonaktifkan layanan.

Field `active` lama tetap dibaca/disimpan demi kompatibilitas backup dan kontrak existing; tidak ada migrasi atau penulisan massal saat membaca. `availableCatalogServices` memberikan katalog operasional dalam memori, memakai penanda harga existing. ATK opsional yang belum diisi harganya tetap tidak memblokir setup layanan fotokopi. Nomor nota, harga snapshot, transaksi dan pembayaran tidak diubah. Tidak ada perubahan CSS global, ukuran kertas, pelanggan, scheduler atau versi.

## Pengujian aktual

Typecheck, lint, 601 Vitest pada 72 file dan frontend build lulus. Jumlah tes berkurang karena delapan tes fitur aktivasi yang dihapus digantikan tiga regresi ketersediaan katalog (606 − 8 + 3).

Browser Edge terisolasi pada 320/399/768/1440 piksel dan dua tema memeriksa: sakelar/badge tidak ada; harga Rp2.500 langsung tersedia di Nota setelah Simpan; flag nonaktif katalog lama tidak menyembunyikan barang; reload tidak menulis ulang flag lama; Detail tidak menampilkan Aktif/Nonaktif; tidak ada overflow horizontal. Bukti: `src-tauri/target/services-without-activation-2027-01-01/`.

Regresi ATK bawaan dijalankan melalui `scripts/default-goods-smoke.mjs`; bukti `src-tauri/target/default-goods-2027-01-01/`. Pengujian memakai konteks browser baru, tanpa database usaha nyata. Source native/scheduler tidak diubah; tidak mengklaim revisi ini telah diuji pada perangkat native.

## Panduan web

1. Buka Pengaturan → Layanan & harga. Kartu hanya memiliki Edit dan Hapus; status Aktif/Nonaktif tidak ada.
2. Pilih Barang ATK/Jasa → Edit Pulpen. Isi harga dan Simpan.
3. Buka Buat Nota; Pulpen langsung tersedia tanpa aktivasi.
4. Layanan tidak diperlukan dapat dihapus melalui Hapus dan konfirmasi, selama diizinkan aturan penghapusan existing.

File: ServicesPage.tsx, CatalogPriceGate.tsx, DemoProvider.tsx, serviceAvailability.ts beserta tesnya, skrip regresi dan dokumentasi. Helper/tes aktivasi yang sudah tidak dipakai dihapus. Bukti aktivasi sebelumnya merupakan sejarah, bukan perilaku saat ini.

Posisi B/UI siap ditinjau web. Berikutnya QA native source terbaru setelah persetujuan. Tidak membuat EXE/APK, menaikkan versi, atau push GitHub.
