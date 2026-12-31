# Penggabungan Belum Lunas dan Piutang — QA 0.1.9

> Revisi visual terbaru: [Penyelarasan ulang Piutang](PERBAIKAN_LAYOUT_PIUTANG_QA_0_1_9.md). Palet action-surfaces di bawah merupakan hasil historis yang telah diganti kembali ke tema existing atas koreksi pemilik produk.

Tanggal: 30 Desember 2026. Tahap: source dan tinjauan web. Baseline Git terakhir af66bbe ditambah revisi kartu piutang dan dokumen lokal yang sudah ada sebelum pekerjaan ini. **Tidak build EXE/APK, tidak install/reset data dan tidak push.**

Tinjauan: http://localhost:5174/transaksi?tab=piutang

Galeri: http://localhost:5174/artifacts/piutang-unified/review.html

## Audit source sebelum perubahan

| Temuan aktual | Keputusan implementasi |
|---|---|
| TransactionWorkspace mempunyai enam tab; Belum lunas memakai InvoiceList, Pembayaran & piutang memakai PaymentsPage | Menjadi lima tab: Semua, Piutang, Lunas, Draft, Sampah. Piutang memakai ikon Wallet. |
| PaymentsPage mengelompokkan lewat groupPaymentTransactions dan receivableIdentity | Pakai mekanisme itu; ID pelanggan berbeda tetap terpisah walaupun namanya sama. Nota tanpa identitas master tetap memakai fallback per nota existing. |
| Sisa dihitung debt, pembayaran aktif lewat paid; isFinancialTransaction mengecualikan draft, Sampah, status Dibatalkan | Pertahankan fungsi/aturan existing. Tidak mengubah laporan, policy, SQLite atau engine backup. |
| Status Dibatalkan belum memiliki field terpisah untuk pembatalan nota dan pembatalan pengerjaan saja | Batas ini dilaporkan sebelum perubahan; tidak membuat pemisahan/sistem utang baru. Source tetap memperlakukan Dibatalkan sebagai nonfinansial sesuai existing. Jika pemilik produk menghendaki pembatalan pengerjaan tetap menagih, perlu keputusan dan desain terpisah. |
| InvoiceList sudah memuat tabel desktop/kartu HP serta semua aksi dokumen | Tambah mode embedded dan suppliedTransactions, bukan membuat kartu transaksi baru. |
| Pencarian pelanggan sebelumnya memilih grup yang menyimpan seluruh riwayat; pencarian nota sebelumnya terpisah | Satu fungsi seleksi bersama sebelum pengelompokan: nama master/snapshot atau nomor nota, view aktif/riwayat, status pengerjaan, tanggal dan urutan. |
| Lihat tagihan/bayar/history/koreksi sudah memakai PaymentGroupDialog dan PaymentDialog | Gunakan kembali semuanya. Multi-nota wajib memilih nota; tidak ada alokasi atau pembayaran gabungan. |
| Tema yang disetujui sebelumnya mengembalikan warna Antigravity dan mengizinkan beberapa kontrol transparan | Instruksi terbaru meminta permukaan solid dan warna fungsi. Terapkan opt-in melalui token/komponen bersama pada area kerja Piutang dan portal dialog/menu/pilihannya. Jangan mewarnai ulang halaman lain. |
| Screenshot Bima ganda bukan bukti bug | Tidak mengubah rendering/pengelompokan berdasarkan screenshot gulir. Pemeriksaan DOM memakai data beridentitas. |

## Perubahan perilaku dan cakupan data

1. Tab Piutang awalnya berbasis **Pelanggan**, view **Belum lunas**. Susunan halaman: judul/deskripsi → tab → ringkasan → satu pencarian/filter → pilihan pengelompokan → daftar.
2. Pelanggan dan Nota memakai `selectReceivableTransactions` yang sama. Pergantian pengelompokan mempertahankan pencarian, filter dan ringkasan, tanpa menulis transaksi. URL menyimpan `group=pelanggan` atau `group=nota`.
3. Daftar default hanya nota finansial bersisa positif. Draft/Sampah/lunas/batal tidak termasuk. View **Semua nota dan riwayat** tetap menampilkan lunas/batal untuk akses riwayat yang diizinkan, tanpa menghitungnya sebagai piutang aktif.
4. Total/Dibayar/Sisa pada grup memakai cakupan **nota sesuai pencarian dan filter**, ditulis pada keterangan. Dalam default aktif, nota lunas lain pelanggan tidak ikut memperbesar Total/Dibayar grup. Pada riwayat, nilai finansial mengecualikan nota batal. Sisa paling menonjol.
5. Ringkasan atas mempertahankan definisi existing: Total piutang dan jumlah belum lunas dari seluruh grup; Pembayaran diterima dan jumlah lunas dari seluruh transaksi finansial. Ringkasan tidak menyusut karena pencarian atau pengelompokan; keterangan menyebut cakupan daftar secara terpisah. Total piutang/jumlah belum lunas lebih menonjol daripada dua informasi pendukung.
6. Kelompok satu nota eligible dapat menampilkan Bayar langsung; multi-nota melalui Lihat tagihan/menu Catat pembayaran untuk memilih nota. Setelah bayar, konteks/provider memperbarui ringkasan, daftar dan kelompok. Lunas hilang dari view aktif tetapi tetap ada di riwayat.
7. Pada Nota, Detail/Bayar atau Lunasi/Lainnya tersedia langsung, termasuk HP, mengikuti persetujuan terbaru untuk tampilan Piutang. Kartu Semua/Pesanan yang sebelumnya diringkas tetap memakai susunan sebelumnya. Shortcut mobile yang sudah tampil langsung tidak diduplikasi di menu.
8. Dokumen/edit/duplikat/arsip tetap pada InvoiceList/InvoiceActionMenu sesuai policy. Menu **Riwayat dan koreksi pembayaran** di daftar Nota membuka pengelolaan terpusat di Piutang. Detail Nota tetap baca saja dengan pengecualian Bayar; tidak ditambah tindakan dokumen/koreksi.
9. Tanggal identik pada kartu InvoiceList tidak diulang di samping nomor; tanggal berlabel tetap muncul satu kali. Tanggal di detail, tanggal pembayaran atau waktu hapus tetap berbeda artinya dan dipertahankan.

