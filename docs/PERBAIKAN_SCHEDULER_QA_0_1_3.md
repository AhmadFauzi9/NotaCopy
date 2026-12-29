# Perbaikan In-app Scheduler QA 0.1.3

Tanggal: 29 Desember 2026. Scope hanya pemilihan akun, pemulihan offline/retry dan konsistensi feedback/status. Tidak mengulang implementasi Drive manual atau mengubah calculation engine/database usaha.

**Penyerahan:** EXE x64 dan APK ARM64 QA0.1.3/code1003 selesai dibangun dan diverifikasi di `src-tauri/target/qa-delivery/scheduler-fix-0.1.3-2026-12-29/`. Manifest dan SHA256SUMS menyertakan identitas/sertifikat/hash. Verifikasi file PASS; hasil perbaikan pada perangkat nyata tetap NOT VERIFIED.

## Hasil pengguna QA 0.1.2

| Platform | PASS dipertahankan | FAIL dilaporkan | Belum diuji |
| --- | ---: | --- | --- |
| Android | 10 | 11 — pergantian akun | 12 — regresi fungsi utama |
| Windows | 9 | 08 — offline/retry; 11 — pergantian akun | 12 — regresi fungsi utama |

Total **19 PASS** dipertahankan sesuai cakupan laporan pengguna, bukan diklaim sebagai uji ulang 0.1.3. Tiga hasil FAIL versi 0.1.2 tetap dicatat sebagai riwayat kegagalan. Perbaikannya pada perangkat nyata masih **NOT VERIFIED** sampai pengguna menguji build baru.

Nomor **08/11/12 mengikuti laporan pengguna terbaru**, bukan otomatis dipetakan ke nomor N08/N11/N12 pada panduan lama yang mempunyai judul berbeda. Tidak menyimpulkan pengujian jam perangkat/revoke sudah dilakukan dari nomor tersebut.

## Temuan yang terbukti dari kode dan tes

