# Perbaikan kartu riwayat cadangan — 30 Desember 2026

> **Pembaruan dokumentasi 30 Desember 2026:** [laporan source/web terbaru](LAPORAN_PERKEMBANGAN_TAMPILAN_TERBARU.md) dan [panduan khusus kartu cadangan](PANDUAN_UJI_KARTU_CADANGAN_LANGKAH_DEMI_LANGKAH.md) mencatat revisi referensi setelah paket QA 0.1.7. Paket historis belum memuat revisi kartu tersebut; hasil perangkat tetap menunggu uji.

Tampilan mengikuti referensi pemilik produk: tiap file menjadi kartu tersendiri, ikon identitas, nama file, tanggal, ukuran dan status terpisah dari tombol.

- Lokal: filter Semua, Otomatis, Manual, serta Pengaman bila ada. Jumlah sesuai data. Tombol Pulihkan dan Hapus berupa ikon dengan keterangan singkat. File tidak valid tidak dapat dipulihkan.
- Drive native: Unduh & periksa, Pulihkan, dan ikon Hapus tersusun dalam satu baris ringkas. Pulihkan mengunduh ulang file yang dipilih, memeriksa hasil, kemudian menggunakan restore existing setelah konfirmasi. Pembatalan tidak menjalankan unduh/restore. Tombol terkunci selama proses.
- Drive browser: memakai kartu yang sama; kemampuan tetap mengikuti adapter browser yang tersedia.
- Terang/gelap memakai token tema existing. Nama panjang membungkus di dalam kartu tanpa tertutup tombol.
- Angka maksimal 10 pada gambar tidak diterapkan sebagai kuota baru. Retensi existing tidak diubah. Status “Pernah diverifikasi” tetap membedakan pemeriksaan sebelumnya dari pemeriksaan saat ini.
- Tidak ada migrasi database, perubahan identity, penghapusan file nyata, build/pemasangan EXE/APK atau perubahan scheduler.

## Hasil aktual

PASS otomatis: typecheck; lint (satu warning unused variable existing pada bottom-visibility-smoke.mjs); 401 Vitest dalam 54 file; frontend build (warning ukuran chunk existing). Browser Edge headless: 320, 399, 768, 1440 px × terang/gelap, 48 kartu, 40 kasus feedback opaque. Filter kategori kosong, callback pilihan lokal, dan tombol restore invalid diuji. Tes adapter Drive: batal konfirmasi, pemilihan file yang tepat, verifikasi gagal, dan penguncian saat proses PASS. Bukti: artifacts/backup-layout/. Script: scripts/backup-layout-smoke.mjs dan scripts/backup-card-actions-smoke.mjs.

NOT VERIFIED: Android WebView/perangkat nyata, Google nyata, pemulihan database nyata melalui tombol kartu yang baru. Pengujian browser menggunakan data/adapter terisolasi; hasilnya bukan PASS native. Paket QA 0.1.7 yang sudah ada belum memuat perubahan ini.

## Panduan pengujian manual

Gunakan data uji dan salinan backup yang aman. Jangan menghapus cadangan usaha untuk menguji tampilan.

| Tujuan | Kondisi awal | Langkah | Hasil yang diharapkan | Platform | PASS/FAIL | Catatan |
|---|---|---|---|---|---|---|
| Kartu lokal rapi | Ada cadangan lokal | Buka Pengaturan → Cadangan data. Gulir ke Riwayat Cadangan Lokal. | Nama, tanggal, jenis, ukuran dan ikon tindakan terlihat terpisah. | Android/Windows | Belum diuji | Ulangi tema terang dan gelap. |
| Filter sesuai data | Ada cadangan manual/otomatis | Tekan Semua, Otomatis, lalu Manual. | Jumlah sesuai kategori; kategori kosong memiliki pesan yang jelas. | Android/Windows | Belum diuji | Pengaman hanya muncul bila tersedia. |
| Nama panjang aman | Ada nama file panjang | Baca kartu pada layar tegak dan mendatar. | Nama dapat turun baris tanpa bertabrakan dengan tombol. | Android/Windows | Belum diuji | Periksa juga ukuran teks perangkat yang lebih besar. |
| Batalkan restore lokal | Cadangan valid tersedia | Tekan Pulihkan pada kartu, baca nama file, lalu Batal. | Data tetap; tidak ada pemulihan. | Android/Windows | Belum diuji | Jangan konfirmasi pada database usaha. |
| Kartu Drive rapi | Akun QA terhubung, riwayat dimuat | Gulir ke riwayat Drive. | Ikon Drive, nama, metadata, status dan tiga tindakan mudah dibaca. | Android/Windows | Belum diuji | Jangan menilai login dari mock browser. |
| Batalkan restore Drive | Ada cadangan QA | Tekan Pulihkan, lalu Batal. | Tidak ada unduh atau pemulihan karena batal. | Android/Windows | Belum diuji | Nama file konfirmasi cocok dengan kartu. |
| Pulihkan file terpilih | Database QA terpisah dan backup valid | Tekan Pulihkan pada satu kartu. Periksa nama lalu konfirmasi. Tunggu selesai. | File yang dipilih diunduh, diperiksa, lalu dipulihkan melalui mekanisme existing. | Android/Windows | Belum diuji | Periksa data hasil merge dan cadangan pengaman. |
| Tombol tidak berulang | Operasi QA sedang berjalan | Amati tombol unduh/pulihkan/hapus. | Tombol terkunci selama operasi, aktif lagi setelah selesai. | Android/Windows | Belum diuji | Jangan mematikan aplikasi saat restore. |
| Konfirmasi hapus jelas | Ada backup QA sekali pakai | Tekan ikon Hapus lalu Batal. | Konfirmasi mengacu file yang tepat; file tetap tersedia. | Android/Windows | Belum diuji | Pengujian ini tidak perlu menghapus file. |
