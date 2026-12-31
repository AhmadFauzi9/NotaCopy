import fs from 'node:fs'
import crypto from 'node:crypto'
const manifest=JSON.parse(fs.readFileSync('docs/QA_0_1_9_R7_MANIFEST.json','utf8')),delivery='src-tauri/target/qa-delivery/qa-0.1.9-r7-code1014-2026-12-31',table=manifest.artifacts.map(a=>`| ${a.file} | ${a.sha256} |`).join('\n')
fs.writeFileSync('docs/LAPORAN_BUILD_ULANG_QA_0_1_9_R7.md',`# Build ulang NotaCopy QA 0.1.9 — r7/code1014

Tanggal: 31 Desember 2026. Pengguna meminta build ulang dan push setelah pengujian scheduler Windows dan Android. Kedua paket baru berhasil dibuat dari source terbaru yang dibekukan menjadi ${manifest.sourceFileCount} input. Versi aplikasi tetap 0.1.9; Android memakai versionCode 1014.

## Perubahan yang dikemas

Paket menggabungkan seluruh revisi tampilan, tombol, logo dan pengaturan layanan terbaru yang tersedia di workspace, serta perbaikan fitur Drive QA, restore cadangan internal Android, dan status Task Scheduler Windows. Perubahan pengguna dipertahankan. Tidak melakukan redesign tambahan atau mengembalikan tampilan ke snapshot r3.

Windows dan Android memakai frontend beku yang sama: **${manifest.frontend.js}** dan **${manifest.frontend.css}**. Hash seluruh input diperiksa sebelum dan sesudah build; tidak ada input yang berubah atau terlewat dari snapshot. Manifest input SHA256: ${manifest.sourceInputManifestSha256}.

Identitas tetap Windows id.notacopy.driveqa dan Android id.notacopy.app.goal04qa. Sertifikat Android QA tetap ${manifest.androidSigningSha1}. Windows tetap NotSigned seperti paket QA sebelumnya. Build ini tidak mengubah schema, aturan pembayaran, data pengguna, identitas, atau sertifikat signing. Paket lama disimpan terpisah.

## Hasil pemeriksaan aktual

| Pemeriksaan | Hasil |
|---|---|
| Typecheck dan lint | Lulus |
| Vitest | 501 lulus, 67 file |
| Rust dengan fitur Windows QA | 81 lulus, 1 diabaikan |
| Frontend build | Lulus; warning ukuran chunk existing tetap ada |
| Browser frontend r7 | 40 kombinasi halaman/lebar/tema lulus |
| Lebar dan tema browser | 320, 399, 768, 1440 piksel; terang dan gelap |
| Hasil browser | Tidak ada overflow horizontal, gambar rusak, atau error JavaScript |
| Paket Windows | Versi, identitas, aset, runner dan 3 proses headless terisolasi dengan jadwal nonaktif lulus |
| APK Android | Versi/code1014, signer QA, ARM64, ZIP/ELF 16 KB, JNI/TLS, Worker, constructor DEX release dan aset lulus |
| Fitur Drive Android | CLI eksplisit drive-android-qa dan fingerprint hasil kompilasi terverifikasi |

Satu tes Rust Credential Manager yang diabaikan sudah pernah dijalankan terpisah pada siklus QA sebelumnya; tidak dijalankan ulang di r7. Bukti tiga tes Kotlin JVM sebelumnya masih relevan karena source Kotlin tidak berubah, tetapi tidak diklaim dijalankan ulang pada pengemasan ini.

Build Android memberikan warning existing tentang fungsi yang tidak dipakai pada target tersebut, identifier untuk macOS, dan fallback penyalinan library ketika symlink Windows ditolak. Jalur fallback berhasil; hasil paket tetap melewati pemeriksaan. Warning tersebut tidak disembunyikan dan tersimpan dalam log build.

## Batas bukti runtime

Windows r4/r6 dan Android code1013 telah lulus jadwal alami saat UI tertutup pada skenario yang diuji. Android berhasil setelah restart normal membersihkan status thermal yang tidak sinkron dan pemilik mengaktifkan Mulai otomatis yang sebelumnya mati. Hasil tersebut tetap merujuk paket serta hash yang benar-benar diuji.

**Installer r7 dan APK code1014 belum dipasang pada siklus build ini.** Hasil PASS perangkat sebelumnya tidak disalin menjadi PASS untuk artefak baru. Pemeriksaan browser, build, APK, atau runner dengan jadwal nonaktif tidak menggantikan pengujian runtime paket terpasang. Seluruh matriks restart dengan jadwal aktif, offline/retry, pencabutan izin dan fault injection S04–S08 belum selesai dibuktikan.

## Artefak dan checksum

| Berkas | SHA256 |
|---|---|
${table}

Lokasi paket: ${delivery}. Semua hasil memiliki manifest QA_0_1_9_R7_MANIFEST.json, SHA256SUMS_QA_0_1_9_R7.txt, catatan rilis, panduan, dan CSV. Diagnostics serta screenshot berada di src-tauri/target/qa019-final-r7.

GitHub menerima source, dokumentasi dan skrip QA yang telah diperiksa. APK/EXE, diagnostics mentah, database, signing key dan token tidak dimasukkan ke commit. Berkas distribusi tersedia secara lokal pada folder paket di atas.
`)
fs.writeFileSync('docs/CATATAN_RILIS_QA_0_1_9_R7.md',`# Catatan rilis QA 0.1.9 r7

- Windows x64 tetap versi 0.1.9; Android ARM64 memakai versionCode 1014.
- Menggabungkan revisi tampilan, tombol, logo dan pengaturan layanan terbaru di source pengguna.
- Memastikan fitur Google Drive QA ikut dikompilasi pada kedua platform; Android menggunakan fitur CLI eksplisit dan pemeriksaan fingerprint.
- Memperbaiki restore cadangan internal Android dengan validasi direktori, berkas, manifest dan checksum. Path eksternal tetap memerlukan izin dialog file; restore merge dan aturan data existing dipertahankan.
- Memperbaiki status Task Scheduler Windows ketika ekspor XML menghilangkan nilai default Enabled=true. Task yang sudah sesuai tidak perlu didaftarkan ulang.
- Mempertahankan identitas aplikasi, sertifikat QA Android, schema dan seluruh aturan keuangan.
- Menggunakan frontend beku identik pada Windows dan Android.

Paket baru belum dipasang otomatis. Keberhasilan scheduler normal tertutup sebelumnya berlaku untuk Windows r4/r6 dan Android code1013; bukan klaim runtime r7/1014. Android mengikuti batas sistem dan tidak dijamin berjalan setelah Force stop.
`)
fs.writeFileSync('docs/PANDUAN_PAKET_QA_0_1_9_R7.md',`# Panduan paket QA 0.1.9 r7

Paket tersedia di ${delivery}. Pilih installer Windows x64 r7 atau APK Android ARM64 code1014. Jangan tertukar dengan paket lama code1011, code1012 atau code1013.

## Sebelum melakukan pembaruan

1. Buka SHA256SUMS_QA_0_1_9_R7.txt dan cocokkan SHA256 berkas yang akan dipakai. Pada Windows, pemeriksaan dapat dilakukan dengan Get-FileHash.
2. Pastikan aplikasi tujuan adalah NotaCopy varian QA yang identitas dan sertifikatnya sama dengan versi yang terpasang. Jangan memakai data usaha nyata untuk percobaan.
3. Buat cadangan lewat aplikasi sebelum update. Catat jumlah nota, pembayaran, pelanggan dan pengaturan penting.
4. Tutup NotaCopy. Jalankan installer Windows atau buka APK Android, lalu pilih pembaruan. **Jangan uninstall atau menghapus data aplikasi.**
5. Jika sistem meminta uninstall, menolak sertifikat, atau memberikan pesan kesalahan, hentikan langkah itu dan catat pesannya. Jangan menghapus aplikasi lama untuk memaksakan pemasangan.

## Pemeriksaan singkat setelah update

1. Buka NotaCopy dan pastikan tidak crash. Versi Android harus 0.1.9/code1014.
2. Cocokkan jumlah nota, pembayaran, pelanggan, layanan, harga dan pengaturan dengan kondisi sebelum update.
3. Buka Transaksi, Pesanan, Layanan & harga, dan Cadangan data untuk meninjau tampilan terbaru.
4. Pastikan panel Drive muncul serta status akun dan jadwal sesuai keadaan aktual. Update bukan persetujuan untuk menyalakan jadwal baru.
5. Jika ada perbedaan perilaku, gunakan skenario terkait dalam laporan QA. Jangan membuat pembayaran percobaan pada nota pelanggan nyata.

## Scheduler dan batas yang perlu dipahami

Windows memerlukan sesi pengguna pemilik kredensial tetap login; jendela NotaCopy boleh tertutup. Android memerlukan koneksi serta izin background yang sesuai. Pada HP QA sebelumnya, Mulai otomatis dan penghemat baterai Tanpa pembatasan perlu diatur pemilik. Waktu eksekusi Android dapat ditunda sistem dan tidak dijamin setelah Force stop.

Pengujian alami tertutup sudah lulus pada Windows r4/r6 dan Android code1013. Jika menguji r7/code1014, simpan bukti paket baru secara terpisah: hash, job OS, kondisi UI tertutup, receipt dan file Drive beserta checksum. Jangan memindahkan PASS paket lama. Matriks restart dengan jadwal aktif, offline, pencabutan izin dan fault injection belum seluruhnya terverifikasi.

Pada siklus pengemasan ini, paket tidak dipasang otomatis dan jadwal tidak diubah. Tidak perlu menuliskan password, token atau kode autentikasi dalam percakapan. Hasil terperinci tersedia di LAPORAN_BUILD_ULANG_QA_0_1_9_R7.md dan HASIL_UJI_QA_0_1_9.csv.
`)
const files=[...manifest.reports,'QA_0_1_9_R7_MANIFEST.json','SHA256SUMS_QA_0_1_9_R7.txt','HASIL_SCHEDULER_ANDROID_SETELAH_RESTART_QA_0_1_9.md','LAPORAN_UJI_SCHEDULER_TERTUTUP_QA_0_1_9.md'];for(const file of files)fs.copyFileSync(`docs/${file}`,`${delivery}/${file}`)
fs.writeFileSync(`${delivery}/SHA256SUMS_DOCUMENTS.txt`,files.map(file=>`${crypto.createHash('sha256').update(fs.readFileSync(`docs/${file}`)).digest('hex').toUpperCase()}  ${file}`).join('\n')+'\n');console.log('Readable Indonesian release report, notes, step-by-step guide and updated CSV copied with document checksums')
