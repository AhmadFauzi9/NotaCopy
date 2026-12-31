<!-- android-third-success -->
> **Pembaruan Android:** uji jadwal alami code1013 sesudah restart dan aktivasi Mulai otomatis oleh pemilik sekarang **PASS_SCHEDULER_RUNTIME**. File Drive, checksum, manifest dan SQLite diverifikasi; data tetap utuh dan jadwal nonaktif kembali. Hasil BLOCKED di bawah adalah riwayat kondisi sebelumnya. Lihat [hasil Android sesudah restart](HASIL_SCHEDULER_ANDROID_SETELAH_RESTART_QA_0_1_9.md).

# Panduan lanjutan QA — yang masih membutuhkan lingkungan

## Pembaruan setelah uji scheduler tertutup

Windows r4 dan r6 sudah **PASS_SCHEDULER_RUNTIME** pada jadwal alami dengan GUI tertutup. OAuth existing pada akun Windows sekarang berhasil dipakai dengan izin pengguna. Tidak perlu mengulang penyiapan OAuth atau uji normal yang sama. R6 juga memperbaiki laporan status task dan mencegah registrasi ulang yang tidak perlu. Jadwal uji Windows sudah dikembalikan ke kondisi awal nonaktif.

Android code1013 masih **BLOCKED** setelah ditunggu sekitar 25 menit lewat target. Pengguna sudah mengatur izin background; syarat koneksi terpenuhi, tetapi sistem menahan kedua job karena thermal throttling. Jadwal percobaan sudah nonaktif kembali. Uji alami berikutnya perlu dilakukan saat OS tidak lagi membatasi suhu, tanpa mematikan perlindungan tersebut.

Rincian terbaru: [Laporan uji scheduler tertutup](LAPORAN_UJI_SCHEDULER_TERTUTUP_QA_0_1_9.md). Bagian penyiapan Windows di bawah adalah konteks hambatan sebelumnya; hambatan OAuth untuk skenario normal pada akun yang sekarang sudah terselesaikan. Matriks restart, offline, pencabutan izin dan fault injection runtime masih memiliki cakupan yang belum terverifikasi.

Tidak perlu mengulang pembayaran,Piutang3→0,update data,restore internal5siklus atau loginB yang sudah dibuktikan pada paket yang sama. Panduan ini menjelaskan pekerjaan pengembang berikutnya,bukan daftar yang seluruhnya diserahkan kepada pemilik.

## Paket yang dipakai

Windows koreksi r4 dan Android code1013/r5. Cocokkan checksum per folder sebelum pengujian. Jangan memakai code1009/1010 atau menyatakan code1011 sudah memuat perbaikan.

## Melihat hasil yang sudah ada

1. Buka LAPORAN_PENGUJIAN_MANDIRI_CODEX_QA_0_1_9.md.
2. Buka HASIL_UJI_QA_0_1_9.csv. Q2 adalah tahap awal,Q3 tindak lanjut;baris FAIL historis tetap ada walau retest terpisah lulus.
3. Buka direktori src-tauri/target/qa019-independent untuk log,screenshot dan JSON. Hasil host,browser,Windows terpasang dan HP fisik dibedakan.

## Branding Google setelah waktu tunggu

1. Setelah24jam dari verifikasi kepemilikan,masuk Google Cloud proyek notacopy memakai akun pemilik.
2. Buka Google Auth Platform→Branding→Verify branding/View issues.
3. Pastikan homepage/privasi tetap URLnotacopy-info,scope tetap drive.file,nama NotaCopy dan email existing tidak berubah.
4. Ulangi verifikasi resmi setelah kepemilikan tersinkron. Jika Google meminta syarat tambahan,catat; jangan mengklaim selesai sebelum status Google berubah.

## Scheduler Android — pekerjaan belum lulus

1. Gunakan HP QA dan akun QA,jangan perangkat usaha aktif. Simpan konfigurasi awal.
2. Periksa kebijakan jaringan background/WorkManager. Percobaan sebelumnya diblokir OS REJECT_ALL/CONNECTIVITY;tidak mengubah keamanan secara paksa.
3. Jika izin/kebijakan perangkat mengharuskan tindakan pemilik,minta hanya izin spesifik tersebut sebelum mengubahnya.
4. Atur jadwal QA melalui alur existing;periksa satu periodic+satulake/wake yang sah,bukan duplikasi.
5. Tutup normal dan keluarkan recent,tanpa force stop. Tunggu OS,catat waktu,receipt,Logcat dan file Drive nyata. Pemicu paksa hanya diagnosis.
6. PASS_SCHEDULER_RUNTIME hanya jika job OS benar-benar berjalan ketika UI tertutup dan file Drive baru terverifikasi. Setelah selesai,kembalikan konfigurasi semula.

## Scheduler Windows

1. Lanjutkan pada akun NotaCopyQA019 yang terisolasi. Siapkan OAuth desktop akun QA secara resmi;tidak menyalin kredensial akun usaha.
2. Pemilik hanya melakukan login/persetujuan Google bila diperlukan.
3. Pengembang memeriksa registrasi task,jadwal alami,UI tertutup,receipt/headlesslog dan file Drive/checksum.
4. Lanjutkan restart/missed/offline/retry/accountrevocation/fault pada data QA. Task dummy atau runnerdisabled bukan bukti backupGoogle berhasil.

## Uji native yang belum selesai

- Freshinstall0.1.9 sembilan layanan kosong:perlu profil/perangkat QA baru,tanpa reset profil yang menyimpan bukti upgrade. Uji batal,Rp0sah,simpan,restart,gateBuatNota dan kataloglama.
- N07:pengembang menguji dialog printervirtual/PDF/share ketika alat OS tersedia. Jangan mengirim dokumen ke pelanggan. Cetakvirtual bukan cetakfisik.
- N08eksternal:pilih tujuan/file melalui dialog SAF/Windows asli;verifikasi berkas dan merge. Jangan melewati grant. Restore internalAndroid sudah teruji terpisah.
- AndroidBack/keyboard/fontscale/rotasi dan pengujian crash/restartGUI20siklus masih belum lengkap. Windows20restartGUI sudah lulus;tidak perlu diulang tanpa perubahan.
- S08runtime:gangguan tepat setelah upload,konkurensi scheduler/manual/save/payment/restore masih memerlukan lingkungan dan akun QA. Hosttests tidak menggantikannya.

Pemilik cukup membantu loginOAuth,izin spesifik,hardware yang tidak tersedia dan persetujuan pengalaman pengguna. Semua langkah teknis dan pencatatan hasil tetap pekerjaan pengembang.
