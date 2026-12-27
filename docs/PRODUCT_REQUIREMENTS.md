# Kebutuhan produk

## Phase 01.3 — Invoice Builder selesai untuk prototype

Halaman Buat Nota menyediakan pencarian nama/kode dan pilihan layanan favorit demo. Shortcut Alt+1–Alt+6 menambah layanan favorit; Ctrl+Enter menyimpan nota. Mode terperinci mengatur beberapa item, ukuran, halaman/rangkap/sisi atau lembar manual, override tarif satu sisi dan dua sisi yang terpisah (layanan satuan memakai satu tarif), serta diskon. Mode cepat juga dapat menetapkan override per sisi untuk layanan terpilih. Tarif otomatis tampil sebagai referensi dan setiap sisi dapat di-reset. Kedua mode memakai engine Phase 01.2 dan repository yang sama.

Nota mendukung pelanggan opsional, catatan, tenggat, diskon item/nota, pembayaran awal/DP, kembalian, sisa, simpan draft/nota dan preview. Tarif mock berbeda menurut layanan/ukuran A3, A4, A5, F4, Legal, Letter dan Custom. Snapshot tiap item menjaga tarif/ukuran/tier dari perubahan katalog.

Data disimpan in-memory. Status lama ini sudah berubah: draft dapat dibuka lagi, diedit dan difinalisasi; lihat workflow Phase 02. Master tarif/ukuran dan favorit tetap mock, tidak persisten; pengelolaan lengkap tetap Phase 01.6. Preview tidak mencetak atau membagikan secara native.

## Phase 01.2 — Calculation Engine selesai

Halaman Kalkulator menyediakan fotokopi (halaman/rangkap satu sisi atau bolak-balik, juga lembar manual), print hitam putih/warna, dan layanan satuan jilid/laminasi/scan/custom. Engine murni menangani all-units per item, master tier demo yang dapat diubah/nonaktif, override tarif satu sisi dan dua sisi yang independen, diskon, validasi dan snapshot tarif otomatis/aktual. Override hanya berlaku di item terkait dan tidak mengubah master.

Prototype menyediakan engine dan halaman Kalkulator; penyimpanan nota, draft dan model invoice berada di Phase 01.3. Tarif kalkulator/nota tetap data demo.

## Customer Research V1.1 — tambahan kebutuhan

Pembaruan ini melengkapi Master Prompt tanpa menghapus modul atau mengubah desain, stack dan progres sebelumnya. Tabel ini merekam kebutuhan awal V1.1 dan penempatan subfase yang direncanakan. Status pelaksanaan terbaru ada pada bagian Phase 02 di bawah dan ROADMAP.md.

| Kebutuhan | Cakupan dan hasil yang diharapkan | Subfase |
| --- | --- | --- |
| Quick Transaction | Alternatif mode terperinci dalam Buat Nota; tombol favorit, jumlah lembar langsung, pencarian nama/kode layanan, shortcut keyboard, pelanggan opsional, sedikit interaksi | 01.2–01.3 |
| Volume Pricing | Batas kuantitas dapat diatur, tarif otomatis, override manual, validasi rentang, snapshot historis; wajib persetujuan aturan sebelum implementasi | 01.1, 01.2, 01.5 |
| Order Reminder | Tenggat opsional, belum selesai/belum diambil, indikator terlambat, pin prioritas | 01.4 |
| Customer Receivables | Rekap pelanggan/sekolah/kantor/instansi; transaksi umum tetap boleh tanpa nama | 01.1, 01.5 |
| Transaction History | Riwayat perubahan transaksi, nominal, pembayaran, revisi dan pembatalan; berbeda dari daftar pembayaran | 01.1, 01.3–01.5 |

Kedua mode nota wajib memakai calculation engine dan model transaksi yang sama. Harga snapshot tidak dihitung ulang dengan tarif terbaru. Siapkan skenario mock: batas grosir, override, nota anonim, instansi, tenggat lewat, selesai belum diambil, revisi dan pembayaran dibatalkan.

