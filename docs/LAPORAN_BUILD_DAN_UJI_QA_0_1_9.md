# Laporan pengembangan dan pengujian QA 0.1.9

Tanggal31 Desember 2026. Laporan ini menggantikan klaim "belum build" pada catatan pengembangan sebelumnya setelah pemilik produk mengizinkan build dan push. Paket untuk QA, bukan penerimaan produksi.

## Yang berubah sejak paket QA 0.1.8/code1010

1. Pesanan dipermudah menjadi5tab, awal Proses. Menunggu lama tetap dibaca sebagai Dalam proses tanpa menulis ulang data atau riwayat. Status maju, koreksi manual dan sematan ada di menu titik tiga. Bayar memakai proses bersama; status pengerjaan dan pembayaran tetap terpisah. Pembatalan pengerjaan terpisah masih **ditunda**.
2. Kartu Transaksi/Pesanan dapat dibuka dengan ketukan untuk Detail. Bayar berada di sebelah titik tiga pada panel nominal. Indikator nonaktif Lunas/Draft/Dihapus/Batal memakai slot tindakan yang sama; tidak menjadi jalur pembayaran baru.
3. Piutang hanya dikelompokkan berdasarkan pelanggan. Tautan lama tetap masuk tampilan yang sesuai. Satu tagihan aktif: Bayar langsung; beberapa: Tagihan/Lihat tagihan lalu pilih nota. Riwayat/koreksi tetap di Piutang. Tidak ada pembayaran gabungan atau pembagian otomatis ke beberapa nota.
4. Demo Budi Santoso mempunyai3 nota berbeda dengan Total200.000, Dibayar50.000, Sisa150.000. Seed hanya mock/demo; tidak dimasukkan ke SQLite usaha.
5. Katalog usaha yang belum pernah tersimpan menampilkan9 layanan default tanpa harga terisi: FotocopyA4/F4, Print hitamputihA4/F4, PrintwarnaA4/F4, Jilidspiral, LaminasiA4, Scandokumen. Pesan pengisian harga muncul sebelum Buat Nota. Pengguna existing tidak dipaksa setup ulang dan katalognya tidak ditimpa. Batal tidak menyimpan; Rp0 yang sengaja diisi berbeda dari belum diisi.
6. Perbaikan tema, dialog, pemilih opsi dan penataan kontrol mengikuti source terbaru termasuk perubahan pemilik produk. Tidak ada redesign baru pada tahap build. Warna Tagihan terbaru ungu solid/putih, bukan palet violet pucat dari screenshot lama.

Tidak mengembangkan licensing, AI, Voice, stok, sinkronisasi antarperangkat atau printerthermal langsung. Database/schema, nomor nota, identitas aplikasi, snapshot harga, aturan pembayaran, restoremerge dan scheduler existing dipertahankan.

## Hal penting dari audit source

Baseline aktual Piutang sebelum penyederhanaan terakhir hanya mempunyai pencarian dan kontrol Pelanggan/Nota. Dropdown Belumlunas/Semuanota serta filter tambahan tidak ada di UI tersebut. Pekerjaan ini tidak menghapus/menambahkan ulang kontrol yang tidak tersedia. Filter domain existing tetap dipertahankan dan diuji. Detailnya pada [laporan Piutang](PIUTANG_PELANGGAN_QA_0_1_9.md).

Beberapa screenshot/panduan historis memakai tombol langsung/status/warna lama. Jangan menganggapnya baseline visual terbaru. Source pemilik produk dipertahankan. Pada pengujian rilis ini, pembanding historis radius8px gagal terhadap source terbaru9px; assertion historis itu kemudian SKIPPED, bukan mengubah CSS kembali. Alur fungsi tetap diuji. Tes warna lama yang mengharapkan violetpucat juga diperbarui ke ungu solid/putih sesuai source final. Tidak menandai percobaan gagal tersebut sebagai PASS tanpa penjelasan.

## Pembekuan paket

Versi QA0.1.9 dan Android versionCode1011. Windows tetap `id.notacopy.driveqa`, Android tetap `id.notacopy.app.goal04qa`. Config produksi tetap0.1.0/`id.notacopy.app` sesuai baseline; bukan perubahan identitas produksi.

Sebelum build paket, frontend dan 382 file input dibekukan. Pengguna sempat menghentikan proses: Windows awal sudah selesai, Android dihentikan. Setelah perbaikan filter periode dan pengurangan tinggi tombol, kedua paket dibangun ulang dari `src-tauri/target/qa019-final-r3`. Installer awal bukan paket final. Keempat tombol periode tetap satu baris, tinggi 36px dengan padding atas/bawah 4px; label Rentang tanggal tidak keluar wadah. Delapan pemeriksaan ukuran/tema lulus.

Dua build final menggunakan frontend beku yang sama. Manifest/checksum memuat bukti kecocokan aset, hash input dan metadata paket setelah verifikasi selesai. Perubahan docs dan scripts pemeriksaan tidak mengubah input produk beku. Tidak melakukan uninstall, instalasi, reset, penghapusan data atau perubahan akun pengguna.

