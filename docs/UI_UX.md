> **Keputusan warna terbaru (30 Desember 2026):** atas permintaan pemilik produk, pewarnaan ulang V3 dibatalkan. Warna kembali mengikuti tema Antigravity sebelum V3. Pilihan tindakan, ikon, layout, target sentuh dan dialog pembayaran bersama tetap dipertahankan. Ketentuan palet `--act-*`, larangan transparan global dan hasil audit palet V3 di bawah merupakan riwayat, bukan syarat warna aktif. Lihat [pengembalian warna](PENGEMBALIAN_WARNA_QA_0_1_9.md).

> **Aturan aktif QA0.1.9 / V3:** satu proses pembayaran, empat akses relevan; Detail hanya informasi/riwayat baca saja dan Bayar. Pengelolaan dokumen dari Daftar Transaksi. Semua kontrol memakai permukaan solid yang berbeda dari wadah, ikon/label dan target ponsel48px. Rincian serta token: [ACTION_SYSTEM_V3_QA_0_1_9.md](ACTION_SYSTEM_V3_QA_0_1_9.md). Ketentuan lama yang bertentangan di bawah menjadi riwayat.

# Standar UI/UX NotaCopy

Dokumen ini mencatat standar antarmuka yang digunakan oleh workflow operasional NotaCopy. Tujuannya menjaga tampilan ringkas dan konsisten tanpa mengubah business rules atau penyimpanan.

## Prinsip umum

- Dahulukan tugas rutin; pengaturan lanjutan ditampilkan ketika diperlukan.
- Pakai Bahasa Indonesia yang umum dan label yang menjelaskan tindakan.
- Gunakan hierarki tombol utama dan sekunder, ikon untuk konteks, serta warna status yang konsisten.
- Pertahankan ukuran target sentuh dan keyboard focus yang jelas.
- Form persisten harus memberi status berhasil/gagal. Perubahan lokal yang belum disimpan meminta konfirmasi saat pengguna berpindah.
- Empty state dan mode demo harus menjelaskan keadaan sebenarnya; simulasi tidak boleh tampak sebagai operasi nyata.

## Tata letak responsif

- Desktop mempertahankan sidebar aplikasi dan memanfaatkan panel konten selebar ruang yang tersedia.
- Di bawah 901 px, kategori Pengaturan memakai pola daftar lalu detail dengan tombol kembali. Pengguna tidak melihat dua navigasi samping pada ruang yang sempit.
- Form layanan dan harga memakai dua kolom bila cukup lebar, lalu satu kolom pada layar kecil.
- Tabel harga grosir menjadi kartu berlabel pada mobile; tabel tidak mendorong seluruh halaman melebar.
- Preview nota memakai `ReceiptView`/`ReceiptDocument` yang sama dengan preview transaksi, cetak, PDF, dan cetak ulang. Area kertas dapat digeser mendatar di dalam kanvas preview bila ukuran kertas lebih lebar daripada ruang layar.

## Struktur Pengaturan

| Kelompok | Kategori |
| --- | --- |
| Usaha | Profil usaha, Layanan & harga, Ukuran kertas, Pelanggan |
| Preferensi | Desain nota, Printer, Tampilan |
| Sistem | Cadangan data, Lisensi, Tentang aplikasi |

Profil usaha menjadi satu sumber nama, alamat, WhatsApp, dan data logo. Identitas tersebut dipakai oleh sidebar dan renderer nota. Profil mengelola identitas dan awalan nomor nota. Pilihan printer dan tampilan berada di kategorinya sendiri. Mode gelap belum diterapkan ke seluruh antarmuka dan diberi keterangan pada halaman.

## Layanan dan harga

- Daftar layanan menyediakan pencarian nama/kode dan filter Aktif/Nonaktif.
- Form edit memisahkan identitas layanan, tarif per ukuran, status, dan favorit.
- Harga grosir mempertahankan metode All-Units. Kolom jumlah awal, jumlah akhir hasil perhitungan, tarif sisi tunggal/dasar, tarif dua sisi, dan tindakan tersedia di tabel desktop atau kartu mobile.
- Atas keputusan pengguna, tidak ada warning ketika total turun pada batas harga grosir. Tarif yang dimasukkan tetap digunakan sesuai aturan All-Units.
- Perubahan tarif tidak menulis ulang snapshot nota historis.

## Data dan batasan

Penyederhanaan ini hanya mengubah UI dan cara menavigasi pengaturan. Repository, schema, migration, calculation engine, payment, customer ID, invoice number, dan data historis tidak berubah. Penyimpanan printer/tema tetap mengikuti kemampuan yang sudah tersedia; UI menjelaskan keterbatasan yang belum diterapkan.

## Bukti visual

Screenshot sebelum dan sesudah tersedia di `docs/testing/uiux-before-*` dan `docs/testing/uiux-after-*` untuk desktop, tablet, dan mobile, termasuk Pengaturan, Layanan, serta Desain Nota.

## Kalkulator dan laporan

Kalkulator fotokopi membuka tab **Jumlah halaman** secara default; input lembar manual tetap tersedia sebagai pilihan. Laporan menampilkan chart batang ringkas untuk nilai transaksi, pembayaran diterima, piutang, dan lima layanan dengan nilai tertinggi. Warna chart lembut, nominal tetap terpisah, dan tampilan menyesuaikan layar kecil.

## Pedoman rancangan Smart Input

Smart Input adalah jalur opsional berdampingan dengan manual/cepat. Tampilkan rekap ringkas dan pertanyaan hanya pada informasi yang belum jelas, gunakan radio untuk sisi/mode, input angka sesuai keyboard, pilihan katalog aktif, fokus yang jelas dan tindakan undo/batal. Teks suara dapat dikoreksi; status merekam/memproses/gagal harus jujur, tanpa merekam latar. Konfirmasi final menampilkan hasil terkini sebelum simpan. Jangan menampilkan istilah parser/STT/snapshot pada alur utama pengguna. Desain desktop/mobile mengikuti UI yang ada, tanpa redesign aplikasi. Rancangan, belum tampilan yang diimplementasikan; lihat SMART_INPUT.md.
### Container halaman: satu sumber aturan
Gunakan .dashboard atau .page-content yang dipetakan bersama di src/styles/page-layout.css untuk root halaman. Keduanya memakai max-width1440px dan padding24px pada desktop, padding16px12px92px pada mobile <=760px. Jangan menambah padding root per menu; hanya pengecualian fungsional spesifik seperti ruang bar tindakan nota dan panel tertanam boleh mengatur ruang tambahannya. Perubahan jarak global dilakukan pada modul ini agar Beranda/Kalkulator/Transaksi/Pesanan/Laporan/Pengaturan tetap sejajar.
### Tipografi dan tabel mobile
src/styles/typography.css menjadi sumber standar font antarmuka (kontrol, heading, tabel, status dan bantuan). Gunakan font UI yang diwarisi; jangan memakai font berbeda per form. Hierarki tetap: judul28/24px, subjudul16px, isi14px dan bantuan12px; tabel13px/badge11px. Renderer nota/PDF mempertahankan font khusus cetak agar fungsi dokumen tidak berubah.

