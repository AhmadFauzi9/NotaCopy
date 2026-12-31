# Panduan paket QA 0.1.9 r7

Paket tersedia di src-tauri/target/qa-delivery/qa-0.1.9-r7-code1014-2026-12-31. Pilih installer Windows x64 r7 atau APK Android ARM64 code1014. Jangan tertukar dengan paket lama code1011, code1012 atau code1013.

## Sebelum melakukan pembaruan

1. Buka SHA256SUMS_QA_0_1_9_R7.txt dan cocokkan SHA256 berkas yang akan dipakai. Pada Windows, pemeriksaan dapat dilakukan dengan Get-FileHash.
2. Pastikan aplikasi tujuan adalah NotaCopy varian QA yang identitas dan sertifikatnya sama dengan versi yang terpasang. Jangan memakai data usaha nyata untuk percobaan.
3. Buat cadangan lewat aplikasi sebelum update. Catat jumlah nota, pembayaran, pelanggan dan pengaturan penting.
4. Tutup NotaCopy. Jalankan installer Windows atau buka APK Android, lalu pilih pembaruan. **Jangan uninstall atau menghapus data aplikasi.**
5. Jika sistem meminta uninstall, menolak sertifikat, atau memberikan pesan kesalahan, hentikan langkah itu dan catat pesannya. Jangan menghapus aplikasi lama untuk memaksakan pemasangan.

## Pemeriksaan singkat setelah update

1. Buka NotaCopy dan pastikan tidak crash. Versi Android harus 0.1.9/code1014.
2. Cocokkan jumlah nota, pembayaran, pelanggan, layanan, harga dan pengaturan dengan kondisi sebelum update.
3. Buka Transaksi, Pesanan, Layanan & harga, dan Cadangan data untuk meninjau tampilan terbaru.
4. Pastikan panel Drive muncul serta status akun dan jadwal sesuai keadaan aktual. Update bukan persetujuan untuk menyalakan jadwal baru.
5. Jika ada perbedaan perilaku, gunakan skenario terkait dalam laporan QA. Jangan membuat pembayaran percobaan pada nota pelanggan nyata.

## Scheduler dan batas yang perlu dipahami

Windows memerlukan sesi pengguna pemilik kredensial tetap login; jendela NotaCopy boleh tertutup. Android memerlukan koneksi serta izin background yang sesuai. Pada HP QA sebelumnya, Mulai otomatis dan penghemat baterai Tanpa pembatasan perlu diatur pemilik. Waktu eksekusi Android dapat ditunda sistem dan tidak dijamin setelah Force stop.

Pengujian alami tertutup sudah lulus pada Windows r4/r6 dan Android code1013. Jika menguji r7/code1014, simpan bukti paket baru secara terpisah: hash, job OS, kondisi UI tertutup, receipt dan file Drive beserta checksum. Jangan memindahkan PASS paket lama. Matriks restart dengan jadwal aktif, offline, pencabutan izin dan fault injection belum seluruhnya terverifikasi.

Pada siklus pengemasan ini, paket tidak dipasang otomatis dan jadwal tidak diubah. Tidak perlu menuliskan password, token atau kode autentikasi dalam percakapan. Hasil terperinci tersedia di LAPORAN_BUILD_ULANG_QA_0_1_9_R7.md dan HASIL_UJI_QA_0_1_9.csv.
