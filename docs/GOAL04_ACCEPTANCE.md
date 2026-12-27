# Penerimaan Goal 04 — status 26 Desember 2026

Goal belum dinyatakan selesai. Dokumen ini menggabungkan bukti terkini; catatan status lama pada PROGRESS.md adalah riwayat. Phase 08 dan implementasi Smart Input belum dimulai.

| Kebutuhan | Status | Bukti / pekerjaan tersisa |
| --- | --- | --- |
| Data QA terpisah dari produksi | PASS | Android id.notacopy.app.goal04qa; Windows identifier QA terpisah; Rust memakai database temporary. |
| Parameterized query, transaksi, foreign key/constraint dan migration | PASS | Implementasi SQLx bind/transaction dan 11 Rust tests; bukan klaim tahan semua jenis power-loss. |
| Save atomik, rollback, idempotency dan snapshot | PASS | Rust integration tests; Android pembaruan/restart mempertahankan data dan snapshot lama tidak berubah setelah perubahan tarif. |
| Capability/file scope minimum, tanpa fallback mock native | PASS | Repository native dan command path scope; Android SAF dan FileProvider hanya subfolder cache share. |
| Backup manual/otomatis, checksum/schema, retensi dan backup pengaman | PASS | Test Rust dan Android native SAF backup/restore; manual/safety tidak menjadi target retensi otomatis. |
| UI backup/restore dan restart Windows | PASS | Folder/save/restore dialog pengguna, snapshot/safety/checksum/schema native dan restart terverifikasi; settings, katalog, pelanggan dan 13 transaksi baseline identik sesudah restore. |
| UI cadangan, status/waktu, riwayat, jadwal, kegagalan | PASS | Implementasi UI, browser label demo, Android ekspor/restore aktual; penanganan error scheduler tersedia. |
| APK internal ARM64 dan toolchain | PASS | Android Studio/JBR/SDK/NDK/CMake/Rust targets; APK release sekitar 13 MB, bukti ukuran/checksum apk-size-current.json. |
| SQLite Android dan persistensi | PASS | UI save transaksi, force-stop/reopen deep equality, update APK tanpa uninstall. |
| Kalkulasi, per ukuran, override dan harga grosir | PASS | Engine bersama, 52 Vitest; native odd-pages/rangkap/duplex, override 777/888 dan batas 99/100/499/500. |
| Transaksi, customer ID, DP/pelunasan, batal payment, piutang | PASS | android-financial-qa.mjs dan release-financial-result.json; histori dipertahankan. |
| Draft tersimpan, restart dan lanjut edit | PASS | release-draft-before-restart.json; edit sesudah restart mengembalikan kuantitas 7/3. |
| Pemulihan input sementara setelah proses Android dibuat ulang | PASS | android-session-result.json: editor, checkout, nama/catatan/pembayaran sementara dan item pulih setelah force-stop/reopen QA. Seluruh transaksi/payment historis identik; sesi uji dibersihkan. |
| Peringatan sebelum meninggalkan editor | PASS | invoice-recovery-smoke.mjs browser: menu dan Back meminta konfirmasi; Batal mempertahankan input; setuju membuang tidak mengubah keuangan. Konfirmasi sentuh native pada APK baru masih perlu retest pengguna. |
| Status pesanan dan laporan native Windows | PASS | orders-status-result.json: Menunggu sampai Sudah diambil, snapshot/payment tetap; report-reconciliation.json: harian/mingguan/bulanan/rentang kosong cocok dengan domain dari SQLite. |
| Status pesanan dan laporan native Android | PASS | android/orders-status-result.json: perubahan status AQA-00000002 tanpa perubahan item/payment; android/report-reconciliation.json: empat kartu laporan cocok domain SQLite, termasuk rentang kosong. |
| Profil/template/logo persisten dan picker Android | PASS | Pemilih logo native, save UI, reopen dan screenshot release-logo-*.png. |
| PDF Android offline, native save dialog | PASS | File QA dari HP divalidasi pdfjs dengan nominal/snapshot yang benar. |
| Share sheet PDF | PASS | ACTION_SEND, cache FileProvider terbatas, chooser Android teramati; batal dikonfirmasi pengguna; tidak mengklaim pengiriman. |
| Dialog print dan cetak ulang Android | PASS | PrintSpooler, preview berlogo/nominal benar dan pembatalan tidak mengubah transaksi. |
| Keterbacaan preview cetak Android | PASS | Pengguna: logo/teks/nominal terbaca, kolom tidak berhimpitan, tanpa area abu-abu/tombol aplikasi/metadata, isi tidak terpotong. |
| Margin renderer cetak ulang A4 sesuai template | PASS | Override padding 0 dihapus. Browser PDF reprint 10 mm dan native-reprint-margin.json membuktikan A4 210 mm/padding 10 mm empat sisi di WebView. |
| Margin preview PrintSpooler Android sesudah perbaikan | NOT VERIFIED | Perlu pemeriksaan ulang pengguna pada APK gabungan terbaru; computed style native bukan pengganti bukti hasil driver/print fisik. |
| Semua ukuran/driver dan hasil cetak fisik | NOT VERIFIED | PDF browser tujuh ukuran PASS; tidak dianggap bukti semua driver/printer. Pengguna belum menguji cetak fisik. |
| Navigasi Pengaturan dan tombol Kembali | PASS | Pengguna memverifikasi Profil → Kembali → daftar kategori. Belum bukti semua dialog. |
| Horizontal overflow halaman utama | PASS | Sembilan route pada HP lebar 399 px, release-layout-audit.json. |
| Header Android tidak menimpa status bar | PASS | APK native memakai WindowInsets; android-insets/native-bounds.json dan dump QA membuktikan WebView mulai y100px tepat di bawah statusBarBackground100px. Screenshot visual baru serta rotasi/keyboard setelah perubahan inset masih perlu verifikasi. |
| Keyboard nominal dan scroll panel pembayaran | PASS | Pengguna mengonfirmasi keyboard angka muncul, kolom dan tombol dapat dijangkau dengan scroll, lalu kembali ke item tanpa menyimpan. Bukti manual Redmi Note 9. |
| Semua input/dialog mobile | NOT VERIFIED | Pemeriksaan panel pembayaran tidak dianggap bukti semua formulir/dialog. |
| Draft tersimpan: pindah halaman, Home ringan, rotasi, Paksa berhenti | PASS | Pengguna: isi draft tetap sama; Home 30 detik tetap editor; rotasi dan akses input/tombol normal; draft setelah dihentikan tetap ada. |
| Kembali dari aplikasi lain yang berat | NOT VERIFIED | Penyebab kehilangan kontinuitas ditangani dengan sesi SQLite; force-stop/reopen native kini PASS. Skenario Instagram/Reels persis seperti laporan pengguna masih perlu retest pada APK baru. |
| Perbaikan UI terbaru sudah masuk APK Android | PASS | latest-ui-native.json: Cetak ulang nota satu baris, Simpan Draft di luar/sejajar checkout, input margin kosong lalu10. Semua data settings/transaksi tetap sama. |
| Input angka tanpa awalan nol di seluruh formulir | PASS | NumberInput bersama;68 unit test dan audit37 kolom browser desktop/mobile. testing/number-input/android-result.json: tarif/jumlah/pembayaran kosong dan05 menjadi5, Uang Pas tetap benar; cleanup seluruh data/sesi QA identik. APK terbaru13.038.233 byte terpasang. |
| Quality gates frontend/Rust/build/browser/PDF | PASS | Perintah dan hasil aktual di TESTING.md; wajib ulang sesuai perubahan berikutnya. |
| Goal 03 pending verification | NOT VERIFIED | Tetap release gate komersial sesuai izin kelanjutan, tidak ditutup oleh Goal 04. |