src/styles/transaction-list.css mengatur tabel transaksi desktop dan kartu mobile dari markup/model yang sama. Pada mobile<=760px tampil seluruh identitas/tanggal/total/dibayar/sisa/dua status/tindakan tanpa horizontal scroll; tombol aksi44px. Pin Pesanan cukup ikon44px dengan tooltip/aria-label, aria-pressed dan warna aktif; jangan menduplikasi label Prioritas/PIN pada nomor nota.
### Pola UI bersama: Tailwind dan ikon lokal
Gunakan komponen Disclosure untuk ringkasan filter: label14px semibold, ikon filter dan chevron terkontrol, target keyboard minimal44px. MetricCard menyediakan susunan label/ikon/nilai yang sama. Pola visual disatukan di src/styles/ui-patterns.css menggunakan Tailwind @apply; typography.css mengatur keluarga font, ukuran dan line-height. Jangan menambah font berbeda atau menyalin aturan per halaman. CSS layout lama tetap dimigrasikan secara terarah, bukan menulis ulang seluruh aplikasi.

AppIcon membungkus Font Awesome Free Solid lokal yang disalin dari aset Radister atas permintaan pengguna. Hanya WOFF2 solid150124byte dan lisensinya disertakan, tanpa CDN/CSS global FontAwesome atau paket runtime baru. Lucide yang sudah berfungsi dipertahankan; adapter ikon baru dipakai pada filter, ringkasan laporan dan lisensi. Font ikon terpisah dari font teks; renderer nota tetap memakai font cetak.

Pesanan menggunakan modul responsive record yang sama dengan Transaksi (transaction-list.css): desktop tabel5kolom, mobile kartu. Status pesanan hanya badge; perubahan status dan pin berada di kolom/bar Tindakan terpisah. Identitas draft adalah label tanggal/jam, bukan nomor finansial baru.

Pesanan: pisahkan Nilai pesanan (nominal), Status pembayaran (badge), Status pesanan (badge), dan Tindakan (ubah status/pin) menjadi sel tersendiri. Desktop6kolom dan mobile kartu menggunakan sumber markup/CSS responsive yang sama.

### Panel lisensi, demo cadangan dan kalkulator lanjutan
Gunakan Disclosure bersama untuk judul Harga, diskon dan pengaturan lanjutan, ikon filter/chevron serta fokus keyboard. Konten grid gap16px/padding16px; switch dan bantuan berjarak, override per sisi tetap independen. Lisensi memakai kartu paket setara, harga dominan, badge status, tabel perbandingan terpisah dan bar kode/tombol responsif. Semua status aktivasi tetap simulasi. Demo cadangan mempertahankan struktur native lengkap tetapi kontrol dinonaktifkan dan label demo jelas; jangan menampilkan riwayat/sukses palsu.
### Revisi kartu transaksi - kebab

Mobile memakai satu trigger EllipsisVertical 44 x 44px di kanan atas kartu, tanpa label/bar tindakan bawah. Desktop tetap berupa tabel dengan satu menu di kolom aksi. ActionMenu reusable memakai portal document.body dan posisi tetap yang dibatasi visual viewport, agar tidak terpotong panel atau navigasi bawah.

Klik kartu/Enter pada baris membuka detail; klik menu/dialog tidak membuka detail. Tombol panah, Home/End, Escape, Tab dan klik luar didukung. Pembatalan dan penghapusan memakai divider merah terpisah. Menu menyesuaikan draft/aktif/Dibatalkan/Tempat Sampah. Arsip terpisah ditunda sesuai keputusan pengguna.


Form tindakan Pesanan memakai grid dropdown+pin44px. Dropdown harus memiliki border, background, padding12px dan focus jelas; tidak mewarisi select tanpa border yang hanya cocok di toolbar. Desktop minimal220px untuk grup; mobile mengisi lebar kartu tanpa overflow.

## Goal SI - antarmuka Smart Input
Gunakan pilihan Input manual/Smart Input pada Buat Nota tanpa memisahkan model nota. Desktop menampilkan percakapan dan rekap bersebelahan; mobile vertikal dengan total dan tindakan editor yang sama. Chat menggunakan log aria-live, label form jelas, Ctrl+Enter mengirim pesan tanpa memicu shortcut simpan final. Form menampilkan hanya parameter yang relevan dengan layanan, radio mode/sisi, angka dan override independen tersembunyi di Ubah Harga. Informasi yang sudah jelas diisi otomatis.

Percakapan dibatasi dan dapat dibersihkan tanpa menghapus item nota. Undo tidak boleh merusak perubahan manual. Audio tersedia dalam bagian opsional yang jelas menyebut transkripsi belum tersedia; indikator mikrofon aktif/izin/gagal/stop/batal harus jujur. Percakapan/audio sementara tidak diklaim ikut backup atau restart; item yang diterapkan memakai pemulihan editor lama.
### Dialog konfirmasi di dalam tabel — perbaikan tata letak
Dialog transaksi (hapus/pulihkan/hapus permanen) dirender melalui React portal ke document.body, bukan di dalam sel tabel. Ini memisahkan konteks layout dan pewarisan white-space:nowrap dari tabel. Pola bersama preview-paper memakai satu kolom minmax(0,1fr), min-width:0, white-space:normal, pembungkusan kata panjang, batas tinggi viewport dan scroll vertikal. Jangan menutupi overflow horizontal untuk menyembunyikan konten yang salah ukur. Kolom dan tombol harus benar-benar berada di dalam dialog, termasuk pada layar pendek.
### Pola Pembayaran & Piutang
Gunakan MetricCard dan StatusBadge bersama. Tabel data dengan class record-table mengikuti layout kartu responsif yang sama dengan tabel Transaksi/Pesanan; jangan menyalin aturan mobile per halaman. Pertahankan kolom identitas, nilai, pembayaran dan status secara terpisah. Riwayat pembayaran menampilkan nominal/metode/tanggal/status pembatalan dengan tindakan yang jelas, sedangkan nota yang dibatalkan tetap ditandai tersendiri. Nominal memakai helper rupiah; informasi customer ID tidak perlu menjadi istilah pada UI pengguna.
### Optimalisasi Smart Input dan audit data bersama
Lihat [SMART_INPUT_UX_AUDIT.md](SMART_INPUT_UX_AUDIT.md). Form hanya meminta parameter yang kurang; informasi dikenali dapat diubah dari ringkasan. Mobile memakai chat/composer/rekap lipat dan satu total; desktop chat dan rekap berdampingan. Semua item memakai katalog/engine/workspace/repository yang sama. Undo kosong dinonaktifkan, respons dipendekkan, kontrol Voice Note disembunyikan sampai transkripsi tersedia. Tidak mengubah aturan harga/schema; tidak mengunduh model. Hasil browser/native/keyboard/artifact dicatat aktual di TESTING.md/PROGRESS.md; Goal 05 tidak dimulai.
### Pengaturan grosir hanya melalui Pengaturan
Kalkulator menampilkan status grosir dan tautan ke layanan/ukuran terkait pada Pengaturan. Tidak menyediakan editor/sakelar yang menulis master di halaman kalkulator. Override lokal satu/dua sisi tetap independen, diskon serta perhitungan grosir aktual tidak berubah. Ini pemusatan akses UI yang disetujui pengguna, bukan katalog/engine/aturan baru. Komponen ServicesPage yang sama dipakai sebagai editor master tunggal.
## Standar workflow v2
Bottom navigation mobile tetap lima item; Buat Nota ditonjolkan di tengah tanpa menambah baris menu. Pengaturan di kanan header, hamburger di kiri, indikator demo hanya pada demo. Tidak menampilkan konektivitas permanen untuk aktivitas lokal.

