# Uji singkat revisi Native Drive QA 0.1.1

Build ini memuat revisi feedback tindakan, nama backup bertanggal/jam, restore merge, duplikat, riwayat pembayaran dan pull-to-refresh. Ini bukan implementasi scheduler baru. G01–G09 dan T08 yang sudah PASS tidak perlu diulang seluruhnya.

## File yang dipasang

- Windows x64: [NotaCopy Drive QA 0.1.1 installer](../src-tauri/target/qa-delivery/native-final-0.1.1-2026-12-28/NotaCopy-Drive-QA-0.1.1-Windows-x64-setup.exe).
- Android ARM64: [NotaCopy QA 0.1.1 APK](../src-tauri/target/qa-delivery/native-final-0.1.1-2026-12-28/NotaCopy-Drive-QA-0.1.1-Android-arm64.apk).
- [Manifest versi/identitas/hash](../src-tauri/target/qa-delivery/native-final-0.1.1-2026-12-28/manifest.json) dan [SHA256SUMS.txt](../src-tauri/target/qa-delivery/native-final-0.1.1-2026-12-28/SHA256SUMS.txt).

Windows 4.684.806 byte; APK 16.405.206 byte, versionCode 1001. Versi ini merujuk metadata paket; footer UI existing masih berlabel statis v0.1.0 dan tidak dipakai sebagai identitas installer. Installer Windows QA belum ditandatangani Authenticode; tidak ada klaim peringatan SmartScreen sudah hilang. APK memakai tanda tangan QA yang sama dengan versi sebelumnya. Build/verifikasi file lulus, tetapi pemasangan dan pengujian perangkat terbaru belum dilakukan pada batch ini.

## Sebelum update

1. Gunakan **NotaCopy Drive QA** pada Windows (`id.notacopy.driveqa`) dan **NotaCopy QA** pada Android (`id.notacopy.app.goal04qa`). Jangan memilih aplikasi usaha atau aplikasi QA lain seperti Lifecycle QA.
2. Simpan/batalkan isian yang sedang dikerjakan. Buat salinan cadangan QA ke lokasi yang dapat Anda temukan kembali.
3. Catat jumlah nota/draft dan total satu nota kontrol. Pasang versi 0.1.1 sebagai pembaruan. **Jangan uninstall, Hapus Data, atau reset.**
4. Bila installer/APK meminta menghapus aplikasi atau melaporkan tanda tangan/paket berbeda, hentikan dan catat pesannya. Jangan memaksa pemasangan.

Identitas QA dipertahankan. Android memakai sertifikat QA yang sama; versi dinaikkan agar pembaruan dapat dibedakan. Pemeriksaan identitas pada file tidak menggantikan pengujian update di perangkat Anda.

## Bagian yang masih perlu diperiksa pada aplikasi terpasang terbaru

Gunakan transaksi bernama `QA REVISI`, bukan transaksi usaha. Periksa hanya baris yang belum Anda uji pada versi ini; tidak perlu mengulang login Google dari awal jika koneksi lama masih dapat dipakai.

| ID | Platform | Cara uji | Hasil yang benar |
| --- | --- | --- | --- |
| F01 | Windows dan Android | Setelah update, buka aplikasi QA yang sama. Bandingkan nota/draft/pengaturan dan nota kontrol dengan catatan sebelumnya. | Data tetap, total sama, tidak muncul aplikasi QA kedua akibat package/identifier berubah. Ini pemeriksaan update revisi, bukan mengulang T08. |
| F02 | Windows dan Android | Simpan satu nota lalu ubah/simpan draft. Setelah berpindah halaman, baca notifikasi dan coba tombol silang. | Pesan sesuai tindakan; sukses muncul setelah tersimpan, tetap terlihat setelah navigasi, dapat ditutup dan tidak menghalangi tombol aplikasi. Tidak perlu sengaja merusak disk/database untuk memancing error. |
| F03 | Windows dan Android | Dengan koneksi Google existing, buat satu backup revisi. Periksa nama di riwayat/Drive; unduh dan periksa bila diperlukan untuk F04. | Nama baru memuat tanggal, jam, zona waktu dan ID. Sukses baru setelah pemeriksaan selesai. Contoh pola: `NotaCopy-QA-2026-12-28_22-30-00+0700-....notacopy`. File lama tetap tersedia. Fokus uji adalah revisi nama/feedback, bukan mengulang seluruh G01–G09. |
| F04 | **Windows Drive QA**; Android cukup cek notifikasi revisi jika restore dilakukan | Buat nota A Rp1.000 dan lunasi, lalu backup. Edit A menjadi Rp1.500 dan bayar tambahan Rp500; buat nota B dan draft C. Pilih backup tadi → Pulihkan → Batal: data tetap. Ulangi dan setujui, lalu pulihkan file sama sekali lagi dan buka ulang aplikasi. | A tetap Rp1.500/lunas dengan pembayaran awal+tambahan; B dan draft C tetap. Tidak muncul nota/pembayaran ganda. Sukses pemulihan terlihat setelah aplikasi memuat ulang. Restore merge Android sebelumnya sudah PASS, sehingga tidak diwajibkan mengulang seluruh skenario Android. |
| F05 | Windows dan Android | Duplikat nota QA yang mempunyai pembayaran dua kali lewat menu tiga titik. | Terbentuk dua draft berbeda; pembayaran tidak ikut disalin. Nota sumber tetap, tidak ada error `transaction_items.id`. Hapus hanya draft uji melalui UI jika sudah tidak diperlukan. |
| F06 | Windows dan Android | Buat dua nota pelanggan QA yang sama. Dari salah satu nota pilih Detail → Riwayat pembayaran, lalu Tutup. | Hanya riwayat nomor nota yang dipilih tampil. Penutupan kembali ke konteks asal, tidak berpindah ke rekap pelanggan lain. |
| F07 | Android | Pada halaman paling atas tarik ke bawah lalu lepaskan. Ulangi ketika ada isian belum disimpan. Coba juga menggeser percakapan/modal/dropdown. | Data diperbarui tanpa reload penuh; isian belum disimpan dilindungi; gesture chat/modal tidak diambil alih. Pesan dan tombol tetap terjangkau saat keyboard terbuka. |

Untuk F04, engine juga sudah diuji otomatis agar rekaman yang hanya ada dalam backup ditambahkan tepat sekali. Tidak perlu menghapus nota pengguna atau mereset aplikasi untuk menyiapkan pengujian tambahan itu.

## Catat hasil

```text
Versi: 0.1.1
Perangkat / versi OS:
F01 PASS/GAGAL/BELUM DIUJI:
F02 PASS/GAGAL/BELUM DIUJI:
F03 PASS/GAGAL/BELUM DIUJI:
F04 PASS/GAGAL/BELUM DIUJI:
F05 PASS/GAGAL/BELUM DIUJI:
F06 PASS/GAGAL/BELUM DIUJI:
F07 PASS/GAGAL/BELUM DIUJI:
Jika gagal: langkah, nomor nota QA, hasil sebenarnya, screenshot tanpa kredensial.
```

F07 khusus Android; F04 utamanya menutup kekurangan bukti Windows merge terbaru. Cetak fisik, expiry Google alami, revoke, pindah akun, scheduler dan seluruh regresi produk bukan bagian checklist singkat revisi ini. Statusnya tidak otomatis PASS karena kedua paket berhasil dibuild.
