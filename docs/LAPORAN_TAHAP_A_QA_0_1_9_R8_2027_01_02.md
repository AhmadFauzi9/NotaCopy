# Tahap A — hasil QA 0.1.9 r8, 2 Januari 2027

> **Hasil Android susulan:** code1015 telah terpasang dan lulus pembayaran/Pesanan/katalog/Piutang, backup lokal+5restore serta satu WorkManager alami tertutup dengan Drive/checksum/SQLite terverifikasi. [Laporan perangkat terbaru](TINDAK_LANJUT_ANDROID_CODE1015_TAHAP_A.md). Status BLOCKED Android dan jumlah rekap di bawah adalah hasil awal sebelum koneksi pulih; baris hasil tambahan dicatat terpisah tanpa menghapus sejarah. SmartInputquickreply/checkout dan gap lainnya tetap belumditutup.

Tahap A sedang berjalan. Paket Windows r8 berhasil dibangun, diperbarui pada instalasi khusus QA, dan diuji langsung. APK Android ARM64 code1015 berhasil dibangun serta diperiksa, tetapi belum dipasang: Redmi Note 9 baru terdeteksi sebagai perangkat transfer file/WPD, belum muncul di ADB. Hasil Android historis tidak disalin menjadi hasil code1015.

Tidak ada bug produk P0/P1 baru yang terkonfirmasi dalam cakupan yang berhasil diuji. Ini belum merupakan penerimaan seluruh perangkat atau penutupan Tahap A.

## Paket, snapshot, dan batas source

- Versi tetap QA0.1.9. Pemilik menyetujui Android code1015 dan pelaksanaan Tahap A. Identitas dan signing QA existing dipertahankan.
- Windows: `id.notacopy.driveqa`; Android: `id.notacopy.app.goal04qa`.
- Artefak lama r7 tidak ditimpa. Paket baru ada di `src-tauri/target/qa-delivery/qa-0.1.9-r8-code1015-2027-01-02/`.
- [Manifest](QA_0_1_9_R8_MANIFEST.json) dan [checksum](SHA256SUMS_QA_0_1_9_R8.txt) mengikat hasil pada paket yang tepat.
- Source dibekukan di `src-tauri/target/qa019-stage-a-r8/source/`:425berkas input,13berkas frontend. Kedua platform memakai JS `index-BQcErOma.js` dan CSS `index-D3h7Q3go.css` yang sama.
- **Sesudah freeze, `src/styles/actions.css` dan `src/styles/responsive-fit.css` berubah lagi di workspace**, terkait tab Kalkulator. Perubahan tersebut dipertahankan, tidak dimasukkan diam-diam ke r8 dan belum tercakup hasil r8. Bukti `input-drift.json`. Native source tidak berubah terhadap snapshot.
- Tidak ada push, kenaikan versi aplikasi, perubahan identitas/signing, migrasi database, reset, uninstall, atau redesign oleh pekerjaan Tahap A ini.

Executable raw dan executable hasil instalasi berbeda hanya pada penanda bundle Tauri `UNK`→`NSS`. Seluruh byte lainnya identik; ini diperiksa sebelum aplikasi r8 dijalankan. Hash masing-masing dicatat di `windows-install.json`, bukan dianggap sebagai satu hash yang sama.

## Lingkungan dan pengamanan

Windows menggunakan instalasi NotaCopy Drive QA di profil Windows yang sebelumnya telah dinyatakan pemilik sebagai lingkungan percobaan. Tidak membuat akun Windows baru. Sebelum pembaruan, dibuat snapshot konsisten dengan SQLite backup API dan salinan executable lama. Database awal berisi6nota dan4pembayaran; integrity_check=`ok`, pelanggaran foreign key=0.

Perekaman isi konfigurasi lengkap sempat ditolak peninjauan otomatis karena potensi informasi sensitif. Pendekatan diganti menjadi hash dan jumlah rekaman. Isi pengaturan, kredensial, token, akun, dan transaksi tidak dimasukkan ke manifest/laporan. Salinan SQLite QA berada dalam diagnostics lokal yang diabaikan Git.

