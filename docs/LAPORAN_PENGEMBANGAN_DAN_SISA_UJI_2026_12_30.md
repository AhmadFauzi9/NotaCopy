# Laporan pengembangan dan sisa pengujian NotaCopy

Tanggal: 30 Desember 2026. Acuan source: **af66bbe**, sudah dipush ke `AhmadFauzi9/NotaCopy`, branch `main`. Dokumen ini dibuat setelah commit tersebut. Versi tinjauan web: **QA 0.1.9**; paket native terakhir yang tercatat: Windows QA 0.1.8 dan Android QA 0.1.8 hotfix code1010. **Revisi web terbaru belum dikemas menjadi EXE/APK.**

Dokumen ini menjadi ringkasan status terbaru. Laporan versi lama tetap merupakan bukti historis, bukan hasil otomatis untuk setiap revisi baru.

## Cara membaca hasil

- **PASS otomatis terbaru:** benar-benar dijalankan pada source yang dipush.
- **PASS browser terbaru:** hasil alur/layout di browser; bukan bukti SQLite/OS/Google/printer nyata.
- **PASS historis:** sah untuk source, paket dan cakupan saat pengujian itu dilakukan; tidak otomatis menjadi PASS versi baru.
- **PASS perangkat:** hanya diberikan bila ada bukti pada perangkat nyata yang disebutkan.
- **NOT VERIFIED:** belum ada bukti yang cukup. Tidak berarti pengguna pasti belum pernah mencobanya.
- **SKIPPED:** sengaja tidak dijalankan pada lingkungan tersebut, dengan alasan.

CSV manual lama adalah lembar isian, bukan daftar kegagalan. Baris kosong atau NOT VERIFIED di sana tidak membatalkan PASS otomatis yang memiliki bukti tersendiri. Skenario yang sama tidak perlu diuji ulang oleh pengguna hanya untuk mengisi CSV lama.

## Perkembangan yang sudah diselesaikan

| Area | Keadaan source terbaru |
|---|---|
| Transaksi dan pembayaran | Dialog pembayaran bersama, identitas nota dibaca ulang, validasi sisa/nominal, pengaman klik ganda dan transaksi existing dipertahankan. Koreksi historis tetap di Pembayaran & Piutang. |
| Detail dan pengelolaan nota | Detail berfokus pada informasi/riwayat baca saja dan pembayaran yang memenuhi syarat. Edit/cetak/PDF/duplikat/arsip melalui Daftar Transaksi sesuai status. Preview Nota dikembalikan pada modal Total tagihan saat edit. |
| Kartu HP | Tombol langsung Detail/Bayar/Lunasi/Cetak disembunyikan pada kartu Transaksi, akses lewat titik tiga. Kartu Pesanan menyisakan status pengerjaan dan pin; nama/kartu membuka Detail. Tanggal nota satu baris. |
| Tab | Pesanan tujuh tab satu baris sama lebar, label Tunggu/Proses/Diambil/Batal; desktop diringkas. Transaksi enam tab mengikuti gaya yang sama. Nilai status asli dipertahankan. Label Belum lunas/Piutang belum diganti karena pembahasan terakhir baru usulan. |
| Layanan & harga | Draft perubahan dengan Simpan/Batal dan konfirmasi keluar; tambah layanan otomatis dipilih dan fokus nama; default dua tier grosir; filter Semua/Aktif/Nonaktif disamakan dengan tab Kalkulator. |
| Kalkulator | Tab HP diringkas, padding latar disesuaikan, tombol atur grosir di kanan, pasangan jenis/nilai diskon sejajar dan sama tinggi. |
| Tema/layout | Pewarnaan ulang V3 dibatalkan sesuai arahan; tema Antigravity dipertahankan. Perbaikan blok gelap, feedback solid, modal ringkas, tutup area luar, riwayat pembayaran membulat dan viewport/bilah bawah sudah diterapkan. |
| Pelanggan dan piutang | Kartu total/sisa dirapikan; Lihat tagihan memakai pelanggan yang benar dan filter tagihan; total harga ditambahkan. |
| Cadangan | Kartu lokal/Drive, filter, status pemeriksaan, konfirmasi aksi dan restore merge existing dipertahankan. |
| Native Background Scheduler | Windows Task Scheduler/headless runner dan Android WorkManager telah diimplementasikan serta dikemas pada QA0.1.8. Retry, account binding, lock/jurnal/generation, snapshot SQLite dan cancel existing tersedia. Penerimaan upload background nyata belum terbukti. |
| Crash Android | code1009 gagal startup karena constructor Room terpangkas R8. Hotfix code1010 memperbaikinya dan sudah lulus startup pada satu HP Android12. |
| Git/checkpoint | Source dan dokumen di main af66bbe. Snapshot rollback percobaan tab tersimpan lokal di artifacts/checkpoints; bukan paket cadangan database dan tidak ikut GitHub. |

