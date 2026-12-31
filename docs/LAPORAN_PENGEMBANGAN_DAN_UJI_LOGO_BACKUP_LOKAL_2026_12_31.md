# Laporan pengembangan dan pengujian NotaCopy

Tanggal: 31 Desember 2026. Versi pengembangan tetap QA 0.1.9.

Laporan ini mencakup dua perubahan terbaru: ikon aplikasi dari gambar pemilik produk dan satu cadangan lokal baru untuk setiap jadwal. Tidak ada build EXE/APK, pemasangan, kenaikan versi atau push GitHub pada tahap ini.

## 1. Hasil pengembangan

### Ikon aplikasi

Gambar `NotaCopy_Icon_NoPadding.png` dari pemilik produk digunakan sebagai sumber ikon Windows dan Android. Bentuk gambar tetap utuh, tidak dipotong atau dilebarkan. Ikon Android disesuaikan agar tetap muat ketika launcher menggunakan bentuk lingkaran atau sudut membulat.

Logo web juga disamakan dengan gambar tersebut. Berkas `notacopy-icon.png` yang digunakan header sebelumnya sudah sama dengan gambar sumber. Karena itu, bagian header yang sudah memakai gambar tersebut dapat terlihat tetap sama.

Ukuran header, CSS, susunan halaman, warna tombol, kartu dan navigasi tidak diubah untuk pekerjaan ini.

### Satu cadangan lokal per jadwal

Keputusan yang diterapkan adalah: **setiap jadwal membuat satu cadangan baru; cadangan jadwal sebelumnya tetap disimpan sesuai retensi**. Retensi berarti jumlah cadangan otomatis terakhir yang dipertahankan.

Contoh jika memilih **3 file terakhir**:

| Kejadian | Hasil yang diharapkan |
|---|---|
| Jadwal pertama selesai | Ada 1 cadangan otomatis |
| Jadwal kedua selesai | Ada 2 cadangan otomatis |
| Jadwal ketiga selesai | Ada 3 cadangan otomatis |
| Jadwal keempat selesai | Tetap 3: yang otomatis paling lama dibersihkan |
| Menekan Cadangkan sekarang | Membuat cadangan manual; tidak dihitung sebagai keberhasilan jadwal otomatis |

Cadangan manual dan cadangan pengaman sebelum pemulihan tidak ikut dihapus oleh retensi otomatis.

Sebelumnya, snapshot dan catatan keberhasilan jadwal disimpan dalam langkah terpisah. Jika aplikasi terputus di antara kedua langkah tersebut, pemeriksaan berikutnya berpotensi membuat cadangan lagi. Sekarang aplikasi menyimpan identitas pekerjaan yang sedang berlangsung dan memakai kunci berkas dari sistem operasi. Pemeriksaan lanjutan dapat menyelesaikan cadangan yang sama.

Pencatatan waktu jadwal berhasil dan informasi cadangan terakhir juga disimpan bersama. Cadangan selesai yang rusak tidak ditimpa secara diam-diam: file dipertahankan dan kesalahannya dilaporkan.

Satu cadangan tetap memakai format yang sudah ada: snapshot `.sqlite` dan berkas pemeriksaan pendamping. Jadi, **satu cadangan pada riwayat tidak berarti seluruh format diubah menjadi satu berkas fisik**. Berkas kunci dan catatan sementara merupakan kontrol internal aplikasi.

## 2. Bagian yang dipertahankan

- Pilihan jadwal setiap 24 jam dan setiap 7 hari.
- Pilihan penyimpanan 3, 5, 7, 10, 14 atau 30 cadangan otomatis terakhir.
- Data, pengaturan, nomor nota dan aturan pembayaran.
- Struktur database; tidak ada migrasi baru.
- Desain halaman, CSS, posisi informasi dan ukuran kontrol.
- Scheduler native Google Drive, OAuth, akun dan mekanisme upload.
- Perubahan pengguna yang sudah ada sebelum pekerjaan ini.

Scheduler lokal tetap mengikuti cara kerja existing: diperiksa ketika aplikasi aktif. Ini berbeda dari scheduler native Google Drive yang dapat bekerja melalui Windows Task Scheduler atau Android WorkManager.

## 3. Hasil pengujian yang sudah tersedia

Log pengujian diperiksa kembali saat menyusun laporan. Tidak mengulang seluruh tes hanya untuk perubahan dokumentasi; tidak ada perubahan source produk pada tahap penyusunan dokumen ini.

