# Layanan default dan pengisian harga awal

31 Desember 2026. Berlaku pada katalog usaha yang belum pernah tersimpan, bukan penambahan massal pada instalasi pengguna existing. Tidak menaikkan versi atau membuat EXE/APK.

| Layanan | Kode |
|---|---|
| Fotocopy A4 | FC-A4 |
| Fotocopy F4 | FC-F4 |
| Print hitam putih A4 | PR-BW-A4 |
| Print hitam putih F4 | PR-BW-F4 |
| Print warna A4 | PR-C-A4 |
| Print warna F4 | PR-C-F4 |
| Jilid spiral | JLD-SP |
| Laminasi A4 | LM-A4 |
| Scan dokumen | SC-DOC |

Nama/kode mengikuti demo existing ditambah varian F4 yang disebut pengguna. Placeholder Layanan custom pada demo tidak dijadikan layanan usaha default. Harga demo tidak disalin. Harga grosir default nonaktif; template dua rentang existing tetap dapat diaktifkan dan diisi.

## Perilaku

Katalog native yang belum tersimpan (`load_catalog` menghasilkan null) menampilkan sembilan layanan ini. Membaca katalog tidak menjalankan save atau seed database. Pengguna mengisi tarif pada Layanan & harga lalu **Simpan perubahan** lewat mekanisme existing. Setelah disimpan, katalog tersebut selalu dimuat kembali; katalog existing termasuk services kosong tidak ditambah atau diganti.

Tarif awal ditampilkan kosong. Penanda opsional `initialPriceFields` di JSON katalog membedakan belum diisi dengan tarif Rp0 yang sengaja diketik. Angka backing0 untuk kompatibilitas model/SQLite tidak dianggap harga yang sudah dikonfigurasi. Tidak menggunakan NaN/null sebagai harga tersimpan, tidak menambah schema/migrasi. Penanda disimpan bersama JSON katalog existing. Akses Buat Nota dibatasi selama ada tarif default layanan aktif yang masih ditandai belum diisi. Fotocopy/print memerlukan satu sisi dan dua sisi; layanan satuan hanya tarif dasar. Tarif ukuran lain tidak mengesahkan ukuran default. Pengisian grosir valid juga dapat menyelesaikan penanda.

Pesan **Isi harga layanan terlebih dahulu** muncul otomatis ketika membuka Buat Nota; tombol menuju Layanan & harga. Layanan yang belum dipakai dapat dinonaktifkan. Pengguna dapat menyimpan bertahap; akses nota tetap menunggu seluruh layanan aktif selesai. Batal menggunakan dialog/discard existing dan tidak menghapus penanda harga yang belum tersimpan.

Halaman/demo berharga existing tetap sama. Nilai0 pada katalog lama tanpa penanda tetap mengikuti aturan gratis existing; tidak dipaksa setup ulang. Tidak mengubah transaksi, nomor nota, harga snapshot, pembayaran, scheduler atau data usaha. Tidak ada perubahan CSS global/desain kartu.

## Hasil pengujian

- PASS500Vitest/66file, termasuk9tes baru untuk factory, pengisian0, dua sisi, layanan nonaktif/lama, grosir, ukuran berbeda, katalog tersimpan dan adapter load/save.
- PASS typecheck, lint dan frontend build. Warning ukuran chunk PDF existing. Tidak membuat paket distribusi.
- PASS4browser:399/1440 terang/gelap. Sembilan layanan tersedia; fieldharga kosong; pengeditan belum menyimpan; simpan mengangkat pembatas setelah layanan aktif lengkap; tidak ada overflow.
- PASS2alur lengkap:9layanan aktif awal, Batal mengembalikan field kosong, pengisian9layanan termasuk harga0, simpan dan buka Buat Nota.
- Tes adapter memakai mockinvoke. Ini bukan PASS instalasi Windows/Android nyata; persistensi JSON diuji pada kontrak adapter dan bukan pada database pengguna. Source Rust/schema tidak berubah pada pekerjaan ini.

## Panduan tinjauan web

1. Buka [simulasi instalasi awal terisolasi](http://localhost:5173/artifacts/initial-catalog/fixture.html). Ini tidak menulis katalog usaha atau katalog demo normal.
2. Buat Nota menampilkan pesan isi harga; tekan Isi harga layanan.
3. Periksa sembilan kartu/kode. Pilih FC-A4: kedua tarif masih kosong.
4. Isi harga, tekan Batal lalu Buang perubahan: kembali kosong. Isi lagi dan Simpan perubahan untuk menerapkan.
5. Lengkapi layanan lain yang aktif atau nonaktifkan layanan belum dipakai lalu simpan. Buat Nota baru dapat dibuka setelah selesai.
6. Harga0 yang diketik sengaja dianggap terisi; konfirmasi harga gratis existing tetap berlaku saat digunakan pada nota.
7. Reload simulasi ini memulai kondisi kosong lagi karena repository uji terisolasi. Ini bukan perilaku reset katalog usaha. Mode demo normal di `/layanan` tetap memakai harga demo yang ada.

Screenshot dan hasil JSON di `artifacts/initial-catalog/`: gate/blank terang dan gelap, browser-results.json, full-results.json, vitest.log, build.log. Fixture `?one` menonaktifkan delapan layanan hanya untuk uji jalan singkat; fixture tanpa parameter memakai9aktif.

File produk: `domain/initialCatalog.ts`, `domain/models.ts`, `repositories/sqlite/SqliteRepositories.ts`, `features/services/ServicesPage.tsx`, `features/services/CatalogPriceGate.tsx`, dan `App.tsx`. Tidak mengubah seed harga demo, native scheduler, schema atau sertifikat.

Belum diverifikasi: fresh install paket pada perangkat Windows/Android dan buka ulang setelah proses native berhenti. Paket menunggu persetujuan terpisah; jangan uninstall/reset data untuk menguji ini.
