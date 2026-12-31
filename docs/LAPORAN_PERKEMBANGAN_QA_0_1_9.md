> **Keputusan warna terbaru (30 Desember 2026):** atas permintaan pemilik produk, pewarnaan ulang V3 dibatalkan. Warna kembali mengikuti tema Antigravity sebelum V3. Pilihan tindakan, ikon, layout, target sentuh dan dialog pembayaran bersama tetap dipertahankan. Ketentuan palet `--act-*`, larangan transparan global dan hasil audit palet V3 di bawah merupakan riwayat, bukan syarat warna aktif. Lihat [pengembalian warna](PENGEMBALIAN_WARNA_QA_0_1_9.md).

> **Paket QA terbaru:** gunakan [laporan build dan uji](LAPORAN_BUILD_DAN_UJI_QA_0_1_9.md), [panduan perangkat langkah demi langkah](PANDUAN_UJI_PERANGKAT_QA_0_1_9.md), dan [catatan rilis](RILIS_QA_0_1_9.md). Bagian tahap web atau larangan build di bawah adalah catatan historis sebelum izin build terbaru; jangan memakai hasil perangkat versi lama sebagai PASS paket baru.


> **Ringkasan terkini setelah seluruh revisi dan push af66bbe:** baca [Laporan pengembangan dan sisa uji](LAPORAN_PENGEMBANGAN_DAN_SISA_UJI_2026_12_30.md). Angka/penerimaan di bawah adalah catatan tahap V3; yang terbaru451Vitest/60file dan source sudah dipush. Paket EXE/APK UI terbaru tetap belum dibuat. Daftar manual aktif sudah diringkas menjadi24skenario integrasi perangkat +4tugas pengembang; tes PASS tidak perlu diulang pengguna.

> **Penyempurnaan Piutang terbaru:** baca [laporan pelanggan-only](PIUTANG_PELANGGAN_QA_0_1_9.md). Piutang hanya pelanggan, komponen/dialog existing, demo Budi tiga nota bersisaRp150.000. Hasil terkini491Vitest/64file, Rust74PASS/1ignored; typecheck/lint/frontend build PASS. EXE/APK tidak dibuat. Laporan pengelompokan Pelanggan/Nota di bawah bersifat historis; hasil perangkat lama tidak disalin menjadi PASS revisi ini.

# Laporan perkembangan NotaCopy QA 0.1.9 — V3

**Status: implementasi source dan pengujian otomatis selesai; siap ditinjau melalui web. Belum diterima pemilik produk. Tidak membangun EXE/APK dan tidak push GitHub.**

## Hasil utama

Sistem tindakan bersama diterapkan pada Button existing, raw button, menu, pilihan, disclosure, navigasi dan tombol ikon. Setiap kontrol memakai permukaan solid dan peran warna, dengan border/fokus yang jelas; target ponsel minimal48 CSSpx. Detail Nota kini informasi, ringkasan sisa dan riwayat baca saja; Bayar tetap dekat sisa. Cetak/PDF/bagikan/edit/duplikat/arsip tersedia di Daftar Transaksi sesuai status. Cetak langsung pada lunas tidak digandakan dalam menu. Pesanan mempertahankan pengerjaan/pin, Detail dan Bayar tanpa kumpulan dokumen.

Empat akses pembayaran memakai **PaymentDialog yang sama** dan addPayment existing. Repository dibaca ulang saat dialog dibuka dan sebelum commit. Jika sisa berubah, operator harus meninjau ulang. Idempotency/lock/validasi existing tetap; Batal tidak menulis data. Riwayat/koreksi pembayaran historis tetap pusatnya di Pembayaran & Piutang. Edit final tidak memuat tindakan dokumen/pembayaran tambahan dan tidak membuat pembayaran baru.

Perbaikan tambahan hasil audit: fokus keyboard modal, satu lapisan pada Escape/Back, menu mengikuti pemicu yang masih terlihat ketika halaman bergulir, padding kartu piutang untuk ikon48px, dan ikon di atas permukaan logo/sakelar/navigasi aktif tetap kontras tanpa transisi warna yang menurunkan keterbacaan. CSS kanvas/kartu/struktur Antigravity dipertahankan di luar penyesuaian kontrol yang diwajibkan V3.

## Hasil aktual