## Kompatibilitas navigasi

| Masukan | Hasil |
|---|---|
| /transaksi | Semua |
| /transaksi?tab=piutang | Piutang / Pelanggan |
| /transaksi?tab=piutang&group=nota | Piutang / Nota |
| filter=unpaid, tab=Belum lunas, status=belum-lunas; state.filter/state.tab dengan alias yang sama | Piutang / Nota |
| /pembayaran | Redirect replace ke /transaksi?tab=piutang; location.state termasuk identitas nota tetap diteruskan |
| Lunas/Draft/Sampah | Tab dan policy existing, tetap tersedia |

Tidak membuat sidebar/menu/halaman baru. Navigasi tab mendukung fokus, panah kiri/kanan, Home/End. Pilihan Nota/Pelanggan dapat diakses keyboard.

## Komponen dan design token

`src/styles/action-surfaces.css` mendefinisikan token bersama `--action-{neutral,payment,save,document,edit,history,share,destructive}` dan pasangan `-ink`, serta disabled. Pembayaran hijau, simpan biru, dokumen biru lembut, edit amber, riwayat ungu, bagikan teal, destruktif merah, tindakan ringan abu kebiruan.

`ActionSurfacesProvider`/context membawa opt-in ke portal ActionMenu, ChoiceSelect dan ModalBackdrop. Halaman lain tanpa provider mempertahankan tampilannya. Layer nc-actions mengatasi override legacy; tidak ada kumpulan warna tombol khusus per halaman Piutang. Warna hover/pressed dijaga opaque dan tidak menaikkan luminansi biru hingga teks putih kehilangan kontras. Focus-visible memakai outline3px dengan offset. Disabled/loading mempunyai permukaan sendiri dan label/aria-busy.

Kanvas nota/receipt tidak diwarnai ulang. Warna bukan satu-satunya penanda: label, ikon, status, posisi dan fokus tetap dipertahankan.

## File terdampak

- Navigasi: `src/App.tsx`, `features/invoice/TransactionWorkspace.tsx`, `transactionNavigation.ts` dan tesnya.
- Seleksi/penyajian piutang: `features/payments/PaymentsPage.tsx`, `receivableView.ts` dan tesnya.
- Penggunaan ulang nota: `features/invoice/InvoiceList.tsx`, `InvoiceActionMenu.tsx`.
- Penyesuaian label tujuan koreksi: `features/invoice/InvoiceDetailDialog.tsx`, `InvoiceBuilder.tsx`.
- Komponen bersama: `components/ui/action-surfaces.tsx`, `action-surfaces-context.ts`, `action-menu.tsx`, `choice-select.tsx`, `modal-backdrop.tsx`.
- Tema/layout: `styles/action-surfaces.css`, `receivable-cards.css`, `transaction-status-tabs.css`, `src/main.tsx`.
- Regresi: `scripts/piutang-unified-*`, `piutang-surface-inspector.mjs`; selector uji modal existing di `outside-dismiss-smoke.mjs` dipersempit ke dialog karena kini ada Bayar langsung pada kartu satu nota.
- Dokumentasi: laporan ini, panduan web baru, PROGRESS, serta penanda pembaruan pada laporan/panduan QA0.1.9 dan daftar uji tersisa.

Tidak ada perubahan source native, database/schema, transactionPolicy, definisi laporan, scheduler, OAuth, signing, snapshot, restore merge atau penomoran.

## Bukti pengujian dan gambar

Sebelum: 16 screenshot tab lama Belum lunas/Piutang pada320/399/768/1440 terang/gelap. Sesudah: screenshot Pelanggan/Nota pada ukuran dan tema yang sama; galeri memberi label data demo aplikasi aktual versus fixture data campuran agar tidak disalahartikan sebagai data usaha.