Checkout memakai radio Lunas / DP / Sebagian / Belum Bayar dengan progressive disclosure nominal. Tindakan utama Simpan & Cetak, sekunder Simpan tanpa Cetak/Preview; Draft sebelum checkout. Status pekerjaan opsional, pengambilan eksplisit. Smart tetap chat-first di Android dan dua area di desktop; kartu form selesai ringkas dan dapat dibuka. Scroll mengikuti pesan baru saat pengguna di bawah, tidak memaksa ketika membaca riwayat. Kalkulator menampilkan tarif aktual per sisi nonnol. Screenshot dan validasi v2 di docs/testing/workflow-v2/.

### Validasi fisik workflow v2
Keyboard APK final PASS melalui ketukan pengguna, IME sistem, DOM native dan screenshot. Input/composer/tindakan berada di atas navigasi dan area keyboard. Tampilan399/320/landscape844 dan desktop1440 diuji pada browser/Windows/Android; emulasi dipisahkan dari ukuran aktual/IME fisik. Screenshot perbandingan dan batas perangkat ada di WORKFLOW_V2.md. Tidak menambah form bisnis atau mengubah nominal.

### Ringkasan form sebagai pesan chat
Hasil Lengkapi layanan selalu menampilkan baris Ukuran, Jumlah, Satu sisi/Dua sisi yang digunakan, tarif dan subtotal. Halaman/rangkap hanya ketika relevan; jumlah nol disembunyikan. Tidak menggunakan accordion untuk menyembunyikan hasil. Bubble putih ringan, label/nilai sejajar, wrapping layar kecil, Edit Item berarea sentuh minimal44px. Badge tetap membedakan konfirmasi, pembaruan, pembatalan dan penghapusan/undo. Pesan lama menampilkan pilihan saat dikonfirmasi; rekap adalah sumber item terkini.

## Kartu Rekap piutang dan menu tindakan
Halaman Pembayaran tidak lagi mengulang daftar Nota dan riwayat pembayaran di bawah Rekap. Pencarian dan filter tampilan ada pada panel Rekap; desktop memakai kartu dua kolom, mobile satu kolom. Menu tiga titik di kanan atas memakai ActionMenu portal bersama sehingga tidak terpotong panel/navigasi bawah. Tindakan pembatalan dipisahkan divider/warna merah. Riwayat dan pemilihan nota muncul hanya ketika diminta, detail memakai renderer nota bersama. Tidak menggabungkan pembayaran beberapa nota secara otomatis atau mengubah definisi piutang.


## Smart Input ? kirim sekali ketuk dan petunjuk tarif
Tombol Kirim menahan perpindahan fokus pada pointer utama agar penutupan keyboard tidak menggeser tombol sebelum klik. Semua jalur kirim memakai referensi teks terkini dan langsung mengosongkannya, sehingga submit berulang tidak mengirim pesan yang sama lagi. Ctrl+Enter dan submit keyboard tetap tersedia.

Pesan Lengkapi layanan berikut ditempatkan sebelum form. Riwayat lama diperbaiki pada lapisan tampilan saja, tanpa menulis ulang entri/snapshot. Chat memberi petunjuk ketika tidak ada layanan aktif atau seluruh tarif masih Rp0. Form/item dengan tarif otomatis Rp0 juga diberi tautan ke layanan/ukuran terkait. Nilai Rp0 tetap sah; ini petunjuk pengaturan, bukan larangan layanan gratis. Override nol eksplisit dan diskon penuh tidak dianggap tarif belum diatur. Resolusi tarif memakai serviceForPaper/itemCalculation yang sama; tidak ada perubahan schema, aturan harga, dependency atau repository.


## Rekap piutang desktop dan modal bersama
Rekap piutang memakai satu tabel semantik pada desktop (>760px) dan kartu responsif pada ponsel. Kolom pelanggan/nota, nota belum lunas, sisa tagihan dan aksi; pengelompokan customer ID, pencarian, filter dan seluruh menu pembayaran tetap sama. Tidak ada penggandaan sumber data.

Alert/confirm/prompt JavaScript dan konfirmasi native informasi/pemulihan/PDF diganti AppDialogHost berbasis Radix AlertDialog. Antrian async dipisahkan di platform/appDialog; judul, deskripsi, fokus modal, Escape, Batal dan input kertas konsisten. Dialog file/printer tetap bawaan sistem karena memilih berkas/printer. Validasi per kolom tetap inline. Saat menutup tab/browser, beforeunload tetap menggunakan peringatan sistem karena browser melarang modal aplikasi pada tahap tersebut; sesi tetap dilindungi. Tidak ada perubahan schema, engine, nominal atau aturan bisnis.


## Workflow v2.1 - Conversation-first (27 Desember 2026)
Percakapan menanyakan satu slot yang kurang (layanan, ukuran, jumlah/halaman/rangkap, sisi, tarif). Jawaban teks dan quick reply memakai followUp yang sama. Input lengkap langsung masuk rekap melalui proposalToItem/itemCalculation; koreksi chat mempertahankan ID, Edit Item membuka form opsional. Pertanyaan sebelumnya tetap menjadi pesan riwayat; proposal pending tersimpan dalam JSON sesi/draft existing. Form memakai label pada nilai yang dikenal dan isian satu/dua sisi yang jelas.

Tarif Rp0 yang terpakai memerlukan konfirmasi gratis eksplisit per item/ukuran/sisi. Tarif dua sisi yang belum tersedia ditanyakan, tidak diam-diam memakai tarif satu sisi. Manual, Kalkulator dan Smart Input memakai pricingReadiness/confirmFreePrices. Diskon penuh bertarif positif bukan layanan gratis. Minimal satu layanan aktif dengan konfigurasi dan tarif yang dapat dihitung diperlukan untuk input manual/kalkulator; tidak mewajibkan semua master diisi dan tidak menyuntikkan tarif contoh ke data usaha.

Layanan baru: nama/jumlah/satuan dibaca dari pesan yang jelas, tarif diminta, lalu pilih Simpan sebagai layanan baru atau Gunakan sekali saja. Pilihan master menulis lewat updateCatalog setelah konfirmasi; sekali-pakai menyimpan customService pada item JSON dan snapshot, bukan katalog alternatif. Semua memakai engine lama. Metadata ikut draft/restart, tanpa tabel transaksi baru.