Tidak menambah licensing, AI/Voice, stok/ATK, sinkronisasi antarperangkat, retensi baru atau printer thermal langsung. Tidak uninstall/reset database atau mengubah identitas/signing pengguna pada revisi web.

## Pengujian yang sudah selesai — tidak menjadi tugas ulang pengguna

### Hasil terbaru sebelum push

| Pemeriksaan | Hasil | Cakupan/batas |
|---|---|---|
| Vitest seluruh suite | **451 PASS / 60 file** | Domain, transaksi, pembayaran, repository mock dan regresi yang ada dalam suite. Bukan 451 uji perangkat. |
| Typecheck | **PASS** | Source/test TypeScript strict. |
| Lint | **PASS** | Tidak ada warning pada pemeriksaan terakhir. |
| Frontend build | **PASS** | Warning ukuran chunk PDF existing, bukan gagal build. Tidak membuat installer. |
| Git diff check | **PASS** | Tidak ada masalah whitespace staged. |
| Push GitHub | **PASS** | Remote main sama dengan HEAD af66bbe; working tree bersih sesudah push. |

### Regresi browser revisi terbaru

Angka berikut merupakan kombinasi viewport/tema/alur, bukan jumlah fitur yang berbeda. Jangan dijumlahkan dengan tes lama sebagai ukuran cakupan seluruh aplikasi.

| Alur | Hasil yang tercatat | Bukti lokal |
|---|---|---|
| Fokus pelanggan checkout | 16 alur nota baru/edit + 8 draft PASS: terisi tidak autofocus/saran; kosong/spasi fokus; klik manual dan buka ulang berfungsi | artifacts/checkout-customer-focus/ |
| Simpan/Batal layanan | 14 alur PASS termasuk draft, konfirmasi, busy, gagal/retry, multiukuran dan proteksi hapus | artifacts/service-explicit-save/ |
| Fokus layanan baru | 8 kombinasi PASS | artifacts/new-service-name-focus/ |
| Dua tier grosir | 12 kasus PASS; data custom tidak ditimpa | artifacts/wholesale-two-defaults/ |
| Panah pilihan layanan | 8 kombinasi PASS: satu kartu, arah balik, klik cepat, batas, reduced motion; tidak memilih layanan | artifacts/carousel-one-card/ |
| Kartu Transaksi HP | 8 kombinasi PASS: menu identitas benar, batal tanpa perubahan, pembayaran memperbarui kartu, cetak kontekstual | artifacts/transaction-card-clean-mobile/ |
| Kartu Pesanan HP | 8 kombinasi PASS: status/pin, Detail dan akses payment, desktop tetap | artifacts/orders-card-clean-mobile/ |
| Preview edit | 8 kombinasi PASS: nomor benar, Tutup kembali, data nota tidak tersimpan oleh preview | artifacts/checkout-edit-preview/ |
| Tab Pesanan final | 12 kombinasi PASS, termasuk desktop1024/1440/1920 dan HP320/390; label/ukuran/filter/keyboard | artifacts/orders-tabs-desktop-size/ dan orders-tabs-single-row/ |
| Tab Transaksi final | 8 kombinasi PASS320/390/768/1440 terang/gelap; semua tujuan tab | artifacts/transaction-tabs-aligned/ |
| Tinggi tab layanan, footer Simpan/Batal, tanggal nota | Masing-masing 8 kombinasi PASS | artifacts/service-filter-tab-height/, service-save-layout/, transaction-date-line/ |
| Kalkulator dan Beranda HP | Layout tanggal/identitas/kolom, posisi grosir, diskon dan tab sudah PASS sesuai PROGRESS | artifacts/dashboard-recent-mobile/, calculator-*/ dan discount-equal-height/ |
| Rollback tab | Pemulihan snapshot dan penjagaan file lain PASS pada salinan terisolasi; tidak membatalkan source utama | artifacts/checkpoints/ dan orders-tabs-reference/rollback-test/ |

