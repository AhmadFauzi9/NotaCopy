# Pengujian Native In-App Scheduler — QA 0.1.2

Gunakan **NotaCopy Drive QA** Windows dan **NotaCopy QA** Android. Seluruh pengujian native di bawah masih **BELUM DIUJI / NOT VERIFIED** sampai pengguna melaporkan hasilnya. Build dan tes otomatis bukan bukti akun Google nyata sudah lulus scheduler.

## File dan pembaruan

Folder: `src-tauri/target/qa-delivery/scheduler-0.1.2-2026-12-29/`.

- Windows x64: `NotaCopy-Drive-QA-0.1.2-Windows-x64-setup.exe`.
- Android ARM64: `NotaCopy-Drive-QA-0.1.2-Android-arm64.apk`.
- Identitas, ukuran, hash dan verifikasi paket: `manifest.json` serta `SHA256SUMS.txt` dalam folder yang sama.
- Versi QA sebelumnya 0.1.1; sekarang 0.1.2. Android versionCode 1001 → 1002. Versi production tidak diubah. Footer UI lama bukan sumber versi paket.

Verifikasi paket sudah lulus: versi/identitas/arsitektur/aset scheduler, APK signature dan sertifikat sama dengan 0.1.1, tanpa tambahan permission serta alignment ZIP/ELF 16KB. Windows 4.741.265 byte; APK 16.560.854 byte. Installer Windows belum ditandatangani Authenticode, sama seperti versi QA sebelumnya. Ini verifikasi file, **bukan** hasil update atau scheduler akun nyata. Hash lengkap tersedia pada manifest/SHA256SUMS di folder delivery.

1. Simpan/batalkan isian yang masih terbuka dan buat backup QA ke lokasi yang mudah ditemukan.
2. Catat jumlah nota/draft, pengaturan layanan, serta nomor dan total satu nota kontrol. Ini pembanding setelah update.
3. Tutup aplikasi QA, lalu pasang file di atas sebagai **pembaruan**. Jangan uninstall, Hapus Data, reset, atau mengganti package.
4. Windows tetap memakai identifier `id.notacopy.driveqa`, nama produk dan mode currentUser yang sama. Android tetap `id.notacopy.app.goal04qa` dan sertifikat QA yang sama. Jika pemasang meminta uninstall karena paket/tanda tangan berbeda, berhenti dan laporkan; jangan hapus aplikasi lama.
5. Buka aplikasi QA yang sama. Periksa data, konfigurasi dan koneksi Google lama. Tidak perlu impor JSON/login ulang apabila koneksi masih dapat dipakai. Menjaga identitas/credential store diperiksa pada source dan paket; kelestarian data pada perangkat tetap memerlukan hasil N01.

Gunakan **akun Gmail pengujian pribadi** dan transaksi QA, bukan database usaha asli. Jangan mengirim token/Client Secret ke chat. Tidak ada kewajiban mengulang G01–G09 atau T08 yang sudah PASS.

## Cara menjalankan pengujian

Kerjakan Windows dahulu, kemudian Android. Catat hasil terpisah. Jadwal berdasarkan jam lokal perangkat, bukan UTC. Untuk uji singkat pilih waktu **3–5 menit ke depan**; jika waktunya sudah lewat ketika disimpan, pilih waktu baru. Pemeriksaan berjalan setiap 60 detik ketika aplikasi terlihat, sehingga beri waktu sampai **2 menit sesudah jam pilihan** untuk koneksi normal. Upload besar dapat memerlukan tambahan waktu; baca status, jangan menekan Backup Sekarang berkali-kali.

Scheduler ini bekerja **saat aplikasi aktif**, belum saat aplikasi tertutup/ditangguhkan OS. Di Android biarkan layar menyala dan NotaCopy di depan untuk N03. Pengujian catch-up memakai N05.

### N01 — Update menjaga data dan koneksi

Setelah update, bandingkan dengan catatan sebelum update. Buka nota kontrol, layanan dan Cadangan data.

**Yang benar:** jumlah/isi nota dan draft, total kontrol, layanan/pengaturan tetap. Aplikasi tidak menjadi aplikasi kedua dengan identitas baru. Akun Google yang sebelumnya terhubung tetap tersedia; kedaluwarsa/revoke izin dapat memerlukan login ulang dan harus dicatat terpisah dari kehilangan data.

### N02 — Default, persetujuan dan pengaturan tersimpan

