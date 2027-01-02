# Daftar barang ATK dan jasa tersimpan

Tanggal: 1 Januari 2027. Kelanjutan Tahap B Custom Item/ATK, versi pengembangan tetap QA 0.1.9. Hasil tersedia melalui web, belum menjadi paket Windows/Android baru.

## Audit dan keputusan

Katalog existing sudah menyimpan `Service` melalui repository bersama. Tahap B sebelumnya menambahkan metadata opsional `itemType` dan dialog Custom / ATK, tetapi editor pengaturan belum membedakan kelompoknya. Semua kartu pilihan di Buat Nota juga masih bercampur. Tidak diperlukan database atau proses hitung baru.

Pemisahan memakai metadata eksplisit Barang/Jasa, bukan menebak nama atau memindahkan seluruh layanan satuan. Jilid, laminasi dan scan existing tetap di kelompok Layanan. Barang/jasa yang sebelumnya disimpan melalui dialog Custom / ATK otomatis masuk kelompok Barang ATK / Jasa.

## Perubahan

- Pengaturan → Layanan & harga mempunyai dua pilihan kelompok: **Layanan** dan **Barang ATK / Jasa**, memakai gaya tab existing.
- Setiap kelompok menampilkan kartu masing-masing dengan pencarian dan filter aktif/nonaktif existing. Tombol Tambah mengikuti kelompok yang dipilih.
- Barang baru langsung terpilih dan nama mendapat fokus. Jenis Barang ATK atau Jasa, nama, kode, satuan dan harga dapat diatur pada editor existing.
- Harga awal barang/jasa kosong; wajib diisi sebelum disimpan. Rp0 tetap sah jika sengaja dimasukkan, dengan konfirmasi gratis existing saat digunakan.
- Barang/jasa memakai harga per satuan, tanpa pilihan ukuran kertas. Tarif grosir satuan tetap memakai engine existing.
- Simpan perubahan menerapkan draft; Batal meminta konfirmasi dan mengembalikan data tersimpan. Perubahan belum disimpan tidak masuk katalog nota.
- Buat Nota mempunyai kelompok kartu **Layanan** dan **Barang ATK / Jasa** yang terpisah. Pencarian nama/kode tetap satu. Menekan kartu memakai harga katalog secara otomatis; jumlah dan perubahan harga item tetap menggunakan editor existing.
- Snapshot nota tetap terpisah dari perubahan harga master berikutnya.

Tidak mengubah CSS, palet/token global, schema, nomor nota, pembayaran, Pesanan, Piutang, scheduler, backup engine, versi atau signing. Tidak membuat fitur stok, supplier atau barcode. Tidak membuat EXE/APK, memasang aplikasi, mengubah data usaha atau push GitHub.

## File pengembangan

- `src/domain/catalogGroups.ts`, `catalogGroups.test.ts`: pengelompokan eksplisit dan enam regresi katalog.
- `src/features/services/ServicesPage.tsx`: kelompok katalog dan editor barang/jasa, reuse draft/save/cancel existing.
- `src/features/services/serviceEditor.ts`: draft barang/jasa, kode unik, harga kosong dan satuan tanpa kertas.
- `src/features/services/serviceDraft.ts`: validasi metadata, nama, satuan dan harga wajib.
- `src/features/invoice/InvoiceBuilder.tsx`: pemisahan kartu menggunakan ServiceCarousel dan kartu existing.
- `scripts/catalog-groups-smoke.mjs`, `catalog-groups-checks.mjs`: pengujian browser terisolasi dan pencatatan pemeriksaan.
- Dokumentasi aktif, panduan dan CSV tahap B diperbarui tanpa menghapus hasil historis.

## Pengujian aktual

| Pemeriksaan | Hasil | Batas bukti |
|---|---|---|
| Vitest | PASS_AUTO, 584 tes / 70 file | Termasuk 6 tambahan katalog, bukan 584 tes baru |
| Typecheck, lint, frontend build | PASS_AUTO | Warning chunk >500 kB existing masih ada |
| Rust library `drive-windows-qa` | PASS_AUTO, 91 lulus / 1 ignored | Pengujian host; bukan runtime scheduler tertutup |
| Katalog barang dan jasa | PASS_BROWSER, 320/399/768/1440 × terang/gelap | Tambah, fokus nama, simpan, reload, batal tambah/edit, jenis jasa, harga otomatis, dua item total Rp6.500, tanpa overflow halaman |
| Regresi kegagalan simpan/master, retry, Rp0 dan ganti layanan | PASS_BROWSER | Data browser terisolasi, tanpa menyentuh data usaha |
| Rekap Smart Input | PASS_BROWSER, 8 kombinasi | Tambah custom dan koreksi konteks existing |
| Smart Input angka ambigu | PASS_BROWSER, 8 kombinasi | Regresi parser/UI sebelumnya |
| Paket Windows/Android terbaru, backup/restore metadata pada aplikasi terpasang | NOT VERIFIED | Tidak dibuat atau dipasang paket baru |

Seluruh pengujian browser memakai konteks Edge terpisah. Tidak ada dummy yang ditulis ke database usaha. Hasil Rust tidak dinyatakan sebagai PASS_NATIVE atau PASS_SCHEDULER_RUNTIME.

## Bukti dan pelestarian tampilan

Direktori lokal: `src-tauri/target/catalog-groups-2027-01-01/`.

- `before-settings-*`, `before-invoice-*`: baseline sebelum perubahan, 4 lebar × 2 tema.
- `after-settings-*`, `after-invoice-*`: halaman setelah pemisahan sebelum membuat data QA.
- `catalog-*`: barang dan jasa setelah disimpan pada editor.
- `selected-*`: kartu terpisah dan harga otomatis pada nota.
- `results.json`, `checks.json`, log typecheck/lint/Vitest/frontend build.

Kartu dan carousel menggunakan markup/class existing. Perbedaan yang disengaja: tab kelompok pada pengaturan, judul kelompok kartu pada Buat Nota, field jenis Barang/Jasa dan label harga satuan. Berkas CSS/global theme/native tidak diedit. Screenshot full-page pada elemen sticky dapat menampilkan posisi header berbeda saat tangkapan digabung; ini tidak diklaim sebagai perbandingan pixel identik atau bukti perangkat fisik.

Risiko yang tersisa: metadata dan alur ini belum diuji melalui paket native baru maupun backup/restore aplikasi terpasang. Data lama tidak dimigrasi. Tidak ada bug gagal tes yang masih diketahui pada cakupan di atas.

## Cara meninjau

Gunakan [panduan langkah demi langkah](PANDUAN_UJI_WEB_CUSTOM_ITEM_DAN_ATK.md), bagian tambahan katalog tersimpan. Web: `http://localhost:5173/pengaturan?bagian=services`; akses langsung editor demo juga tersedia di `/layanan`.

Posisi sekarang: penyempurnaan Tahap B source/web siap ditinjau. Berikutnya: tinjauan pemilik; A QA native source terbaru menunggu izin paket, sisa C Smart Input, D/E AI Offline, F/G VN dan pengelolaan model, H stabilisasi, I lisensi/distribusi ditunda, J beta, K peluncuran, L pemeliharaan. Tidak melanjutkan tahap berikutnya secara otomatis.
