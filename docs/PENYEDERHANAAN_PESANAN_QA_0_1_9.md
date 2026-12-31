# Penyederhanaan Pesanan — QA 0.1.9 Web

30 Desember 2026. Implementasi mengikuti opsi1 yang disetujui: penyederhanaan Pesanan dilanjutkan, pemisahan pembatalan pengerjaan ditunda. Baseline memakai source lokal dan16screenshot pada audit [sebelumnya](AUDIT_PENYEDERHANAAN_PESANAN_QA_0_1_9.md), bukan desain baru. Tidak menaikkan versi.

Tinjauan: http://localhost:5174/pesanan. Galeri: http://localhost:5174/artifacts/orders-simplification/review.html.

## Revisi tindakan kartu — 31 Desember 2026

Mengikuti instruksi terbaru: kartu HP/tablet tidak lagi menampilkan tombol Detail. Ketukan kartu atau Enter/Spasi membuka dialog detail existing. Bayar berada di sebelah kiri titik tiga, keduanya di kanan atas panel ringkasan hitam pada mode gelap. Sematan/lepas sematan dan Tandai selesai/Tandai diambil dipindahkan ke menu titik tiga. Tidak ada tombol pin atau kemajuan terpisah. Tabel desktop mempertahankan Detail; tindakan sematan/kemajuan juga melalui menu.

Perubahan produk revisi ini hanya pada `OrdersPage.tsx` dan `orders-layout.css`. Tidak mengubah aturan pembayaran, pembatalan, Piutang atau scheduler. Checkpoint sebelum revisi ada pada `artifacts/orders-card-actions/OrdersPage.before.tsx` dan `orders-layout.before.css`. Screenshot terbaru: `artifacts/orders-card-actions/page-{light|dark}-{320|399|768|1440}.png` dan `card-*.png`. Bagian historis di bawah yang menyebut tombol Detail/pin/kemajuan langsung pada kartu digantikan oleh keputusan revisi ini.

Hasil aktual revisi: typecheck dan lint PASS; 486 Vitest pada 63 file PASS. Delapan kombinasi browser PASS untuk posisi Bayar/menu, detail ketukan/keyboard, sematan dan kemajuan melalui menu, pembayaran bersama serta tidak ada overflow horizontal. Ini pengujian browser, bukan PASS perangkat Android nyata. Tidak menjalankan build frontend, EXE atau APK pada revisi ini.

Regresi alur lengkap dijalankan ulang setelah penyesuaian selector ke menu: **13 kasus browser/navigasi PASS**, termasuk pembayaran sebagian/penuh/klik ganda, koreksi status, pembatalan nota, sematan dan antrean. Hasil aktual: `artifacts/orders-simplification/flow-results.json`.

## Hasil implementasi awal (sebelum revisi tindakan kartu)