### Hasil sebelumnya yang tetap dicatat sesuai cakupannya

- Sesudah pengembalian warna: **128 kombinasi route/tema/ukuran**, 32 alur pembayaran, 176 kasus modal dan interaksi tema sudah PASS browser/adapter. Lihat PENGEMBALIAN_WARNA_QA_0_1_9.md. Ini mendahului sebagian revisi kecil terakhir.
- Audit awal V3: 184 kombinasi/23 route, 32 kelompok state, pembayaran32, eligibility16, dokumen8, viewport77/21 route, kartu piutang10 dan modal tutup luar52 tercatat PASS. **Angka kontras global5.02:1/transparan0 dari palet V3 tidak berlaku sebagai sertifikasi tema saat ini**, karena palet kemudian dibatalkan.
- Rust host Windows: **74 PASS, 1 SKIPPED** (Credential Manager ignored), mencakup transaksi/snapshot/restore/lock/jurnal/akun/retry. Terakhir tercatat pada tahap QA0.1.8/V3; tidak dijalankan ulang pada perubahan CSS/tab terakhir.
- Kotlin/Robolectric hotfix: **3 PASS**. Windows Task Scheduler API host dan bootstrap headless profil sementara PASS. Ini bukan upload Google nyata saat aplikasi ditutup.
- Packaging QA0.1.8/code1010: pemeriksaan signer/identity/DEX/JNI/alignment tercatat PASS untuk paket itu. Bukan paket UI terbaru.

Validasi nominal/kelebihan bayar, klik ganda, stale balance, perhitungan, filter pelanggan, koreksi pembayaran, penguncian lunas, total DP, merge/tombstone, pengaman konkurensi dan pembatalan modal yang sudah PASS **tidak saya tugaskan ulang sebagai tes logika kepada pengguna**. Uji native di bawah hanya untuk lapisan integrasi yang berbeda.

## Yang sudah diuji pada perangkat dan yang sudah ditinjau pengguna

**Bukti perangkat nyata yang tersedia:** Android12 M2003J15SC, QA0.1.8/code1010: update tanpa uninstall PASS, cold startup ke Dashboard PASS, hash DB/WAL/pengaturan sebelum-sesudah install sebelum launch pertama sama, dan rekonsiliasi folder/jadwal nonaktif PASS. Tidak perlu mengulang klaim tersebut untuk paket1010 pada HP yang sama. Upgrade paket berikutnya tetap merupakan pengujian baru.

**Bukti pengguna:** screenshot/feedback dan persetujuan “bagus”, “sip bagus” membuktikan tinjauan visual bagian yang dibahas, terutama tab Pesanan/Transaksi. Itu tidak saya ubah menjadi PASS transaksi/restore/scheduler. Saya tidak meminta pengguna meninjau ulang bagian visual yang sudah disetujui hanya untuk melengkapi formulir.