Basic tetap sekali bayar Rp49.000 dengan backup lokal otomatis sebagai target fase 06. Pro menambah Google Drive pada fase 08; tanpa langganan wajib. Pada fase frontend seluruh filesystem/backup/Drive tetap simulasi berlabel, belum berfungsi nyata. Penambahan V1.1 tidak otomatis menetapkan pembagian fitur baru ke Basic/Pro.

Tidak termasuk: absensi, penggajian, stok, ERP atau akuntansi lengkap. Tidak ada SQLite, Tauri, backend atau API Drive pada pekerjaan ini.

Sumber lengkap: [Master Prompt](../Master_Prompt.md).

## Phase 03 — SQLite Windows

Runtime Tauri Windows memakai repository SQLite untuk transaksi/draft, item/snapshot harga, pembayaran, histori, katalog, pelanggan, profil usaha, preferensi, nomor nota, dan template. Browser tetap memakai mock repositories. Pelanggan memiliki UUID, dicari/dipilih/dibuat/diubah melalui Buat Nota dan dinonaktifkan tanpa menghapus histori. Rekap piutang memakai customer ID; nota anonim tetap diperbolehkan dan terpisah. Nama transaksi dan tarif dalam nota tetap snapshot.

Profil usaha, WhatsApp, logo, tampilan, preferensi printer, prefix nota, header/footer, margin, ukuran preview, dan visibilitas field template tersimpan di SQLite. Prefix serta sequence nomor final disimpan lokal. Nomor final dialokasikan dalam transaksi SQL yang sama dengan nota, unik dan tidak digunakan ulang setelah pembatalan; draft mendapat nomor final saat difinalisasi. Migration v1/v2 aktif dan tidak drop/recreate database.

Runtime native sudah diuji melalui klik UI WebView2 dengan database test terpisah, mencakup customer, profil, harga A4, override per sisi, draft/final, pembayaran, piutang, template/logo, nomor nota, dashboard/laporan dan close/reopen. Rollback serta sequence diuji pada test SQLx terpisah. Android tetap Phase 07; printer/PDF produksi, backup produksi, installer, Drive, dan lisensi nyata belum menjadi bagian Phase 03.

NotaCopy membantu UMKM fotokopi menghitung layanan, membuat/mencetak nota, mengelola pesanan dan pembayaran. Bukan ERP atau akuntansi lengkap. Basic Rp49.000 sekali bayar; Pro terutama backup Drive, tanpa langganan wajib. Target offline-first Windows dan Android.

Modul yang disetujui: Dashboard, Buat Nota, kalkulator fotokopi otomatis/manual, kalkulator print, Daftar Transaksi, Pesanan Aktif, Pembayaran, Daftar Layanan, Template Nota, Laporan, Backup & Restore, Pengaturan dan Lisensi. Rincian fitur mengikuti Master Prompt.

Catatan baseline eksekusi pertama (riwayat): saat itu cakupan dibatasi pada fondasi dan Dashboard. Phase 01.0–01.10 selanjutnya membangun modul prototype seperti dijelaskan di atas. UI Indonesia, Rupiah, tanggal Indonesia, netral/biru, sidebar desktop dan bottom navigation mobile. Tidak ada backend/database/integrasi native. Empty state, 404 dan konfirmasi tersedia; validasi input bisnis mengikuti subfase formulir.


## Status frontend Phase 01.4–01.10

Transaksi dan draft, pesanan/pembayaran/piutang, katalog layanan tarif per ukuran, template nota, laporan, pengaturan, backup dan lisensi memiliki halaman prototype interaktif yang memakai shared transaction/catalog state bila relevan. Piutang memakai ID pelanggan, anonim tetap terpisah. Snapshot transaksi tidak terpengaruh perubahan katalog. Semua fasilitas filesystem, Drive, ekspor, lisensi dan printer native masih di luar prototype; backup/restore dan lisensi diberi label simulasi. Pembaruan status: filter laporan diterapkan dan pemeriksaan browser Phase 02 selesai; batas uji fisik tercatat di TESTING.md.
# Phase 02 — hasil validasi

