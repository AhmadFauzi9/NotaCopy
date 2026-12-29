# Uji ulang NotaCopy QA 0.1.3 — masalah 08, 11 dan pengujian 12

Hasil perbaikan pada perangkat nyata masih **BELUM DIUJI**. Pertahankan 19 PASS dari laporan 0.1.2; tidak perlu mengulang semuanya. Penomoran di sini mengikuti laporan pengguna: **08 offline/retry, 11 pergantian akun, 12 fungsi utama**.

## Update terlebih dahulu

Gunakan file di `src-tauri/target/qa-delivery/scheduler-fix-0.1.3-2026-12-29/`:

- `NotaCopy-Drive-QA-0.1.3-Windows-x64-setup.exe`
- `NotaCopy-Drive-QA-0.1.3-Android-arm64.apk`

Kedua paket sudah diperiksa: Windows **4.746.042 byte**, Android **16.586.326 byte / code 1003**, sertifikat Android sama dengan 0.1.2, tanpa tambahan permission. Versi production tetap 0.1.0. Windows masih NotSigned seperti QA sebelumnya; tidak ada klaim SmartScreen hilang. Hash lengkap ada pada `SHA256SUMS.txt` dan `manifest.json`. Ini bukti file, bukan hasil uji akun Google nyata.

Simpan/batalkan isian, buat backup QA yang dapat ditemukan, catat jumlah nota/draft dan total satu nota kontrol, lalu tutup aplikasi. Pasang sebagai **update tanpa uninstall/Hapus Data/reset**. Pastikan aplikasi QA yang sama terbuka dan data tetap. Tidak perlu impor JSON/login ulang bila koneksi existing masih valid. Jika paket/tanda tangan diminta dihapus dahulu, hentikan dan laporkan.

## 08 — Windows offline lalu online tanpa Muat Ulang

1. Pakai akun A yang terhubung. Di Cadangan data, catat email panel dan akun jadwal. Aktifkan jadwal harian 3–5 menit ke depan dan setujui.
2. Buat/simpan satu nota pelanggan `QA 013 OFFLINE` agar ada perubahan. Matikan internet sebelum jam tadi; biarkan NotaCopy terlihat sampai melewati jadwal.
3. Pastikan email tetap tampil, status tertunda dan waktu retry terlihat; tidak muncul sukses atau otomatis menjadi akun terputus. Coba Muat riwayat sekali saat offline untuk menyiapkan pesan error. Memuat riwayat **tidak boleh ditandai sebagai upload backup**.
4. Nyalakan internet. **Jangan tekan Muat Ulang/Backup Sekarang.** Tunggu waktu retry yang tertera (jeda1/5/30 menit, tidak langsung dilompati). Aplikasi perlu tetap aktif; beri toleransi jaringan dan sekitar satu menit pemeriksaan.
5. Yang benar: backup berjalan sendiri, terverifikasi, error koneksi lama hilang, email tetap benar, dan status/waktu retry sesuai hasil. Bila tidak ada pekerjaan tertunda lain, tidak terus tertulis tertunda. Periksa riwayat; satu operasi hanya satu file.
6. Bila batas4 percobaan habis, aplikasi berhenti retry dan meminta tindakan. Setelah koneksi pulih gunakan Periksa & coba lagi. Catat ini sebagai cabang batas retry, bukan mengharapkan percobaan tanpa batas.
7. Sekali lagi buat perubahan, coba Backup Sekarang, lalu lihat panel jadwal: sukses terverifikasi harus membersihkan backoff operasi tersebut. Jika yang selesai adalah snapshot tertunda lama, pesan harus menjelaskan snapshot lama dan kemungkinan perubahan berikutnya belum dicadangkan.

Android 08 sebelumnya PASS dan dipertahankan. Cukup spot-check email/status bila ingin; tidak mengubah PASS lama menjadi BELUM DIUJI untuk cakupan yang sudah Anda laporkan.

Jika gagal, catat: jam jadwal, jam internet dinyalakan, waktu retry yang tampil, aplikasi di depan/latar, pesan panel akun/jadwal, dan jumlah file sebelum/sesudah. Jangan mengirim token.

## 11 — Windows dan Android pilih A, batal, lalu B