| Pemeriksaan | Hasil aktual | Makna hasil |
|---|---|---|
| Typecheck | PASS_AUTO | Pemeriksaan tipe TypeScript lulus |
| Lint | PASS_AUTO | Pemeriksaan aturan kode lulus |
| Vitest | PASS_AUTO: 501 tes dalam 67 file | Tes frontend/domain existing lulus |
| Rust, fitur `drive-windows-qa`, seluruh tes library | PASS_AUTO: 91 lulus, 1 diabaikan | Mencakup 10 tes baru backup lokal dan regresi existing |
| Frontend build | PASS_AUTO | Frontend dapat disusun; bukan bukti startup EXE/APK |
| Kesamaan gambar sumber dan aset web | PASS_AUTO | Hash gambar cocok dengan gambar pemilik produk |
| Kompilasi resource Android dengan aapt2 | PASS_AUTO | Resource ikon dapat dikompilasi; bukan pemasangan APK |
| Logo pada browser | PASS_BROWSER: 8 kombinasi | Lebar 320/399/768/1440, masing-masing terang dan gelap; gambar termuat tanpa overflow horizontal |
| Pesan bantuan cadangan pada browser | PASS_BROWSER: 8 kombinasi | Pesan sesuai keputusan retensi dan tidak menimbulkan overflow horizontal |

Delapan pemeriksaan logo dan delapan pemeriksaan bantuan merupakan dua kelompok bukti dengan cakupan berbeda, bukan pengujian seluruh halaman aplikasi.

Sepuluh tes Rust baru memeriksa:

1. Jadwal harian hanya menambah satu cadangan pada interval yang sudah jatuh tempo.
2. Jadwal mingguan dan beberapa interval terlewat tidak menghasilkan deretan cadangan susulan.
3. Dua koneksi database yang memeriksa bersamaan hanya menghasilkan satu snapshot selesai.
4. Gangguan setelah snapshot selesai, sebelum metadata tersimpan, melanjutkan cadangan yang sama.
5. Gangguan antara pemindahan snapshot dan berkas pemeriksaan dapat dipulihkan.
6. Snapshot sementara yang belum lengkap dapat dicoba ulang tanpa menambah entri riwayat selesai.
7. Metadata sudah tersimpan tetapi pembersihan catatan belum selesai tidak mengulang cadangan.
8. Retensi hanya menghapus cadangan otomatis lama; manual dan pengaman tetap.
9. Jadwal nonaktif atau kunci sedang digunakan tidak membuat cadangan baru.
10. Cadangan selesai yang rusak dipertahankan dan tidak digandakan.

Tes memakai database sementara yang terisolasi. Gangguan disimulasikan dengan menyiapkan kondisi perantara; bukan dengan mematikan aplikasi usaha. Tes konkurensi menggunakan dua koneksi dan task dalam satu proses pengujian. Bukti itu belum setara dengan dua proses aplikasi native terpasang yang dihentikan secara nyata.

Tes Windows Credential Manager yang memang ditandai ignored tetap **SKIPPED**, bukan PASS.

CSV pendamping berisi 14 baris kelompok pemeriksaan: 7 PASS_AUTO, 2 PASS_BROWSER, 3 NOT VERIFIED, 1 BLOCKED dan 1 SKIPPED; tidak ada baris FAIL. Ini jumlah kelompok laporan, bukan penjumlahan tes Vitest/Rust atau jumlah perangkat yang lulus.

## 4. Bukti pengujian

| Bukti | Lokasi |
|---|---|
| Hasil typecheck/lint/Vitest/build terbaru | [Ringkasan pemeriksaan](../src-tauri/target/qa019-independent/local-backup-one/final-source-checks.json) |
| Seluruh Rust | [Log Rust](../src-tauri/target/local-one-per-schedule/rust-full.log) |
| Sepuluh regresi backup lokal | [Log regresi lokal](../src-tauri/target/local-one-per-schedule/rust-targeted.log) |
| Delapan kasus pesan bantuan | [Hasil browser cadangan](../src-tauri/target/local-one-per-schedule/web-results.json) |
| Logo dan delapan kasus browser | [Verifikasi logo](../src-tauri/target/logo-update-2026-12-31/verification.json) |
| Contoh ponsel gelap | [Screenshot pesan bantuan](../src-tauri/target/local-one-per-schedule/web-399-dark.png) |
| Contoh ponsel terang | [Screenshot pesan bantuan](../src-tauri/target/local-one-per-schedule/web-399-light.png) |
| Contoh desktop | [Screenshot desktop](../src-tauri/target/local-one-per-schedule/web-1440-dark.png) |
| Pratinjau bentuk ikon Android | [Simulasi mask launcher](../src-tauri/target/logo-update-2026-12-31/android-mask-preview.png) |

