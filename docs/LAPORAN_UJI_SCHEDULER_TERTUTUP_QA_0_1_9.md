<!-- android-third-success -->
> **Pembaruan Android:** uji jadwal alami code1013 sesudah restart dan aktivasi Mulai otomatis oleh pemilik sekarang **PASS_SCHEDULER_RUNTIME**. File Drive, checksum, manifest dan SQLite diverifikasi; data tetap utuh dan jadwal nonaktif kembali. Hasil BLOCKED di bawah adalah riwayat kondisi sebelumnya. Lihat [hasil Android sesudah restart](HASIL_SCHEDULER_ANDROID_SETELAH_RESTART_QA_0_1_9.md).

# Pengujian scheduler saat NotaCopy tertutup

> **Koreksi diagnosis Android setelah laporan pengguna:** pembacaan sensor terbaru sekitar 12.00 WIB menunjukkan baterai 32–32,5°C dan permukaan 34°C, semuanya berstatus 0. Cache layanan thermal masih menyimpan SKIN 52°C/status 3 dan JobScheduler masih membatasi pekerjaan. Jadi panas aktual HP tidak terbukti; ada ketidaksesuaian cache/status layanan dengan sensor terbaru. Status uji tetap BLOCKED, bukan PASS. Lihat [koreksi diagnosis thermal](KOREKSI_DIAGNOSIS_THERMAL_ANDROID_QA_0_1_9.md). Bukti pengujian sebelumnya tidak dihapus.

Tanggal: 31 Desember 2026. Platform diuji terpisah; tidak menyamakan tes host dengan runtime sistem operasi.

## Hasil utama

| Platform | Hasil | Bukti |
|---|---|---|
| Windows r4 | PASS_SCHEDULER_RUNTIME | Jadwal 11.29, GUI tertutup, satu backup Google baru yang valid |
| Windows r6 | PASS_SCHEDULER_RUNTIME | Jadwal 11.44, GUI tertutup, satu backup Google baru yang valid; status registrasi sudah benar |
| Android code 1013 | BLOCKED | Ditunggu 25.4 menit lewat target dengan NotaCopy tertutup normal. Izin background membuat koneksi terpenuhi, tetapi OS terus menahan job karena thermal throttling status3. Tidak ada eksekusi/upload background yang berhasil dibuktikan. |

## Windows: langkah dan bukti aktual

1. Pengguna meminta memakai akun Windows sekarang dan mengonfirmasi data NotaCopy Drive QA pada akun tersebut khusus percobaan serta mengizinkan backup. Akun kedua tidak dibuat; data profil NotaCopyQA019 lama tetap disimpan.
2. Installer r4 terverifikasi dipasang pada lokasi QA. OAuth Desktop existing sudah configured/connected, sehingga tidak perlu mengganti akun atau mengimpor kredensial. Baseline 5 nota/4 record pembayaran, settings, katalog dan pelanggan dicatat.
3. Jadwal 11.29 didaftarkan. Semua jendela NotaCopy ditutup normal 11.26; tidak ada proses UI. Task OS berjalan alami, tanpa Start-ScheduledTask/upload manual. Receipt verified dan exit 0.
4. Google menampilkan tepat satu file baru, createdTime 04:29:10UTC. File diunduh, hash arsip cocok dengan metadata Drive, manifest dan hash SQLite cocok, integrity_check = ok / foreign_key_check = 0; 5 nota/4 payments sama. Siklus berikutnya tidak membuat duplikat.
5. Ditemukan P2:Windows menghilangkan Enabled=true default pada ekspor XML sehingga aplikasi salah melaporkan task tidak aktif. Perbaikan terbatas pada pemeriksaan status/kecocokan task; trigger, interval, keamanan, backup engine dan desain tidak berubah. Tiga tes regresi ditambah.
6. R6 dibangun memakai frontend r3 beku, versi 0.1.9 dan identitas QA existing. Update tanpa uninstall mempertahankan data awal. Tepat satu nota QA baru ditambahkan untuk membuktikan snapshot baru setelah perubahan; nota/pembayaran existing tidak diubah.
7. R6:weekly→daily→simpan ulang menghasilkan status registered = true, satu task dan berkas definisi task yang tidak ditulis ulang. UI menampilkan Terdaftar pada sistem; tidak ada overflow pada screenshot1280 px.
8. GUI ditutup normal 11.40, sebelum target 11.44. Task alami mengunggah tepat satu file baru, createdTime 04:44:10UTC. Hash arsip dan snapshot valid, SQLite integrity_check = ok / foreign_key_check = 0, 6 nota/4 payments sama dengan data QA sebelum jadwal. Siklus berikutnya tidak menduplikasi file.
9. Jadwal asli harian 21:00 nonaktif dipulihkan. Task uji tersisa0, UI ditutup. Semua5 nota awal, settings, katalog dan pelanggan tetap sama; nota QA tambahan tetap tersedia. Dua file backup QA baru dibuat total pada dua percobaan; file lama tidak dihapus.

Checksum arsip r4:03447a18b71562a279a9b5b5dd614d74289362ac533398b2a749d17646f13e61.

Checksum arsip r6:da53b1d904fe7b76824448f0b9d3abb78ef7aad6de00bd0f29396565f2ccdfd8.

