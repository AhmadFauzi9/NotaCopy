# Laporan perkembangan NotaCopy ? revisi tampilan terbaru

Tanggal: **30 Desember 2026**. Status: **source/web siap ditinjau; belum diterima melalui pengujian perangkat**.

Panduan pasangan: [Panduan uji kartu cadangan langkah demi langkah](PANDUAN_UJI_KARTU_CADANGAN_LANGKAH_DEMI_LANGKAH.md). Lembar pencatatan: [CSV hasil manual](HASIL_UJI_KARTU_CADANGAN.csv).

## Perkembangan terbaru

Riwayat cadangan lokal dan Google Drive sudah disesuaikan dengan referensi pemilik produk. Setiap file berada dalam kartu tersendiri. Nama file panjang dapat turun baris; tanggal, jenis, ukuran, status pemeriksaan dan tombol memiliki tempat terpisah.

| Bagian | Perubahan source/web |
| --- | --- |
| Cadangan lokal | Judul Riwayat Cadangan Lokal; filter Semua/Otomatis/Manual dan Pengaman bila ada; jumlah sesuai data; ikon database; Pulihkan dan Hapus ringkas dengan keterangan. |
| Drive native | Ikon Drive, status pemeriksaan dan tombol Unduh & periksa/Pulihkan/Hapus dalam baris tindakan ringkas. Pulihkan tersedia per kartu. |
| Pemeriksaan sebelum pemulihan | Drive mengunduh ulang file yang dipilih, memeriksa hasil, lalu memakai restore existing setelah konfirmasi. Pembatalan tidak menjalankan pemulihan. |
| Tema dan layar | Warna mengikuti tema terang/gelap; diperiksa pada lebar 320, 399, 768 dan 1440 piksel. |
| Cadangan tidak valid | Tombol Pulihkan lokal dinonaktifkan. Kegagalan verifikasi Drive menghentikan pemulihan. |

Angka ?maksimal 10? pada gambar referensi tidak dijadikan batas penyimpanan baru. Jadwal dan retensi existing tetap berlaku. Status **Pernah diverifikasi** menunjukkan hasil pemeriksaan sebelumnya; bukan jaminan bahwa file baru diperiksa saat pengguna melihat kartu.

## Hubungan dengan pekerjaan sebelumnya

Revisi web sebelumnya mencakup blok gelap pada form, tombol modal ringkas, kartu tagihan Pembayaran & Piutang, penghapusan filter status pesanan yang berulang, kategori usaha Lainnya, tombol panah carousel, dan awalan/contoh nomor nota berdampingan. Catatan terkait tetap tersedia di [panduan tampilan umum](UJI_PERBAIKAN_TAMPILAN_TERBARU.md), [blok mode gelap](PERBAIKAN_LAPISAN_MODE_GELAP.md), [tombol modal](PERBAIKAN_TOMBOL_MODAL_RINGKAS.md), dan [kartu tagihan](PERBAIKAN_KARTU_TAGIHAN.md). Panduan kartu cadangan ini tidak menggantikan pengujian transaksi U01?U21.

## Hasil pengujian terakhir yang tercatat

Hasil berikut berasal dari pelaksanaan saat implementasi kartu cadangan. Pembaruan dokumentasi ini tidak menjalankan ulang suite aplikasi.

| Pemeriksaan | Hasil | Batas cakupan |
| --- | --- | --- |
| Typecheck | PASS otomatis | TypeScript source dan konfigurasi tes. |
| Vitest | PASS otomatis: 401 tes, 54 file | Bukan bukti pengujian perangkat nyata. |
| Lint | Selesai, satu warning existing | Variabel name tidak dipakai di scripts/bottom-visibility-smoke.mjs. |
| Frontend build | PASS otomatis | Ada warning ukuran chunk; bukan build EXE/APK. |
| Layout browser | PASS otomatis: 8 kombinasi layar/tema, 48 kartu | Edge headless, data/adapter terisolasi. |
| Feedback | PASS otomatis: 40 kasus | Pemeriksaan latar tidak tembus di browser. |
| Aksi kartu | PASS otomatis | Filter kategori kosong, callback pilihan lokal, restore lokal invalid; Drive: batal, file yang dipilih, verifikasi gagal, dan penguncian selama proses. |
| Android/Windows terpasang dengan revisi kartu baru | NOT VERIFIED | Tidak dinyatakan PASS dari hasil browser. |
| Google nyata dan restore database nyata melalui kartu baru | NOT VERIFIED | Tes aksi memakai adapter, tidak memulihkan database usaha. |
| Pengujian manual pemilik produk | BELUM DIUJI | CSV disiapkan tanpa mengisi PASS. |

Bukti layout: artifacts/backup-layout/results.json dan screenshot dalam folder yang sama. Alat uji: scripts/backup-layout-smoke.mjs serta scripts/backup-card-actions-smoke.mjs. Riwayat hasil Rust tetap mengacu catatan rilis sebelumnya; tidak dijalankan ulang untuk perubahan kartu ini karena tidak ada perubahan Rust.

## File implementasi utama

- src/features/settings/LocalBackupHistory.tsx ? filter dan kartu lokal.
- src/features/settings/DriveBackupFileList.tsx ? kartu Drive bersama.
- src/features/settings/BackupFileIdentity.tsx ? ikon dan status pemeriksaan.
- src/features/settings/BackupPage.tsx ? pemulihan file lokal dari kartu.
- src/features/settings/NativeDriveBackupPanel.tsx ? tindakan Drive native.
- src/features/settings/GoogleDriveBackupPanel.tsx ? penggunaan kartu pada adapter browser.
- src/styles/backup-history.css ? tata letak responsif dan tema.

Tidak ada migrasi/skema database baru, reset data, penggantian identitas aplikasi, atau perubahan aturan restore merge. Background backup Windows Task Scheduler/Android WorkManager tetap menunggu tahapan dan persetujuan yang telah ditetapkan.

## Paket dan langkah berikutnya

Paket historis terakhir tetap **QA 0.1.7, Android versionCode 1008**, sesuai [catatan rilis](RILIS_QA_0_1_7.md). Paket tersebut **belum berisi revisi kartu referensi ini**. Manifest dan checksum historis tidak diubah. Tidak membuat EXE/APK, memasang aplikasi atau push GitHub dalam pembaruan dokumentasi ini.

Tinjau web terlebih dahulu. Setelah revisi dikemas ke paket baru, jalankan panduan pada perangkat Android/Windows yang benar. Catat versi paket, platform, tema dan hasil aktual. QA belum dinyatakan diterima sampai pengujian manual pemilik produk selesai.