1. Buka **Pengaturan → Cadangan data → Backup Drive otomatis**. Jika belum pernah diaktifkan, default harus OFF, Harian, 21.00.
2. Pilih Harian, jam 3–5 menit ke depan, centang aktif, tekan **Simpan jadwal**. Pada dialog persetujuan tekan **Batal**.
3. Status tersimpan harus tetap tidak aktif. Pilihan yang sedang diedit boleh tetap dicentang; centang saja belum menyimpan persetujuan.
4. Tekan Simpan jadwal lagi dan setujui. Periksa akun jadwal dan jam berikutnya.
5. Tutup aplikasi sepenuhnya, buka lagi sebelum waktunya. Periksa frekuensi, jam, akun dan status aktif tetap.

**Yang benar:** aktivasi hanya setelah disetujui. Tidak langsung mengejar jadwal sebelum persetujuan.

### N03 — Satu backup otomatis, nama dan verifikasi

1. Buat/simpan satu nota pelanggan `QA SCHEDULER N03`; catat nomornya.
2. Atur waktu beberapa menit ke depan bila N02 sudah terlewat, lalu biarkan aplikasi terlihat. Jangan menekan Backup Sekarang.
3. Sesudah waktu tiba, lihat status berjalan lalu terverifikasi. Buka **Muat riwayat**, dan jika perlu Drive di browser untuk memeriksa file baru.

**Yang benar:** satu operasi menghasilkan satu file backup pada folder QA/perangkat terkait, dengan nama `NotaCopy_YYYY-MM-DD_HH-mm-ss-SSS.notacopy`. Status berhasil baru setelah unduh ulang/checksum/format valid. Pada pemakaian pertama versi baru, satu backup baseline memang diperlukan meskipun versi lama pernah backup manual; versi lama belum menyimpan fingerprint bisnis.

### N04 — Tidak ada perubahan: tidak upload lagi

Sesudah N03 sukses, jangan mengedit nota/layanan/pengaturan usaha. Ubah **hanya jadwal Drive** ke beberapa menit berikutnya dan setujui. Biarkan aplikasi aktif sampai waktunya.

**Yang benar:** status menyatakan data sudah dicadangkan/belum berubah. Tidak ada file tambahan. Perubahan metadata jadwal, waktu backup terakhir dan riwayat tidak boleh memicu backup data baru.

### N05 — Jadwal terlewat menyusul saat dibuka

Buat nota QA baru, atur jadwal beberapa menit ke depan, lalu tutup aplikasi sebelum waktunya. Setelah waktunya lewat, buka aplikasi lagi dengan internet aktif.

**Yang benar:** jadwal diperiksa dan backup menyusul. Tidak perlu menekan Backup Sekarang. Tidak membuat banyak file untuk seluruh hari/jadwal yang terlewat. Android yang ditangguhkan OS boleh baru menjalankan pemeriksaan ketika aktif kembali.

### N06 — Offline lalu online dan retry

Buat perubahan QA, pilih jadwal dekat, lalu putuskan internet sebelum waktunya. Biarkan aplikasi aktif hingga muncul tertunda/gagal koneksi. Baca waktu retry. Sambungkan internet dan tunggu waktu tersebut.

**Yang benar:** tidak ada sukses palsu saat offline. Jeda retry 1, 5, 30 menit, maksimal 4 percobaan termasuk awal. Online tidak melewati batas backoff yang tersimpan. Jika batas habis, tidak terus mencoba; setelah koneksi pulih tekan **Periksa & coba lagi**. Setelah sukses tidak ada upload ganda untuk operasi yang sama. Tutup/buka saat tertunda juga harus mempertahankan status/jatah retry.

### N07 — Backup bersamaan dan simpan nota

Saat N03/N05 sedang transfer, coba Backup Sekarang sekali. Selama transfer masih berjalan, simpan satu nota QA lain dari Buat Nota.

**Yang benar:** permintaan backup kedua tidak mengantre upload duplikat; tampil informasi sedang berjalan bila bertabrakan. Nota baru tetap tersimpan. Snapshot yang sudah dibuat boleh belum memuat nota baru itu, dan perubahan tetap tersedia untuk backup berikutnya. Jika transfer selesai terlalu cepat untuk menekan tombol, catat **BELUM DIUJI — transfer terlalu singkat**, jangan PASS.

### N08 — Nonaktif dan mingguan

