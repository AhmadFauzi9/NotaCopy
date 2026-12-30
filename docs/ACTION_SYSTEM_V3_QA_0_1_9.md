> **Keputusan warna terbaru (30 Desember 2026):** atas permintaan pemilik produk, pewarnaan ulang V3 dibatalkan. Warna kembali mengikuti tema Antigravity sebelum V3. Pilihan tindakan, ikon, layout, target sentuh dan dialog pembayaran bersama tetap dipertahankan. Ketentuan palet `--act-*`, larangan transparan global dan hasil audit palet V3 di bawah merupakan riwayat, bukan syarat warna aktif. Lihat [pengembalian warna](PENGEMBALIAN_WARNA_QA_0_1_9.md).

# NotaCopy QA 0.1.9 — Action System & UX Consistency V3

Status: source dan tinjauan web. **Belum diterima pemilik produk, tidak membangun EXE/APK dan tidak push GitHub.**

Baseline: QA 0.1.8 serta seluruh revisi source terbaru. Android code1009 pernah gagal startup pada perangkat nyata; perbaikan R8 dan jalur data code1010 tetap dipertahankan. Native Background Scheduler sudah ada dan tidak dirancang ulang. Nomor 0.1.9 dipakai pada konfigurasi web `qa-web-version.json`; versi, identifier dan sertifikat paket native tidak diubah dalam tahap ini.

## Audit awal berdasarkan source dan browser

Dokumen yang dibaca: Master_Prompt, PROGRESS, LAPORAN_PERKEMBANGAN_QA_0_1_8, UJI_NOTACOPY_QA_0_1_8, RANCANGAN_NATIVE_BACKGROUND_SCHEDULER, UI_UX, DARK_THEME, PRODUCT_REQUIREMENTS dan WORKFLOW_V2_1_DESIGN. Pemisahan arsitektur juga diperiksa langsung pada App/route, DemoProvider, TransactionRepository, repository SQLite/mock, transactionPolicy, renderer receipt, adapter cetak/PDF, modal, Button dan modul tema. Nama ARCHITECTURE.md dan MASTER_CONTEXT.md tidak ditemukan pada lokasi yang diperiksa; tidak membuat asumsi dari dokumen yang tidak ada.

Inventaris source awal tersimpan sebagai `artifacts/action-system-v3/before-source-inventory.json`. Pemeriksaan awal mencakup 23 route/kategori pada lebar 320,399,768,1440 piksel dan kedua tema: **184 kombinasi layar, 4.954 kemunculan kontrol**, bukan 4.954 tombol unik. Snapshot computed-style awal dan screenshot disimpan, termasuk pengulangan navigasi antarhalaman. Hitungan awal transparansi/kontras adalah temuan penyaringan; audit akhir menggunakan pembacaan warna melalui canvas agar nilai CSS Color/OKLCH dan compositing parent dibaca benar.

| Temuan aktual | Akibat | Penanganan |
|---|---|---|
| Button outline gelap memakai nc-surface seperti kartu/modal; banyak raw button/link/summary transparan | Batas tindakan sulit dikenali | Token permukaan tindakan bersama dan lapisan CSS terpusat untuk kontrol lama |
| Detail Nota masih menampung Edit, Cetak, PDF, Bagikan dan tombol riwayat sebagai modal terpisah | Informasi tertutup kumpulan tindakan | Detail bersama berisi informasi, ringkasan sisa, Bayar dan disclosure riwayat baca saja |
| Aksi dokumen tersebar, Cetak diakses melalui Detail | Tanggung jawab halaman tidak jelas | Daftar Transaksi menampung tindakan dokumen, dengan kanvas cetak terpisah |
| Menu dan slot ikon kartu semula hanya cukup untuk titik tiga | Tombol teks dapat memanjang vertikal/menutupi nilai | Bar tindakan kontekstual; tabel desktop dan kartu mobile dipertahankan |
| Pintasan memakai initialMode pada seluruh PaymentsPage | Tanggung jawab formulir/re­kap bercampur | PaymentDialog bersama dipanggil empat akses; bukan empat form |
| State pembayaran saat membuka dialog belum dibaca ulang langsung dari repository | Tampilan dapat tertinggal perubahan di luar dialog | Reader repository dipakai saat membuka dan tepat sebelum simpan; perubahan sisa meminta tinjau ulang |
| Modal custom belum mengurung fokus keyboard | Tab bisa keluar ke halaman belakang | Pengelolaan fokus/Tab/Escape dan pemulihan fokus pada ModalBackdrop |
| Target ikon lama 28–44px | Lebih sulit disentuh di Android | Target kontrol minimal 48 CSS px pada layar kecil/pointer kasar; native dp masih perlu uji perangkat |
| Label Batal dan Batalkan nota belum menjadi peran berbeda | Tindakan tutup dan perubahan status tampak sama | Neutral untuk Batal/Tutup; destructive untuk Batalkan/Hapus |
| Beberapa panduan masih menyebut pembayaran satu pintu dan dokumen dari Detail | Langkah uji tidak sesuai UI V3 | Panduan aktif QA0.1.9 dan penanda arsip pada panduan terdahulu |

