# Laporan perkembangan NotaCopy — QA 0.1.6 dan revisi web terbaru

> **Pembaruan dokumentasi 30 Desember 2026:** [laporan source/web terbaru](LAPORAN_PERKEMBANGAN_TAMPILAN_TERBARU.md) dan [panduan khusus kartu cadangan](PANDUAN_UJI_KARTU_CADANGAN_LANGKAH_DEMI_LANGKAH.md) mencatat revisi referensi setelah paket QA 0.1.7. Paket historis belum memuat revisi kartu tersebut; hasil perangkat tetap menunggu uji.

> **Kelanjutan packaging:** [QA 0.1.7/code1008](RILIS_QA_0_1_7.md) disiapkan atas permintaan pengguna untuk memuat revisi source/web di bawah. Acuan file final dan verifikasi ada dalam manifest QA 0.1.7. Pernyataan belum dikemas pada isi laporan ini adalah status sebelum permintaan build tersebut; hasil perangkat tetap belum diterima.

Pembaruan: **30 Desember 2026**. Acuan: source saat ini, log pengujian lokal, dan laporan pengguna. Panduan pasangan: [pengujian perbaikan tampilan terbaru](UJI_PERBAIKAN_TAMPILAN_TERBARU.md). Panduan lengkap U01–U21 tetap tersedia di [QA 0.1.6](UJI_NOTACOPY_QA_0_1_6.md).

## 1. Status yang perlu diketahui

Ada perbedaan antara **paket yang sudah dibuat** dan **source/web paling baru**:

| Bagian | Status aktual |
| --- | --- |
| APK yang dipakai pengguna saat melaporkan konten Buat Nota tertutup | QA **0.1.5**, dikonfirmasi pengguna |
| Paket Windows/Android terakhir yang sudah dibuat | QA **0.1.6**, Android **code1007**; belum ada penerimaan perangkat untuk paket ini |
| Perbaikan viewport, feedback transparan, dan layout backup paling baru | Sudah di source/web; **belum masuk paket EXE/APK yang dibuat sebelumnya** |
| Kesimpulan pengujian terbaru | Otomatis/browser lulus sesuai cakupan; Android asli, keyboard sistem dan runtime Windows untuk revisi terbaru **NOT VERIFIED** |
| Background backup Windows Task Scheduler/Android WorkManager | Belum dimulai; menunggu penerimaan stabilitas dan persetujuan rancangan |

Tidak membuat versi baru, membangun ulang paket, memasang aplikasi, menghapus data, atau mengubah identitas QA dalam pembaruan laporan ini. Manifest dan checksum paket historis tetap berlaku hanya untuk file paket tersebut.

## 2. Perbaikan sejak baseline QA 0.1.5

### Stabilitas awal QA 0.1.6

- Ruang gulir Buat Nota diperbaiki agar kontrol **Ubah Harga** dapat dijangkau di atas bilah bawah.
- Feedback gagal menyimpan profil, printer, dan desain nota mengikuti hasil penyimpanan. Isian yang belum berhasil disimpan tetap dipertahankan.
- Fixture pengujian yang bergantung pada jam/urutan data distabilkan. Ini perubahan alat uji, bukan aturan bisnis aplikasi.

Rincian historis dan paket: [audit stabilitas QA 0.1.6](AUDIT_STABILITAS_QA_0_1_6.md).

### Revisi source/web setelah paket dibuat

1. **Konten tertutup bilah bawah.** Source masih memakai posisi aksi `bottom:62px` walaupun tinggi navigasi dapat berubah. Reproduksi browser menunjukkan overlap **42px** saat navigasi diperbesar. Posisi dan ruang gulir kini mengikuti pengukuran navigasi, bilah aksi, serta viewport yang terlihat. Hasil kasus uji setelah revisi: **0px overlap**.
2. **Keyboard dan dialog.** Perubahan `visualViewport`, ukuran bilah, orientasi dan fokus diikuti bersama. Dialog menyesuaikan area terlihat, dan kolom terhalang yang sedang fokus digulirkan ke area terlihat. Perhitungan tidak menggandakan ruang keyboard jika layout native sudah menyusut. Bukti yang ada adalah tes geometri/browser, bukan pengujian keyboard Android asli.
3. **Feedback transparan.** Warna aksen informasi/pending gelap sebelumnya memiliki alpha. Toast sekarang melapisi warna tersebut di atas permukaan solid sehingga tulisan di bawahnya tidak tembus. Kelima jenis feedback ikut diperiksa.
4. **Riwayat Google Drive.** Aturan grid mobile lama memberikan sel yang sama kepada detail file dan kelompok tombol. Informasi file dan tombol kini memakai area terpisah. Pada ponsel informasi berada di atas tombol; desktop menempatkan tombol di kanan.
5. **Riwayat lokal.** Nama dan tanggal berada dalam area informasi yang dapat membungkus. Pada ponsel ukuran file dan tombol Hapus berada di baris tindakan bawah; desktop tetap berjajar. Nama lama yang sangat panjang juga diperiksa.

CSS riwayat digabungkan dalam `src/styles/backup-history.css`, sementara geometri layar menggunakan `useViewportLayout.ts`, `viewportGeometry.ts`, dan `viewport-layout.css`. Tidak mengembalikan footer, mengubah perhitungan harga, workflow pembayaran, OAuth, operasi backup, schema, atau aturan restore merge.