## Android: hambatan aktual setelah izin background

APK tetap 0.1.9/code 1013; tidak dibangun ulang. Target11.25 didaftarkan pada akun Google QA non-penguji yang sebelumnya berhasil login. Pengguna menutup aplikasi normal dan mengeluarkannya dari recent apps, tanpa force stop. Tidak ada pemicu job paksa atau upload manual.

Awalnya MIUI melaporkan UIDREJECT_ALL dan bucketRARE. Pengguna mengatur Tanpa pembatasan dan Mulai otomatis. Setelahnya CONNECTIVITY terpenuhi; hambatan jaringan awal tidak lagi terlihat. Namun sistem melaporkan thermalstatus3 dan kedua job Restricted due to:thermal, meskipun syarat waktu/koneksi sudah terpenuhi. IsStatusOverridefalse saat diperiksa; perlindungan suhu tidak dimatikan.

Ditunggu 25.4 menit lewat target dengan NotaCopy tertutup normal. Izin background membuat koneksi terpenuhi, tetapi OS terus menahan job karena thermal throttling status3. Tidak ada eksekusi/upload background yang berhasil dibuktikan.

Konfigurasi jadwal awal mingguan Sabtu 07:00 nonaktif sudah dipulihkan/registered = false. Izin background yang diatur sendiri oleh pengguna tidak dibatalkan. Data dan cadangan existing dipertahankan. Membuka aplikasi untuk cleanup dicatat terpisah; aktivitas setelah pembukaan tidak diklaim sebagai jadwal tertutup.

## Paket r6 dan hasil otomatis

Installer:NotaCopy-Drive-QA-0.1.9-Windows-x64-scheduler-status-fix-r6-setup.exe

SHA256:9A6FC1F812EB64A6C07139D1E2F99F5BBA5115360A9727D266763063C011A913

Executable mentah:D495885692095A6CC25A65BFE9716D59DA91C050B1FCE6967DF2B8BDF503D6B7.

Payload terpasang:BDDDD556CED0981066A1BCEBFDF314510CA5DC8C388E2E843E8381AFAE0EB295. Perbedaannya hanya3 byte penanda resmi Tauri UNK→NSS; seluruh byte lain identik. Pemeriksaan dilakukan di memori, tanpa memodifikasi binary. Windows tetap NotSigned sesuai QA existing.

Rust 81 PASS/1ignored; CredentialManager yang diabaikan telah diuji terpisah sebelumnya. Vitest 501 PASS/67 file, typecheck, lint dan frontendbuildexit 0. Kotlin tidak berubah; hasil3 JVM sebelumnya tetap dirujuk. Tidak ada CSS/komponen/layout produk yang diubah oleh perbaikan scheduler ini.

File produk berubah dalam siklus ini hanya src-tauri/src/windows_background_scheduler.rs. File scripts QA, dokumentasi, manifest dan CSV ditambah/diperbarui. Perubahan UI lain di workingcopy dipertahankan, tidak ditimpa. Tidak menaikkan versi aplikasi, tidak mengubah signing/identitas/schema, tidak push repositori aplikasi.

## Bukti dan batas cakupan

Bukti berada di src-tauri/target/qa019-independent/scheduler-second:windows-runtime-verified.json, windows-r6-runtime-verified.json, windows-r6-setup.json, windows-r6-scheduler-registered.png, windows-r6-installed-integrity.json, windows-r6-cleanup-os.json, rust-regression.log, final-source-checks.json, android-probes.json dan android-final-result.json. Manifest/checksum terpisah tersedia dalam folder deliveryWindowsr6. Paket r3, r4 dan APKcode 1013 tetap disimpan.

PASS Windows membuktikan jadwal alami dengan UI tertutup pada sesi pengguna login yang diuji. Ini belum membuktikan restartOS/perubahan zona waktu, offline/recovery, pencabutan izin akun, atau seluruh fault injection S04–S08 runtime. Hasil host untuk locking, jurnal, konkurensi dan restore tidak disamakan dengan bukti runtime matriks tersebut.

Rekap terbaru81 sub-skenario mandiri:PASS_AUTO=20, FAIL=4, PASS_NATIVE_WINDOWS=17, PASS_PERANGKAT_ANDROID=19, NOT VERIFIED=5, BLOCKED=12, SKIPPED=2, PASS_SCHEDULER_RUNTIME=2. FAIL mencakup rekam reproduksi bug paket lama yang mempunyai retest perbaikan terpisah; CSV historis tidak dihapus.

## Langkah pengujian berikutnya

Windows:tidak perlu mengulang uji alami normal r6 pada paket/lingkungan yang sama. Lanjutkan matriks restart/offline/revocation/fault pada lingkungan QA yang aman tanpa memutus jaringan komputer bersama atau mengubah firewall.

Android:tunggu perangkat kembali pada suhu normal menurut sistem operasi. Gunakan izin background NotaCopy yang sudah dipilih pengguna; tetap hormati perlindungan suhu. Jalankan jadwal alami dengan aplikasi ditutup normal, periksa receipt/job/fileDrive/checksum, sebelum memberi PASS. Jangan menjanjikan eksekusi tepat menit tertentu atau setelah Force stop.