Rentang grosir eksplisit dan migration disetujui pengguna melalui jawaban Setuju rancangan rentang dan migration. PriceTier.maximumQuantity: angka batas akhir, null tanpa batas; field tidak ada mempertahankan aturan legacy. Migration005 menambah maximum_quantity/explicit_range serta trigger overlap, tanpa drop/recreate. Semua rentang eksplisit dimulai1 untuk rentang pertama; celah boleh, overlap/terbalik/pecahan ditolak. Di luar rentang memakai tarif dasar; jika belum siap tanyakan tarif/gratis. Editor menyimpan sekumpulan rentang setelah valid, tidak mengubah batas baris lain. Preview memakai itemCalculation yang sama. Snapshot mencatat batas terpilih dan konfirmasi gratis; snapshot lama tidak dihitung ulang. Backup schema5 dapat memulihkan v3/v4 lewat salinan staging yang dimigrasi; file sumber tidak diubah.

Smart Voice/model, sinkronisasi dan Goal05 tetap ditunda. Detail rancangan docs/WORKFLOW_V2_1_DESIGN.md. Quality gates/artifact final dicatat setelah build dan QA, bukan diasumsikan PASS.


## Perbaikan tarif dua sisi dan ukuran per layanan
Penyebab: editor memakai satu state ukuran bersama untuk seluruh layanan; tambah layanan defaultunit menyembunyikan tarif dua sisi. Tambah juga memilih ID sebelum operasi save selesai dan dapat menampilkan editor layanan lama sebagai fallback.

Perbaikan: pilihan ukuran dipetakan per serviceID; setelah reload editor memilih ukuran yang telah dikonfigurasi pada layanan itu. Tarif/tingkat grosir tetap paperPricing[ukuran] milik serviceID masing-masing. Layanan baru defaultFotokopi dengan tarif satu/dua sisi nol (belum diatur), bukan tarif contoh. Jenis perhitungan diberi label jelas; layanan satuan lama tidak diubah otomatis. Penambahan menunggu updateCatalog berhasil, menonaktifkan editor selama proses, menjaga pilihan lama ketika gagal, dan memakai ID/kode unik. Tidak mengubah engine/schema/snapshot atau data master lama.

Browser PASS: layanan A4 tarif330/380,grosir310/360; layanan F4 tarif500/650,grosir450/600; tambahan F4 pada layanan A4 tarif777/888,grosir700/800 tidak mengubah A4 atau layanan F4 lain. Kolom dua sisi terlihat pada desktop/ponsel. Typecheck/lint,190unit/22file dan build frontend PASS; regresi percakapanv2.1/UXV1.3 PASS. Artifact dan hasil native dicatat sesudah build. Bukti docs/testing/service-paper-isolation/.
# Smart Input: tombol ringkas — 27 Desember 2026

Quick reply, radio perhitungan/sisi dan tombol sekunder Dynamic Form: tinggi minimum44px, padding6px 12px, font14px, gap8px, radius8px, teks membungkus. Bubble menggunakan padding vertikal6px dan kartu pertanyaan8px. Tombol utama/composer/bottom navigation dipertahankan. Respons perubahan lembar ke halaman meminta konfirmasi rangkap melalui quick reply; tidak mengubah jumlah lama secara otomatis. Screenshot dan pemeriksaan dimensi: docs/testing/smart-flexible-context/.

# Pengaturan adaptif terhadap panel — 27 Desember 2026

Layout pengaturan memakai container query untuk memperhitungkan sidebar aplikasi dan kategori: daftar layanan berpindah di atas editor ketika ruang workspace<=1050px; tabel grosir memakai baris dua kolom pada editor<=620px dan satu kolom<=360px. Pada ruang cukup tetap tabel. Input dibatasi lebar sel, header tidak dipecah per huruf dan checkbox Tanpa batas tetap utuh. CSS grosir dipusatkan di settings-responsive.css. Kategori sticky memiliki offset navbar92px.

Modal aplikasi dipakai untuk navigasi/back native dan tutup editor Windows; input sementara disimpan sebelum penutupan Windows. beforeunload hanya browser, karena peringatan reload/tutup tab browser tidak bisa diganti modal async. Jangan menghapus perlindungan tab browser demi menyeragamkan tampilan. File picker dan dialog cetak sistem tetap digunakan.

# Ukuran tombol ringkas - 27 Desember 2026

Ukuran modular di controls.css: tombol aksi desktop36px, font13px, padding6px 12px, ikon16px dan gap6px. Pada layar<=760px atau pointer coarse, area sentuh tetap44px dengan padding4px 10px. Berlaku pada Button shared, filter/tab, quick reply, pilihan sisi/perhitungan, menu tindakan portal, ikon aksi, kontrol grosir dan tombol kalkulator. Kartu layanan dipadatkan sesuai isi. Fungsi dan warna tindakan dipertahankan.

Pengecualian eksplisit: Buat Nota pada header Beranda/Transaksi memakai varian prominent dengan ukuran lama; Buat Nota sidebar tidak disentuh. Sebelum/sesudah dibandingkan height/width/font/padding/gap, bukan sekadar screenshot. Tombol Buat Nota bottom navigation diperkecil visual ikonnya36px sementara area navigasi tetap nyaman.



### Tombol dalam percakapan - penyesuaian khusus
Atas permintaan pengguna, kontrol quick reply, radio perhitungan/sisi, Edit isian/Batal dan tindakan Dynamic Form memakai tinggi minimum32px dan padding3px 10px. Ringkasan dua baris minimum36px. Gap8px dipertahankan. Ini pengecualian terhadap skala tombol mobile44px; pembayaran/composer/navigasi tetap memakai skala sebelumnya.


### Pengaturan grosir: tabel klasik (disetujui pengguna)
Tampilan kembali tabel ringkas pada desktop/mobile; pada layar sempit gulir horizontal terbatas di region tabel yang dapat difokuskan. Kolom mulai/sampai kuantitas, tarif satu/dua sisi dan tindakan tetap sejajar. Checkbox Tanpa batas sederhana. Workflow rentang eksplisit tetap memakai perilaku terbaru; perubahan ini tidak mengembalikan logika batas otomatis dari versi lama. Tidak build paket native pada perubahan ini atas instruksi pengguna.

Pengaturan grosir klasik: Tanpa batas hanya muncul pada baris terakhir; baris lainnya hanya input Sampai kuantitas. Workflow rentang eksplisit tetap berlaku dan batas tidak diubah otomatis.


Pengaturan layanan Android diringkas: padding panel8-10px, gap form8px, daftar layanan mendatar dan preview dua kolom. Tabel grosir klasik dipertahankan. Aksi hapus memakai ikon32px dengan aria-label/title; tidak ada label Hapus yang terjepit pada sel. Tanpa batas tetap hanya baris terakhir.