## Langkah berikutnya

1. Keyboard sudah PASS; retest sentuh native untuk guard meninggalkan editor serta kembali dari Instagram/Reels pada APK baru.
2. Status pesanan dan rekonsiliasi laporan native Windows/Android sudah PASS; pertahankan bukti dan pengujian regresinya.
3. Retest margin 10 mm pada preview PrintSpooler APK baru; renderer native/browser sudah PASS. Cetak fisik/semua driver tetap dicatat sesuai perangkat yang tersedia.
4. Backup/restore UI Windows dan restart sudah PASS melalui dialog pengguna dan WebView2; pertahankan pemisahan database QA.
5. Jalankan quality gates terakhir, audit setiap kriteria lagi dan serahkan APK internal serta panduan instalasi/persistensi. Jangan menandai selesai hanya berdasarkan target ukuran APK.

## Daftar tindak lanjut terstruktur terbaru
Lihat [PENDING_CONFIRMATIONS.md](PENDING_CONFIRMATIONS.md) untuk keputusan K01–K05, langkah uji T01–T09, pekerjaan teknis D01–D04, bukti yang sudah ditutup dan format hasil pengguna. Persetujuan penghapusan final tidak menggantikan atau memblokir pekerjaan Goal04 yang sudah diizinkan. Matriks di atas mempertahankan bukti historis; baris PASS dengan batas pengujian tetap memerlukan hasil untuk cakupan NOT VERIFIED yang disebutkan. UI terbaru memiliki70unit lulus dan APK QA sekitar13,19MB pada pengujian sebelumnya; penambahan daftar ini tidak menjalankan tes baru.
## Pembaruan hasil pengguna: T01–T09
Pengguna melaporkan T01–T07 dan T09 PASS. Dengan demikian margin PrintSpoolerA4, pemulihan setelahReels, guardnative, statusbar/rotasi, ergonomiform, cetakfisik yang diuji, dialogPDF/logo/cetakWindows dan offlineWindows sudah terkonfirmasi manual. T08 komputerbersih tetap BELUMDIUJI. Tidak mengklaim semua model/driver/ukuran berdasarkan laporan cetakfisik tanpa rincianperangkat. Kebab yang dibuat sesudah laporan ini diuji tersendiri browser/native; hasil manual sebelumnya tidak dipalsukan sebagai pengujian klik menu baru.

D01–D04 pada pesan pengguna masih BELUMDIUJI; hasil teknis sesudahnya mengikuti TESTING/PROGRESS. D02 ujiSQLiteindependen sudah dilakukan tetapi pemadaman perangkat nyata/diskOSpenuh/jangkapanjang tidak diklaim. K01–K05 disetujui dan tidak lagi menjadi blocker persetujuan. Arsip ditunda. Goal04 belum ditutup otomatis; T08 dan batas pengujian tetap terlihat pada penyerahan.

### Gate akhir setelah K01-K05 dan kebab
D01 PASS(nativeWindowsQA triggerDB), D02 PASS TERBATAS(simulasiSQLite/temp,bukanpowerlossfisik/soak), D03 PASS(73unit,16Rust,fmt/check/build/browser/native/PDF), D04 PASS untuk lifecycle/migration/registry/backuprestore otomatis tercatat. T01-T07/T09 manualPASS. T08 NOT VERIFIED komputerbersih; installerQAterbaru tersediadaninstallkomputerpengembangPASS. Goal04 belum ditutup penuh sampai T08 dinilai/dibatasi eksplisit. Arsipditunda, goalberikutnyatidakdimulai.