ADB normal ketika berjalan sebagai pengguna Windows sebenarnya. Pemindaian perangkat masih kosong; Windows PnP melihat Redmi Note 9 WPD berstatusOK tanpa interface ADB. Pemilik sedang dibantu mengaktifkan Opsi pengembang/Debugging USB. Tidak memasang APK atau mengubah data HP dalam sesi ini.

Skill computer-use telah dicoba untuk dialog OS. Pemanggilan daftar jendela gagal dengan `Computer Use native pipe is unavailable ... os error2`. Pengujian pemilih file/printer OS tidak dilaporkan PASS dan perlindungan grant file tidak dilewati.

## Hasil otomatis pada snapshot r8

| Pemeriksaan | Hasil aktual | Bukti diagnostics |
|---|---|---|
| Typecheck | PASS_AUTO | `typecheck.log` |
| Lint | PASS_AUTO | `lint.log` |
| Vitest | PASS_AUTO — 687tes/73file | `test.log` |
| Build frontend | PASS_AUTO | `build.log` |
| Rust host dengan fitur Windows QA | PASS_AUTO —91lulus/1ignored | `rust-host.log` |
| Route browser,4lebar×2tema | PASS_BROWSER —136kombinasi | `browser-routes/results.json` |
| Smart Input interaktif | PASS_BROWSER —8kombinasi | `browser-smart/results.json` |
| Input manual/ATK | PASS_BROWSER —8kombinasi | `browser-manual/results.json` |
| Paket Windows | PASS_AUTO —aset/identitas,3headless nonaktif | `windows-package-verification.json` |
| Paket Android code1015 | PASS_AUTO —signature/ARM64/ZIP+ELF16KB/JNI/Worker/aset | `android-package-verification.log` |

Warning chunk frontend>500kB dan warning Java native-access tercatat. Keduanya tidak menyebabkan build/verifikasi gagal. Percobaan build di sandbox sempat gagal karena izin berkas `dist/favicon.svg`; dijalankan ulang sebagai pemilik workspace dan lulus. Source yang berubah pada percobaan pemeriksaan pertama juga terdeteksi; freeze hanya dibuat setelah pengulangan pemeriksaan lulus dan input konsisten.

## Hasil Windows terpasang

### Pembaruan dan data awal

Installer r8 dijalankan tanpa uninstall ke lokasi QA existing. Versi, aset runtime, dan executable terpasang diverifikasi. Sebelum menambahkan fixture baru, hash6nota/4pembayaran, pelanggan, pengaturan, konfigurasi backup, dan layanan lama sama dengan baseline. Bukti `windows-runtime-before.json`, `windows-runtime-after.json`, `windows-install.json`.

### Pembayaran dan Pesanan

Enam kelompok regresi UI/SQLite lulus:

1. Lima tab Pesanan dan Proses sebagai awal; nilai lama Menunggu tetap terbaca tanpa ditulis ulang.
2. Sematkan/lepas sematan dan tindakan Selesai→Diambil melalui menu existing; pembayaran tetap.
3. Batal dialog tidak menulis; pembayaranRp10.000 laluRp40.000 menghasilkan lunasRp50.000 pada nota yang benar.
4. Pembayaran melebihi sisa, pembatalan nota dengan pembayaran aktif, edit isi nota lunas, dan total di bawah DP ditolak tanpa mutasi.
5. Nota lunas tidak lagi memiliki tindakan Bayar; status pengerjaan tetap.
6. Dua permintaan pembayaran serentak dengan ID yang sama menghasilkan satu rekaman pembayaran.

Bukti `windows-native-functional.json`. Assertion awal mengharapkan tombol Lunas pada tabel desktop, padahal source menampilkan label status. Harness diselaraskan dengan perilaku aktual, bukan mengubah desain. Percobaan lama disimpan di `windows-native-functional-historical-assertion-failure.json`; seluruh alur kemudian diulang dengan fixture QA baru dan lulus.