### Penyempurnaan rentang awal dan laporan — 27 Desember 2026
Menggantikan tampilan tabel mobile di atas: desktop tetap tabel, layar sampai760px memakai kartu rentang dua kolom berlabel dengan aksi hapus di kanan. Tidak membutuhkan gulir horizontal. Editor tampil langsung, termasuk saat grosir belum aktif. Konfigurasi kosong memperlihatkan rentang awal1–100,101–500,501–tanpa batas, tarif kosong dan petunjuk simpan eksplisit. Konfigurasi existing tetap dipertahankan; Tanpa batas hanya baris terakhir. Alamat memakai border dan focus ring seperti input lain. Filter laporan tidak memanjang memenuhi desktop, kartu/ruang kosong diringkas. Ekspor laporan memakai ikon Download; ketersediaan ekspor dijelaskan secara jujur di modal karena ekspor file belum tersedia.

### Revisi khusus ponsel mengikuti referensi — 27 Desember 2026
Menggantikan kartu dua kolom mobile di atas: sampai760px harga grosir memakai tabel ringkas Rentang, Satu sisi (Rp), Dua sisi (Rp), ikon hapus. Untuk layanan satuan hanya Rentang, Tarif (Rp), hapus. Batas awal/akhir diringkas menjadi1–100 atau501+ dengan keterangan Tanpa batas. Ketuk rentang untuk modal Ubah rentang; Batal membuang perubahan modal, Gunakan rentang hanya memperbarui draft yang sama, Simpan rentang harga tetap menyimpan seluruh konfigurasi. Tanpa batas maksimum hanya tersedia untuk baris terakhir. Tidak mengubah batas lain otomatis. Tarif dapat diedit langsung pada tabel. Tambah rentang memakai ikon Plus; simulasi dalam panel tersendiri dengan hasil berwarna lembut. Desktop mempertahankan kolom mulai/sampai editable sebelumnya. Nilai pada gambar referensi hanya contoh; tidak mengganti data/tarif/default yang telah disetujui.

Desktop/tablet mulai761px memakai satu baris untuk Ukuran kertas, Tarif satu sisi/dasar, Tarif dua sisi. Grid scoped service-rate-fields mengatur kesejajaran tanpa memengaruhi form lain; layanan satuan dua kolom. Pada ponsel ringkasan rentang memakai border1px #dce4ee, radius7px dan latar putih seperti input nominal agar kemampuan edit terlihat. Interaksi tetap modal Ubah rentang.

Pengisian grosir berikutnya: ubah batas akhir mengisi awal baris sesudahnya dengan+1. Template tarif pertama memakai tarif dasar yang telah diisi, rentang berikutnya tetap kosong. Tarif tersimpan tidak ditimpa. FieldFeedback reusable memberi ikon dan latar lembut merah/hijau/biru; validasi harga berada langsung di bawah input terkait, baru muncul setelah interaksi. Bahasa memakai “Isi tarif terlebih dahulu” atau “Gunakan angka bulat, minimal Rp0”, bukan “nonnegatif”. Feedback penyimpanan profil/preferensi/desain nota memakai komponen yang sama. ChoiceSelect pengaturan layanan dan Dynamic Form mengganti popup OS dengan modal putih ringkas berjudul, pilihan aktif bertanda centang, focus/ArrowUp/ArrowDown/Home/End dan tombol tutup. Tidak mengganti dialog OS file/printer. Chat memprioritaskan kode layanan, pertanyaan singkat, hanya opsi sisi ketika mode halaman sudah dipilih, dan tidak mengulang ukuran dalam nama.

Pengecualian tabel grosir ponsel yang disetujui berikutnya: pesan validasi harga tidak lagi di dalam sel sempit. Tambahkan baris tepat setelah rentang terkait dengan sel gabungan seluruh kolom, termasuk hapus. Pesan menyebut satu/dua sisi, memakai latar merah muda lembut dan membungkus normal; beberapa pesan untuk rentang yang sama berada dalam satu baris gabungan. Tidak mengubah geometri baris input, waktu validasi, atau tampilan desktop. Baris pesan hilang setelah nilai sah.

Peringatan kenaikan tarif per sisi dipulihkan terpisah dari error: warna kuning lembut dan teks “Tarif satu sisi/dua sisi lebih tinggi dari rentang sebelumnya.” Ponsel tetap baris gabungan selebar tabel, desktop inline di bawah tarif. Kenaikan terlihat juga pada konfigurasi tersimpan tanpa harus disentuh dahulu, tetap memperbolehkan simpan. Error isian invalid tetap merah dan memblokir simpan. Tidak memberi warning untuk harga sama/turun atau total yang turun akibat all-units.

## Seluruh pilihan form dan border logo — 27 Desember 2026
Semua30select bawaan pada11berkas (termasuk4kontrol prototype/legacy) dipusatkan pada AppSelect, dengan tampilan ChoiceSelect shared. Tidak ada select bawaan yang terlihat atau membuka popup OS. Satu select internal tersembunyi dipertahankan hanya sebagai adapter event/form agar value, opsi, disabled, handler, konversi angka, dan penyimpanan existing tetap sama. Layanan, pembayaran, diskon, status, filter, tema, ukuran nota dan backup memakai tampilan modal putih yang sama. Dialog pilihan berada di atas checkout/dialog pelanggan; panjang pilihan membungkus dan daftar dapat digulir. Keyboard: Enter/Space/ArrowUp/Down membuka, ArrowUp/Down/Home/End/huruf memilih fokus, Escape menutup dan mengembalikan fokus. Event keyboard dalam pilihan tidak diteruskan ke shortcut simpan/tambah layanan di halaman nota. State kosong tetap dapat ditutup. Dialog OS file/printer/tanggal tidak diubah.
BusinessAvatar navbar/sidebar mendapat border1px abu-abu lembut dan bayangan tipis; ukuran, bentuk, gambar serta fallback inisial tetap. Border hanya elemen identitas aplikasi, tidak ditambahkan ke logo nota/cetak/PDF.


## Catatan Tempat Sampah, fokus pencarian dan textarea nota ? 27 Desember 2026
Catatan Tempat Sampah memakai panel info biru lembut, ikon, padding dan jarak sebelum filter; isi menjelaskan pulihkan/hapus permanen dalam bahasa umum. Pencarian Rekap Piutang memakai hover/active/focus pada pembungkus ikon+input; outline input internal dihilangkan agar tidak bertumpuk. Textarea Header/Footer nota diberi border, radius, padding, hover dan fokus seragam. Perubahan terbatas pada InvoiceList dan CSS; handler, business rules, penyimpanan, cetak/PDF tidak berubah. Typecheck/lint,221unit/25file dan frontend build PASS. Browser320/399/1024/1440 PASS panel info, fokus tunggal, border kedua textarea dan tanpa overflow; screenshot/result di docs/testing/notice-search-textarea/. Build native QA berjalan; pemasangan dan hasil native dicatat sesudah verifikasi aktual.


