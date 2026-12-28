# Goal 05 — Phase 08: Google Drive Backup Browser QA

Status diperbarui 28 Desember 2026: **koneksi akun nyata dan satu backup upload/download berhasil dibuktikan melalui laporan pengguna**, screenshot dan dua file unduhan identik. Ini belum menutup seluruh checklist akun nyata. Goal SI, Gemma, Qwen, dan Whisper dijeda. Native, cloud sync, backup otomatis Google, dan Phase 09 Licensing tidak dikerjakan.

## Hasil akun nyata yang sudah diterima

Pengguna memberikan screenshot status Terhubung, pesan upload/readback berhasil, riwayat satu file terverifikasi, serta dua file `NotaCopy-QA-2026-12-28T08-32-40-048Z-df2745a6-af0c-44eb-917d-811b6e969fd9.json` dan versi bernama ` (1).json`. Menurut pengguna, **versi (1) diunduh langsung dari Google Drive**. Asal tombol unduh file tanpa (1) tidak disebutkan secara eksplisit; pemeriksaan tidak menebaknya.

Pemeriksaan lokal read-only kedua file di folder Downloads:

- Ukuran file masing-masing **10.352 byte**, identik byte per byte.
- SHA-256 file keduanya: `a84828ffc6e803a3accb351162c0dd4fd2c6dd2f87702c64d0bb95661024b48d`.
- Format `NotaCopy browser QA backup`, version1, source `browser-mock`; ukuran payload manifest/aktual sama-sama **8.773 byte** dan checksum payload cocok.
- Validator `validateBrowserBackup` aplikasi menerima kedua file. Isi: **6 transaksi, 3 pelanggan, 7 layanan, 25 ukuran kertas**, tanpa item workspace. Ini verifikasi struktur/jumlah, bukan klaim setiap nilai bisnis sudah dibandingkan pengguna.
- Tidak ditemukan key credential `access_token`, `refresh_token`, `client_secret`, atau `authorization` pada payload yang diperiksa. Bukan audit seluruh storage/session pengguna.
- File tidak diubah, tidak diunggah ulang, tidak disalin ke repository, dan tidak digunakan untuk restore.

| Cakupan | Hasil aktual |
| --- | --- |
| G08-02 koneksi Gmail nyata | PASS berdasarkan screenshot akun Terhubung |
| G08-04 upload dan readback backup nyata | PASS berdasarkan screenshot sukses/riwayat dan file unduhan |
| Integritas unduhan langsung Drive | PASS berdasarkan keterangan sumber file (1), persamaan byte/hash dan validator aplikasi |
| Tombol Unduh & periksa pada akun nyata | BELUM DIKONFIRMASI secara terpisah; asal file tanpa (1) belum disebutkan |
| Isi bisnis dibanding checkpoint QA pengguna | BELUM DIKONFIRMASI; struktur/jumlah file valid |
| Folder satu/tidak ganda, backup kedua, revoke/reconnect, reload, offline dan expiry akun nyata | BELUM DIUJI / belum dilaporkan |

Peringatan Google belum memverifikasi aplikasi pada screenshot merupakan peringatan aplikasi Testing; bukan bukti file backup rusak. Tahap ini tetap Browser QA, bukan persetujuan distribusi produksi.

## Membuka pengujian

- URL utama: **http://localhost:5173/pengaturan?bagian=backup**.
- Origin alternatif `http://127.0.0.1:5173` sudah terdaftar OAuth, tetapi server existing saat ini hanya merespons `localhost`; gunakan URL utama di atas. Tidak menjalankan server kedua.
- Gunakan tab browser biasa dan data QA; jangan membuka aplikasi native untuk pengujian ini.
- Pengguna telah mengonfirmasi kedua origin terdaftar pada **Authorized JavaScript origins** di OAuth Web Client. Origin tidak mencakup path `/pengaturan`. `localhost` dan `127.0.0.1` merupakan dua origin berbeda, begitu pula port lain.
- Server Vite existing port 5173 digunakan kembali. Jika perlu memulai ulang: `pnpm.cmd dev --host localhost --port 5173 --strictPort`. Jangan menjalankan dua Vite untuk proyek ini.

Konfigurasi di `.env.local` (di-ignore Git), dengan contoh publik di `.env.example`:

