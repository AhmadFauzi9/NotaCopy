# NotaCopy Drive QA 0.1.7 — paket pengujian

> **Revisi source berikutnya:** [kartu tagihan ringkas](PERBAIKAN_KARTU_TAGIHAN.md) tersedia di web; belum termasuk installer/APK QA 0.1.7 ini.

> **Revisi source berikutnya:** [tombol modal ringkas](PERBAIKAN_TOMBOL_MODAL_RINGKAS.md) tersedia di web dan belum termasuk paket EXE/APK QA 0.1.7 ini.

> **Revisi source setelah paket ini:** [lapisan blok mode gelap](PERBAIKAN_LAPISAN_MODE_GELAP.md) sudah diperbaiki di web. Revisi warna tersebut belum termasuk EXE/APK QA 0.1.7 di bawah; manifest/checksum paket historis tidak diubah.

Tanggal: **30 Desember 2026**. Windows x64 dan Android ARM64, **versionCode 1008**. Paket QA ini menggabungkan perbaikan terbaru setelah paket QA 0.1.6, bukan build production. Hasil perangkat belum dinyatakan PASS.

## Isi perubahan

- Posisi Bayar / Simpan mengikuti tinggi navigasi bawah sebenarnya. Ruang gulir, fokus, serta dialog mengikuti viewport yang terlihat; footer tidak dikembalikan.
- Feedback informasi/proses gelap memakai latar solid, sehingga tulisan halaman di belakangnya tidak tembus.
- Riwayat backup Drive memisahkan informasi file dari tombol Unduh & periksa/Pulihkan/Hapus. Ponsel menempatkan tombol di baris bawah; desktop di kanan.
- Riwayat lokal menampilkan nama dan metadata tanpa beririsan dengan ukuran/tombol. CSS riwayat menggunakan modul bersama.
- Perbaikan awal QA 0.1.6 untuk feedback gagal simpan pengaturan tetap disertakan.
- Perubahan fokus otomatis ke nama pelanggan pada source terbaru ikut disertakan. Karena perubahan masuk saat packaging pertama berjalan, aset dibekukan ulang dan kedua paket dibangun ulang dari snapshot kedua (`qa017-r2`); hasil snapshot pertama tidak diserahkan sebagai paket final.

Tidak mengubah harga, workflow pembayaran, schema, restore merge, OAuth client, akun pengguna, atau mekanisme backup. Windows Task Scheduler/Android WorkManager belum termasuk.

## Cara memasang dan urutan uji

1. Buat cadangan QA dan catat jumlah nota/pengaturan/akun saat ini. Simpan isian yang belum selesai.
2. Tutup aplikasi Windows sebelum menjalankan installer. Di Android pasang APK pada aplikasi QA yang sama. **Jangan uninstall atau hapus data.** Jika diminta uninstall, hentikan dan laporkan.
3. Buka Tentang aplikasi: periksa versi **0.1.7**. Android menggunakan code1008.
4. Pastikan nota, draft, layanan, pengaturan, serta identitas akun Google tetap ada. Jika autentikasi ulang diperlukan, catat pesannya; jangan menganggap data akun telah hilang hanya dari gangguan jaringan.
5. Prioritaskan [V01–V05](UJI_PERBAIKAN_TAMPILAN_TERBARU.md): Buat Nota/Ubah Harga/Reset, keyboard, rotasi, font besar, feedback, riwayat Drive dan lokal.
6. Lanjutkan [U01–U21](UJI_NOTACOPY_QA_0_1_7.md) sesuai hasil yang belum diterima. Isi [CSV QA 0.1.7](HASIL_NOTACOPY_QA_0_1_7.csv) per platform. Jangan mengulang konkurensi dengan gerakan cepat; tes host deterministik sudah tersedia.

## Lokasi dan pemeriksaan

Folder: `src-tauri/target/qa-delivery/qa-0.1.7-2026-12-30/`.

- `NotaCopy-Drive-QA-0.1.7-Windows-x64-setup.exe`.
- `NotaCopy-Drive-QA-0.1.7-Android-arm64-code1008.apk`.
- [Manifest](QA_0_1_7_MANIFEST.json) dan [SHA-256](SHA256SUMS_QA_0_1_7.txt) berisi ukuran/hash serta hasil verifikasi aktual paket.
- `diagnostics/` berisi log dan verifikasi Windows/APK; `source-input-sha256.json` mengikat input source dengan build. Working tree belum seluruhnya menjadi commit; manifest menyatakan hal tersebut.

Identitas Windows `id.notacopy.driveqa`, Android `id.notacopy.app.goal04qa`, dan sertifikat QA lama dipertahankan. Identity/version production tidak diubah. Windows unsigned; peringatan reputasi OS masih mungkin muncul. Sertifikat/debuggable Android tetap untuk QA.

## Hasil dan batas

Typecheck, lint,401Vitest/54file,67Rust/1Credential Manager ignored, empat konkurensi host,77kasus visibilitas browser,48baris backup dan40kasus feedback diperiksa. Regresi bisnis menggunakan komponen serta kerangka aplikasi sebenarnya dengan repository contoh; mock tidak dihitung sebagai penerimaan native. Rincian akhir build/verifikasi berada di manifest, bukan perkiraan dari nama file.

Runtime Android/Windows terpasang, update tanpa kehilangan data, keyboard/inset sistem, Google nyata, dan printer fisik tetap **NOT VERIFIED** untuk paket ini sampai ada hasil pengguna. Tidak memasang aplikasi, reset database, atau memakai akun Google nyata selama packaging.

Catatan proses: skrip regresi bisnis lama melewati AppShell dan tidak mengikuti pengukuran bilah baru. Harness kini menggunakan kerangka aplikasi sebenarnya serta menunggu frame layout sesudah perpindahan route; klik tetap normal tanpa force. Percobaan awal dan retry dicatat terpisah. Percobaan Android pertama tertahan `clang.exe: Permission denied` di sandbox; pengulangan memakai izin eksekusi yang sesuai, bukan memasang toolchain atau menonaktifkan proteksi perangkat pengguna.