## Ukuran kertas lengkap ? 27 Desember 2026
Ditambahkan 24 preset bersama: A3/A4/A5/A6, F4, Letter/Legal/Executive/Statement/Tabloid/Ledger/Folio/Quarto/10 x 14, B4/B5 ISO serta JIS, Amplop DL/C3/C4/C5/C6/#10. Dimensi mm terlihat pada master. Acuan ukuran Microsoft: https://learn.microsoft.com/en-us/dotnet/api/system.drawing.printing.paperkind ; F4 tetap210x330mm sesuai keputusan existing, berbeda dari Folio215,9x330,2mm. Preset shared dipakai repository katalog mock/SQLite dan ukuran desain nota/preview/PDF; Custom dan Thermal tetap ada. Pelengkapan saat load tidak menulis database: hanya menambah nama yang belum ada, tanpa menimpa ID/aktif/nonaktif/favorit/default/custom/tarif pengguna. Perubahan berikutnya disimpan lewat mekanisme master existing. Tidak mengisi tarif baru, mengganti engine atau schema. Parser mencocokkan nama ukuran terpanjang dan tidak mengambil angka nama ukuran sebagai kuantitas; normalizer tidak menjumlahkan angka akhir nama ukuran dengan kata satu/dua sisi. Ambiguitas ukuran berbeda tetap meminta klarifikasi. Unit228/26file, typecheck/lint/frontend build PASS. Browser320/399/1024/1440 PASS master/dimensi/opsi kalkulator/ukuran desain nota dan lebar Letter aktual pada preview, tanpa overflow. Satu run harness awal gagal karena encoding simbol kali pada skrip PowerShell; assertion diperbaiki, bukan perubahan dimensi. Bukti scripts/paper-sizes-expanded-smoke.mjs dan docs/testing/paper-sizes-expanded/. Build Windows/Android QA berjalan; status final dicatat sesudah hasil aktual.

Pengguna mengonfirmasi arti mode lembar manual: jumlah lembar fisik,3bolak-balik=3xtarifduasisi. Kalkulator sekarang satu kolom Jumlah rangkap dengan helperlembarfisik dan radio satu/bolak-balik; mode pages dan engine tidak diubah. Handoff quantity/doubleQuantity disesuaikan berdasarkan radio, sehingga jumlah/sisi/ukuran/tarif tetap cocok nota. Browser399/1440 ulang PASS termasuk jumlah3 manualduplex6000 pada tarif1000/2000 dan handoff/draft tanpa itemganda. Lint warning dependensi paperSizes composer diperbaiki; typecheck/lint231unit/buildfrontend PASS. Panduan rinci U01-U08 beserta fixture terpisah dan totalpasti di PANDUAN_UJI_PAKET_LAYANAN.md. BuildWindows/Android berjalan.

Grosir 27 Desember2026: sakelaroff menyembunyikan tabel,aksirentang,simulator; data tier tetap utuh. Warning/error perrentang memakai baris penuh termasukHapus pada desktop danponsel. Tampilan input dan validasi tetap. Rancangan Kalkulator satuform belumditerapkan; lihat RANCANGAN_KALKULATOR_SATU_FORM.md.


## Kalkulator satu form ? preview web 27 Desember 2026
Pengguna menyetujui satu tampilan dengan jumlah dan halaman opsional selalu terlihat, serta mengganti istilah lembar fisik menjadi lembar. Kalkulator copy/print kini tanpa tab mode: halaman kosong menghitung lembar dan radio sisi, halaman diisi menghitung halaman x jumlahrangkap dan radio sisi. Label jumlah berubah sesuai konteks tanpa mengubah angkanya; ringkasan menjelaskan masukan. Engine existing tetap menghitung halaman ganjil/tiers/override/diskon, item handoff menyesuaikan mode sumber. Unit tetap satu kolom jumlah. Ponsel menampilkan form sebelum hasil; desktop berdampingan. Browser320/399/1024/1440 PASS copy3lembar duplex1050,3halaman1rangkap600,2rangkap1200 (tarif250/350), ganti/kosongkan halaman mempertahankan jumlah, halaman0 tidak dihitung, print sheets/pages, unit dan kedua handoff tanpa overflow. Screenshot dan result docs/testing/calculator-one-form/,skripcalculator-one-form-smoke.mjs. Typecheck/lint231unit27file/frontendbuild PASS. Preview http://127.0.0.1:5233/kalkulator berjalan; buka tab otomatis gagal karena nativepipeCUAunavailable, bukan gagalnya previewHTTP200/browserE2E. Tidak build/pasang EXE/APK, tidak mengubahdata native ataupushGitHub. Instruksi pengguna webdahulu sampaifix dicatat diAGENTS.md; artifactnative sebelumnya tetap versi lama dan tidak diklaim memuat previewini.


## Kalkulator ponsel: tombol menuju hasil ? 27 Desember 2026
Hasil tetap di bawah form pada viewport<=900px. Tombol Lihat hasil perhitungan ditempatkan setelah isian/pengaturan lanjutan, mengarahkan scroll dan fokus ke panel Hasil perhitungan tanpa berpindah route atau menyimpan transaksi. Scroll memperhitungkan header tetap dan prefers-reduced-motion; tombol disabled ketika hasil invalid. Desktop tetap berdampingan dan tombol mobile disembunyikan. Browser320/399/768/1440 PASS urutan/fokus/hasil terlihat tidak tertutupheader/invaliddisabled/desktop, bukti docs/testing/calculator-mobile-result/. Typecheck/lint/unit/buildfrontend dicatat sesuai run final. Tidak build/pasangEXE/APK,tidakpush,engine/master/data native tidak berubah. Preview http://127.0.0.1:5233/kalkulator.


## Kalkulator: hapus kontrol tarif manual ? 27 Desember 2026
Sesuai permintaan pengguna, sakelar Ubah tarif manual dan seluruh kolom/reset override di Kalkulator dihapus. Input engine kini hanya tarif layanan/grosir; handoff membuat override kosong. Diskon dan pengaturan harga grosir tetap ada. Override pada editor nota/SmartInput dan calculation engine tidak diubah. Web dahulu: tidak build/pasang EXE/APK ataupushGitHub. Typecheck/lint231unit/frontendbuild PASS, browser320/399/1024/1440 memeriksa sakelar/kolom hilang, perhitungan/hand offexisting serta uji scrollhasilponsel tetaplulus. Preview http://127.0.0.1:5233/kalkulator.


## Kartu layanan: tampilkan tarif dua sisi ? 27 Desember 2026
Pada Buat Nota, kartu layanan favorit dan Lihat semua layanan memakai renderer harga bersama. Fotokopi/Print menampilkan label Satu sisi dan Dua sisi perlembar; layanan satuan tetap satu harga sesuai satuannya. Kedua tarif dihitung oleh engine existing untuk satu lembar pada ukuran layanan, termasuktierawal jika berlaku; tidak mengubah harga/master/paket/snapshot. Kode/ukuran dan shortcut tetap terlihat, pemisah karakter rusak diperbaiki. Browser320/399/1440 PASS favorit/nonfavoritcopy fixture,kartujilidsatuprice,klikmenambahsatuitemdan nooverflow. Screenshot/result docs/testing/service-card-two-prices/,scriptservice-card-two-prices-smoke.mjs. Typecheck/lint231unit/frontendbuild PASS. Preview http://127.0.0.1:5233/buat-nota. Websaja,tanpabuildEXE/APK/push,keputusanlayananmultikertas sebelumnya tetapmenunggu dan tidakdiubah dalamtaskini.


