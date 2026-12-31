# Perbaikan restore cadangan internal Android

Tanggal: 31 Desember 2026. Tingkat masalah: **P1**.

## Masalah yang ditemukan langsung

Pada APK code1012, mesin backup berhasil membuat snapshot SQLite beserta manifest di folder cadangan internal NotaCopy. Namun pemulihan memakai path yang sama dengan aksi riwayat ditolak dengan pesan akses file. Pemeriksaan izin mengharuskan grant pemilih dokumen, termasuk untuk file milik aplikasi sendiri. Data tidak berubah ketika permintaan ditolak.

Bukti awal: `src-tauri/target/qa019-independent/android-internal-backup-probe.json`.

## Perbaikan terbatas

`src-tauri/src/backup.rs` memverifikasi snapshot terkelola: berkas reguler `.sqlite`, langsung di direktori cadangan aplikasi yang telah dikanonisasi, bukan symlink, dan memiliki manifest reguler dengan checksum yang valid. Direktori, berkas dan manifest symlink ditolak. `src-tauri/src/lib.rs` menggunakan hasil pemeriksaan ini khusus Android sebelum menjalankan alur restore merge existing. Path luar tetap memerlukan grant dialog file. Validasi database, safety backup, locking dan merge existing tetap berjalan.

Tidak ada perubahan schema, riwayat pembayaran, aturan keuangan, scheduler atau CSS.

## Hasil pengujian

- Rust: 78 lulus dan 1 diabaikan pada suite biasa; tes Credential Manager yang diabaikan sudah dijalankan terpisah sebelumnya dan lulus. Empat tes baru memeriksa path internal sah, path luar/bertingkat, manifest wajib dan perubahan checksum.
- APK **0.1.9/code1013** dibangun dengan persetujuan pengguna, frontend r3 beku, identitas dan sertifikat QA existing. Dipasang dengan pembaruan `-r`, tanpa uninstall.
- Semua 30 nota, 26 record pembayaran, katalog, pengaturan, pelanggan dan empat cadangan sebelum update tetap sama.
- Pada HP QA M2003J15SC/Android 12: **5 siklus restore internal lulus**. Setiap siklus mempertahankan 30 nota dan 26 record pembayaran tanpa duplikasi. Safety backup bertambah sebagaimana aturan existing; cadangan lama tetap ada.
- Tiga pemeriksaan negatif pada perangkat lulus: path luar direktori terkelola, manifest hilang dan symlink ditolak tanpa perubahan transaksi.

Bukti: `android-managed-restore-code1013.json`, `android-code1013-upgrade-after.json`, `rust-managed-restore-regression.log` di direktori diagnostics yang sama.

Pengujian restore tersebut memanggil command native yang sama dengan riwayat melalui WebView aplikasi terpasang. Ini bukan klaim pengujian ketukan sistem Android atau ekspor SAF. Pemilihan dokumen eksternal masih belum dibuktikan.
