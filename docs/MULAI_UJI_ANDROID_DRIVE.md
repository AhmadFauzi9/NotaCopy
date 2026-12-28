# Mulai uji Google Drive Android QA

Gunakan APK **Google Drive Android QA ARM64** dari paket penyerahan terbaru. Jangan memakai APK lokal lama untuk pengujian Drive. Build ini juga mencakup aturan restore yang mempertahankan versi sekarang serta perbaikan dari laporan Android terakhir.

## Sebelum memasang

1. Di NotaCopy QA yang sekarang, simpan atau batalkan isian yang masih dikerjakan.
2. Buat backup lokal dan simpan di folder pribadi di luar penyimpanan internal aplikasi. Catat jumlah nota/draft serta total satu nota kontrol.
3. Pasang APK sebagai **pembaruan aplikasi yang sama**, bukan uninstall lalu instal ulang. Paket harus `id.notacopy.app.goal04qa`.
4. Jika diminta uninstall, atau muncul konflik tanda tangan/paket, hentikan dan kirim pesan kesalahannya. Jangan Hapus Data. Periksa juga nota/draft/pengaturan setelah update.

Client Android Google Cloud telah dilaporkan pengguna diedit ke package QA tersebut. SHA-1 signing QA harus tetap `D2:2F:29:F0:40:B5:72:EC:AD:95:51:83:36:5E:81:A6:F1:25:31:8A`. Tidak perlu mengimpor JSON Desktop ke HP.

## Pengujian awal

| ID | Cara uji | Hasil yang benar |
| --- | --- | --- |
| G01 | Buka Pengaturan → Cadangan Data | Ada Google Drive Android QA dan cadangan lokal; nota/pengaturan sebelum update tetap ada |
| G02 | Tekan Hubungkan Akun Google, pilih Gmail pribadi yang terdaftar sebagai penguji dan setujui izin Drive | Email akun yang benar tampil; tidak ada error konfigurasi/package/SHA-1 |
| G03 | Buat satu nota bernama QA DRIVE HP, simpan, lalu Backup Sekarang | Tunggu pesan verifikasi. File `.notacopy` aktual ada di Drive, folder `NotaCopy QA/Android-...`; riwayat tanggal/ukuran benar |
| G04 | Lakukan backup kedua dan Muat riwayat | Kedua backup tampil, tidak membuat folder perangkat baru setiap kali |
| G05 | Tekan Unduh & periksa | File lolos pemeriksaan integritas, tombol Pulihkan backup ini tersedia |
| G06 | Tekan Pulihkan backup ini lalu Batal | Tidak mengubah nota, draft, pembayaran atau pengaturan |
| G07 | Tutup penuh aplikasi, buka lagi, muat riwayat | Izin dapat digunakan lagi atau aplikasi meminta hubung ulang dengan jelas; folder perangkat sama |
| G08 | Putuskan internet, coba backup; sambungkan lalu muat riwayat dan coba lagi | Gagal dengan pesan jelas saat offline, tidak mengaku terverifikasi; data lokal tetap dan retry dapat berhasil |
| G09 | Putuskan Akun, tutup/buka, lalu hubungkan lagi Gmail yang sama | Status terputus setelah restart, file lama tetap di Drive, riwayat kembali setelah terhubung |

Jika G02 gagal, berhenti dahulu dan kirim pesan lengkap/screenshot tanpa token atau secret. Jangan menghapus akun Gmail atau data NotaCopy. Perubahan Google Cloud mungkin belum terbaca segera; pastikan package, SHA-1 dan test user benar sebelum mencoba lagi.

## Uji restore baru pada data QA

1. Buat nota A Rp1.000 lalu lunasi. Buat backup.
2. Edit A menjadi Rp1.500 dan bayar tambahan Rp500. Buat nota B serta draft C sesudah backup.
3. Unduh backup langkah 1 → Pulihkan backup ini → baca konfirmasi → setujui.
4. A harus tetap Rp1.500/lunas dengan pembayaran awal dan tambahan; B dan C tetap ada.
5. Pulihkan file yang sama lagi, lalu tutup/buka aplikasi. Jumlah nota/draft/pembayaran tidak boleh bertambah atau hilang.

Ini mempertahankan rekaman berdasarkan ID dan versi sekarang; bukan sinkronisasi atau penggabungan dua usaha dengan nomor nota yang sama. Jangan memakai data usaha yang belum dicadangkan untuk menyiapkan tes.

Laporkan `G01 PASS`, `G02 GAGAL — pesan ...`, dan seterusnya. Untuk restore tulis `RESTORE BARU PASS/GAGAL` disertai hasil A/B/C. Keberhasilan compile/build/pratinjau belum membuktikan login, upload/download atau restore nyata di HP.

Pengujian lebih lengkap AD01–AD11 tersedia di [GOAL05_PHASE08_ANDROID_QA.md](GOAL05_PHASE08_ANDROID_QA.md).