## Dimensi pada pilihan ukuran dan preferensi mm/cm ? 27 Desember 2026
Webpreview: ditambahkan AppPreferences.paperDimensionUnit opsional (defaultmm), formatterdomain dan hookUIshared. Label ukuran standar menjadi nama+dimensi sesuai mm/cm, tanpa mengganti value/nama kertas atau ukuran cetak/perhitungan. Cakupan Kalkulator (termasuk ukuran tunggal), BuatNota cepat/editor, Pengaturan Layanan, DesainNota, DynamicForm dan quickreplyukuran SmartInput; templateprototypelegacy juga disesuaikan. Thermal menampilkan lebar saja; Customdesain memakai dimensiinput; mastercustomtanpadimensi diberi keterangan ukuranbelumditentukan. Pengaturan > Ukurankertas memiliki Format ukuran kertas mm/cm; master dimensinya mengikuti. Preferensiwebbertahansaatreload melalui MockSettingsRepository (hanya kunci format, datademolain tetap scopeexisting). UI tidak mengaksesstorage. Nilaiinvalidstorage diabaikan, kegagalan tulis tetapdilaporkan.
Unit235/28file PASS termasuk konversi/identitasdimensi/customthermal/persistensirepobaru/storagefailure. Browser320/399/1440 PASS formatcm/reload/master/Kalkulator/Layanan/editornota/DynamicForm/DesainNotaThermal/mmkembali, valueA4/Letter tetapnamaasli dan nooverflow. Bukti docs/testing/paper-dimension-unit/,scripts/paper-dimension-unit-smoke.mjs. Harness disesuaikan labeloptionyangmemuatdescription, textmasteryangmemuatdimensi, dan selectorselectukuran bukanlastselectdiskon; assertionfungsi/value tidakdilemahkan. Typecheck/lint/frontendbuild mengikuti runakhir. Tidak ada perubahanengine/schema/migration/tarif/snapshot/nativeDB. NativeJSONserializerbelumditambahfieldbaru karena tahapwebpreview; wiringpersistensinativeharusdiselesaikansetelahpersetujuanwebdansebelumbuildnativeberikutnya. EXE/APK tidakdibuild/dipasang,pushGitHubtidakdilakukan.


### Shortcut keyboard - 27 Desember 2026
Fitur shortcut Alt+angka dan Ctrl/Command+Enter dihapus sesuai permintaan pengguna. Pilih layanan, simpan dan kirim memakai tombol biasa. Petunjuk shortcut tidak ditampilkan. Navigasi standar Tab/panah/Escape pada kontrol tetap tersedia.


### Pilihan layanan ponsel sesuai referensi - 27 Desember 2026
Pada layar <=760 px, layanan utama tampil dalam kartu geser mendatar dengan ikon dan penanda Terpilih. Kode serta ukuran tampil sebagai badge berlabel. Ringkasan layanan terpilih dan tarif satu/dua sisi berada di bawah kartu; tarif memakai renderer/engine yang sama dengan desktop. Semua layanan tetap dapat dibuka, pencarian dan klik tambah item mempertahankan perilakunya. Desktop tetap menampilkan tarif di kartu.


### Card per bagian utama - 27 Desember 2026
Setiap bagian utama dengan fungsi berbeda memiliki card sendiri, dengan latar putih, border tipis dan jarak 16 px di desktop / 12 px di ponsel. Judul halaman dan label kolom tetap berada pada hierarkinya; tidak diubah menjadi card tambahan. Wrapper pengaturan transparan agar tidak ada card besar yang menyatukan beberapa judul.
- Buat Nota: Pilih Layanan dan Item Nota menjadi dua card. Smart Input: Percakapan, Item Nota (desktop / panel rekap ponsel), dan ringkasan pembayaran terpisah.
- Layanan: Informasi Layanan, Tarif Layanan, Harga Grosir, dan Simulasi Tarif Grosir masing-masing card; daftar layanan tetap terpisah.
- Pelanggan: form tambah/ubah dan daftar pelanggan terpisah. Profil: Identitas Usaha dan Nomor Nota mempertahankan card masing-masing; Desain Nota mempertahankan konfigurasi dan preview terpisah. Cadangan: lokasi, jadwal dan riwayat tetap masing-masing card.
- Dashboard, Kalkulator, Laporan, Pembayaran/Piutang dan Lisensi yang sudah terpisah dipertahankan. Tabel, dialog dan isi percakapan tetap mengikuti fungsi aslinya.


### Detail referensi kartu layanan ponsel - 27 Desember 2026
Badge di kartu menampilkan nilai kode dan ukuran saja. Ringkasan di bawah menampilkan Nama (Kode), Ukuran: ..., serta tarif satu/dua sisi dengan label di atas nominal. Carousel memiliki tombol panah lingkaran sesuai arah yang masih dapat digeser, selain swipe. Desktop tidak berubah.


### Koreksi susunan referensi ponsel - 27 Desember 2026
Identitas dan dua tarif dalam ringkasan layanan harus sejajar dalam satu baris (identitas kiri, tarif kanan), dengan garis pemisah vertikal. Badge mengikuti judul kartu dengan gap 5 px, tanpa spacer otomatis atau tinggi kartu paksa. Pada layar sangat kecil, teks dalam kolom dapat membungkus agar tidak overflow.


### Ringkasan pembayaran sesuai referensi - 27 Desember 2026
Dialog Bayar/Simpan menggunakan header Kembali ke item, latar lembut, card Pelanggan dengan pencarian, card opsi Diskon/Catatan/Tenggat dan chip, radio pembayaran berjajar, serta opsi pekerjaan dengan ikon. Total berada dalam card nota dengan separator putus-putus dan nominal biru. Simpan & Cetak penuh di atas; Preview dan Simpan tanpa Cetak berjajar di bawah. Nominal dan pilihan mengikuti state/engine existing. Indikator pelanggan mencerminkan pelanggan master yang dipilih; aksinya tetap membuka dialog simpan pelanggan existing, bukan otomatis menyimpan nama.


### Opsi checkout terpisah - 27 Desember 2026
Diskon, Catatan dan Tenggat masing-masing tombol pembuka. Satu bagian aktif pada satu waktu; klik ulang menutupnya. Menutup bagian tidak menghapus nilai maupun diskon yang sudah diterapkan.


### Pilih Layanan desktop - 27 Desember 2026
Desain kartu referensi kini berlaku juga pada desktop: ikon, penanda Terpilih, badge kode/ukuran, dan ringkasan identitas plus dua tarif di bawah. Desktop menampilkan empat kartu proporsional dengan ukuran minimum; konten dapat digeser ketika tidak muat. Harga tetap bersumber dari renderer existing.