1. **Android memilih akun secara implisit.** `AuthorizationClient.authorize` dapat langsung mengembalikan token akun default. Disconnect sebelumnya membersihkan preferensi NotaCopy dan token akses yang tersedia, tetapi tidak menjamin pemilih akun muncul kembali. Sekarang setiap Hubungkan interaktif membuka [Google AccountPicker](https://developers.google.com/android/reference/com/google/android/gms/common/AccountPicker) dengan `setAlwaysShowAccountPicker(true)`, lalu otorisasi dikunci ke akun yang dipilih. Email dari Drive harus cocok dengan pilihan sebelum penanda connected disimpan. Batal/timeout tidak menyimpan koneksi atau menghidupkan akun lama.
2. **Windows sudah mempunyai `prompt=consent select_account` pada source 0.1.2.** Jadi dugaan parameter hilang **tidak terbukti**. URL sekarang dibentuk helper yang diuji, meminta `select_account consent`, tanpa login_hint/authuser. Koneksi interaktif memulai sesi baru setelah credential lokal NotaCopy dilepas, dan kegagalan/batal membersihkan kandidat sesi. PKCE, state dan callback tetap dipertahankan. Penyebab perilaku halaman Google/browser pada laporan Windows belum dapat dipastikan dari source saja; hasil pemilih akun nyata Windows tetap perlu uji 11. [Referensi parameter Google](https://developers.google.com/identity/openid-connect/openid-connect#authenticationuriparameters).
3. **Email Windows memang tidak dikembalikan oleh status lama.** Email hanya dikembalikan sesaat setelah connect, sementara status setelah buka ulang berisi configured/connected saja. Sekarang identitas terakhir yang diverifikasi disimpan dalam `drive-qa/account.json` (email dan permissionId saja, tanpa token). Upgrade 0.1.2 dapat memakai identitas jadwal yang sudah tersimpan ketika credential masih ada. Status dibaca lokal tanpa menunggu mutex permintaan jaringan; offline sementara tidak dianggap disconnect. Disconnect eksplisit menghapus identitas aktif/credential aplikasi, bukan data usaha atau riwayat per akun.
4. **Muat riwayat salah terlihat sebagai aktivitas backup.** Indikator running lama memakai `execution.lock`, padahal lock itu juga dipakai history/connect. Kini `upload.lock` hanya menandai tahap upload scheduler/manual. Kunci eksekusi umum tetap dipertahankan. Tes membuktikan history lock tidak menghasilkan status backup running, dan penanda running yang ditinggal crash kembali dianggap tertunda jika tidak ada upload aktif.
5. **Error lama dapat tertinggal di UI.** Callback refresh halaman hanya mengganti daftar file; polling status juga tidak membersihkan error baca. Pembaruan hasil manual dan otomatis tidak mempunyai pemberitahuan bersama. Kini keberhasilan operasi terkait membersihkan error, hasil tick memberitahu panel akun/jadwal/riwayat, dan akun berbeda membersihkan tampilan/tiket lama. Respons riwayat akun lama diberi batas generasi UI sehingga tidak menimpa akun baru.
6. **Retry tidak bergantung pada Muat Ulang pada source lama.** Sudah ada pemicu buka/resume/online/interval 60 detik dan backoff; laporan bahwa backup akhirnya berjalan konsisten dengan hal ini. Tanpa waktu retry, waktu aplikasi aktif dan log akun nyata, belum terbukti seluruh keterlambatan disebabkan pemicu tidak berjalan. Ditambahkan satu timer pada tenggat retry tersimpan agar tidak perlu menunggu batas interval berikutnya. Backoff tetap dihormati; status menunjukkan waktu berikutnya. Tenggat lampau tidak membuat putaran RPC setiap detik.
7. **Ada celah retry sebelum snapshot dibuat.** Jika percobaan gagal sebelum jurnal snapshot ada dan slot saat ini sudah ditandai selesai, kondisi due lama bisa melewati retry. Kini retry aktif yang masih sah ikut diperiksa walau slot telah ditangani. Budget awal+3 retry tetap persisten. Backup manual gagal saat jadwal OFF tidak menjanjikan retry otomatis yang tidak diizinkan.
8. **Cabang akun berubah bisa berlabel tertunda walau jadwal OFF.** Kini pergantian identitas membatalkan persetujuan jadwal dan menampilkan tidak aktif/perlu persetujuan. Jurnal/ID remote akun A tetap dalam map akun A, tidak diberikan kepada B. Keberhasilan terverifikasi membersihkan backoff/error operasi akun itu secara atomik; rekaman akun lain tidak dibuang.
9. **Sesi akses kedaluwarsa dibedakan dari izin dicabut.** HTTP401 meminta pembaruan token akses pada percobaan berikutnya, bukan langsung dianggap disconnect. Refresh masih memakai Credential Manager Windows atau Google Play Services Android. `invalid_grant`/penolakan izin menghentikan retry untuk hubung ulang; respons token429/5xx dianggap sementara. Android hanya membersihkan cache token aplikasi ketika perlu. Tidak menghapus cookie Google, memanggil signOut/revoke global, atau mengeluarkan akun dari layanan lain.

## Data dan kompatibilitas

- QA 0.1.2 → **0.1.3**; Android versionCode **1002 → 1003**. Identifier Windows, package Android, sertifikat, directory database/config dan namespace credential sama. Production tetap 0.1.0.
- Format backup, SQLite, aturan harga dan restore merge/current-wins tidak berubah. Metadata identitas/jadwal berada di luar backup SQLite. Token/Client Secret tidak masuk metadata, log atau frontend.
- Disconnect menghentikan persetujuan/retry aktif; jurnal dan bukti verifikasi per akun tetap ada. Riwayat Drive selalu dimuat untuk folder akun yang sedang diverifikasi. Membuka kembali akun A dapat memeriksa operasi A; tidak memindahkannya ke B.
- Pemicu dalam aplikasi saja. Aplikasi tertutup/ditangguhkan OS tetap baru mengejar jadwal saat aktif lagi. Belum ada Task Scheduler, WorkManager, retensi, backend atau sync.
- Tidak memasang aplikasi, reset/uninstall, mengakses database pengguna, mengubah credential akun nyata, atau menghapus file Drive pada pengujian agen.

## Bukti pengujian

Tes memakai clock, adapter, API lokal/tiruan dan SQLite temporer. AccountPicker diuji kontrak kode dan kompilasinya; dialog Google nyata tidak disimulasikan sebagai hasil perangkat.

- Typecheck dan lint PASS; 349 Vitest/46 file PASS.
- Rust Windows: 47 PASS, 1 Credential Manager ignored. Mencakup URL chooser, identitas offline/restart, pemisahan akses401 vs revoke, account binding, retry/hasil terverifikasi, history lock vs upload, jurnal/fixed-ID, mutex lintas proses, checksum dan restore merge.
- Kompilasi Kotlin account chooser PASS; Rust Android ARM64 check PASS. Build APK adalah verifikasi berikutnya, bukan bukti dialog/account chooser perangkat sudah lulus.
- `drive-recovery-web-smoke.mjs`: Windows/Android tiruan pada 399/768/1440 PASS; email offline, tanpa tombol reload pada pemulihan otomatis, error/waktu retry dibersihkan, batal lalu A→B, tidak ada riwayat A pada B, persetujuan OFF dan tidak overflow/error JS.
- `drive-scheduler-smoke.mjs`, `backup-draft-back-web-smoke.mjs`, `android-feedback-web-smoke.mjs` PASS pada 399/768/1440: persetujuan, DRF/status duplikat/Back, angka432, edit nota lunas, pembayaran tambahan, riwayat satu nota dan refresh tetap berjalan pada fixture. Ini tidak menggantikan pengujian fungsi utama nomor12 pengguna.
- **NOT VERIFIED:** pilih akun A/B/cancel di Google nyata pada kedua platform, offline/retry Windows nyata, upgrade menjaga data/koneksi pada 0.1.3, serta nomor12. Checklist singkat: [UJI_ULANG_SCHEDULER_0_1_3.md](UJI_ULANG_SCHEDULER_0_1_3.md).