- Lima tab: **Semua, Proses, Selesai, Diambil, Batal**. Proses menjadi awal; judul menjadi **Pesanan**. Bentuk/warna/font/ikon/radius tab existing dipertahankan, kolom HP menjadi lima.
- Nilai tersimpan **Menunggu** dan **Dalam proses** memakai satu pemetaan operasional ke **Dalam proses**. Keduanya masuk Proses tanpa menulis ulang record atau riwayat. Tab Batal tetap menampilkan nota Dibatalkan existing.
- Dropdown status pada tabel/kartu dihapus. **Tandai selesai** untuk pekerjaan belum selesai dan **Tandai diambil** untuk Selesai. Tidak ada tindakan kemajuan normal untuk Diambil/Batal. Desktop memakai area status existing; HP memakai area tindakan bawah tempat dropdown sebelumnya.
- **Ubah status manual** tersedia melalui menu lainnya untuk nota nonbatal. Dialog memakai komponen existing. Alasan/konfirmasi pembatalan tetap melalui **Batalkan nota** dan CancelTransactionDialog existing, hanya saat eligible. Tidak ada Cetak/PDF/Duplikat/Edit Nota pada menu Pesanan.
- Detail membuka InvoiceDetailDialog existing. Tombol Detail dan Bayar ditampilkan langsung padaHP/tablet sebagaimana persetujuan terbaru; kartu tidak didesain ulang. Sematan tetap satu ikon pada posisi existing.
- PaymentShortcut bersama menerima label opsional yang hanya dipakai Pesanan: **Bayar**, ikon dompet, token hijau existing. Pilihan sebagian/lunasi di PaymentDialog tetap. Halaman lain tetap memakai perilaku label/style sebelumnya.
- Filter menjadi satu pencarian **Cari nama atau nomor nota...**. Status bayar, rentang tanggal, urutan manual dan pembuka filter di Pesanan dihapus beserta state filternya. Tidak ada filter tersembunyi dari URL/state yang menutupi data; alias lama dipetakan ke tab yang relevan.
- Proses otomatis: pin dahulu; deadline paling awal (termasuk lewat tenggat); tanpa deadline memakai tanggal antrean tertua; ID sebagai pembeda akhir. Semua mendahulukan sematan/pekerjaan belum selesai lalu riwayat. Tab riwayat memakai sematan dan tanggal terbaru seperti sebelumnya, dengan ID untuk stabilitas.
- Pesanan baru yang dikerjakan nanti disimpan **Dalam proses**. Default transaksi langsung tetap **Selesai**; pilihan sudah diserahkan tetap **Sudah diambil**. Draft/session lama Menunggu dinormalisasi hanya saat penyimpanan nota baru/draft, bukan migrasi massal. Edit nota final tidak menyeragamkan status tersimpan secara diam-diam.

## Pemetaan dan kompatibilitas

| Nilai tersimpan | Operasional Pesanan | Tab | Tindakan berikutnya |
|---|---|---|---|
| Menunggu (legacy) | Dalam proses | Proses | Tandai selesai |
| Dalam proses | Dalam proses | Proses | Tandai selesai |
| Selesai | Selesai | Selesai | Tandai diambil |
| Sudah diambil | Sudah diambil; label tab/manual Diambil | Diambil | Tidak ada |
| Dibatalkan | Dibatalkan | Batal | Tidak ada |

URL/state lama Aktif, Menunggu, Tunggu dan Proses diarahkan ke Proses. Alias Semua/Diambil/Batal tetap dikenali. Pencarian berlaku pada setiap tab dan dipertahankan saat beralih tab. Tidak membuat menu/sidebar/route baru.

`orderStatus.ts` memusatkan interpretasi status tanpa dependensi UI/storage. Ringkasan aktif memakai helper yang sama; hasil hitungan tetap sama karena sebelumnya juga menjumlahkan Menunggu dan Dalam proses. Tidak mengganti StatusBadge global atau label riwayat/detail/halaman lain. Tidak ada perubahan schema/model transaksi; nilai Menunggu tetap sah untuk database dan backup lama. Rust restore/merge dan JSON legacy tetap diuji, tanpa menulis ulang file pengguna.

## Pembayaran, pembatalan dan audit

Perubahan status memuat transaksi aktual terlebih dahulu, memakai lock untuk mencegah aktivasi ganda, dan menyimpan lewat `save`/policy existing. Tindakan berikutnya menolak status yang telah berubah di belakang layar. Riwayat menyimpan status asal sebenarnya, termasuk Menunggu; pemetaan tampilan saja tidak menambahkan event. Status maju/manual tidak menulis pembayaran. Pembayaran tidak mengubah status pengerjaan; Diambil yang masih berutang tetap dapat dibayar.

Pembatalan **tetap pembatalan nota**, bukan pembatalan pengerjaan independen. Wajib alasan; pembayaran aktif menolak pembatalan; nota batal baca saja dan keluar dari cakupan finansial sesuai existing. CancelTransactionDialog, transactionPolicy dan policy native tidak diubah.

**Ditunda:** pemisahan pembatalan pengerjaan dari pembatalan finansial. Tidak menambah status, schema atau pengecualian pembayaran untuk menyimulasikannya. Ini bukan fitur yang dinyatakan selesai.

## Desain dan Piutang tetap

