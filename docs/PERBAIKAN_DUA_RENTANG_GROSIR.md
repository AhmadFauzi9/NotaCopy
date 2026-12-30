# Perbaikan default dua rentang harga grosir

Penyebab tiga baris pada tinjauan web adalah data contoh Fotokopi/Print lama. Template editor layanan baru tetap dua rentang. Data contoh awal kini disamakan menjadi 1–100 dan 101 ke atas, termasuk tarif setiap ukuran kertas.

Katalog demo tersimpan hanya disesuaikan saat satu layanan benar-benar identik dengan contoh lama, dibandingkan seluruh objek layanan beserta tarif per ukuran. Perubahan nama, tarif, rentang, ukuran, atau ID custom membuat layanan tersebut dipertahankan utuh. Pembacaan tidak menimpa storage. Tidak ada reset, pemotongan tarif pengguna, perubahan transaksi/snapshot lama, atau perubahan repository SQLite/native.

Hasil otomatis: 436 Vitest/58 file, typecheck, lint dan build frontend PASS; warning ukuran chunk PDF existing. Tujuh tes repository baru melindungi batas 100/101, harga per ukuran, kompatibilitas contoh lama, pembacaan tanpa menulis storage, layanan yang dimodifikasi dan layanan custom tiga rentang. Dua kasus batas 101 ditambahkan pada regresi kalkulasi bersama; ekspektasi yang memakai katalog demo disesuaikan ke default baru. Engine perhitungan tetap.

Hasil browser: 12 kasus PASS; 8 kombinasi 320/399/768/1440 terang/gelap untuk Fotokopi, Print, ukuran A3 dan layanan baru; 4 kasus kompatibilitas contoh lama serta pelestarian layanan modifikasi pada 399/1440. Bukti: artifacts/wholesale-two-defaults/. Perangkat nyata dan paket native setelah revisi NOT VERIFIED; tidak membangun EXE/APK.

Langkah tinjauan:

1. Refresh penuh web QA, lalu buka Pengaturan → Layanan & harga.
2. Pada layanan contoh yang belum diubah, periksa 1–100 dan 101+; periksa juga ukuran kertas lain.
3. Tambah layanan baru, isi nama/tarif lalu aktifkan grosir: template awal harus dua baris. Tarif yang kosong tetap perlu dilengkapi sebelum disimpan.
4. Pastikan Tambah rentang tetap tersedia jika memang diperlukan lebih dari dua tingkat.
5. Pada layanan sendiri yang sebelumnya disimpan dengan tiga rentang, pastikan ketiganya tetap ada dengan harga semula.
6. Periksa batas 100/101 pada simulasi; transaksi lama tetap memakai snapshot harga sebelumnya.

Hasil perangkat diisi setelah pengujian nyata, bukan disalin dari browser.
