# Hasil backup Android ketika NotaCopy ditutup

Tanggal: 31 Desember 2026. Paket: QA 0.1.9/code1013. Perangkat: M2003J15SC, Android 12, ARM64, khusus QA.

**Hasil: PASS_SCHEDULER_RUNTIME untuk skenario aplikasi ditutup normal yang diuji.** WorkManager benar-benar menjalankan backup tanpa membuka layar NotaCopy, tanpa upload manual, dan tanpa pemicu job paksa. Windows r4 dan r6 juga sudah lulus skenario jadwal alami secara terpisah.

## Diagnosis yang dikoreksi

Keterangan pengguna bahwa indikator suhu HP normal didukung sensor terbaru. Cache layanan thermal sebelumnya masih menyimpan status 3, sedangkan sensor HAL terbaru berstatus 0. Kesimpulan bahwa HP pasti panas ditarik kembali. Ketidaksesuaian status layanan terbukti; penyebab internalnya belum dipastikan.

Pengguna melakukan restart normal. Sebelum NotaCopy dibuka, tiga pembacaan menunjukkan status thermal 0 dan tidak ada pembatasan thermal dari JobScheduler. Perlindungan suhu tidak diubah atau dioverride.

Percobaan berikutnya menunjukkan hambatan berbeda: MIUI menolak memulai SystemJobService melalui AutoStartManagerService. Pengguna menemukan sakelar Mulai otomatis masih mati, lalu mengaktifkannya. Izin vendor berubah dari ignore menjadi allow. Penghemat baterai “Tanpa pembatasan” adalah pengaturan terpisah. Pengguna melakukan perubahan izin tersebut sendiri.

## Langkah dan hasil aktual

1. Data setelah restart cocok dengan baseline kanonis yang terakhir diperiksa sebelum restart: 30 nota, 26 record pembayaran, 9 cadangan lokal, pengaturan, katalog dan pelanggan tetap sama. Snapshot baru tepat sebelum restart tidak tersedia karena USB terputus; batas ini dicatat.
2. Jadwal didaftarkan untuk **12.11 WIB**. Pengguna menutup normal dan menyingkirkan NotaCopy dari recent apps, tanpa Force stop. Sebelum target, proses aplikasi dan Activity tidak ada; stopped=false.
3. Job sekali jalan semula ditolak oleh MIUI. Setelah izin Mulai otomatis diaktifkan, NotaCopy tetap tidak dibuka. Pengujian menunggu job periodik alami, tanpa memaksa JobScheduler.
4. Worker kemudian berjalan tanpa Activity NotaCopy. Pemantauan sempat menunjukkan status tertunda, lalu verified. File Google Drive baru dibuat sekitar **12.21.49 WIB**. Eksekusi ditunda sistem, bukan tepat pukul 12.11.
5. Sesudah bukti background tersimpan, aplikasi dibuka hanya untuk mengunduh dan memeriksa hasil. Ada tepat **satu file baru**. Checksum arsip cocok dengan metadata Drive; checksum snapshot cocok dengan manifest schema 5. SQLite integrity_check=ok dan foreign_key_check tidak menemukan pelanggaran.
6. Snapshot berisi **30 nota dan 26 record pembayaran**. Data aplikasi, pengaturan, katalog, pelanggan dan sembilan cadangan lokal tetap sama.
7. Jadwal asli dipulihkan: **mingguan, Sabtu pukul 07.00, nonaktif**. Status worker tidak terdaftar dan OS menunjukkan **nol job NotaCopy tersisa**. Izin background yang dipilih pengguna dipertahankan.

## Checksum dan bukti

SHA256 APK: DA6032597C7D3318CB65027CF91E7654D63361161BF6C822332DE58EA14797CE.

SHA256 arsip backup: f2de3c7471fc22339e10e4b3316b7196210fb7cf16a605e9259e09346a68f694.

SHA256 snapshot SQLite: e2a5c97bd672f8dd1f9fe6770cbc7e77bdfa70e03f146785fac112f712e7f7c3.

Direktori bukti: src-tauri/target/qa019-independent/scheduler-third.

- android-runtime-verified.json: hasil runtime dan pemeriksaan arsip.
- android-probes.json: observasi sebelum dan selama worker berjalan.
- android-closed-proof-before-reopen.json: bukti disimpan sebelum aplikasi dibuka kembali.
- android-scheduler-diagnostic.json: penolakan layanan MIUI sebelum izin diaktifkan.
- android-autostart-owner-enabled.json: konfirmasi pemilik dan perubahan izin yang teramati.
- android-thermal-before-app-after-reboot.json: status thermal sebelum aplikasi dibuka.
- android-reboot-data-result.json: perbandingan data dan batas baseline.
- android-cleanup-os.json: tidak ada job tersisa setelah penonaktifan.

## Batas klaim

PASS berlaku pada skenario tertutup normal di perangkat ini dengan status thermal normal dan izin Mulai otomatis serta Tanpa pembatasan aktif. Ini bukan jaminan eksekusi tepat menit tertentu atau setelah Force stop. Seluruh matriks restart dengan jadwal aktif, offline/retry, pencabutan izin, dan fault injection S04–S08 belum selesai dibuktikan.

Tidak ada perubahan source produk, build APK baru, kenaikan versi atau redesign dalam siklus ini. Hanya skrip diagnosis, laporan, manifest dan CSV yang diperbarui. Hasil BLOCKED sebelumnya tetap disimpan sebagai riwayat kondisi sebelumnya.