Browser E2E memverifikasi alur A–I: katalog/ukuran dan tarif snapshot; transaksi cepat; nota terperinci multi-item; transaksi, draft, histori dan pembatalan; status/tenggat order; pembayaran dan piutang; filter laporan; pengaturan; simulasi backup, restore dan lisensi. Rincian skenario dan checklist untuk pemeriksaan usaha ada di `TESTING.md`.

Hasil ini menyatakan interaksi prototype bekerja dalam browser pengujian. Transaksi dan katalog browser tetap memakai mock/localStorage. Integrasi SQLite di runtime Tauri Windows kini tersedia pada Phase 03. Hasil ini tidak menyatakan printer native, backup nyata, notifikasi latar, aktivasi lisensi, atau Android fisik selesai.

## Goal 03 — Windows Native dan nota cetak

Tauri Windows membundel frontend production dan SQLite; workflow inti tidak memanggil backend/internet. Native file dialog digunakan untuk logo dan ekspor PDF. Satu ReceiptDocument dibentuk dari transaction item/payment snapshots dan template tersimpan, lalu digunakan oleh preview, cetak dan ekspor PDF, termasuk cetak ulang arsip. Template mendukung F4 210×330 mm, A4, A5, A6, Thermal 58/80 mm dan ukuran custom yang tersimpan.

PDF teks dibuat offline memakai pdfmake dan font lokal, disimpan dengan native save dialog, memeriksa konfirmasi overwrite, serta dapat dibuka kembali melalui Explorer. Cetak memakai Print UI Windows/WebView2 dan driver Windows. Kompatibilitas printer tiap driver, printer fisik, instalasi di komputer bersih, dan dialog native memerlukan checklist manual; hasil fisik belum diklaim.




## UX Simplification V1.2 — Buat Nota

Halaman Buat Nota menyatukan transaksi langsung dan terperinci. Kartu layanan mengikuti master/favorit; input cepat mendukung kuantitas, ukuran kertas dan sisi. Tombol **Hitung Halaman × Rangkap** membuka kalkulasi terperinci. Daftar item ringkas tetap dapat diedit/dihapus. Override satu sisi/dua sisi tersembunyi sampai pengguna menekan **Ubah Harga** dan tetap menggunakan engine/snapshot yang sama. Pencarian customer satu field bersifat opsional. Diskon, catatan, tenggat ada di bagian Opsional. Total, uang pas, pembayaran, kembalian/sisa dan tombol penyelesaian berada dalam summary desktop sticky; mobile memakai bar total dan Simpan Nota di atas bottom navigation. **Simpan & Cetak Nota** menyimpan lebih dulu dan hanya membuka print UI, tanpa laporan sukses cetak palsu.


## UX Simplification V1.3

Disetujui pengguna: enam navigasi utama, layanan langsung menjadi item, pembayaran terpisah, kalkulator ke nota, transaksi dengan tab pembayaran/piutang, pusat pengaturan kategori, opsi lanjutan tersembunyi, dan teks Indonesia sederhana. Fitur simulasi tetap dilabeli. Tidak mengubah aturan finansial, nomor final atomik, database, snapshot atau customer ID.

## Receipt Design Simplification V1.3

Nota pelanggan berisi identitas usaha, nomor/tanggal, pelanggan opsional, rincian layanan dan tarif aktual snapshot, subtotal/diskon/total, pembayaran/kembalian/sisa/status, catatan opsional serta footer. Detail tarif otomatis vs aktual, tier, override, metadata teknis, histori dan QA hanya tersedia pada detail internal transaksi, tidak di preview, cetak, atau PDF pelanggan.