CSV QA0.1.8/0.1.9 belum memuat hasil manual pengguna yang lengkap. Karena itu kolom **status pengguna = BELUM ADA HASIL TERCATAT**, bukan pernyataan pasti “Anda belum pernah tes”.

## Sisa uji yang benar-benar belum terverifikasi

Daftar kerja dan langkah ringkas ada pada **DAFTAR_UJI_TERSISA_TANPA_PENGULANGAN.md**, hasil pada **HASIL_UJI_TERSISA_2026_12_30.csv**. Daftar itu menggantikan antrean manual mentah164 baris; CSV lama tetap arsip.

1. **Tugas pengembang yang belum selesai:** audit gabungan tema/route terhadap source final setelah seluruh revisi; menyesuaikan harness lama yang masih berasumsi autosave/tombol lama; uji Credential Manager yang ignored pada lingkungan terisolasi; crash/retry upload nyata yang memerlukan fault injection terkontrol. Ini tidak dibebankan ke pengguna.
2. **Tugas perangkat setelah paket baru disetujui/dibangun:** upgrade/integritas data, persistensi native, input/keyboard/Back/DPI, printer/PDF/share/file picker, backup/restore native dan OAuth/Google nyata.
3. **Scheduler S01–S07:** bukti OS/Google saat UI tertutup, restart/jadwal terlewat, offline/retry, jadwal mingguan/disable, pergantian akun dan revoke masih NOT VERIFIED. **S08 deterministik sudah diuji host; tidak perlu dipaksakan manual.** Bagian crash+Google nyata menjadi tugas pengembang.

Saat ini tidak ada pengujian yang gagal dan belum diperbaiki dalam suite451 terbaru. Ada **FAIL historis** code1009 yang diperbaiki code1010. Ada batas UX yang sudah diketahui: tujuh tab satu baris pada HP320px membuat lebar tombol kurang48px dan font kecil; tinggi tetap54px. Ini kompromi layout yang diminta, bukan klaim seluruh kontrol memenuhi target48x48dp. Kelayakan sentuhan nyata dicakup smoke HP, tanpa memaksa review ulang ukuran yang sudah disetujui.

Tidak ada klaim hasil pengguna yang dibuat berdasarkan browser. Batal OAuth/force stop/perilaku OEM tidak dapat digantikan oleh hasil mock. Android tidak dijanjikan tepat waktu atau tetap bekerja setelah force stop; Windows membutuhkan pengguna pemilik kredensial sudah login.

## Urutan lanjut yang disarankan

1. Pengembang mengerjakan D01–D04 yang memungkinkan tanpa data pengguna; tugas yang memerlukan akun/perangkat QA dicatat sesuai batas akses.
2. Tinjauan web yang sudah disetujui tidak diulang. Build EXE/APK tetap menunggu instruksi tersendiri; laporan ini bukan izin build.
3. Setelah paket baru tersedia: uji update/startup → pembayaran/persistensi → scheduler → restore → printer/berbagi → smoke perangkat lainnya.
4. Satu hasil cukup untuk lingkungan yang sama. Jika hanya satu OS lulus, jangan menyalinnya ke OS lain. Catat versi, perangkat dan waktu. Pengujian perangkat yang dapat saya jalankan dengan alat/bukti juga tidak perlu Anda ulang.

Sumber penilaian: PROGRESS.md; laporan QA0.1.8/0.1.9; PENGEMBALIAN_WARNA_QA_0_1_9.md; PERBAIKAN_STARTUP_ANDROID_QA_0_1_8_CODE1010.md; HASIL_UJI_STARTUP_ANDROID_CODE1010.csv; panduan UJI_NOTACOPY_QA_0_1_9.md; hasil JSON/screenshot lokal yang dirujuk. Tidak menjalankan ulang suite hanya untuk menulis laporan; hasil451 terbaru berasal dari verifikasi sebelum push yang tercatat pada sesi ini.