### Koreksi akhir Pilih Layanan desktop - 27 Desember 2026
Pada desktop/tablet >760 px, rincian tarif satu/dua sisi berada langsung di tiap kartu layanan. Ringkasan terpisah di bawah tidak ditampilkan. Ponsel tetap menggunakan ringkasan bawah sesuai referensi sebelumnya.


### Breakpoint tablet - 27 Desember 2026
Layout ponsel/tablet digunakan hingga lebar1023px: hamburger, navigasi bawah, bar bayar bawah, dan ringkasan tarif di bawah kartu layanan. Mulai1024px menggunakan sidebar desktop dan tarif di kanan dalam kartu. Smart Input desktop berdampingan juga mulai1024px. Responsif otomatis tanpa pengaturan mode tambahan.


### Deretan layanan menyatu - 27 Desember 2026
Semua layanan aktif berada dalam satu carousel, layanan favorit di awal. Layanan berikutnya langsung memakai ruang kanan yang tersedia, bukan baris lain. Panah/swipe menangani kelebihan lebar. Tidak ada batas enam maupun disclosure layanan lain; pencarian dan badge jumlah mencakup semua layanan aktif.


### Pengisian ruang responsif tanpa redesign - 27 Desember 2026
Baris form mengikuti lebar panel melalui container query: ukuran kertas >=480px dan tindakan pelanggan >=420px sebaris; filter tanggal berbagi baris ketika muat. DesainNota <=700px pada panel memakai satu kolom agar tidak overflow. Kartu layanan, harga, badge dan warna yang sudah disepakati tetap. Area scroll memang dipertahankan untuk carousel/tabel/preview yang memerlukannya.


### Detail nota responsif - 27 Desember 2026
Preview dan panel riwayat/tindakan berjajar bila lebar isi dialog minimal580px. Di bawahnya ditumpuk; nota tetap memakai ukuran kertas sendiri, tidak diregangkan untuk mengisi whitespace. Panel tindakan tidak ikut dicetak.

Posisi akhir detail nota: saat dua kolom, tindakan/riwayat di kiri dan nota di kanan (27 Desember 2026).


### Paket layanan: kertas read-only - 27 Desember 2026
Di input transaksi, layanan terdaftar menampilkan ukuran sebagai informasi terkunci, bukan dropdown. Perubahan ukuran dilakukan di Daftar Layanan; memilih layanan lain mengikuti ukuran layanan itu. Berlaku untuk Kalkulator, Input Manual/cepat dan Dynamic Form. Item custom sekali pakai mempertahankan pengaturan tersendiri. Ukuran snapshot lama tidak diganti saat form dibuka.

### Hapus layanan - 28 Desember 2026
Header editor menyediakan Hapus layanan di samping status Aktif, dengan wrapping pada panel kecil. Modal menyebut nama/kode dan tarif yang ikut dihapus. Layanan yang telah dipakai nota/draft tidak dihapus; pesan mengarahkan ke Nonaktifkan. Referensi sesi input aktif harus diselesaikan dahulu. Batal dan kegagalan penyimpanan mempertahankan layanan serta isian.

### Tarif layanan = tarif rentang pertama - 28 Desember 2026
Tarif layanan memperbarui tarif tier pertama pada sisi yang diedit. Sebaliknya, edit tier pertama tampil pada tarif layanan sebagai draft dan disimpan bersama melalui Simpan rentang harga. Tier lain tetap independen. Kalkulator tetap memakai rentang yang sesuai; di luar rentang memakai dasar yang kini tersinkron. Tidak ada perubahan layout atau snapshot nota lama.

### Nilai kosong pada perhitungan - 28 Desember 2026
Jumlah/diskon/pembayaran boleh dikosongkan saat mengetik; bernilai0 untuk perhitungan dan tampil0 saat meninggalkan kolom. Seluruh jumlah0 menampilkan Isi jumlah untuk menghitung dan menonaktifkan tindakan tambah/simpan, bukan harga itemRp0. Halaman opsional0 pada kalkulator menggunakan jumlah lembar langsung. Tarif master kosong tetap belum diatur; override kosong tetap memakai tarif otomatis. Tidak mengubah tata letak yang telah disetujui.

### Nama item dalam kelompok layanan - 28 Desember 2026
Nama item opsional dapat diisi saat Edit Item atau Dynamic Form, tanpa awalan Dokumen. Chat: Fotocopy A4 untuk KTP 5 lembar satu sisi. Pada nota, layanan+ukuran menjadi judul kelompok sekali; setiap nama/jumlah/sisi/tarif/diskon tetap menjadi subitem. Nama kosong tidak diganti nama buatan. A4/F4 menjadi kelompok berbeda. Subtotal kelompok hanya ringkasan tampilan; kuantitas untuk grosir tetap peritem. Berlaku pada preview, detail nota, media cetak dan PDF58/80/A4.

### Nama opsional tetap ditawarkan melalui chat - 28 Desember 2026
FC-A4 -> Apa nama itemnya? Boleh dilewati. Pengguna bisa mengetik KTP atau memilih Lewati, lalu melengkapi jumlah/sisi yang belum ada. Jika pesan awal sudah memuat untuk KTP, pertanyaan nama dilewati otomatis. Pesan lengkap tanpa nama tetap meminta nama/Lewati sebelum menambah. Pilihan Lewati hanya untuk item tersebut; item baru berikutnya kembali ditawarkan nama. Edit item lama tanpa nama tetap opsional melalui form.

### Label diskon nota - 28 Desember 2026
Diskon persen menampilkan Diskon(5%) diikuti potongan Rupiah aktual; nominal menampilkan Diskon diikuti Rupiah tanpa persen. Berlaku pada preview, detail tersimpan, media cetak dan PDF. Diskon item memakai pola sama dengan label Diskon item. Nilai Rupiah snapshot tetap acuan, tidak diubah untuk kebutuhan label. Nota lama tanpa metadata jenis/nilai tetap ditampilkan sebagai nominal.

### Nama pelanggan wajib - 28 Desember 2026
Nota/draft perlu nama pelanggan sebelum simpan/cetak/preview. Jika kosong, peringatan di bawah kolom nama dan fokus diarahkan ke sana. Mengetik nama tanpa menyimpan ke daftar pelanggan diperbolehkan. Jalur draft membuka checkout dan menawarkan Simpan Draft setelah nama diisi. Nama dapat diisi lewat chat atas nama Budi. Nota lama tetap dapat dibaca; penyimpanan ulang melalui editor meminta nama, sedangkan tindakan status/pembayaran historis tidak terhalang.

### Riwayat pembayaran dari detail - 28 Desember 2026
Riwayat dibuka sebagai dialog pada halaman Transaksi yang sedang digunakan. Tutup/X kembali ke detailnota asal; Tutupdetail kembali daftar dengan tab/filter/pencarian tetap. Pembayaran&piutang tetap dapat dibuka melalui Transaksi -> tabPembayaran&piutang. Tidak mengubah desain modal atau alur nominal pembayaran.
