<!-- android-third-success -->
> **Pembaruan Android:** uji jadwal alami code1013 sesudah restart dan aktivasi Mulai otomatis oleh pemilik sekarang **PASS_SCHEDULER_RUNTIME**. File Drive, checksum, manifest dan SQLite diverifikasi; data tetap utuh dan jadwal nonaktif kembali. Hasil BLOCKED di bawah adalah riwayat kondisi sebelumnya. Lihat [hasil Android sesudah restart](HASIL_SCHEDULER_ANDROID_SETELAH_RESTART_QA_0_1_9.md).

# Koreksi diagnosis suhu Android

31 Desember 2026, sekitar 12.00 WIB. Pengguna melaporkan HP terasa normal dan indikator suhu Pengaturan juga normal.

## Hasil pemeriksaan ulang

Tiga sampel baca-saja membandingkan dua bagian keluaran layanan thermal Android dengan Battery Service:

| Sumber | Hasil |
|---|---|
| Sensor HAL terbaru — CPU/GPU | 37,1–39,7°C; status 0 |
| Sensor HAL terbaru — baterai | 32°C; status 0 |
| Battery Service | 32,5°C |
| Sensor HAL terbaru — permukaan/SKIN | 34°C; status 0 |
| Cache layanan thermal — SKIN | Tetap 52°C; status 3 |
| Status gabungan layanan thermal | Tetap 3 |
| JobScheduler | Masih melaporkan thermal throttling |
| Override status thermal | false; tidak dilakukan override |

Bukti: `src-tauri/target/qa019-independent/scheduler-second/android-thermal-recheck.json`.

## Koreksi kesimpulan

Pernyataan sebelumnya bahwa HP sedang panas terlalu luas. Yang terbukti adalah **JobScheduler melaporkan pembatasan thermal**, sementara pembacaan sensor terbaru berstatus 0 dan berbeda dengan nilai cache layanan. Pembacaan terbaru sesuai dengan laporan pengguna bahwa indikator HP normal.

**Panas aktual atau overheating tidak terbukti.** Ada ketidaksesuaian antara cache/status layanan dan pembacaan HAL terbaru. Kemungkinan pembaruan status layanan/callback perlu diperiksa; penyebab vendor, firmware, atau layanan belum dipastikan. Jangan menyebutnya bug MIUI yang sudah terkonfirmasi hanya berdasarkan perbedaan ini.

Sebagai referensi arsitektur, kode AOSP mencetak `Cached temperatures` dan `Current temperatures from HAL` secara terpisah: [ThermalManagerService AOSP](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/android14-release/services/core/java/com/android/server/power/ThermalManagerService.java). Referensi ini bukan bukti bahwa implementasi vendor HP identik dengan versi AOSP tersebut.

Status uji scheduler Android sebelumnya tetap BLOCKED karena belum ada bukti eksekusi background berhasil. Yang dikoreksi adalah interpretasi penyebab fisik, bukan mengubah hasil uji menjadi PASS. Bukti lama dipertahankan.

## Langkah diagnosis berikutnya

Periksa perbandingan status setelah restart normal HP QA, pada waktu yang dikonfirmasi siap oleh pengguna. Jangan melakukan factory reset, mengubah nilai suhu, menjalankan thermal override, mematikan layanan thermal, atau memaksa job melewati proteksi sistem. Jika status layanan kembali normal, ulangi jadwal alami pada checkpoint baru dan tetap verifikasi file Drive serta checksum.

## Hasil setelah restart oleh pengguna

Pengguna mengonfirmasi telah melakukan restart sendiri dan menyambungkan kembali USB. Perintah restart dari komputer tidak berhasil dikirim karena ADB lebih dahulu terputus. Setelah tersambung kembali, boot_completed=1 dan uptime sekitar158detik.

Sebelum NotaCopy dibuka, tiga pembacaan menunjukkan status thermal gabungan0, status sensorHAL0 dan JobScheduler thermal throttling=false. Perlindungan tidak dioverride. Ini memperkuat dugaan status layanan sebelumnya tertahan/tidak sinkron; penyebab internalnya tetap belum dipastikan.

Bukti numerik sebelum aplikasi dibuka: `scheduler-third/android-thermal-before-app-after-reboot.json`. Ringkasan tetap dari helper lama pada berkas raw tidak digunakan; file turunan ini memperbaiki narasi helper berdasarkan sampel numerik asli tanpa mengubah sampelnya.

Setelah aplikasi dibuka, data cocok dengan baseline kanonis code1013 yang terakhir dikonfirmasi utuh pukul11.51:30nota/26record pembayaran/9cadangan,settings,katalog dan pelanggan tetap. Baseline tepat sebelum restart tidak tersedia karena koneksi sudah terputus; tidak mengklaim telah mengambil snapshot baru sebelum restart. Bukti: `scheduler-third/android-reboot-data-result.json`.

Uji jadwal alami berikutnya didaftarkan untuk12.11WIB pada checkpoint `scheduler-third`. Belum dinyatakan PASS sebelum aplikasi tertutup, job OS benar-benar berjalan, dan file Drive diverifikasi.

## Temuan uji tertutup sesudah restart

Pemilik mengonfirmasi NotaCopy ditutup dan dikeluarkan dari recent apps. Probe sebelum target membuktikan proses aplikasi tidak ada, Activity tidak ada, stopped=false, koneksi tersedia dan thermalstatus0.

Sekitar waktu job sekali jalan siap, log MIUI mencatat AutoStartManagerService menolak layanan `id.notacopy.app.goal04qa/androidx.work.impl.background.systemjob.SystemJobService`. JobScheduler.Concurrency kemudian mencatat Error executing untuk job14 dengan kondisi READY. WorkManager masih mencatat ENQUEUED/run_attempt_count0;tidak ada receipt backup baru. Job periodik13 masih dijadwalkan.

Ini bukti penolakan mulai layanan background oleh sistem pada percobaan tersebut, bukan bukti panas aktual dan bukan bukti worker sempat menjalankan upload lalu gagal. Izin Android RUN_ANY_IN_BACKGROUND terbaca allow;pengaturan vendor dapat berbeda. Pembacaan vendor MIUIOP10008=ignore dicatat tanpa menyimpulkan pemetaan nomor izin hanya dari angka tersebut. Pemilik diminta memeriksa sakelar Mulai otomatis khusus NotaCopy QA setelah restart;penghemat baterai merupakan pengaturan terpisah.

Bukti: `scheduler-third/android-scheduler-diagnostic.json`, `android-workmanager-registration.json`, dan `android-probes.json`. Tidak mengubah appops, mengizinkan layanan melalui perintah shell, memaksa job atau mematikan pembatasan sistem.
