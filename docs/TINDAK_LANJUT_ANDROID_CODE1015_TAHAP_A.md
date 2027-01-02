# Tindak lanjut Android code1015 — Tahap A

**Pembaruan akhir sesi: PASS_SCHEDULER_RUNTIME baru code1015.** Target06.15WIB, receiptbaru verified; sebelum target proses aplikasi tidak berjalan dan tidak force-stopped. Saat selesai, launcherMIUI berada di depan, sementara prosesworker hidup secara normal. Tepat1fileDrive baru diunduh dan diverifikasi checksum arsip/manifest/SQLite:45nota/43pembayaran, integrityok/FK0, hashbisnis tetap. Jadwal awal dipulihkan. Bukti `android/natural-scheduler-runtime.json`, `android/android-natural-probes.json`, `android/activity-before-reopen.json`. Paragraf menunggu di bawah merupakan status awal percobaan, bukan hasil akhirnya. Ini satu siklus alami, bukan penutupan matriksS04–S08.

Pembaruan hasil pengujian perangkat fisik Redmi Note9/Android12/MIUI13. Dokumen ini menggantikan keterangan Android belum terpasang atau belum diuji pada laporan awal r8. Paket dan signing tetap seperti manifest r8; tidak ada build atau perubahan desain produk dalam tindak lanjut ini.

## Hasil yang dibuktikan

- Upgrade1014→1015 tanpa uninstall; backup APK/SQLite sebelum update disimpan lokal. Setelah update32nota/27pembayaran dan seluruh record awal/schema tetap.
- Enam kelompok pembayaran/Pesanan lulus pada perangkat: lima tab/legacyMenunggu, sematan/progres, batal dialog/parsial/pelunasan, guard overpay/editlunas/DP/pembatalan berbayar, status tetap, dan idempotensi pembayaran serentak.
- Katalog ATK simpan/batal lulus: harga kosong berbeda dariRp0 eksplisit; Pensil2000/Pulpen0 tersimpan, layanan lama tetap secara nilai bisnis.
- Piutang pelanggan QA tiga nota:3→2→1→0, sisa150000→100000→25000→0; setiap pembayaran nota independen. Harness memakai viewport399×900 pada WebView perangkat saat skenario ini; bukan bukti ukuran layar alami. Override kemudian dihapus sebelum uji WorkManager.
- Backup lokal: tiga permintaan serentak dan pemeriksaan ulang menghasilkan tepat1file baru, backup lama dipertahankan. Checksum manifest/SQLite valid. Lima restore tidak mengubah hash transaksi. Pengaturan jadwal/retensi awal dipulihkan melalui finally. Ini uji mesin native, bukan bukti OS membangunkan aplikasi.
- Audit SQL salinan DB/WAL stabil setelah pengujian:45nota/43pembayaran, integrityok/FK0/schema tetap. Record transaksi/pembayaran awal tetap. Simpan katalog existing memperbarui created_at/updated_at pada tabelservices dan updated_at pada service_prices; nilai bisnis dibandingkan terpisah dan tetap. Tidak mengklaim seluruh byte katalog tetap setelah Simpan.

## Smart Input belum ditutup

Pesan jumlah ambigu ditolak tanpa menambah item. Pesan Pensil2pcs, jawaban teksLewati dan koreksi menjadi3pcs berhasil menghitung6000 menggunakan harga katalog2000 pada perangkat. Namun ketukan quick-replyLewati dan pembuka checkout belum berhasil dibuktikan konsisten lewat injeksi pointer/touch CDP. Penyimpanan nota SmartInput Android belum PASS. Layar sempat0×0, aplikasi berada di launcher, serta koneksiUSB terputus; faktor lingkungan dibedakan dari dugaan bug produk. Jangan mengubah CSS/desain hanya untuk meluluskan harness.

Input nota sementara QA awal memiliki1item. Pengujian SmartInput memakai workspace sementara lalu memulihkan input awal dan memverifikasi hash pada finally. Tidak membuang input pengguna. Bukti `android/smart-workspace-isolation.json`.

## WorkManager

Jadwal alami code1015 disiapkan sekitar06.15WIB. Pengaturan awal disimpan dan harus dipulihkan setelah pengujian. Belum PASS saat dokumen dibuat; receiptverified lama bukan bukti code1015. Menunggu pemilik menutup normal dan menyingkirkan aplikasi darirecentapps. Tidak memakai force-stop atau pemicujobmanual. Opsi layar tetap menyala bernilai0 seperti awal sebelum jadwal diaktifkan.

## Lokasi bukti

Semua di `src-tauri/target/qa019-stage-a-r8/`: `android-before-summary.json`, `android-after-update.json`, `android-after-functional.json`, serta subfolder `android/` berisi `android-native-functional.json`, `android-catalog.json`, `android-stage-a-r8-budi-sequence.json`, `local-backup-and-restore.json`, `android-smart-diagnostic.json`, `natural-scheduler-setup.json`, `android-natural-probes.json`.

Riwayat kegagalan assertion/screenshot tetap tersedia; tidak ditandai sebagai kehilangan data atau diperbaiki dengan redesign. Tidak push. TahapA tetapaktif/belumditutup;D belum diaktifkan danIlisensi tetapditunda.