### Katalog ATK dan Smart Input

- ATK default muncul pada lapisan katalog existing. Batal edit tidak menyimpan draft.
- PensilRp2.000 dan PulpenRp0 eksplisit tersimpan; harga kosong tetap dibedakan dari nol yang disengaja. Layanan lama dan transaksi historis tidak berubah akibat penyimpanan katalog.
- Smart Input `pensil 2 pcs 3 pcs` tidak menambah item atau transaksi. Pesan valid dan koreksi menjadi3pcs berhasil memakai harga katalogRp2.000.
- Nota hasil Smart Input disimpan lewat UI ke SQLite dengan totalRp6.000, tanpa pembayaran dan status default transaksi langsung Selesai.

Bukti `windows-catalog.json`, `windows-native-smart.json`, `windows-catalog-after.png`, `windows-smart-checkout.png`.

### Piutang dan restore

Satu pelanggan QA baru memiliki tiga nota dengan totalRp200.000, pembayaran awalRp50.000 dan sisaRp150.000. Pembayaran setiap nota lewat UI membuktikan3→2→1→0tagihan aktif dan sisa150.000→100.000→25.000→0. Detail setiap nota dan perubahan tindakan Tagihan→Bayar mengikuti source existing. Riwayat pembayaran tetap tersedia.

Backup hasil jadwal alami diunduh dan diperiksa, kemudian dipulihkan5kali lewat proses native Drive existing. Hash transaksi, katalog, pelanggan dan pengaturan tetap sama. Restore tanpa konfirmasi dan memakai remoteID sebagai pengganti ticket unduhan ditolak. Harness awal memakai remoteID, lalu diperbaiki mengikuti kontrak ticket existing; bukan perubahan aturan produk.

Bukti `windows-stage-a-r8-budi-sequence.json`, `windows-drive-restore.json`. Lima restore ini merupakan uji merge melalui IPC native dan arsip QA terverifikasi, bukan uji pemilih file backup lokal Windows.

### Ketahanan dan audit SQL independen

-20siklus tutup-buka normal: data20nota/21pembayaran, katalog, pelanggan dan pengaturan tetap. Seluruh sampel proses utama merespons. Angka resource adalah proses utama, bukan pengukuran total memori WebView atau kebocoran jangka panjang.
-50nota QA tambahan,30pembayaran,20perubahan status melalui IPC SQLite: lulus. Total pembayaran fixture bebanRp1.875.000. Ini bukan50pengisian formulir UI lengkap.
-Hasil akhir70nota/51pembayaran. Snapshot SQL independen: integrity_check=`ok`, foreign_key_check=0, schema tidak berubah. Seluruh baris awal pada transaksi, item, pembayaran, riwayat, nomor terbit dan pelanggan tetap identik. Semua pertambahan berasal dari fixture QA baru.

Bukti `windows-restarts.json`, `windows-native-soak.json`, `windows-final-db-audit.json`.

## Scheduler tertutup Windows r8

**PASS_SCHEDULER_RUNTIME untuk satu siklus alami yang diuji.**

Jadwal QA didaftarkan pukul05.35WIB. Aplikasi ditutup normal sebelum target dan jumlah proses UI=0. Tepat satu task menunjuk executable QA terpasang dengan argumen `--background-backup`; tidak menjalankan task atau upload manual.

Receipt baru berstatusverified. Satu file baru ditemukan dalam Drive, diunduh secara independen, checksum arsip dan manifest/snapshot cocok, SQLite valid dengan20nota/21pembayaran. Hash data bisnis tidak berubah. Pengaturan awal dikembalikan menjadi jadwalnonaktif/backgroundfalse; akun QA tetap terhubung.

Bukti `windows-scheduler-setup.json`, `windows-scheduler-closed.json`, `windows-scheduler-os-probe.json`, `windows-scheduler-runtime.json`, `windows-drive-status.json`.

