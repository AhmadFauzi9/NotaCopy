# Goal 05 Phase 08 — Native Windows QA

Lingkup: backup/pemulihan manual SQLite QA ke Google Drive. Browser QA tetap tersedia. Tidak ada sinkronisasi, jadwal background, APK, atau perubahan database usaha.

## Konfigurasi Google

1. Google Auth Platform → Clients → client **Desktop app**, bukan Web application.
2. File terbaru pengguna telah diperiksa: wrapper `installed`, Client ID Desktop `217919245890-b24to3a2m8n96c6jg4ae2popl1fi4qoq.apps.googleusercontent.com`. Secret tidak dicatat. Dua client sebelumnya adalah Web dan tidak dipakai untuk native. Jangan mengubah wrapper JSON secara manual.
3. Unduh JSON client Desktop dari Google Cloud. Jangan memasukkan JSON/secret/token ke Git atau chat.
4. Pada **NotaCopy Drive QA → Pengaturan → Cadangan data**, pilih **Impor konfigurasi Desktop**, lalu pilih JSON tersebut. Wrapper `installed` wajib; wrapper `web` dan Client ID Browser lama ditolak.
5. Pilih **Hubungkan Akun Google**, selesaikan persetujuan pada browser sistem. Akun Gmail harus terdaftar sebagai test user bila consent screen masih Testing. Gunakan proyek dengan Drive API aktif dan scope `drive.file`.

OAuth menggunakan PKCE S256, state acak, callback sementara `127.0.0.1` pada port dinamis, serta system browser. Tidak memerlukan Authorized JavaScript origins atau server tambahan untuk client Desktop. Callback ditutup setelah selesai/ditolak/timeout 3 menit. Desktop config dan refresh token masuk Windows Credential Manager; access token hanya di memori Rust. Client Secret tidak dikirim ke frontend. Refresh dilakukan saat diperlukan; izin yang dicabut/kedaluwarsa meminta hubung ulang. Status “Izin tersimpan” setelah restart berarti kredensial tersedia, bukan klaim koneksi internet telah diuji. Putuskan Akun menghapus refresh token lokal; tidak menghapus file Drive atau mencabut akses aplikasi lain.