## Komponen dan proses bersama

`Button` tetap komponen existing, disempurnakan dengan `intent` dan `emphasis`; bukan keluarga tombol baru per halaman. `action-intent.ts` menjadi jembatan label existing, sementara aksi penting memberi peran eksplisit. Raw button existing diberi `data-action` tanpa mengubah handler. Item ActionMenu memakai kontrak peran yang sama. Link navigasi, summary/disclosure, pilihan, silang, titik tiga dan panah mendapat permukaan solid melalui kontrak bersama.

Komponen baru khusus tanggung jawab: `PaymentDialog`, `InvoiceDetailDialog`, `InvoicePrintDialog`. `PaymentShortcut` membuka PaymentDialog melalui portal. `PaymentsPage` memakai PaymentDialog yang sama untuk tagihan/rekap. Semua penyimpanan tetap `DemoProvider.addPayment → repository.addPayment`, dengan validasi finansial existing, ID permintaan tetap selama satu dialog dan lock submit. Reader `readTransaction` hanya memanggil repository.list; tidak melakukan SQL langsung di UI atau menulis data. Hasil pembayaran memperbarui context halaman asal. Bila sisa berubah saat dialog terbuka, simpan ditunda dan nominal terkini diperlihatkan; operator meninjau lagi. Repository tetap menjadi penjaga terakhir jika ada perubahan di antara pembacaan dan commit.

Koreksi pembayaran tetap di Pembayaran & Piutang. Membuka detail tidak memberi tombol koreksi. Pembatalan historis tetap mempertahankan alasan, waktu, audit trail dan hitungan pembayaran aktif.

## Pemetaan halaman

| Halaman | Tanggung jawab/tindakan relevan |
|---|---|
| Beranda | Ringkasan, navigasi dan detail informasi nota |
| Kalkulator | Hitung, reset, pilih layanan dan lanjutkan hasil ke nota |
| Buat Nota | Item, pelanggan, pembayaran pertama dan simpan; alur draft existing |
| Edit nota final | Ubah isi, tinjau, Simpan perubahan dan kembali; tanpa cetak/PDF/bagikan/riwayat/pembayaran tambahan |
| Smart Input | Jalur input existing; tombol proses/undo/konfirmasi mengikuti peran, tanpa menambah AI/voice |
| Daftar Transaksi | Pusat pengelolaan nota/dokumen, Detail, Bayar atau Cetak sesuai status, Lainnya |
| Detail Nota | Identitas, item, diskon, total, dibayar/sisa/status; Bayar dekat sisa; riwayat baca saja |
| Pesanan | Ubah pengerjaan, pin existing, Detail dan Bayar; tanpa kumpulan dokumen |
| Pembayaran & Piutang | Rekap/tagihan, pembayaran, riwayat dan koreksi terpusat |
| Tempat Sampah | Detail arsip, pulihkan, purge hanya draft eligible |
| Laporan | Metrik, filter periode, ekspor existing; definisi tanggal/rasio dipertahankan |
| Profil usaha | Identitas, logo dan kategori termasuk Lainnya existing |
| Layanan & harga / Ukuran kertas | Katalog/tarif/rentang/simulasi existing; harga historis tidak dihitung ulang |
| Desain nota / Printer | Konfigurasi dan preview/test existing, tanpa thermal langsung |
| Cadangan data / Jadwal | Kartu dan tindakan backup existing; hanya konsistensi tombol, bukan perubahan engine/jadwal |
| Lisensi / Tentang | Informasi/kemampuan existing; tidak menambah licensing |

## Pemetaan status nota

| Status/kondisi | Tindakan langsung di daftar | Menu lainnya |
|---|---|---|
| Final belum bayar | Detail, Bayar, Lainnya | Edit, Cetak ulang, PDF, Bagikan pada Android yang didukung, sematkan, duplikat, batal/sampah bila diizinkan |
| DP/sebagian | Detail, Lunasi, Lainnya | Edit bersyarat, Cetak ulang, PDF, Bagikan, sematkan, duplikat; batal/sampah tidak ditawarkan bila ada pembayaran aktif |
| Lunas | Detail, Cetak, Lainnya | PDF, Bagikan, sematkan, duplikat; Cetak tidak digandakan; Edit/Bayar tidak tersedia |
| Draft | Detail, Lainnya | Lanjutkan draft, Cetak draft, PDF/Bagikan existing, sematkan, duplikat, buang sesuai aturan |
| Dibatalkan | Detail arsip, Lainnya | Dokumen/duplikat/sematkan dan sampah sesuai aturan; tanpa Bayar/Edit/Batalkan lagi |
| Sampah | Detail arsip, Lainnya | Pulihkan; Hapus permanen hanya draft tanpa riwayat pembayaran sesuai validasi existing |