1. Matikan jadwal dan Simpan jadwal. Buat perubahan QA, lewati jam jadwal: tidak ada upload otomatis baru.
2. Aktifkan kembali dengan Mingguan, **hari ini**, jam beberapa menit ke depan; setujui. Periksa nama hari, jam dan tanggal jadwal berikutnya. Biarkan hingga waktunya.
3. Setelah selesai, kembalikan jadwal sesuai kebutuhan (atau OFF).

**Yang benar:** OFF menghentikan pekerjaan baru. Mingguan berjalan pada hari/jam pilihan, bukan setiap hari. Pengujian seluruh kombinasi hari sudah dicakup clock terisolasi; tidak perlu menunggu seminggu untuk setiap hari.

### N09 — Hubung ulang/ganti akun

Catat akun jadwal. Putuskan akun melalui UI, kemudian hubungkan kembali akun yang sama. Jika tersedia akun Gmail QA kedua, boleh uji berganti akun.

**Yang benar:** jadwal dihentikan dan perlu persetujuan ulang. Backup tertunda dari akun pertama tidak diunggah ke akun kedua. File Drive lama tetap ada; jangan menghapusnya. Operasi HTTP yang sudah terkirim sebelum pembatalan mungkin selesai di akun semula, tetapi tidak diteruskan sebagai pekerjaan akun baru. Jika tidak mempunyai akun QA kedua, bagian ganti akun tetap BELUM DIUJI.

### N10 — Restart ketika transfer terputus (opsional terkontrol)

Hanya pada data QA: ketika transfer berjalan, tutup aplikasi, lalu buka lagi. Muat riwayat setelah pemeriksaan selesai.

**Yang benar:** operasi lama diperiksa menggunakan ID remote yang sama; file yang sudah diterima Google tidak dikirim sebagai file kedua. Jika snapshot lama sudah selesai dan data berubah sesudahnya, otomatis mencadangkan perubahan pada pemeriksaan berikutnya. Bila transfer terlalu cepat untuk diputus, catat BELUM DIUJI.

### N11 — Izin Google berakhir/dicabut (opsional akun QA)

Koneksi yang masih valid dipakai tanpa dialog login otomatis. Untuk uji pencabutan, hanya bila akun QA disiapkan khusus: cabut akses NotaCopy dari pengaturan koneksi akun Google, lalu tunggu jadwal pada aplikasi QA. Setelah selesai, hubungkan ulang dan setujui jadwal baru.

**Yang benar:** tampil kebutuhan hubungkan ulang dan retry otomatis berhenti, bukan sukses atau dialog login berulang. Token yang hanya kedaluwarsa normal seharusnya diperbarui mekanisme existing bila izin masih valid. Bila belum sempat menguji masa kedaluwarsa alami, catat BELUM DIUJI; jangan menyamakan reconnect manual dengan expiry alami.

### N12 — Zona waktu/jam (opsional perangkat QA khusus)

Pada perangkat QA yang aman untuk perubahan jam, catat zona awal, jadwal dan retry. Ubah zona/jam sementara, aktifkan kembali aplikasi, lalu periksa jam lokal/jadwal/retry. Kembalikan pengaturan waktu otomatis semula setelah uji.

**Yang benar:** pemeriksaan berikutnya mengikuti jam lokal, slot sama tidak diulang karena offset berubah, retry tidak terus mundur. Jangan mengubah jam komputer/HP usaha untuk mengejar pengujian ini. Jika tidak tersedia perangkat khusus, catat BELUM DIUJI; policy sudah diuji dengan clock terisolasi.

## Melaporkan hasil

Isi CSV yang disertakan per platform, atau kirim template ini:

```text
NotaCopy QA 0.1.2 / Windows atau Android:
Model perangkat / versi OS:
Versi sebelumnya dan cara pasang: update tanpa uninstall / lainnya:
N01:
N02:
N03:
N04:
N05:
N06:
N07:
N08:
N09:
N10:
N11:
N12:
Hasil: PASS / GAGAL / BELUM DIUJI
Jika gagal: langkah, jam pilihan, status/waktu retry yang terlihat,
nomor nota QA, jumlah file sebelum/sesudah, screenshot tanpa kredensial.
```

Pemeriksaan update dan keberhasilan scheduler nyata menunggu laporan Anda. Tidak memulai Task Scheduler, WorkManager, retensi Drive, licensing, AI/Voice atau cloud sync sebelum Native QA Scheduler selesai.