| Pemeriksaan | Status dan cakupan |
|---|---|
| Vitest | **PASS otomatis:427 tes /57 file**; tambahan20 tes peran/status tindakan, seluruh tes transaksi/draft/DRF/snapshot/pembayaran/laporan/retry existing ikut dijalankan |
| Rust | **PASS otomatis host Windows:74; SKIPPED1** Credential Manager ignored. Termasuk konkurensi snapshot/backup, restore/idempotensi, akun/jurnal/retry dan pengaman pembayaran |
| Typecheck | **PASS**; termasuk konfigurasi tes strict |
| Lint | **PASS tanpa warning**; variabel test viewport yang tidak dipakai dibersihkan |
| Frontend build | **PASS**; warning chunk besar pdfmake existing tetap dicatat, bukan kegagalan build |
| Audit route | **PASS browser:184 kombinasi /23 route-kategori**,320/399/768/1440px, terang/gelap; 5042 kemunculan kontrol dan 3854 ikon di dalam kontrol |
| Permukaan/kontras | **PASS computed/composited**:transparan0, overflow0, teks minimum5.02:1, ikon minimum5.02:1. Semua permukaan berbeda dari parent efektif; indikator memenuhi3:1 lewat permukaan atau border |
| State tombol/pilihan | **PASS browser:32 kelompok state +8 panel pilihan**, normal/hover/pressed/focus/disabled/loading, filter compositing dan fokus diperiksa |
| Empat akses pembayaran | **PASS browser/adapter:32 kombinasi**, nota tujuan benar, sebagian/pelunasan, stale balance, overpay, double-submit, cancel, busy/Back, halaman asal dan status pengerjaan |
| Kelayakan pembayaran | **PASS browser/adapter:16 kasus**, shortcut tidak muncul untuk lunas/batal/draft/sampah; dialog yang dipanggil langsung tidak dapat menyimpan |
| Dokumen/Edit | **PASS browser:8 kombinasi**, menu status, tanpa duplikat Cetak, PDF asli, print/share adapter, Detail bersih, Edit final tanpa kumpulan dokumen |
| Regresi bisnis | **PASS browser:4 ukuran**, transaksi/Sisa0, sebagian/pelunasan/koreksi, edit DP/lunas, pembatalan lewat Pesanan, trash/pemulihan dan laporan/CSV |
| Regresi kartu piutang | **PASS browser:10 kombinasi**, total/sisa, filter, riwayat lunas, isolasi pelanggan, menu dan tanpa mutasi |
| Backup/feedback | **PASS browser:8 kombinasi,48 baris cadangan,40 feedback opaque**; aksi batal/selected file/verifikasi/busy/double-submit juga PASS dengan adapter |
| Modal | **PASS browser:176 kasus** susunan dan tindakan sesuai V3; **52 kasus** tutup luar/nested/saving/isian checkout |
| Viewport | **PASS browser:77 kasus /21 route**, bilah bawah diperbesar, kontrol terakhir dan keyboard/visualViewport adapter |
| Tema interaktif | **PASS browser:4 ukuran**, receipt identik terang/gelap, hover/focus/pilihan/token bersama |
| UI scheduler | **PASS browser:8 kombinasi background settings** plus preview jadwal399/1440, consent/opt-in/save/cancel/disable dan status preview jujur; bukan scheduler OS/Google nyata |
| Integritas native | **PASS:123 hash file native sama** dengan awal audit V3; scheduler, WorkManager, headless, engine, locks, OAuth, identity/signing tidak diubah |
| Perangkat nyata QA0.1.9 | **NOT VERIFIED** Windows/Android, printer/Google dan runtime scheduler setelah update |
| EXE/APK, install/update perangkat, push | **SKIPPED sesuai instruksi pengguna** pada tahap web |

Beberapa percobaan awal tes gagal karena assertion UI lama, typing fixture strict atau timeout navigasi dev server ketika verifikasi bersamaan. Selector/assertion diperbarui sesuai UI V3, typing diperbaiki, waktu tunggu navigasi disesuaikan tanpa force click atau melemahkan validasi. Kegagalan produk yang ditemukan ditangani sebagaimana tabel audit. Hasil PASS di atas adalah hasil pengujian ulang yang telah selesai; tidak menyembunyikan kegagalan yang masih aktif.

## Berkas utama

- Komponen/peran:src/components/ui/button.tsx, action-intent.ts, action-menu.tsx, disclosure.tsx, modal-backdrop.tsx; atribut data-action pada kontrol existing lintas fitur.
- Tema/layout:src/styles/actions.css, invoice-actions-v3.css, receivable-cards.css; deklarasi layer di index.css dan import di main.tsx.
- Nota:InvoiceList, InvoiceActionMenu, InvoiceDetailDialog, InvoicePrintDialog, ReceiptInternalPricing, invoiceActions dan InvoiceBuilder.
- Pembayaran:PaymentDialog, PaymentShortcut, PaymentsPage; readTransaction pada DemoProvider/demo-context, tetap melalui repository.
- Pesanan/Beranda:OrdersPage, TransactionDetail memakai detail bersama.
- Versi web:qa-web-version.json dan vite.config.ts. Konfigurasi/identity/versionCode native tidak dialokasikan ulang.
- Tes/bukti:scripts/action-system-audit.mjs, action-audit-inspect.mjs, action-v3-* dan regresi existing yang disesuaikan V3.
- Dokumentasi:ACTION_SYSTEM_V3_QA_0_1_9.md, UJI_NOTACOPY_QA_0_1_9.md, HASIL_NOTACOPY_QA_0_1_9.csv, PROGRESS/DECISIONS/TESTING/ROADMAP/UI_UX/DARK_THEME; panduan lama diberi penanda arsip.