## 3. Hasil pengujian aktual

| Pemeriksaan | Hasil | Batas bukti |
| --- | --- | --- |
| Vitest terbaru | **401 PASS**, 54 file | Host; mencakup 8 regresi geometri baru |
| Typecheck | **PASS** | Source/fixture TypeScript |
| Lint | **PASS** | Source dan skrip yang diperiksa konfigurasi proyek |
| Build frontend | **PASS** | Peringatan ukuran chunk existing tetap ada |
| Visibilitas halaman | **77 kasus PASS** | 63 kasus pada 21 route × 3 ukuran; 10 varian editor 3 item/2 tema/5 ukuran; 4 kasus viewport/dialog dengan adapter |
| Layout backup | **48 baris PASS** | 8 kombinasi lebar 320/399/768/1440 dan terang/gelap; komponen lokal serta panel native Windows/Android dengan adapter contoh |
| Feedback solid | **40 kasus PASS** | 5 tone × 8 kombinasi; piksel dalam toast tidak berubah saat latar diganti merah/hijau |
| Tes Rust terakhir yang tercatat | **67 PASS, 1 SKIPPED** | Baseline host Windows x64; tidak diulang untuk revisi CSS/markup terbaru |
| Konkurensi snapshot/upload | **4 skenario PASS otomatis**, hasil sebelumnya dipertahankan | Engine/repository/SQLite host; bukan runtime Android atau aplikasi terpasang |
| Android/Windows terpasang untuk revisi terbaru | **NOT VERIFIED** | Belum ada paket baru dari revisi terbaru dan belum ada hasil perangkat |
| Login/backup Google nyata pada revisi tampilan ini | **Tidak diulang** | Pengujian layout memakai adapter terisolasi; hasil manual versi lama tidak dipindahkan menjadi PASS versi baru |

Sebelum koreksi lapisan warna paling spesifik, regresi feedback gagal pada informasi gelap lebar 320. Setelah koreksi, seluruh 40 kasus lulus. Ini hasil proses perbaikan otomatis, bukan kegagalan perangkat baru.

Bukti lokal:

- `artifacts/bottom-visibility/results.json` dan screenshot sebelum/sesudah.
- `artifacts/backup-layout/results.json` dan screenshot Drive, lokal, serta feedback.
- Log `src-tauri/target/viewport-*.log`, `viewport-unit.log`, dan `backup-layout-*.log`.
- Skrip `scripts/bottom-visibility-smoke.mjs`, `scripts/backup-layout-smoke.mjs`.

## 4. Hasil pengguna dan pekerjaan yang masih perlu diuji

**Laporan Android QA 0.1.5:** konten Buat Nota tertutup bilah Bayar / Simpan; screenshot berikutnya menunjukkan feedback tembus serta riwayat Drive/lokal bermasalah. Versi screenshot berikutnya tidak ditanyakan ulang; jangan menganggapnya bukti QA 0.1.6 sudah diuji atau lulus.

Prioritas saat ini:

1. Tinjau web terbaru pada [Buat Nota](http://localhost:5173/buat-nota) dan [pratinjau Drive Android](http://localhost:5173/backup?drivePreview=android).
2. Sesudah tinjauan web disetujui dan paket baru diminta/dibuat, uji pada Android asli: kontrol paling bawah, keyboard, rotasi, font diperbesar, feedback, dan riwayat cadangan.
3. Uji pada Windows terpasang dengan ukuran jendela besar/kecil; pastikan informasi file dan tombol tidak saling menutup.
4. Teruskan U01–U21 yang belum diterima. CSV QA 0.1.6 memiliki **41 baris perangkat yang belum diisi hasil**, bukan 41 PASS.

Tidak perlu mengulang skenario akun nyata yang sudah diterima hanya karena laporan diperbarui, kecuali revisi/build yang diuji berdampak pada skenario tersebut. Native background backup tetap ditahan; tidak menambah licensing, AI, Voice, stok, atau fitur lain.

## 5. Paket dan dokumen

Paket QA 0.1.6 historis berada di `src-tauri/target/qa-delivery/qa-0.1.6-2026-12-30/`. File: `NotaCopy-Drive-QA-0.1.6-Windows-x64-setup.exe` dan `NotaCopy-Drive-QA-0.1.6-Android-arm64-code1007.apk`. **Kedua file belum berisi revisi web terbaru di atas.** Identitas aplikasi dan signing QA dipertahankan dalam paket tersebut; update perangkat tidak dinyatakan PASS tanpa hasil pengguna.

- [Manifest paket](QA_0_1_6_MANIFEST.json) dan [checksum paket](SHA256SUMS_QA_0_1_6.txt).
- [Panduan lengkap QA 0.1.6](UJI_NOTACOPY_QA_0_1_6.md) dan [CSV perangkat](HASIL_NOTACOPY_QA_0_1_6.csv).
- [Panduan perbaikan terbaru](UJI_PERBAIKAN_TAMPILAN_TERBARU.md).
- [Penjelasan visibilitas bilah bawah](PERBAIKAN_VISIBILITAS_BILAH_BAWAH.md).

**Status akhir: perbaikan source/web siap ditinjau; belum merupakan penerimaan QA native terbaru.**