Siapkan dua akun Google QA. Pada Windows, akun B boleh dipilih melalui **Gunakan akun lain** di halaman Google; tidak perlu logout akun A dari browser. Pada Android, gunakan akun B yang ada/ditambahkan melalui pemilih Google. Jangan hapus akun Google dari sistem.

1. Dengan A terhubung, catat email dan satu nama file riwayat A. Jika jadwal aktif, catat frekuensi/jamnya.
2. Putuskan Akun → Hubungkan Akun Google. Yang benar: muncul pemilih akun/halaman Google yang memungkinkan memilih akun lain. Android harus membuka pemilih eksplisit, termasuk bila hanya satu akun tersedia.
3. Tekan Batal/Kembali pada pemilih/login. Aplikasi tidak boleh diam-diam terhubung lagi ke A, tidak mengaktifkan jadwal atau menggunakan riwayat A sebagai akun baru. Nota lokal tetap aman.
4. Hubungkan lagi, pilih B dan setujui izin. Periksa email panel **B**, riwayat B, serta jadwal tetap tidak aktif/perlu persetujuan baru. File/tiket unduhan A tidak boleh muncul sebagai milik B.
5. Jika mengaktifkan jadwal B, harus ada persetujuan baru untuk B. Buat satu backup QA B bila diperlukan, lalu periksa file berada pada Drive B. Jangan menghapus file A/B untuk menyiapkan tes.
6. Putuskan B dan hubungkan kembali A. Riwayat A tetap di akun A. Operasi A yang sempat tertunda tidak boleh dipindahkan ke B. Google/browser/layanan lain tidak boleh ikut logout.

Jika pemilih Google Windows tetap melewati pilihan, catat apakah browser mempunyai satu atau dua sesi akun dan halaman apa yang terlihat, tanpa kredensial. Parameter select_account sudah ada sebelumnya; hasil provider/browser nyata tetap perlu bukti ini.

## 12 — Regresi fungsi utama, Windows dan Android

Gunakan data QA dan tarif layanan yang Anda ketahui; tidak perlu mengubah tarif usaha atau menghapus data untuk menguji.

1. Kalkulator: pilih layanan QA, hitung3 lembar satu sisi, lalu dua sisi. Total harus mengikuti3 × tarif masing-masing; ukuran layanan tetap sesuai paket layanan.
2. Buat nota untuk `QA 013 UTAMA`, isi nama item, jumlah, nama pelanggan, diskon dan DP kecil. Simpan. Cocokkan total, pembayaran, sisa dan feedback; buka ulang dari Transaksi.
3. Edit jumlah nota itu, simpan lalu bayar kekurangannya. Riwayat pembayaran dari detail harus hanya untuk nomor nota yang dipilih. Duplikat sekali: draft DRF baru, status sesuai aturan, pembayaran tidak ikut tersalin, sumber tetap.
4. Buka Preview/PDF. Periksa angka, nama item, label diskon persen bila dipakai. Pada Android, Back pertama menutup modal; tidak sekaligus keluar halaman. Tarik refresh saat aman; isian belum disimpan tetap terlindungi.
5. Tutup/buka aplikasi dan periksa nota kontrol serta pengaturan. Restore merge lama sudah PASS dan tidak diwajibkan diulang untuk perbaikan ini; jangan reset/uninstall untuk tes.

## Laporan ringkas

```text
Versi: QA 0.1.3
Perangkat / versi OS:
Update tanpa uninstall, nota/pengaturan tetap: PASS/GAGAL
Windows 08 offline/retry: PASS/GAGAL/BELUM DIUJI
Windows 11 A → batal → B → A: PASS/GAGAL/BELUM DIUJI
Windows 12 fungsi utama: PASS/GAGAL/BELUM DIUJI
Android 11 A → batal → B → A: PASS/GAGAL/BELUM DIUJI
Android 12 fungsi utama: PASS/GAGAL/BELUM DIUJI
Jika gagal: urutan tindakan, jam/retry, akun A/B (boleh disamarkan),
pesan sebenarnya dan screenshot tanpa credential/token.
```

CSV hasil kosong disertakan pada folder delivery. Build/test otomatis tidak mengisi PASS native. Pengembangan berhenti setelah paket ini siap diuji, tanpa memulai fitur lain.