| Pemeriksaan | Hasil aktual |
|---|---|
| Seluruh Vitest | **466 PASS /62 file**;15tes baru seleksi/cakupan/identitas/status/navigasi lama. |
| Typecheck/lint | **PASS**. |
| Frontend build | **PASS**, warning chunk PDF existing; bukan build EXE/APK. |
| Rust library offline host Windows | **74 PASS /1 ignored** Credential Manager. Termasuk scheduler/lock/snapshot/restore/akun/retry existing. Tidak membuktikan Google background nyata. |
| Integritas native | **68 hash source native cocok** sebelum/sesudah; git diff native tetap tidak ada. |
| Browser alur gabungan | **8 kombinasi**320/399/768/1440 terang/gelap: lima tab, identitas sama nama beda ID, grup multi-nota, pencarian nama/nomor, ringkasan konsisten, bayar sebagian/lunas, batal tanpa tulis, klik ganda satu commit, hilang dari aktif dan riwayat tetap. |
| Browser tambahan | **4 kombinasi**399/1440 terang/gelap untuk single-note, filter status/tanggal, invalid nominal, koreksi dengan alasan/audit, edit lunas terkunci, Detail baca saja dan keyboard; **4tautan kompatibilitas**. |
| Permukaan computed/composited | **8 kombinasi**;988sampel kontrol pada audit: alpha1, kontras teks minimum5.0156:1, jarak RGB dari latar efektif minimum28.4429. Jarak RGB merupakan pemeriksaan tambahan visibilitas, bukan pengganti WCAG. |
| State kontrol | **4 kombinasi**normal/hover/pressed/focus/disabled/loading; alpha1/kontras>=4.5/perbedaan permukaan diperiksa. |
| Modal existing | **52 PASS browser**, termasuk nested/outside/Back dan pengaman saving; penyesuaian selector tes tidak mengubah aksi produk. |
| Aksi kartu backup existing | **PASS adapter** batal/file terpilih/verifikasi gagal/busy/double-submit. Tidak menyentuh backup nyata. |
| Viewport/screenshot | Pemeriksaan kedua pengelompokan320/399/768/1440 terang/gelap, kontrol terakhir dapat digulir di atas bilah bawah dan tidak ada overflow halaman; tabel desktop boleh mempunyai scroll internal bila jendela sempit. |
| Perangkat Windows/Android terpasang | **NOT VERIFIED** untuk revisi ini. |

Percobaan awal harness gagal karena repo settings fixture dibuat ulang tiap render, selector button vs combobox, pembacaan DOM sebelum transisi route selesai, dan selector Bayar lama yang tidak lagi unik. Harness diperbaiki tanpa force click atau melonggarkan validasi bisnis. Audit kontras menemukan hover biru dan override legacy, diperbaiki pada token/layer kemudian diuji ulang. Tidak memakai kegagalan harness sebagai bukti bug pengelompokan pelanggan.

## Batas dan risiko yang masih ada

1. Pembatalan pengerjaan versus pembatalan finansial belum terpisah dalam model existing; tidak diubah tanpa keputusan bisnis.
2. Penerimaan runtime OS/SQLite/Google/printer tetap mengikuti daftar sisa uji perangkat, bukan hasil browser ini.
3. Riwayat mengikutsertakan nota batal untuk transparansi data; piutang aktif tetap mengecualikannya sesuai existing. Pembayaran aktif pada data lama yang tidak konsisten tidak diperbaiki otomatis.
4. Tautan lama yang ditemukan source dan alias yang disebutkan telah diuji; tidak mengklaim menangani format tautan eksternal yang tidak pernah diberikan.
5. Aturan permukaan terbaru dibatasi area kerja Piutang dan dialog yang dibukanya; tidak membatalkan persetujuan warna halaman lain. Ini bukan audit ulang seluruh kontrol aplikasi.
6. Pilihan pengelompokan bukan perubahan data. Pencarian nomor membatasi cakupan nilai grup sesuai nota yang cocok, ditulis pada keterangan; riwayat lewat menu tetap bisa membuka riwayat pelanggan utuh.

## Menjalankan ulang regresi

Dengan server QA web5174 aktif:

```powershell
pnpm.cmd run typecheck
pnpm.cmd run lint
pnpm.cmd test
pnpm.cmd run build
node scripts/piutang-unified-smoke.mjs
node scripts/piutang-unified-extra.mjs
node scripts/piutang-unified-surfaces.mjs
node scripts/piutang-unified-states.mjs
node scripts/piutang-unified-capture.mjs
```

Hasil JSON/screenshot tersimpan lokal di `artifacts/piutang-unified/`. Fixture memakai data QA dan repository mock yang menjalankan policy existing; bukan database usaha. Rincian tinjauan pemilik produk: [panduan web](UJI_WEB_PIUTANG_GABUNGAN_QA_0_1_9.md). Tes yang sudah PASS tidak menjadi kewajiban pengulangan manual; tinjauan visual ini untuk keputusan hasil desain sebelum build berikutnya.
