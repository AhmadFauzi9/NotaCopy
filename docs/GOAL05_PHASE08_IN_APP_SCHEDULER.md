# Goal 05 Phase 08 — Penjadwal Google Drive dalam aplikasi

**Pembaruan QA 0.1.3:** hasil pengguna 0.1.2 adalah 19 PASS dipertahankan, tiga kegagalan (offline Windows dan pergantian akun kedua platform), serta pengujian12 belum dilakukan. Paket bugfix 0.1.3/code1003 sudah tersedia; uji ulang perangkat masih NOT VERIFIED. [Temuan dan perbaikan](PERBAIKAN_SCHEDULER_QA_0_1_3.md), [checklist 08/11/12](UJI_ULANG_SCHEDULER_0_1_3.md). Catatan penyerahan 0.1.2 di bawah tetap merupakan riwayat.

Tanggal: 29 Desember 2026. **Pembaruan penyerahan:** installer Windows x64 dan APK Android ARM64 **QA 0.1.2** sudah dibangun serta diverifikasi pada batch lanjutan yang diizinkan pengguna. Lokasi dan langkah pengujian: [UJI_NATIVE_SCHEDULER_0_1_2.md](UJI_NATIVE_SCHEDULER_0_1_2.md). Pengujian scheduler pada perangkat/akun Google nyata tetap **NOT VERIFIED** sampai hasil pengguna diterima. Matriks implementasi di bawah mencatat bukti sebelum penyerahan paket; tidak otomatis mengubah runtime native menjadi PASS.

## Baseline yang diterima

Pengguna melaporkan QA 0.1.1 **7/7 PASS**: update Windows/Android, feedback tindakan, nama backup, restore merge Windows, duplikat nota, riwayat pembayaran, dan pull-to-refresh Android. G01–G09 dan T08 tetap mengikuti penerimaan sebelumnya. Batch ini tidak mengulang login/upload/restore manual akun nyata atau mengubah hasil tersebut.

## Perilaku baru

- Di Cadangan data tersedia **Backup Drive otomatis**. Default harian pukul **21.00 waktu perangkat**, **tidak aktif**. Pilih harian/mingguan, hari Senin–Minggu bila mingguan, dan jam. Simpan lalu setujui akun yang sedang terhubung untuk mengaktifkan.
- Saat pertama diaktifkan, mulai dari jadwal berikutnya; tidak langsung menganggap jadwal sebelum persetujuan sebagai utang backup.
- Aplikasi memeriksa saat dibuka, kembali terlihat/fokus, koneksi kembali online, dan setiap 60 detik selama terlihat. Setelah beberapa jadwal terlewat, cukup menangani jadwal terakhir; tidak membuat satu file untuk setiap hari yang terlewat.
- Selama aplikasi tertutup atau ditangguhkan OS, belum ada jaminan eksekusi. Saat aktif kembali, jadwal diperiksa lagi. Windows Task Scheduler dan Android WorkManager belum dibuat.
- Data sama dengan snapshot Drive terakhir yang terverifikasi: tidak upload ulang, tampil **Data sudah dicadangkan**. Perubahan nota/draft, pembayaran, layanan/tarif/kertas, pelanggan, profil/template dan pengaturan usaha yang dicakup fingerprint memicu backup pada jadwal yang jatuh tempo.
- Pencatatan fingerprint dimulai pada jalur upload baru ini. Backup versi lama tetap dapat diunduh/dipulihkan, tetapi bila belum ada fingerprint tersimpan, jadwal pertama membuat satu backup sebagai baseline; hash arsip lama saja tidak cukup untuk membuktikan konten bisnis belum berubah.
- Mengubah waktu backup, catatan retry, riwayat/status backup atau metadata penjadwal tidak dianggap perubahan data usaha.
- Status menampilkan terakhir terverifikasi, jadwal berikutnya, akun jadwal, sedang berjalan, tertunda/retry, gagal atau perlu menghubungkan ulang.
- Gagal sementara: percobaan awal dan maksimal **3 retry**, dengan jeda **1, 5, dan 30 menit**. Setelah itu perlu tindakan pengguna. Restart tidak menghapus hitungan atau menambah jatah otomatis. Izin habis/dicabut menghentikan retry otomatis; hubungkan ulang dan setujui jadwal lagi.
- Jam/zona perangkat dibaca pada pemeriksaan berikutnya. Slot memakai tanggal dan jam lokal agar perpindahan offset tidak menjalankan slot yang sama dua kali. Jam yang dimundurkan tidak membuat waktu retry terus mundur. Riwayat deduplikasi menyimpan 32 slot terakhir; fingerprint tetap menjadi pengaman data tidak berubah.
- Putus/hubung akun dan impor konfigurasi menghentikan jadwal. Penggantian akun yang terdeteksi juga menghentikannya. Operasi tertunda tetap terikat ID akun semula; arsipnya tidak diteruskan ke akun baru. Aktivasi pada akun baru memerlukan persetujuan lagi.
- Penonaktifan/perubahan akun mengirim sinyal pembatalan sebelum menunggu pekerjaan berjalan. Permintaan HTTP yang sudah terkirim mungkin diselesaikan Google; pemeriksaan berikutnya tidak meneruskan tahap baru, tidak mengumumkan sukses yang belum diverifikasi, dan jurnal disimpan untuk rekonsiliasi akun semula. Batas HTTP existing 90 detik tetap berlaku.