Layout thermal berisi rincian vertikal dengan nominal kanan; kertas lebar memakai tabel hitam putih. Ukuran kertas nota tetap terpisah dari ukuran layanan. Margin/logo/header/footer mengikuti template. Kuantitas nol dan diskon/kembalian/sisa nol disembunyikan.

### Penyederhanaan visual antarmuka

Pengaturan memakai panel buka-tutup tunggal yang tampil tepat di bawah kategori terpilih. Status pembayaran dan pesanan memakai badge warna. Pilihan satu sisi atau bolak-balik memakai radio yang terlihat jelas. Istilah harga grosir memakai bahasa umum seperti tingkat harga atau harga grosir berdasarkan jumlah.


## UI/UX Optimization

Pengaturan menggunakan layout navigasi kategori dan panel konten, bukan grid accordion. Desktop menampilkan kategori di kiri dan isi di kanan. Tablet/mobile memakai daftar kategori dan detail dengan tombol kembali. Profil usaha hanya menampilkan identitas dan awalan nomor nota; printer, tampilan, versi, layanan, ukuran kertas, pelanggan, desain nota, cadangan, dan lisensi berada pada kategori masing-masing.

Layanan/harga menyediakan pencarian, filter aktif, editor yang cukup lebar, serta tabel harga grosir editable dengan batas awal dan akhir, tarif satu sisi/dasar, tarif dua sisi, dan tindakan. Di mobile, setiap tingkat harga menjadi kartu. Preview Desain Nota memakai renderer nota yang sama dengan preview transaksi, cetak, PDF, dan cetak ulang serta data contoh multi-item/pembayaran sebagian.

## Smart Input — goal rancangan terpisah

Smart Chat berbahasa Indonesia, Dynamic Form untuk informasi belum lengkap, dan Voice Note dengan STT offline opsional direncanakan dalam [SMART_INPUT.md](SMART_INPUT.md). Dukungan normalisasi angka/satuan/sinonim/singkatan/salah ketik, multi-layanan, rekap dinamis, koreksi/undo/batal dan konfirmasi final mengikuti engine, katalog, pembayaran dan repository NotaCopy yang ada. Manual/cepat tetap tersedia. Belum ada implementasi atau keputusan Basic/Pro; seluruh checklist lama tetap berlaku.
### Koreksi hasil QA Android: margin cetak ulang dan kontinuitas editor
Margin template harus diterapkan juga pada detail transaksi/cetak ulang; override CSS padding nol pada artikel nota dihapus. Preview layar boleh membatasi lebar modal, tetapi mode print mempertahankan dimensi dan padding mm. Editor native memulihkan sesi UI lewat SQLite setelah proses Android dibuat ulang; perubahan belum dikomit tetap membutuhkan tindakan simpan eksplisit. Navigasi meninggalkan perubahan meminta konfirmasi. Ini melengkapi kebutuhan lifecycle Phase 07, tanpa perubahan skema atau aturan finansial.
### Rancangan Hapus Transaksi terpisah (menunggu persetujuan)
Silang tetap membatalkan final. Tempat sampah akan memindahkan final yang memenuhi syarat ke soft delete, dapat dipulihkan atau dihapus permanen dengan konfirmasi tambahan. Basic/Pro sama, pembayaran aktif memblokir hapus, nomor tidak digunakan ulang, transaksi terhapus dikeluarkan dari ringkasan aktif. Schema/aturan purge dan restore belum disetujui; lihat [TRANSACTION_DELETE.md](TRANSACTION_DELETE.md). Belum ada implementasi penghapusan final.

### Perbaikan panel pengaturan
Browser demo menampilkan panel Cadangan data lengkap seperti desktop, dengan tombol/jadwal/retensi nonaktif dan keterangan demo; tidak menjalankan filesystem atau menampilkan sukses palsu. Lisensi memisahkan kartu paket, perbandingan fitur dan aktivasi simulasi. Kalkulator memakai Disclosure bersama dengan ruang terpisah untuk grosir, override independen, diskon dan pengaturan harga. Tidak mengubah engine/database.
### Status fitur transaksi terhapus dan menu ringkas