Referensi: [OAuth Google untuk aplikasi desktop](https://developers.google.com/identity/protocols/oauth2/native-app), [penyimpanan keyring Windows](https://docs.rs/keyring/3.6.3/keyring/).

## Isolasi dan engine

- Build wajib `--features drive-windows-qa --config src-tauri/tauri.driveqa.conf.json`. Aksi native menolak identifier selain `id.notacopy.driveqa` dan build tanpa feature tersebut.
- Nama aplikasi **NotaCopy Drive QA**; data terpisah dalam app-config identifier itu, bukan `id.notacopy.app`. Jangan memakai data usaha untuk QA.
- Root Drive `NotaCopy QA`, subfolder `Windows-<deviceId>`. Device ID tetap setelah restart. Folder ID dipisahkan per akun. Production belum diaktifkan dan tidak dapat menggunakan jalur ini. Perangkat lain memperoleh subfolder berbeda.
- Folder dicari dahulu; ID baru disimpan sebelum create agar retry memakai ID sama. `drive.file` hanya dapat melihat file/folder yang boleh diakses aplikasi ini; bukan pemindaian seluruh Drive.
- `native_backup_engine` mengorkestrasi `backup.rs` existing: snapshot SQLite, manifest SHA-256 dan arsip `.notacopy`. Batas arsip QA 128 MB. Upload wajib diunduh ulang, diperiksa ukuran, checksum file, checksum manifest dan integritas SQLite sebelum sukses.
- Restore hanya dari unduhan terverifikasi sesi ini atau file lokal pilihan dialog. Meminta konfirmasi, memvalidasi ulang, membuat `.notacopy` pengaman bertipe `safety`, kemudian memakai transaksi/rollback dan perlindungan nomor nota pada restore lokal existing. Tidak mengubah schema atau rumus bisnis.
- Metadata folder/hasil verifikasi di file app-config terpisah; tidak menyimpan credential. Klaim riwayat “pernah diverifikasi” adalah bukti pemeriksaan lokal; unduhan/restore tetap memeriksa file terbaru.
- Engine dapat dipanggil adapter lain kelak. Tidak membuat Task Scheduler/WorkManager/in-app scheduler baru. Pemanggilan jadwal lokal existing juga dinonaktifkan khusus identifier Drive QA.

## Uji pengguna pada aplikasi Drive QA saja

1. Isi satu layanan dan nota QA dengan penanda nama mudah dikenali; catat totalnya. Bila aplikasi kosong, gunakan setup biasa dengan tarif QA pilihan sendiri.
2. Impor JSON Desktop dan hubungkan Gmail. Batalkan login sekali: pesan pembatalan harus jelas; coba lagi dan izinkan akses.
3. **Backup Sekarang**. Tunggu hasil verifikasi; periksa folder `NotaCopy QA/Windows-...`, riwayat, tanggal, ukuran dan ekstensi `.notacopy`.
4. Buat backup kedua. Pastikan tetap satu root dan satu subfolder perangkat, bukan folder baru setiap klik.
5. Tekan **Unduh & periksa**. Lokasi file lokal ditampilkan. Status berhasil hanya setelah validasi.
6. Tambahkan nota QA lain. Pilih backup pertama, unduh, lalu **Pulihkan backup ini** → Batal: data tidak berubah. Ulangi → **Pulihkan data QA**: data kembali ke checkpoint pertama. Aplikasi memuat ulang; arsip pengaman menyimpan keadaan sebelum restore.
7. **Ekspor .notacopy** lalu **Pulihkan file lokal** juga tersedia tanpa Google. Jangan menimpa satu-satunya salinan cadangan.
8. Tutup/buka aplikasi Drive QA. Device ID dan folder tetap; muat riwayat tanpa login ulang jika refresh token masih sah. Tunggu >1 jam untuk menguji access token diperbarui otomatis.
9. Putuskan internet, coba backup/riwayat: pesan koneksi, tanpa klaim berhasil. Sambungkan dan coba lagi. Bila upload sempat diterima Google tetapi readback gagal, muat riwayat dahulu; file dapat ada dengan status belum diperiksa.
10. Cabut izin aplikasi melalui pengaturan akun Google, lalu muat riwayat. Hubungkan ulang bila diminta. Token refresh Google Testing dapat berakhir sesuai kebijakan Google.
11. Putuskan Akun, restart: tidak lagi terhubung; file Drive tetap ada. Hubungkan ulang: gunakan folder sama untuk akun/perangkat yang sama.

Catat PASS/FAIL/NOT VERIFIED per langkah. Keberhasilan browser tidak dianggap bukti keberhasilan OAuth/Drive native. Detail hasil otomatis dan lokasi artifact dicatat dalam TESTING.md/PROGRESS.md setelah build.

## Hasil akun Windows QA nyata

Pengguna berhasil mengimpor konfigurasi Desktop dan login. Upload/readback, riwayat, download terpisah, ukuran/checksum arsip serta SQLite, dan reuse folder/device lulus pada executable Windows QA. Arsip uji 192.827 byte. Hasil restart/restore/expiry/offline mengikuti matriks TESTING.md; jangan menyamakan pengujian ini dengan seluruh skenario Google.

Pembaruan akhir Windows nyata: pengguna menekan konfirmasi restore; aplikasi memuat ulang tanpa error dan arsip pengaman `backupType=safety` terbentuk. Setelah restart proses QA, refresh token berhasil dipakai membuka riwayat Google tanpa login ulang; folder dan identitas perangkat tetap sama. Status akhir ini menggantikan status menunggu impor/login pada catatan pengujian sebelumnya. Kedaluwarsa alami, revoke/cancel login, jaringan Google benar-benar terputus saat transfer, kegagalan restore/power-loss nyata dan installer Windows bersih tetap NOT VERIFIED. Tidak ada file Drive yang dihapus.