## Jalur eksekusi dan keamanan data

1. React hanya memicu pemeriksaan dan mengatur tampilan. Aturan kalender, retry, status dan operasi berada di Rust `drive_schedule`/`native_drive_scheduler`.
2. Backup manual dan otomatis memakai `BackupEngine` existing untuk snapshot SQLite, arsip `.notacopy`, manifest/checksum dan pemeriksaan SQLite. Tidak ada database baru atau perubahan calculation engine.
3. `execution.lock` memakai kunci file OS. Mutex runtime menolak upload manual/otomatis yang bersamaan, bukan mengantre upload kedua. Kunci file tetap menjadi dasar pencegahan lintas proses ketika pemicu OS ditambahkan nanti. Semua pemicu kelak harus memakai direktori QA/perangkat dan protokol kunci yang sama.
4. Mutex penyimpanan nota hanya dipakai selama pembuatan/pemeriksaan snapshot lokal, bukan selama HTTP upload/download. Fingerprint keberhasilan dihitung dari **snapshot tersebut**, bukan database hidup setelah upload. Nota baru ketika jaringan berjalan tetap tersimpan dan terdeteksi berbeda dari snapshot.
5. Fingerprint membaca tabel bisnis dan daftar kunci bisnis `app_settings` dalam satu transaksi baca. Kolom `updated_at`/`updatedAt` dan kunci teknis backup/request/scheduler dikecualikan. Konten riwayat perubahan nota/pembayaran tetap dicadangkan sebagai data usaha. Bila kelak ada sumber data bisnis baru, daftar ini harus diperluas secara eksplisit.
6. `schedule.json` berada di folder konfigurasi **Drive QA**, di luar SQLite dan backup. Penulisan file sementara + sync + rename dilakukan saat memegang kunci. Berisi konfigurasi, identitas akun nonsecret, fingerprint terverifikasi, hitungan retry, dan operasi tertunda per akun; **tidak berisi token/client secret**. File rusak menghentikan pekerjaan, bukan diam-diam mereset jadwal.
7. Jurnal disimpan sebelum upload. ID Drive dialokasikan dan disimpan terlebih dahulu. Retry/restart memeriksa ID itu; bila file sudah ada, langsung unduh/periksa, tanpa membuat ID kedua. Ini mengikuti [dokumentasi Google tentang ID upload yang dialokasikan sebelumnya](https://developers.google.com/workspace/drive/api/guides/manage-uploads#use_a_pre-generated_id_to_upload_files). Respons 409 juga menuju pemeriksaan file yang sama.
8. Status berhasil hanya setelah unduh ulang, validasi format/SQLite, ukuran dan checksum cocok dengan snapshot lokal, lalu bukti terverifikasi disimpan. Jurnal upload ambigu tetap dipertahankan setelah timeout/crash. Penanda `running` tanpa kunci aktif ditampilkan sebagai proses terhenti/tertunda.
9. Bila operasi lama diselesaikan setelah restart dan data sudah berubah sejak snapshot lama, otomatis melanjutkan pencadangan perubahan pada pemeriksaan berikutnya. Untuk tombol manual, feedback menjelaskan bahwa backup tertunda selesai diperiksa dan pengguna dapat menekan Backup Sekarang lagi untuk snapshot terkini.
10. Credential Windows tetap pada Credential Manager; Android tetap dikelola Google Play Services. Scheduler tidak membuka dialog login otomatis. Folder QA/perangkat dan aturan restore merge/current-wins, cadangan pengaman serta rollback existing dipertahankan. Tidak menghapus backup Drive atau menjalankan retensi Drive.

## Hasil pengujian

| Bagian | Hasil | Batas bukti |
| --- | --- | --- |
| Harian/mingguan, batas jam, jadwal berikutnya | PASS | Clock/offset uji terisolasi |
| Pengaturan/jurnal tersimpan dan dibaca ulang | PASS | File temporer; simulasi restart, bukan restart aplikasi pengguna |
| Jadwal terlewat, nonaktif, pergantian offset/jam mundur | PASS | Policy dengan clock terkontrol |
| Data berubah/tetap, metadata backup tidak memicu backup | PASS | SQLite temporer dan fingerprint nyata |
| Kunci manual/otomatis dan lintas proses | PASS | Kunci OS ditolak dari handle/proses kedua; klik bersamaan native belum dijalankan |
| Offline/online, resume, timer dan satu pemicu aktif | PASS | Event/adapter terisolasi; bukan jaringan Google nyata |
| Backoff, batas retry dan restart di tengah operasi | PASS | Policy + jurnal adapter; ID remote digunakan kembali |
| Timeout setelah server menerima file | PASS | Adapter mensimulasikan file sudah ada; hanya satu upload |
| Checksum salah/tidak ada sukses palsu | PASS | Protocol adapter dan regresi engine/checksum existing |
| Token habis/izin dicabut | PASS simulasi | Pesan autentikasi menghentikan retry; refresh/revoke akun nyata pada scheduler NOT VERIFIED |
| Pergantian akun dan pembatalan | PASS simulasi | Account binding dan generation checkpoint; dialog Google native NOT VERIFIED |
| Simpan nota saat transfer menunggu jaringan | PASS | Repository/snapshot SQLite nyata dengan adapter jaringan menunggu |
| Restore merge dan regresi backend existing | PASS | Suite Rust; bukan pengulangan restore akun pengguna |
| Typecheck, lint, Vitest, build frontend | PASS | 347 tes frontend, 46 file; warning chunk besar existing |
| Rust Windows QA | PASS | 40 tes, 1 Credential Manager ignored |
| Rust Android ARM64 | PASS | Compile/check saja; tidak membangun APK atau menjalankan scheduler HP |
| Web 399/768/1440 px | PASS | Default off, mingguan/hari/jam, batal/setuju, nonaktif, tanpa overflow/error JS/permintaan Google |
| Scheduler pada aplikasi native dan akun nyata | NOT VERIFIED | Menunggu tahap pengujian native yang disetujui |

Tidak ada kegagalan uji akhir yang belum diselesaikan. Pratinjau ini bukan bukti scheduler berhasil melakukan upload akun nyata.

## Tinjauan web sekarang

Buka **http://localhost:5173/backup?drivePreview=scheduler**. Data contoh hanya di memori, akan kembali default setelah reload. Tidak membaca data usaha, menghubungi Google, atau menjalankan scheduler nyata. Bukti visual: `artifacts/drive-scheduler/weekly-399.png`, `weekly-768.png`, `weekly-1440.png`. Skrip: `node scripts/drive-scheduler-smoke.mjs` menggunakan Edge yang sudah tersedia, tanpa instal browser baru.

## Uji native berikutnya — hanya tambahan scheduler

Seluruhnya masih **NOT VERIFIED**. Jalankan pada Windows QA terlebih dahulu setelah tahap native disetujui; jangan uninstall/reset. G01–G09 dan T08 tidak perlu diulang untuk menutup daftar ini.

1. **Persetujuan dan restart.** Buka Cadangan data. Pastikan awalnya tidak aktif/21.00. Atur harian beberapa menit ke depan, aktifkan, lalu coba Batal pada persetujuan: belum aktif. Ulangi dan setujui. Tutup/buka aplikasi: frekuensi/jam/akun tetap dan jadwal tidak diam-diam nonaktif.
2. **Backup terjadwal dan data tetap.** Buat satu nota QA penanda, biarkan aplikasi aktif melewati jam tadi. Tunggu maksimal satu interval pemeriksaan (60 detik). Status harus terverifikasi dan hanya satu file baru untuk operasi itu. Jadwalkan ulang beberapa menit ke depan tanpa mengubah data usaha: status data sudah dicadangkan, tidak ada file tambahan.
3. **Jadwal terlewat.** Ubah satu nota QA, atur waktu beberapa menit ke depan lalu tutup aplikasi sebelum waktunya. Buka lagi sesudah waktunya: satu backup menyusul, tidak membuat banyak salinan untuk seluruh hari terlewat.
4. **Jaringan/retry.** Buat perubahan QA, putuskan internet saat jadwal jatuh tempo. Tidak boleh muncul sukses. Sambungkan kembali, tunggu waktu retry yang ditampilkan. Setelah berhasil, satu operasi terverifikasi. Jika batas retry tercapai, baru gunakan Periksa & coba lagi.
5. **Bersamaan dan nota tetap bisa disimpan.** Saat backup berjalan, coba Backup Sekarang. Permintaan kedua harus ditolak/ditunda tanpa salinan kedua. Simpan nota QA lain saat transfer berjalan; nota harus tersimpan. Snapshot yang sedang ditransfer boleh belum memuat nota tersebut; perubahan itu tetap harus tersedia untuk backup berikutnya.
6. **Akun/nonaktif.** Matikan jadwal dan simpan: tidak ada upload baru dari jadwal. Putuskan/hubungkan akun: jadwal harus meminta persetujuan lagi. Jika memakai akun QA kedua, operasi akun pertama tidak boleh diunggah ke akun kedua. Jangan menghapus file Drive untuk menguji ini.
7. **Restart saat transfer (pengujian terkontrol).** Hanya data QA: hentikan aplikasi saat transfer, buka lagi. Pemeriksaan harus menggunakan jurnal/ID yang sama, tidak menambah file ganda. Bila snapshot lama selesai dan ada perubahan baru, status menjelaskan pemeriksaan/pencadangan berikutnya.
8. **Izin/jam perangkat.** Uji refresh token normal dan izin dicabut hanya pada akun pengujian yang disiapkan. Izin dicabut harus meminta hubungkan ulang. Uji perubahan zona/jam pada perangkat QA khusus, bukan komputer usaha; jadwal mengikuti jam lokal dan retry tidak tertunda terus. Kasus ekstrem/DST sudah diuji pada policy, perilaku OS tetap perlu verifikasi native.

Android mempertahankan kompatibilitas source dan adapter existing, tetapi belum dinyatakan lulus runtime scheduler. Tidak membuat background service, pemicu OS, cloud sync, backend, licensing, AI atau Voice.