Nota lunas tetap tersedia di filter/riwayat. Status pengerjaan independen; pembayaran tidak mengubah status pesanan. Edit DP mempertahankan pembayaran dan tidak boleh menurunkan total di bawah pembayaran aktif. Pesan error edit pembayaran diperjelas agar tidak lagi menyebut akses satu menu.

## Design token dan ikon

Kontrak: `src/styles/actions.css`, layer `nc-actions` dideklarasikan lebih dahulu sehingga aturan `!important` pusat menang atas override warna legacy. Tidak ada CSS warna fungsi yang disalin per halaman. `invoice-actions-v3.css` hanya tata letak detail/form/bar tindakan. Kanvas, kartu, typography dan struktur Antigravity lain dipertahankan kecuali kontrol yang wajib menyesuaikan V3. Renderer cetak dikecualikan dari aturan tindakan dan aturan hanya berlaku pada layar.

| Intent | Permukaan terang / teks | Permukaan gelap / teks | Ikon |
|---|---|---|---|
| payment sekunder | #BBF7D0 / #14532D | #14532D / #DCFCE7 | Wallet |
| save sekunder | #C7D2FE / #1E3A8A | #312E81 / #E0E7FF | Save |
| document | #BFDBFE / #1E3A8A | #1E3A8A / #DBEAFE | Printer atau Download |
| edit | #FDE68A / #78350F | #78350F / #FEF3C7 | Pencil |
| neutral/information | #CBD5E1 / #1E293B | #475569 / #F8FAFC | X, FileText atau ikon konteks |
| history | #DDD6FE / #4C1D95 | #4C1D95 / #EDE9FE | History |
| share | #99F6E4 / #134E4A | #134E4A / #CCFBF1 | Share2 |
| destructive | #FECACA / #7F1D1D | #7F1D1D / #FEE2E2 | Trash2; pembatalan nota tetap jelas labelnya |
| disabled/loading | #D5DBE4 / #475569 | #3E4C60 / #D5DEEA | Label status, disabled/aria-busy, border putus-putus |

Penekanan utama: save biru #2563EB/putih atau payment hijau #15803D/putih. Tindakan lain berpermukaan lebih lembut. `emphasis="primary"` dipakai maksimal satu dalam kelompok; secondary digunakan bila tindakan bukan tujuan utama kelompok. Warna bukan satu-satunya tanda: ikon, label, posisi, border dan status aksesibel tetap dipakai.

Token border per peran memperjelas indikator minimal 3:1 bila kontras luminansi permukaan tidak mencapai 3:1. Target teks normal 4,5:1; fokus outline3px + offset3px. Hover brightness .94, pressed .86 dihitung kembali pada audit state. Disabled tetap opaque, tanpa menurunkan opacity seluruh tombol. Radius dasar8px mengikuti bentuk kontrol khusus; compact desktop40px, mobile/pointer kasar minimal48px. Pengecualian backdrops bukan tindakan bisnis; overlay diberi latar solid gelap untuk menutup menu tanpa memicu tindakan.

## Bukti, batas, dan tinjauan

Inventaris akhir, screenshot sebelum/sesudah, computed/composited background, kontras, state, workflow dan log tes ada di `artifacts/action-system-v3/`. Halaman galeri lokal dibuat di folder yang sama sebagai `review.html`. Hasil akhir terukur dicatat di `LAPORAN_PERKEMBANGAN_QA_0_1_9.md` dan `TESTING.md`, bukan mengandalkan angka baseline.

Kontras terukur tidak menggantikan tinjauan mata atau uji aksesibilitas pada WebView nyata. Dimensi CSS48px adalah bukti browser, bukan hasil sentuh Android perangkat. Dialog file/cetak/izin Google milik OS tidak dapat distyling oleh CSS aplikasi. Pengujian Google nyata, printer fisik dan scheduler OS setelah update belum dibuktikan ulang pada versi ini. CSV perangkat tetap NOT VERIFIED. Bukti native lama tetap historis dan tidak disalin sebagai PASS QA0.1.9.

Tidak ada migrasi/reset/penghapusan data, perubahan native scheduler/OAuth/lock/backup/restore, credential, scope, identity atau signing. Perbandingan hash source native terhadap snapshot awal audit disediakan. Build EXE/APK dan push GitHub menunggu instruksi pengguna.