```dotenv
VITE_GOOGLE_CLIENT_ID=<OAuth Web Client ID milik Anda>
VITE_GOOGLE_DRIVE_BROWSER_QA=true
VITE_GOOGLE_OAUTH_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Client ID yang diberikan pengguna telah dimasukkan ke konfigurasi lokal. Client ID adalah identitas publik frontend; tidak ada Client Secret, API key, service account, refresh token, atau backend baru. Perubahan env memerlukan reload/restart Vite bila belum terbaca. Fitur dibatasi `import.meta.env.DEV` dan browser non-native.

## Alur dan cakupan data

1. Buka **Pengaturan → Cadangan data**.
2. Tekan **Hubungkan Akun Google**, lalu pilih Gmail pribadi penguji pada jendela Google. Jangan berikan password/token ke chat atau log aplikasi.
3. Setujui akses file Drive yang diminta aplikasi. Jika OAuth masih Testing, Gmail harus ada di daftar Test users Google Cloud. Jika Google menolak akun/origin, catat pesan; jangan mematikan proteksi browser.
4. Status akun harus **Terhubung**, disertai alamat akun yang dikembalikan Drive API.
5. Aplikasi mencari folder milik akun bernama **NotaCopy QA** yang dapat diakses oleh aplikasi. Bila belum ada, aplikasi membuat satu folder. Riwayat berasal dari daftar file Drive, bukan baris contoh lokal.
6. Tekan **Backup Sekarang**. Snapshot berisi transaksi/draft, pelanggan, layanan, ukuran, pengaturan, dan sesi nota dari provider/repository mock browser saat tombol ditekan. Data demo seed juga termasuk jika masih ada. Tidak membaca SQLite, AppData produksi, atau seluruh localStorage.
7. Setelah upload, aplikasi mengunduh file yang baru diunggah untuk membandingkan ukuran, SHA-256 file, serta manifest/data. Pesan berhasil baru tampil setelah pemeriksaan ini cocok.
8. Baris riwayat menampilkan tanggal Drive, ukuran file, dan status pemeriksaan pada sesi ini. Klik **Unduh & periksa** untuk memeriksa ulang dan menyerahkan file valid ke unduhan browser.
9. **Putuskan Akun** menghapus token dari memori dan mencoba mencabut izin Google; tidak menghapus file/folder. Jika pencabutan tidak terkonfirmasi, aplikasi memberi tahu dan koneksi lokal tetap diputuskan.

Format browser adalah satu JSON envelope dengan manifest `format: "NotaCopy browser QA backup"`, `formatVersion: 1`, `source: "browser-mock"`, `backupType: "manual"`, waktu Unix, nama data, ukuran byte UTF-8 dan SHA-256. `data` berupa string JSON snapshot agar byte checksum konsisten. Nama file unik `NotaCopy-QA-<waktu>-<UUID>.json`; batas 5 MiB. Pemeriksaan ukuran/checksum mengikuti konsep manifest backup existing, tetapi **bukan file SQLite/native `.notacopy`** dan belum menyediakan restore. Checksum mendeteksi ketidakcocokan data; bukan enkripsi atau jaminan keaslian dari pihak lain.

## Izin, sesi dan folder

- Menggunakan [Google Identity Services token model](https://developers.google.com/identity/oauth2/web/guides/use-token-model), scope hanya `https://www.googleapis.com/auth/drive.file`. Token hanya pada memori instance adapter; tidak masuk localStorage, sessionStorage, database, manifest, URL, atau log.
- Refresh halaman menghilangkan token; lakukan login kembali. Token yang kedaluwarsa/401 meminta hubungan ulang melalui klik pengguna, tanpa refresh token atau otorisasi latar belakang.
- Identitas akun memakai Drive `about.get` dengan field user yang diperlukan, yang [mendukung scope drive.file](https://developers.google.com/workspace/drive/api/reference/rest/v3/about/get).
- Pencarian folder, penguncian antar-tab satu origin, single-flight dalam sesi, dan ID folder yang dihasilkan Google dipakai untuk menghindari duplikat. Hanya ID folder/operasi per permission ID akun disimpan di repository browser; tidak menyimpan email/token. ID dicatat sebelum create agar retry setelah respons terputus tidak membuat ID folder baru.
- **Batas scope:** `drive.file` hanya dapat melihat file/folder yang dibuat atau dibuka untuk aplikasi ini. Folder bernama sama yang dibuat manual atau oleh OAuth app lain mungkin tidak terlihat. Aplikasi tidak mengklaim dapat memeriksa seluruh Drive; tidak meminta scope Drive penuh. Jika sudah ada folder QA dari luar aplikasi dan Anda ingin wajib memakainya, jangan lanjut membuat backup sebelum akses folder direncanakan. Integrasi Picker belum termasuk konfigurasi saat ini.
- Jika ada beberapa folder lama yang sudah dapat diakses, aplikasi memakai folder tertua yang ditemukan, tanpa membuat folder baru, memindahkan isi, atau menghapus folder lain. Tidak ada operasi HTTP DELETE/retensi cloud.
- Multipart upload dipakai untuk payload QA kecil; [Drive mendukung multipart metadata dan media dalam satu permintaan](https://developers.google.com/workspace/drive/api/guides/manage-uploads). Saat jaringan gagal sesudah upload, file mungkin sudah tersimpan. Muat ulang riwayat sebelum menekan Backup lagi. File yang belum lolos pemeriksaan tidak diberi status terverifikasi.
- Tidak ada backup cloud otomatis. Jadwal/restore SQLite existing tetap tidak aktif dalam browser. Jalur native existing tidak diubah.

## Checklist Gmail pribadi: dilakukan pengguna

Catat hasil **PASS / GAGAL / BELUM DIUJI**, waktu, browser, origin, serta pesan/screenshot tanpa token. Hasil yang sudah dilaporkan ada di tabel paling atas; baris lain tetap BELUM DIUJI sampai ada bukti/laporan tambahan.

| ID | Langkah | Hasil yang diharapkan |
| --- | --- | --- |
| G08-01 | Klik Hubungkan, lalu tutup popup tanpa memilih akun | Pesan login dibatalkan; status belum terhubung; backup tidak bisa dijalankan |
| G08-02 | Hubungkan Gmail pribadi penguji dan setujui izin | Status dan akun benar; scope file aplikasi; tidak membutuhkan Workspace/service account |
| G08-03 | Buka Drive secara manual setelah terhubung | Folder NotaCopy QA milik aplikasi tersedia; koneksi/muat ulang tidak membuat folder berulang |
| G08-04 | Catat jumlah transaksi/layanan QA, lalu Backup Sekarang | Satu file JSON baru; pesan upload dan pemeriksaan sukses; tanggal/ukuran aktual muncul |
| G08-05 | Tekan Unduh & periksa | File masuk Download; ukuran/checksum cocok; status terverifikasi |
| G08-06 | Buka JSON melalui editor teks | Manifest browser-mock, data QA/nama item/snapshot/diskon/pembayaran sesuai; tidak ada access_token/client_secret |
| G08-07 | Backup lagi, lalu Muat ulang riwayat | Dua file backup berbeda di folder yang sama; tidak ada file/folder yang dihapus |
| G08-08 | Putuskan akun, lalu hubungkan kembali akun sama | File tetap; riwayat aktual tampil lagi; folder tidak dibuat ulang |
| G08-09 | Refresh browser | Tidak otomatis login; hubungkan ulang untuk melihat riwayat. Data transaksi mock dalam memori memang mengikuti batas demo existing |
| G08-10 | Putus internet setelah terhubung, lalu klik Muat ulang/Backup | Pesan sederhana; tidak muncul sukses palsu; setelah online muat ulang dulu untuk memeriksa hasil sebenarnya |
| G08-11 | Biarkan sesi habis atau cabut akses melalui Akun Google | Status sesi berakhir/permintaan hubungan ulang; tidak melakukan login diam-diam |
| G08-12 | Jika ingin mencoba akun kedua, putuskan dahulu lalu pilih akun lain | Identitas/riwayat sesuai akun baru, bukan akun lama |

Untuk menguji pembacaan snapshot dengan mudah, gunakan pelanggan QA/nama item yang mudah dicari. Jangan mengubah file asli di Drive untuk tes korupsi; tes korupsi telah memakai respons tiruan terisolasi. Tidak perlu menghapus file Drive saat selesai; pengguna mengelola file sendiri bila kelak ingin membersihkannya.

## Bukti otomatis dan batas klaim

- `browserBackup.test.ts`: roundtrip JSON/manifest, whitelist sumber, ukuran/checksum, format asing/native ditolak, data tidak lengkap dan batas ukuran.
- `googleDriveBackup.test.ts`: OAuth/API **tiruan**, scope/cancel/popup, memori token, revoke, folder reuse/concurrency/retry create, upload-readback, korupsi, kedaluwarsa, 401/403/429/500 dan jaringan gagal.
- `scripts/google-drive-browser-qa-smoke.mjs`: browser **API tiruan**, lebar 399/768/1440; pemeriksaan unduhan file nyata dari respons tiruan terhadap byte yang diunggah, status, riwayat, folder sekali, tidak ada DELETE, token tidak masuk browser storage, tidak overflow.
- Script GIS asli telah dimuat di browser headless pada localhost dan tombol Hubungkan aktif. Dalam pengujian otomatis itu tidak ada login/operasi Drive nyata. Sesudahnya, pengguna memberikan bukti akun nyata sebagaimana tabel hasil di atas; kedua cakupan dibedakan.
- Screenshot `docs/testing/google-drive-browser-qa/mock-panel-*.png` menampilkan akun/file tiruan; `real-unconnected-1440.png` menampilkan GIS asli sebelum login. File `download-*.json` adalah fixture tiruan, bukan backup Gmail nyata.
- Tidak ada build EXE/APK, restore, native QA, migrasi database, licensing, model AI, atau push GitHub dari tugas ini.
