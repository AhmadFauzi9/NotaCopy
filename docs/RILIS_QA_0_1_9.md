# NotaCopy QA 0.1.9 — paket pengujian

Paket terbaru31 Desember 2026 memuat revisi source, penyederhanaan Pesanan/Piutang, penataan kartu/tombol, dan layanan default harga kosong untuk instalasi baru.

- Windows x64: `NotaCopy-Drive-QA-0.1.9-Windows-x64-setup.exe`.
- Android ARM64: `NotaCopy-Drive-QA-0.1.9-Android-arm64-code1011.apk`.
- Metadata: `QA_0_1_9_MANIFEST.json`; checksum: `SHA256SUMS_QA_0_1_9.txt`.
- Folder lokal: `src-tauri/target/qa-delivery/qa-0.1.9-2026-12-31/`.

Identitas QA dan sertifikat Android tetap. Windows tetap unsigned seperti baseline QA sebelumnya. Tidak menyatakan paket telah diuji startup di perangkat hanya dari build/signature. Tidak melakukan instalasi/reset pada penyerahan ini.

Mulai dengan [panduan perangkat langkah demi langkah](PANDUAN_UJI_PERANGKAT_QA_0_1_9.md). Gunakan [CSV hasil](HASIL_UJI_QA_0_1_9.csv) untuk mengisi pengujian perangkat yang belum terverifikasi. [Laporan lengkap](LAPORAN_BUILD_DAN_UJI_QA_0_1_9.md) membedakan PASSotomatis, SKIPPED dan NOT VERIFIED.

Pasang sebagai update atas aplikasi QA yang sama, **jangan uninstall atau hapus data**. Android1011 melanjutkan hotfix1010; jangan kembali ke code1009 yang pernah crash. Untuk uji instalasi benar-benar baru, gunakan perangkat/profil QA lain yang belum berisi data, bukan mengosongkan aplikasi pengguna.

Source dan dokumen dipush ke GitHub sesuai persetujuan pemilik produk. Paket binari diserahkan melalui folder lokal ini, bukan mengunggah database/keystore atau membuat GitHubRelease tanpa kebutuhan baru.