Baseline: `artifacts/orders-simplification/before/` berisi16halaman Pesanan/Piutang serta8crop kartu. Sesudah: `after/` berisi40screenshot lima tab Pesanan × empat lebar × dua tema,8crop kartu, serta8screenshot Piutang pembanding.

Regresi membandingkan computed style header/sidebar/bottom-nav secara penuh. Font, warna, background, border, radius, padding dan gap kartu/identitas/panel total dibandingkan dengan baseline. Posisi informasi dalam kartu tetap; perubahan tinggi karena tombol Detail/Bayar/kemajuan yang disetujui dibolehkan. Semua kontrol baru diperiksa dapat dijangkau, pusat tombol tidak tertutup elemen lain, dan halaman tidak overflow.

Piutang: file PaymentsPage, receivable-cards.css, InvoiceList dan PaymentGroupDialog sama dengan hash awal. Shared PaymentShortcut/ActionMenu hanya mendapat parameter opsional dengan default mempertahankan perilaku sebelumnya. Screenshot pembanding Piutang tidak menunjukkan perubahan isi/geometri: empat kombinasi identik piksel; empat lainnya berbeda hanya pada raster bayangan, maksimal1/255 nilai kanal dan kurang1%pixel. Selisih ini dicatat dalam visual-results.json, **tidak diklaim seluruh PNG identik byte**. Source native tidak berubah.

## File produk terdampak tahap ini

| File | Keperluan |
|---|---|
| src/domain/orderStatus.ts (baru) | Pemetaan legacy dan status pesanan baru |
| src/domain/orderWorkflow.ts (baru) | Navigasi, seleksi/urutan dan perubahan status tervalidasi |
| src/domain/orderWorkflow.test.ts (baru) |20tes regresi domain |
| src/domain/calculations.ts | Helper penghitungan pekerjaan aktif, hasil tetap |
| src/features/orders/OrdersPage.tsx | Lima tab, pencarian, kemajuan, manual/menu dan label bayar |
| src/features/orders/OrderStatusDialog.tsx (baru) | Dialog koreksi status dengan komponen existing |
| src/features/payments/PaymentShortcut.tsx | Parameter label opsional, hanya Pesanan mengirim Bayar |
| src/components/ui/action-menu.tsx | Parameter class portal opsional untuk style menu Pesanan saja |
| src/features/invoice/InvoiceBuilder.tsx | Pesanan baru tertunda menjadi Dalam proses, langsung tetap Selesai |
| src/styles/orders-layout.css | Penyesuaian area kontrol/pencarian yang diizinkan, warna tombol memakai token |
| src/styles/orders-status-tabs.css | Lima kolom HP, tanpa redesign tab |

File source lain yang sudah dirty sebelum tahap ini tidak dikembalikan atau dimasukkan sebagai perubahan tahap Pesanan. Daftar perubahan terhadap hash awal: `changed-source.json`; file baru dicatat di atas. Scheduler, database, repository keuangan, nomor nota, OAuth dan signing tidak berubah.

Skrip bukti tahap ini: `orders-simplification-baseline.mjs`, `orders-simplification-capture.mjs`, `orders-simplification-fixture.tsx`, `orders-simplification-harness.html`, `orders-simplification-smoke.mjs`, `orders-new-note-smoke.mjs`, `orders-control-states.mjs`, `orders-simplification-gallery.mjs` dan pembaca piksel `screenshot-pixels.mjs`. Fixture pada `outside-dismiss-smoke.mjs` disesuaikan tanpa mengubah produknya. Dokumentasi terdampak: laporan ini, panduan web Pesanan baru, audit awal, UJI_NOTACOPY_QA_0_1_9.md dan PROGRESS.md. Artefak screenshot/log tidak dipush.

## Hasil pengujian aktual