Tidak mengklaim seluruh S01–S08 selesai. Restart OS, jadwal terlewat/zona waktu, offline-retry, variasi mingguan, pergantian akun/pencabutan izin, dan fault injection runtime belum diulang lengkap pada r8. Uji lock/merge/konkurensi Rust memiliki cakupan host yang berbeda.

## Visual dan desain

Pekerjaan ini tidak mengubah warna, layout, tipografi, spacing, radius, tombol, atau komponen global produk. Perubahan source produk oleh Tahap A hanya config Android1014→1015; perubahan B/C dan perubahan pengguna lain dipertahankan.

Screenshot browser tersedia di `browser-routes/`, `browser-smart/`, `browser-manual/`. Windows terpasang diperiksa pada24kombinasi Pesanan/Piutang/Layanan×320/399/768/1440×terang/gelap: tanpa overflow horizontal. Screenshot dan hasil di `native-visual/`. Emulasi viewport Windows tidak dicatat sebagai perangkat Android.

Baseline Windows lama ada di `windows-before.png`, pembaruan di `windows-after.png`. Perbedaannya memang memuat pekerjaan B/C yang disetujui sejak paket lama. Jangan memakai tampilan paket lama untuk mengembalikan desain source terbaru. Kesamaan aset frontend pada kedua paket dicatat dalam manifest.

## Rekap dan keterbatasan

[CSV sesi r8](HASIL_UJI_TAHAP_A_QA_0_1_9_R8.csv) berisi32kelompok skenario:

| Status | Kelompok |
|---|---:|
| PASS_AUTO |7|
| PASS_BROWSER |3|
| PASS_NATIVE_WINDOWS |10|
| PASS_SCHEDULER_RUNTIME |1|
| FAIL pada hasil akhir produk |0|
| BLOCKED |6|
| NOT VERIFIED |3|
| SKIPPED |2|

Jumlah kelompok bukan jumlah unit test atau screenshot. Hasil historis di `HASIL_UJI_QA_0_1_9.csv` dipertahankan dan barisQ8 ditambahkan.

Yang masih terbuka:

-Android code1015 belum terpasang/dijalankan; USB debugging/interface ADB sedang disiapkan pemilik.
-Instalasi Windows baru pada profil bersih belum diuji; profil QA berisi data tidak direset dan tidak membuat akun baru.
-Dialog pemilih file lokal, Simpan PDF/dialog printer native dan cetak fisik terhambat otomatisasi OS yang belum tersedia.
-Backup lokal terjadwal Windows QA dilewati sesuai guard existing; tidak merombak arsitektur untuk memaksakan uji. Guard satu file/jadwal mempunyai bukti host Rust, belum bukti baru perangkat Android.
-Keyboard Android, Back, font sistem, rotasi dan matriks runtime scheduler lanjutan belum terbukti pada paket ini.
-Dua perubahan CSS Kalkulator sesudah freeze belum masuk r8 dan harus dibedakan saat tinjauan.

Tidak ada token, password, sertifikat signing privat atau data usaha nyata pada laporan. Tidak ada perubahan keamanan OS, akun Google, atau pembuatan akun Windows baru.

## Posisi tahap dan roadmap berikutnya

**A aktif, belum ditutup.** Windows r8 siap ditinjau dalam cakupan di atas; Android/hardware dan gap native masih terbuka. B/C mempunyai bukti native Windows baru selain bukti source/web sebelumnya.

Urutan berikutnya: selesaikan koneksi/uji Android dan gap A yang tersedia → tinjauan pemilik → D eksperimen AI setelah instruksi. E integrasi AI, F VN, G model manager, H stabilisasi, J beta, K peluncuran dan L pemeliharaan belum otomatis aktif. I lisensi tetap ditunda. AI Offline/VNPro tetap syarat sebelum penjualan; laporan ini tidak menyatakan produk siap dijual.

Panduan tinjauan singkat serta pekerjaan pengembang yang masih menunggu lingkungan: [panduan Tahap A](PANDUAN_TINJAU_TAHAP_A_QA_0_1_9_R8.md).