K01-K05 disetujui dan diimplementasikan: soft delete, Tempat Sampah, pemulihan dan purge untuk Basic/Pro. Pembayaran aktif memblokir hapus; ID/snapshot dan registry nomor dilindungi. Silang tetap untuk pembatalan. Native SQLite4 dan mock memakai kontrak lifecycle yang sama.

Kebab kanan atas kartu Android dan kolom aksi desktop mempertahankan detail, edit, cetak, pin, duplikasi, pembatalan dan penghapusan. Menu menyesuaikan draft/aktif/Dibatalkan/Tempat Sampah. Arsip terpisah ditunda sesuai keputusan pengguna.

## Goal SI - Smart Chat dan Dynamic Form
Smart Input menjadi alternatif manual/cepat untuk nota baru/draft. Katalog, engine, snapshot, grosir, tarif ukuran, override independen, diskon, pembayaran dan repository lama dipakai ulang. Chat menerima beberapa layanan, metadata, koreksi/hapus item, undo dan form klarifikasi; tidak melakukan commit dari pesan. Pelanggan anonim tetap tersedia. Entitlement disiapkan tanpa pembatasan lisensi nyata.

Percakapan maksimal40pesan/undo10perubahan hanya memori sesi, sedangkan item yang diterapkan dipulihkan oleh sesi editor lama. Recorder sementara maksimal60detik tersedia untuk pengujian mikrofon, bukan transkripsi. Smart Voice transkripsi serta benchmark Tiny/Base/kuantisasi ditunda pengguna; Goal SI penuh belum dapat dianggap selesai. Lihat SMART_INPUT_IMPLEMENTATION.md.
### Optimalisasi Smart Input dan audit data bersama
Lihat [SMART_INPUT_UX_AUDIT.md](SMART_INPUT_UX_AUDIT.md). Form hanya meminta parameter yang kurang; informasi dikenali dapat diubah dari ringkasan. Mobile memakai chat/composer/rekap lipat dan satu total; desktop chat dan rekap berdampingan. Semua item memakai katalog/engine/workspace/repository yang sama. Undo kosong dinonaktifkan, respons dipendekkan, kontrol Voice Note disembunyikan sampai transkripsi tersedia. Tidak mengubah aturan harga/schema; tidak mengunduh model. Hasil browser/native/keyboard/artifact dicatat aktual di TESTING.md/PROGRESS.md; Goal 05 tidak dimulai.
## Pembaruan workflow dan Smart Chat v2
Navigasi lima menu dengan Buat Nota utama di tengah, Pengaturan di header dan akses sekunder tetap. Alur utama item - pembayaran - Simpan & Cetak; DP hanya meminta nominal ketika dipilih. Keputusan status pekerjaan mengikuti BUSINESS_RULES.md: biasa Selesai, tertunda Menunggu, pengambilan eksplisit. Nama opsional dan seluruh aturan finansial tetap.

Riwayat Dynamic Form, koreksi menggunakan ID item stabil, guard konfirmasi ganda, konteks yang dibatasi nota aktif, klarifikasi referensi ambigu dan typo layanan deterministik menggunakan katalog aktual. Kalkulator menampilkan kuantitas - tarif aktual dan subtotal setiap sisi yang digunakan; handoff mempertahankan metode, ukuran, jumlah, rangkap, override dan diskon item. Tidak ada engine, katalog atau schema alternatif. Acceptance/bukti: WORKFLOW_V2.md.

