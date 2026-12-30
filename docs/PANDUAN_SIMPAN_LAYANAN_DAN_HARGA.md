# Simpan dan batalkan perubahan Layanan & harga

Perubahan di Pengaturan → Layanan & harga sekarang berupa draft. Nama, kode, jenis, satuan, status aktif, favorit, tarif per ukuran, rentang grosir, penambahan dan penghapusan layanan baru diterapkan setelah **Simpan perubahan**. Tombol simpan rentang yang terpisah digabung ke tombol ini.

Berpindah kartu layanan atau ukuran kertas dalam editor tetap mempertahankan draft pada halaman yang sama. Ini belum menulis katalog. Menu Ukuran kertas yang terpisah tetap mengikuti perilaku sebelumnya.

## Cara memakai

1. Buka **Pengaturan → Layanan & harga**, lalu pilih layanan.
2. Ubah informasi atau tarif. Untuk layanan baru, tekan **Tambah**: kartu baru langsung terpilih dan teks Nama layanan terfokus agar bisa diganti.
3. Lengkapi tarif/rentang yang diperlukan. Template grosir baru tetap dua baris, 1–100 dan 101+.
4. Tekan **Simpan perubahan**. Tunggu feedback berhasil. Semua draft layanan pada halaman diterapkan bersama melalui proses katalog existing.
5. Untuk membatalkan, tekan **Batal**, kemudian **Buang perubahan** pada konfirmasi. Data kembali ke keadaan tersimpan; layanan baru yang belum disimpan juga dibuang, dan penghapusan yang belum disimpan dibatalkan.
6. **Batal** di dalam dialog konfirmasi berarti tetap mengedit draft, bukan membuangnya.

Pindah kategori/menu atau menekan Kembali saat masih ada draft memerlukan konfirmasi. Reload/tutup tab browser memakai peringatan bawaan browser. Saat penyimpanan berjalan, jangan meninggalkan halaman; aplikasi menahan tindakan tersebut. Jika penyimpanan gagal, draft tetap tersedia untuk diperbaiki dan dicoba lagi.

## Pengujian langkah demi langkah

Gunakan layanan/data QA. Perangkat nyata setelah revisi ini **NOT VERIFIED**; jangan menganggap hasil browser sebagai hasil Windows/Android terpasang.

1. Catat nama, tarif satu/dua sisi, favorit dan status aktif layanan uji.
2. Ubah nama/tarif/favorit/status, tanpa menyimpan. Tekan Batal lalu batalkan dialog: draft tetap ada. Ulangi Batal dan konfirmasi Buang perubahan: seluruh nilai semula kembali.
3. Tambah layanan uji. Pastikan kartu terpilih dan Nama layanan terfokus. Batalkan: layanan baru hilang. Ulangi tambah dan Simpan: layanan tetap ada setelah reload.
4. Ubah tarif A4, pindah A3 dan ubah tarif A3. Tekan Simpan sekali, lalu periksa kedua ukuran setelah membuka ulang.
5. Ubah rentang grosir dan tarif pertamanya; periksa tarif dasar tetap sinkron. Batalkan dan periksa nilai lama. Ulangi lalu Simpan dan periksa nilai baru.
6. Coba nama kosong, harga negatif/pecahan dan rentang bertumpuk. Penyimpanan harus ditolak dengan feedback, tanpa mengubah katalog tersimpan.
7. Ubah layanan baru dari Fotokopi menjadi Satuan, isi tarif satuannya lalu Simpan. Tidak boleh ada tarif dua sisi kosong/NaN yang dikirim ke penyimpanan.
8. Hapus layanan uji yang belum pernah dipakai: setelah konfirmasi hapus, perubahan masih menunggu Simpan. Batal harus memulihkannya. Ulangi dan Simpan untuk menerapkan penghapusan.
9. Coba menghapus layanan yang sudah dipakai transaksi. Perlindungan existing tetap harus menolak, termasuk jika namanya baru diubah dalam draft.
10. Buat draft lalu pindah kategori, menu lain atau Kembali. Batalkan dialog untuk tetap mengedit; konfirmasi Buang perubahan untuk pergi tanpa menyimpan. Uji juga reload browser.
11. Pada simulasi kegagalan penyimpanan, data lama harus tetap ada, draft tetap terlihat dan tombol Simpan dapat dicoba lagi. Klik ganda tidak boleh membuat operasi bersamaan.
12. Ulangi pemeriksaan visual pada kedua tema, HP dan desktop. Warna serta susunan editor existing tetap, dengan kelompok Simpan/Batal di bagian bawah editor layanan.

## Hasil aktual revisi source/web

- **PASS otomatis:** 447 Vitest / 59 file, typecheck, lint tanpa warning dan frontend build. Warning ukuran chunk PDF existing tetap ada.
- **PASS browser:** 8 alur pada 320/399/768/1440 terang/gelap untuk draft tanpa penulisan katalog, Simpan bersama, Batal/lanjut edit, pemilihan/fokus layanan baru, kategori/menu dan reload.
- **PASS browser/adapter:** 4 kasus pada 399/1440 untuk penyimpanan tertahan, klik ganda, gagal/retry, staging tambah/hapus dan Kembali browser.
- **PASS browser:** 2 alur pada 399/1440 untuk pembatalan aktif/favorit, validasi nama/tarif, perlindungan hapus layanan terpakai, pergantian jenis Satuan dan isolasi tarif per ukuran.
- Bukti dan screenshot: `artifacts/service-explicit-save/` (`results.json`, `failure-and-back.json`, `validation-and-paper.json`). Simulasi gagal/retry memakai adapter browser; bukan server/native nyata.
- **NOT VERIFIED:** keyboard/perangkat Android, tutup jendela Windows native dan paket terpasang sesudah revisi. Tes Rust tidak dijalankan ulang karena source Rust tidak berubah.

Tidak ada build EXE/APK, uninstall, reset database, perubahan identitas/signing atau push. Scheduler, backup engine, snapshot transaksi dan endpoint katalog native tidak dirombak. Validasi serta penyimpanan katalog existing tetap menjadi batas terakhir sebelum data diterapkan.

Skrip/panduan QA historis yang masih mengharapkan autosave layanan atau tombol Simpan rentang harga perlu mengikuti alur Simpan bersama di dokumen ini; keduanya bukan perilaku aktif revisi ini.