## Hasil otomatis yang benar-benar dijalankan

| Pemeriksaan | Hasil dan batas |
|---|---|
| Typecheck | PASS |
| Lint | PASS |
| Vitest | PASS500 tes/66file, termasuk katalog baru dan isolasi repository |
| Rust host serial | PASS74 / 1 diabaikan; bukan PASS Android/Google nyata |
| WorkManager Kotlin JVM | PASS 3 tes; bukan backup Google nyata |
| Frontend build | PASS; warning chunkPDF besar existing |
| Katalog awal browser | PASS 4 kombinasi399/1440teranggelap dan2alur9 layanan penuh, simpan/batal/harga0/pembatas nota |
| Piutang browser | PASS 8 kombinasi320/399/768/1440teranggelap, Budi3→2→1→0, pencarian, identitas nota, dialog bersama/riwayat/nooverflow |
| Sebagian/koreksi browser | PASS2tema; klikganda satu pencatatan, alasan koreksi wajib, sisa kembali benar |
| Tagihan browser | PASS 4 kombinasi sesuai ungu/putih final dan dialog dapat dibuka |
| Pembanding visual lama8px | SKIPPED setelah mismatch terhadap9px source terbaru; bukan rollback desain |
| CredentialManager nyata | IGNORED pada Rust; belum dianggap selesai pada perangkat |
| Runtime task/worker Google nyata | NOT VERIFIED pada paket baru |
| Pemasangan/startup/perangkat | NOT VERIFIED pada paket baru; tidak mengulang klaim PASS versi1010 |

Log asli dalam paket `diagnostics/`. Hasil packaging final, ukuran dan hash di `QA_0_1_9_MANIFEST.json` dan `SHA256SUMS_QA_0_1_9.txt`. Keberhasilan build/signature tidak sama dengan startup perangkat nyata.

Percobaan toolchain sempat tertahan izin cache Gradle dan eksekusi clang NDK. Tes/build dijalankan ulang dengan akses toolchain existing yang diperlukan, tanpa mengubah source, mengurangi keamanan, mengganti signingkey atau membersihkan data pengguna. Android yang dihentikan saat pengguna meminta jeda tidak dihitung sebagai build final berhasil.

## Yang masih perlu bukti perangkat

Build final selesai: installer Windows x64 dan APK ARM64 QA0.1.9/code1011. Windows versioninfo dan simbol runner/aset cocok. APK mempertahankan sertifikat QA, signature valid, ZIP/ELF16KB valid, worker/JNI/TLS tersedia, dan constructor WorkDatabase_Impl tersedia pada DEX release. Kedua paket memuat `index-Cyxm1DsZ.js` dan `index-BZ6b4ssB.css` dari snapshot r3 yang sama. Windows tetap NotSigned seperti baseline. Varian hasil Gradle bernama universalRelease tetapi pemeriksaan APK membuktikan hanya ABIarm64-v8a; nama folder bukan klaim ABI.

Terdapat500Vitest,74Rust/1diabaikan,3KotlinJVM yang lulus; pengujian filterperiode8kombinasi juga lulus setelah perbaikan terakhir. Tidak melakukan pemasangan atau melabeli startup perangkat paket baru sebagai PASS.

Ikuti [panduan pengujian perangkat](PANDUAN_UJI_PERANGKAT_QA_0_1_9.md). Prioritas: update tanpa hilang data, startup, katalog baru bertahan setelah restart, pembayaran/status tersimpan setelah tutup-buka, input/tampilan OS, filePDF/backup/restore, lalu runtime scheduler S01–S07. S08 faultinjection tetap tugas pengembang, bukan percobaan mematikan proses usaha oleh pengguna.

Tidak perlu mengulang seluruh500 tes logika secara manual. CSV memisahkan PASS_AUTO, NOT VERIFIED perangkat, SKIPPED dan hasil pengguna yang belum tercatat. Jika pengembang kemudian memverifikasi skenario pada paket/perangkat yang sama, skenario itu tidak perlu Anda ulang.

## Dokumen penyerahan

- `RILIS_QA_0_1_9.md`: file paket dan cara mulai.
- `PANDUAN_UJI_PERANGKAT_QA_0_1_9.md`: langkah rinci berbahasa umum.
- `HASIL_UJI_QA_0_1_9.csv`: pencatatan hasil, tidak mengarang PASS perangkat.
- `QA_0_1_9_MANIFEST.json` dan `SHA256SUMS_QA_0_1_9.txt`: metadata paket dan checksum.
- `LAYANAN_DEFAULT_INSTALASI_AWAL.md`: daftar kode/default dan batas implementasi.

Distribusi EXE/APK hanya paket QA ini. Push GitHub memuat source dan dokumen; database, log privat, signingkey serta direktori paket yang diabaikan Git tidak dipush sebagai source. Lokasi commit/push aktual dicantumkan pada hasil akhir, tidak diprediksi sebelum berhasil.