Bukti di direktori `target` tersimpan lokal dan tidak termasuk berkas yang dipush ke Git. Gambar mask Android merupakan simulasi, bukan screenshot launcher perangkat fisik.

## 5. Yang belum terbukti pada revisi terbaru

| Pengujian | Status | Alasan / langkah berikutnya |
|---|---|---|
| Ikon pada launcher Windows setelah update | NOT VERIFIED | Revisi ikon belum dikemas dan dipasang |
| Ikon pada launcher Android setelah update | NOT VERIFIED | Revisi ikon belum dikemas dan dipasang |
| Jadwal lokal alami Android dengan revisi ini | NOT VERIFIED | Perlu paket baru, database QA dan observasi interval alami |
| Jadwal lokal Windows Drive QA | BLOCKED pada varian ini | Identitas `id.notacopy.driveqa` memang mempertahankan pembatasan manual-only; tidak diubah demi pengujian |
| Gangguan proses native dan dua proses aplikasi | NOT VERIFIED | Tes otomatis kondisi perantara sudah lulus; bukti runtime terpasang belum dibuat |

Paket terakhir yang didokumentasikan adalah **r7 / Android code1014**. Paket itu dibuat sebelum perubahan ikon native dan perlindungan backup lokal terbaru, sehingga tidak boleh dipakai sebagai bukti bahwa dua perubahan ini sudah terpasang.

Keberhasilan scheduler Google Drive terdahulu tetap terikat pada paket dan lingkungan pengujiannya sendiri. Hasil tersebut tidak dipindahkan menjadi PASS untuk source terbaru. Lihat [laporan scheduler Android](HASIL_SCHEDULER_ANDROID_SETELAH_RESTART_QA_0_1_9.md) dan [laporan build r7](LAPORAN_BUILD_ULANG_QA_0_1_9_R7.md).

Tidak ada kegagalan pada pemeriksaan otomatis yang tercantum di laporan ini. Hal itu tidak menutup batas verifikasi native di atas. Revisi siap ditinjau pada source/web, belum dinyatakan lulus seluruh pengujian paket distribusi.

## 6. Daftar file terdampak

| Kelompok | File |
|---|---|
| Logo web | `public/notacopy-logo.png` |
| Ikon Windows | `src-tauri/icons/icon.ico`, `src-tauri/icons/icon.png` |
| Ikon Android | PNG launcher, round, foreground pada lima folder `mipmap-*` di `src-tauri/gen/android/app/src/main/res/` |
| Referensi ikon adaptif | `mipmap-anydpi-v26/ic_launcher.xml`, `drawable/ic_launcher_foreground_logo.xml` pada direktori resource Android tersebut |
| Pelaksanaan backup lokal | `src-tauri/src/local_backup_schedule.rs`, `src-tauri/src/lib.rs` |
| Penjelasan cadangan pada UI | `src/features/settings/BackupPage.tsx`, hanya teks bantuan |
| Dokumentasi | `docs/PROGRESS.md`, dua catatan perubahan, laporan ini, panduan dan CSV pendamping |

Tidak ada perubahan pada file CSS untuk dua pekerjaan ini. Checkpoint ikon lama dan daftar hash tersedia di `src-tauri/target/logo-update-2026-12-31/before` dan `before-sha256.json`.

## 7. Pembagian pengujian berikutnya

Pemilik produk cukup menilai gambar/logo dan keterbacaan pesan bila ingin meninjau hasil web. Tes otomatis yang sudah terbukti tidak perlu diulang manual oleh pemilik produk.

Pengujian interval jadwal, retensi beberapa siklus, pemulihan gangguan dan integritas database tetap menjadi pekerjaan pengembang setelah paket serta lingkungan QA yang sesuai tersedia. Langkahnya dijelaskan dalam [panduan pengujian](PANDUAN_UJI_LOGO_DAN_BACKUP_LOKAL_2026_12_31.md). [CSV hasil aktual](HASIL_UJI_LOGO_BACKUP_LOKAL_2026_12_31.csv) terpisah dari hasil historis, sehingga tidak menimpa bukti versi sebelumnya.