| Pemeriksaan | Hasil |
|---|---|
| Typecheck | PASS |
| Lint | PASS tanpa warning setelah impor skrip dirapikan |
| Seluruh Vitest | **486 PASS /63file**, termasuk20tes baru legacy/nav/sort/progress/audit/cancellation/restore/independensi |
| Rust library host Windows, offline, serial | **74 PASS /1ignored** Credential Manager terisolasi |
| Rust awal berjalan bersamaan |73PASS,1timeout S03upload20detik,1ignored. Tidak mengubah scheduler; ulang suite dengan test-threads=1 lulus seluruhnya36.60detik. |
| Browser alur Pesanan | **8 kombinasi**320/399/768/1440 terang/gelap: mapping tanpa tulis, status maju/manual, tidak ada pembayaran palsu, sebagian/lunas, double-click, pembatalan dengan alasan/penolakan DP, sematan, detail dan semua tab |
| Navigasi lama browser | **5 alias PASS**, ditambah unit test state/query |
| Checkout Buat Nota aktual | **4 PASS**399/1440: transaksi langsung Selesai, tertunda Dalam proses; keduanya tanpa pembayaran tambahan |
| Regresi visual | **8 kombinasi PASS**, lima tab tiap kombinasi; computed style baseline, hit target, kontrol bawah dapat digulir, Piutang dibandingkan |
| Modal existing | **52 PASS browser** luar-modal/nested/Back/saving. Fixture diperbarui menjadi pelanggan dua nota agar modal tagihan benar-benar terbuka; bukan perubahan produk Piutang. |
| State tombol/dialog Pesanan | **4 kombinasi PASS**399/1440 terang/gelap: background opaque, kontras normal>=4.5:1, tinggi sentuhHP>=48px, hover/pressed/focus terlihat, gagal simpan tidak mengubah status/riwayat/pembayaran, loading/disabled dan penutupan luar/Escape ditolak selama simpan. |
| Frontend build teknis | PASS, warning chunk PDF besar existing; dilakukan sebelum instruksi lanjutan jangan build. Tidak ada build tambahan setelah instruksi itu. |
| EXE/APK, install/reset, push | **Tidak dilakukan** |
| Perangkat Windows/Android nyata revisi ini | **NOT VERIFIED** |

`integrity.json` juga memverifikasi31fileRustnative sama dengan hash awal dan enam file penjaga Piutang/StatusBadge/AppShell tidak berubah. `git diff -- src-tauri` kosong. Tidak ada perubahan sourceAndroid/Windows scheduler pada tahap ini.

Percobaan uji awal juga menemukan selector route dibaca sebelum transisi selesai dan pembanding PNG yang sensitif raster; pengujian diperbaiki dengan menunggu render aktual dan mencatat delta piksel, tanpa force click atau mengabaikan perubahan layout. Semua hasil akhir dicatat terpisah dari percobaan gagal.

## Batas yang belum selesai

1. Pembatalan pengerjaan independen sengaja ditunda sesuai keputusan opsi1.
2. Integrasi input sentuh/keyboard Android, SQLite aplikasi terpasang, printer/Google dan eksekusi scheduler OS memerlukan paket yang nanti disetujui. Hasil browser/host tidak menggantikannya.
3. Riwayat dan label status di luar Pesanan tetap memakai data/komponen existing agar Piutang dan halaman final lain tidak berubah. Tidak ada penyeragaman visual global.

Panduan tinjauan: [UJI_WEB_PENYEDERHANAAN_PESANAN_QA_0_1_9.md](UJI_WEB_PENYEDERHANAAN_PESANAN_QA_0_1_9.md). S01–S08 tetap menjadi referensi QA native, tidak dihapus atau diberi PASS perangkat baru. Tunggu persetujuan web sebelum paket distribusi.

## Koreksi layout setelah penolakan pengguna

Padding66px dan penempatan actions di grid pada revisi sebelumnya menyebabkan perubahan layout yang tidak diminta. Keduanya dikoreksi: panel ringkasan kembali memakai padding baseline38px 12px 12px dan lebar152px, actions berada absolute tanpa memengaruhi grid informasi. Tidak mengubah font, palet, radius, spacing kartu, Piutang atau fungsi bisnis. PASS8perbandingan baseline computedstyle,8kasus aksi kartu,typecheck,lint. Bukti: artifacts/orders-card-layout-correction/results.json dan screenshot light/dark pada4ukuran. Tidak build. Klaim revisi sebelumnya tentang tidak berubahnya layout harus dibaca bersama koreksi ini.