## Keputusan teknis dan batas

1. Pakai layer CSS tindakan pusat untuk mengatasi override legacy; bukan rewrite tema atau CSS warna per halaman. Peran eksplisit didukung, label existing menjadi jembatan migrasi.
2. Gunakan reader repository khusus untuk validasi dialog; UI tidak membaca storage/SQL langsung. Validasi atomik di repository tetap penentu terakhir.
3. Pisahkan kanvas cetak dari Detail supaya fungsi cetak existing tetap mendapatkan ReceiptView/ReceiptDocument yang benar.
4. Nomor0.1.9 khusus tinjauan web; paket native tetap baseline. Hotfix startup1010 dipertahankan, bukan kembali ke1009 yang gagal perangkat.
5. Pemeriksaan jarak warna sRGB minimal25 adalah heuristik tambahan visibilitas, bukan pengganti WCAG; bukti kontras, border, compositing dan screenshot disertakan. Sentuhan48CSSpx dan viewport adapter bukan bukti48dp/perangkat nyata.

Tidak ada migrasi/schema, reset/uninstall, penghapusan data pengguna, perubahan harga historis, scheduler/credential/OAuth/scope/restore merge. Tidak menambah layanan bisnis, licensing, AI, sync atau thermal. Belum ada blocker implementasi yang terdeteksi pada cakupan otomatis; tinjauan visual pemilik produk dan QA perangkat tetap diperlukan.

## Tinjauan dan langkah berikutnya

1. Buka aplikasi http://localhost:5174 dan [galeri web](http://localhost:5174/artifacts/action-system-v3/review.html).
2. Ikuti U13, X01–X06 serta U10/U11 bagian web pada [panduan0.1.9](UJI_NOTACOPY_QA_0_1_9.md). Bandingkan mode terang/gelap dan screenshot sebelum/sesudah. Tidak perlu membuka data usaha terpasang.
3. Catat hasil pada CSV manual; **164 baris awal NOT VERIFIED**, bukan hasil otomatis.
4. Setelah pengguna menyetujui web, barulah siapkan EXE/APK/versionCode berikutnya, verifikasi identity/signing/update non-destruktif, lalu jalankan U01,U10/U11,U13–U15,U20,V05 dan S01–S08 pada perangkat. Waktu Android tidak presisi dan force stop tetap mengikuti batas platform.

Pratinjau memakai port5174 dan cache Vite terpisah. Server pengembangan5173 yang sudah berjalan masih mempunyai define label versi lama0.1.5, walaupun modul source yang diuji sudah terbaru; server lama tidak dihentikan. Label tersebut bukan identitas baseline native. DOM pratinjau5174 telah diperiksa menunjukkan **0.1.9 (Web QA)**; bukti preview-version.json. Screenshot sebelum merekam keadaan server lama pada awal audit, sedangkan screenshot sesudah diperbarui dari pratinjau0.1.9 dengan animasi dinonaktifkan hanya untuk pengambilan gambar yang stabil. Aplikasi tetap memakai animasi yang disetujui. Pembukaan galeri otomatis melalui koneksi browser lokal gagal karena pipe kendali tidak tersedia; URL aplikasi/galeri tetap dapat dibuka langsung.

Bukti lokal:artifacts/action-system-v3/review.html, before/after screenshot, after-runtime.json, control-states.json, workflows.json, documents.json, eligibility.json, native-integrity.json, summary.json dan log pemeriksaan. Galeri menghubungkan bukti; file build native tidak dibuat pada tahap ini.

## Revisi layanan dan harga - 30 Desember 2026
Layanan & harga kini memakai draft dengan Simpan perubahan/Batal bersama, menggantikan autosave informasi/tarif serta tombol simpan rentang terpisah. Keberhasilan, pembatalan dan kegagalan memberi feedback; pergi dengan draft perlu konfirmasi. Kartu/fokus layanan baru, dua rentang awal, validasi transaksi dan endpoint native existing dipertahankan.
Hasil aktual revisi ini:447Vitest/59file,typecheck,lint,frontend build PASS (warning chunk PDF existing);14alur browser/adapter PASS. Native terpasang setelah revisi NOT VERIFIED; tidak membuat EXE/APK atau push. Rincian, langkah uji dan batas cakupan:PANDUAN_SIMPAN_LAYANAN_DAN_HARGA.md. Bukti:artifacts/service-explicit-save/.