## Tampilan riwayat pilihan Smart Input
Setelah Gunakan item, pilihan ditampilkan sebagai ringkasan chat yang langsung terlihat: ukuran, jumlah, sisi yang digunakan, tarif aktual dan subtotal. Tidak memerlukan membuka accordion. Halaman/rangkap dan harga satuan layanan biasa ditampilkan bila relevan. Edit Item/status tetap tersedia; pesan konfirmasi lama menggunakan data saat konfirmasi dan tidak ditulis ulang oleh perubahan berikutnya. Tidak mengubah aturan harga, snapshot finansial, repository atau schema.

## Pembayaran dan piutang - penyederhanaan tampilan
Satu Rekap piutang memuat pencarian dan kartu pelanggan/nota dengan kebab kanan atas. Menu menampung detail, pembayaran, riwayat dan pembatalan yang memenuhi syarat. Riwayat lengkap termasuk lunas/dibatalkan tetap dapat dicapai melalui Semua nota dan riwayat. Pemilihan nota/pembayaran diperlukan untuk kelompok multi-nota; tidak menambahkan pelunasan massal atau alokasi otomatis. Seluruh definisi pembayaran, piutang, customer ID, K01-K05 dan snapshot tetap.


## Workflow v2.1 - Conversation-first (27 Desember 2026)
Percakapan menanyakan satu slot yang kurang (layanan, ukuran, jumlah/halaman/rangkap, sisi, tarif). Jawaban teks dan quick reply memakai followUp yang sama. Input lengkap langsung masuk rekap melalui proposalToItem/itemCalculation; koreksi chat mempertahankan ID, Edit Item membuka form opsional. Pertanyaan sebelumnya tetap menjadi pesan riwayat; proposal pending tersimpan dalam JSON sesi/draft existing. Form memakai label pada nilai yang dikenal dan isian satu/dua sisi yang jelas.

Tarif Rp0 yang terpakai memerlukan konfirmasi gratis eksplisit per item/ukuran/sisi. Tarif dua sisi yang belum tersedia ditanyakan, tidak diam-diam memakai tarif satu sisi. Manual, Kalkulator dan Smart Input memakai pricingReadiness/confirmFreePrices. Diskon penuh bertarif positif bukan layanan gratis. Minimal satu layanan aktif dengan konfigurasi dan tarif yang dapat dihitung diperlukan untuk input manual/kalkulator; tidak mewajibkan semua master diisi dan tidak menyuntikkan tarif contoh ke data usaha.

Layanan baru: nama/jumlah/satuan dibaca dari pesan yang jelas, tarif diminta, lalu pilih Simpan sebagai layanan baru atau Gunakan sekali saja. Pilihan master menulis lewat updateCatalog setelah konfirmasi; sekali-pakai menyimpan customService pada item JSON dan snapshot, bukan katalog alternatif. Semua memakai engine lama. Metadata ikut draft/restart, tanpa tabel transaksi baru.

Rentang grosir eksplisit dan migration disetujui pengguna melalui jawaban Setuju rancangan rentang dan migration. PriceTier.maximumQuantity: angka batas akhir, null tanpa batas; field tidak ada mempertahankan aturan legacy. Migration005 menambah maximum_quantity/explicit_range serta trigger overlap, tanpa drop/recreate. Semua rentang eksplisit dimulai1 untuk rentang pertama; celah boleh, overlap/terbalik/pecahan ditolak. Di luar rentang memakai tarif dasar; jika belum siap tanyakan tarif/gratis. Editor menyimpan sekumpulan rentang setelah valid, tidak mengubah batas baris lain. Preview memakai itemCalculation yang sama. Snapshot mencatat batas terpilih dan konfirmasi gratis; snapshot lama tidak dihitung ulang. Backup schema5 dapat memulihkan v3/v4 lewat salinan staging yang dimigrasi; file sumber tidak diubah.

Smart Voice/model, sinkronisasi dan Goal05 tetap ditunda. Detail rancangan docs/WORKFLOW_V2_1_DESIGN.md. Quality gates/artifact final dicatat setelah build dan QA, bukan diasumsikan PASS.
