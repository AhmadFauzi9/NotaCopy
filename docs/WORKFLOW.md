# Workflow NotaCopy

## Acuan workflow native terkini — 26 Desember 2026

Windows dan Android native memakai SQLite. Browser tetap demo. Di Android QA, pengguna telah menyimpan PDF dan cadangan .notacopy melalui pemilih dokumen, memulihkan data dengan konfirmasi, memilih logo serta membatalkan dialog cetak dan share sheet. Berbagi memakai ACTION_SEND native ketika Web Share API tidak tersedia; membuka chooser bukan bukti file terkirim. Cadangan otomatis hanya berjalan ketika aplikasi aktif, dengan snapshot privat Android; ekspor manual dibutuhkan agar file dapat dibawa keluar aplikasi. Draft tersimpan dapat dibuka ulang setelah restart. Pembayaran hanya dicatat saat finalisasi, tanpa autosave transaksi final. Keyboard angka dan scroll panel pembayaran telah dikonfirmasi pengguna. Batas verifikasi ada di GOAL04_ACCEPTANCE.md.

Bagian historis berikut tetap disimpan; status implementasi/pengujian terkini merujuk matriks penerimaan.

## Goal 03 - cetak dan PDF

Preview, cetak, PDF dan cetak ulang memakai receipt dari transaksi tersimpan. Print membuka preview WebView2 dan menggunakan driver Windows. Pembatalan preview tidak mengubah nota atau pembayaran. Hasil cetak fisik dan pengiriman print job perlu diverifikasi pada printer/driver yang dipakai. PDF dapat dilampirkan manual melalui WhatsApp.

## Status penggunaan

Phase 01 menyediakan prototype frontend dengan data fiktif. Phase 02 memvalidasi interaksi browser. Detail test otomatis, batas cakupan, screenshot, dan checklist pengguna terdapat di `TESTING.md`.

## Workflow yang diuji

1. Dashboard menampilkan nilai transaksi, penerimaan, piutang, pesanan dan transaksi terbaru secara terpisah. Reset data demo meminta konfirmasi.
2. Kalkulator menerima fotokopi satu sisi/bolak-balik, halaman/rangkap atau input lembar manual; menampilkan hasil engine, tier, override, diskon dan validasi.
3. Quick Transaction memilih layanan favorit atau pencarian nama/kode, menerima kuantitas langsung dan memakai engine/model/repository yang sama dengan mode terperinci. Shortcut desktop tersedia beserta tombol touchscreen.
4. Invoice Builder terperinci menambah/mengubah/menghapus item, ukuran dan tarif per item, rincian kalkulasi, diskon, pelanggan opsional, catatan dan tenggat.
5. Draft tersimpan di mock repository, dapat dibuka lagi untuk diedit dan difinalisasi. Draft tidak ikut nilai transaksi final dan tidak mempunyai pembayaran aktif.
6. Nota final menyimpan snapshot harga/ukuran/tier. Mengubah master harga tidak mengubah transaksi lama. Preview dan cetak menggunakan browser.
7. Daftar Transaksi mencari/filter/detail/edit/duplikasi/pin. Nota final yang dibatalkan tetap diarsipkan; draft dapat dihapus dengan konfirmasi. Riwayat event prototype bukan audit log produksi.
8. Pesanan mengelola status, pin, pencarian, tenggat dan indikator. Status order terpisah dari status pembayaran; reminder hanya tersedia ketika aplikasi dibuka.
9. Pembayaran mendukung pembayaran awal/lanjutan, riwayat, metode dan pembatalan tercatat. Piutang memakai ID pelanggan eksplisit; nota tanpa identitas ditampilkan terpisah per nota.
10. Layanan mengelola tarif per layanan/ukuran, tier dan status katalog demo. Perubahan katalog diterapkan pada transaksi baru.
11. Laporan memfilter rentang transaksi/pembayaran dan memisahkan total nilai, penerimaan serta piutang. Tidak menghitung laba. Pengaturan bersifat demo sementara.
12. Template memiliki preview browser. Backup, restore, Drive, export dan lisensi diberi label simulasi dan tidak membuat file atau mengaktivasi produk.

## Batas persistensi dan platform

Transaksi, pembayaran, dan riwayat memakai mock in-memory; refresh memulihkan data contoh. Katalog demo memakai localStorage melalui repository/provider. Tidak ada SQLite produksi, HTTP backend, server lokal, printer native, notifikasi background, filesystem backup nyata, Drive, aktivasi lisensi, sinkronisasi, atau klaim offline installable.

## Phase 03 Windows SQLite

Saat runtime Tauri berjalan, repository SQLite memuat transaksi, pelanggan, katalog, profil, preferensi dan template sebelum modul dipakai. Browser tetap memakai mock repository dan tidak menjadi fallback ketika invoke native gagal.

1. Pada Buat Nota, cari/pilih pelanggan tersimpan, tambah atau ubah pelanggan, atau lanjut tanpa customer ID. Mengubah nama master tidak mengubah snapshot nama transaksi lama. Pelanggan bertransaksi dinonaktifkan, tidak dihapus.
2. Daftar Layanan menyimpan tarif per ukuran, tarif sisi terpisah, tier dan favorit. Save queue menserialkan perubahan; kegagalan commit dilaporkan dan state kembali ke commit terakhir.
3. Pengaturan menyimpan profil, prefix, tampilan dan preferensi printer. Receipt Designer menyimpan logo, format kertas, header/footer, margin dan visibilitas nama/catatan. Preview Buat Nota memakai konfigurasi persisted.
4. Draft tersimpan dengan ID internal. Saat difinalisasi, command native mengalokasikan nomor final dan menyimpan nota dalam satu SQL transaction. Pembayaran awal ikut transaksi; pembayaran lanjutan dan pembatalan memakai repository transaksi.
5. Dashboard, transaksi, pesanan, pembayaran/piutang, katalog, laporan dan editor memakai data context yang dimuat dari repository native. Piutang dikelompokkan oleh ID pelanggan, bukan nama.
6. Jika database gagal, error tampil di shell/provider dan UI tidak menyatakan penyimpanan berhasil. Runtime Tauri tidak memakai fallback localStorage.

Pengujian native Windows klik UI memakai database test dengan application identifier terpisah, lalu menutup dan membuka aplikasi kembali. Hasil baseline Phase 03 tercatat di `TESTING.md`; status Phase 04/05 terbaru ada pada bagian berikut.

## Phase 04/05 — Windows native receipt workflow

1. Aplikasi production membundel frontend tanpa Vite atau backend; transaksi tetap memakai SQLite native. Dialog logo membaca file gambar pilihan pengguna yang berukuran paling banyak 2 MiB.
2. Receipt Designer menyimpan profil/template/format/margin dan ukuran custom ke SQLite. Dimensi custom dibatasi lebar 30–500 mm dan tinggi 50–2000 mm; migration v3 menambah kolom tanpa menghapus data template lama.
3. Preview, cetak, PDF dan cetak ulang memakai ReceiptDocument yang dibangun dari transaksi tersimpan. Item/tarif berasal dari snapshot; master harga tidak dihitung ulang. Status nota menampilkan LUNAS, BAYAR SEBAGIAN, BELUM BAYAR, DRAFT atau DIBATALKAN.
4. Cetak membuka Windows Print UI dari WebView2. Pembatalan dialog tidak mengubah pembayaran atau transaksi; pengguna memilih driver serta ukuran yang dikenali Windows.
5. Simpan PDF membuka native Save dialog. Pembatalan tidak menulis file; file yang sudah ada meminta konfirmasi overwrite. Pengguna dapat membuka PDF dan melampirkannya sendiri ke WhatsApp; NotaCopy tidak mengirim otomatis.
6. Browser memakai browser print/download dan mock repository. Runtime native tidak memakai mock sebagai fallback.

Validasi dialog OS, ukuran dari driver, print job dan hasil fisik dijelaskan pada `TESTING.md`.


## UX Simplification V1.2 — Buat Nota

1. Layanan aktif ditampilkan sebagai kartu favorit dan daftar layanan lainnya. Kotak pencarian mencari nama/kode; Alt+1–Alt+6 tetap dapat menambahkan favorit dengan kuantitas awal satu.
2. Pilih layanan, ukuran kertas, sisi cetak dan jumlah langsung, lalu tekan **Tambah ke nota**. Untuk fotokopi atau print terperinci pilih **Hitung Halaman × Rangkap**. Item tetap dihitung calculation engine yang sama.
3. Item muncul ringkas dengan nama, kuantitas, ukuran, tarif/tier dan total. **Ubah item** membuka parameter, diskon item, serta **Ubah Harga**; override tarif satu sisi dan dua sisi independen dan tersembunyi sampai dibuka.
4. Di sisi pembayaran, nama pelanggan opsional dicari/dipilih dalam satu field; pelanggan umum tetap dapat dipakai. Diskon nota, catatan dan tenggat berada dalam bagian **Opsional**.
5. Masukkan pembayaran/DP atau tekan **Uang Pas**. Total, pembayaran, kembalian atau sisa dihitung otomatis. Tindakan **Simpan Nota**, **Simpan Draft**, **Preview Nota**, dan **Simpan & Cetak Nota** berada bersama ringkasan. Simpan & Cetak menyimpan transaksi lebih dulu, menampilkan nota hasil simpan, lalu meminta UI cetak; hasil cetak tidak pernah diklaim berhasil otomatis.
6. Di mobile, layout menjadi satu kolom dan bar total/tindakan simpan mengikuti layar di atas bottom navigation. Indikator Mode demo tetap berasal dari pemilihan runtime; Tauri menampilkan SQLite lokal.

Tidak ada perubahan schema, migration atau business rules pada V1.2.

## UX Simplification V1.3 — implementasi

Navigasi utama disederhanakan menjadi Beranda, Kalkulator, Transaksi, Pesanan, Laporan, Pengaturan. Buat Nota menjadi tindakan tersendiri. Route lama tetap dipertahankan. Pembayaran dan piutang tersedia melalui tab Transaksi. Pengaturan menyediakan kategori profil, layanan/harga, pelanggan, ukuran, desain nota, printer, cadangan, tampilan, lisensi dan tentang.

Klik layanan langsung menambah item, membuka editor dan memfokuskan input lembar. Parameter dan Ubah Harga berada pada item. Pembayaran dipisahkan ke panel penyelesaian; data pelanggan opsional, DP, Uang Pas, draft dan preview tetap tersedia. Hasil kalkulator dapat menjadi draft nota dari snapshot hasil yang sama. Tidak ada perubahan schema/migration; repository dan business rules dipertahankan. Karakter UI rusak yang teridentifikasi telah diperbaiki.

### Perbaikan nama pelanggan sekali transaksi

Field Nama pelanggan menerima teks bebas tanpa mendaftarkan pelanggan. Daftar saran menyediakan **Gunakan [nama] untuk nota ini saja**; Enter menutup saran dan mempertahankan nama. Mengetik nama atau memilih opsi ini tidak memanggil saveCustomer dan tidak membuat customer ID. Pelanggan umum tanpa nama tetap tersedia. Penyimpanan master hanya lewat tindakan terpisah **Simpan sebagai pelanggan (opsional)**. Nama bebas disimpan sebagai snapshot nama transaksi, bukan master pelanggan.

## Goal 04 — Cadangan data native Windows

Di Pengaturan → Cadangan data, pengguna memilih folder, mengatur jadwal nonaktif/24 jam/7 hari dan jumlah file otomatis 1–30 (default tujuh), lalu memilih **Cadangkan sekarang**. Snapshot disimpan sebagai file `.sqlite` beserta manifest `.notacopy.json`; kedua file perlu tetap berdampingan. Backup otomatis mengecek jadwal saat app mulai dan tiap 30 menit selama app hidup. Aplikasi tidak membuat cadangan ketika ditutup.

Untuk memulihkan, pengguna memilih file `.sqlite`, membaca konfirmasi bahwa data aktif akan diganti, lalu menyetujui. App memvalidasi manifest/checksum, integritas SQLite, foreign key dan kolom schema; membuat backup pengaman; lalu mengganti tabel data secara transaksional. Restore gagal di-rollback dan pesan menyebut lokasi backup pengaman. Sesi browser menampilkan keterangan mode demo dan tidak mengaku membuat file.

## Receipt Design Simplification V1.3

Preview nota, cetak, PDF dan cetak ulang menampilkan ReceiptDocument pelanggan yang dibangun dari transaksi dan snapshot tersimpan. Rincian internal tier, override, tarif otomatis dan histori berada di panel detail internal transaksi. Nota thermal memakai layout vertikal; kertas lebar memakai tabel. Aksi pembayaran dan penyimpanan tetap mengikuti workflow invoice yang sama.

### Penyederhanaan visual pengaturan dan status

Pengaturan dibuka sebagai bagian yang melebar ke bawah pada kartu yang dipilih. Hanya satu bagian dapat terbuka; memilih kartu lain menutup bagian sebelumnya. Status bayar dan status pesanan memakai badge berwarna. Aksi baris dibedakan dengan warna dan ikon, dan pilihan sisi cetak memakai radio yang terlihat.


## UI/UX Optimization ? Pengaturan, layanan, dan desain nota

Pengaturan memakai navigasi kategori di kiri dan panel isi di kanan pada desktop. Pada tablet/mobile, kategori tampil sebagai daftar dan kategori terpilih tampil sebagai detail dengan tombol kembali. Kategori dikelompokkan menjadi Usaha, Preferensi, dan Sistem. Form profil mengelola identitas usaha serta awalan nomor nota saja. Perubahan form yang belum disimpan meminta konfirmasi sebelum berpindah.

Layanan dan harga memiliki pencarian nama/kode, filter aktif, editor yang lebih luas, dan tabel harga grosir pada desktop. Mobile mengubah setiap baris harga menjadi kartu dengan label. Pengaturan ukuran kertas, tarif dasar/satu sisi dan dua sisi, harga grosir, favorit, kode, status, dan snapshot tetap memakai business logic dan repository yang sama. Desain nota menggunakan identitas dari profil usaha dan ReceiptView yang sama dengan nota transaksi.

### Workflow cadangan pada Android

Cadangan terjadwal disimpan pada ruang privat aplikasi selama NotaCopy berjalan. Untuk cadangan yang dapat dipindahkan, pilih ekspor dokumen `.notacopy`; metadata dan checksum dibawa dalam satu arsip. Saat memulihkan, pilih arsip melalui pemilih dokumen. Aplikasi memeriksa arsip sebelum mengganti data dan membuat cadangan pengaman. PDF dapat disimpan lewat pemilih dokumen Android dan dibagikan dari preview bila perangkat mendukung Web Share API. Workflow ini telah diimplementasikan pada source, tetapi belum dapat diuji di runtime Android pada host saat ini.
## Rancangan workflow Smart Input

Input manual/cepat tetap tersedia. Jalur baru yang direncanakan: ketik pesan atau rekam Voice Note → periksa/koreksi transkripsi → normalisasi dan parser aturan → klarifikasi lewat pilihan layanan/ukuran, radio sisi dan input angka → hitung dengan engine yang ada → rekap terbaru → koreksi/undo atau konfirmasi → penyimpanan nota melalui service/repository saat ini. Input ambigu dan perintah simpan tidak melakukan commit otomatis. Pembatalan sesi/undo sebelum commit berbeda dari pembatalan nota final yang tetap memakai workflow arsip dan histori. Detail, contoh dan subfase di [SMART_INPUT.md](SMART_INPUT.md); belum ada UI baru.
### Konsolidasi penerimaan Goal 04

Menambahkan GOAL04_ACCEPTANCE.md untuk memetakan seluruh scope dan membedakan PASS dari pemeriksaan yang belum selesai. Pekerjaan tersisa yang tidak boleh dianggap selesai: recovery input belum disimpan, keyboard/dialog/lifecycle menyeluruh, perubahan status pesanan dan rekonsiliasi laporan native, kualitas ukuran/layout print Android, serta UI backup Windows/checklist manual. Bukti draft tersimpan/restart tidak digunakan untuk mengklaim input yang belum disimpan aman saat kill-process. Pemeriksaan keyboard pengguna sedang diminta; tidak memindahkan halaman QA selama pengguna menjalankan langkah tersebut.

Workflow Android aktual: backup manual .notacopy dan restore sudah diuji melalui SAF; PDF tersimpan melalui save picker; berbagi memakai ACTION_SEND fallback native jika Web Share tidak tersedia. Deskripsi sebelumnya yang menyebut seluruh runtime Android belum diuji telah digantikan bukti pada TESTING.md dan matriks penerimaan. Smart Input tetap hanya rancangan.
### Simpan Draft langsung dari item nota
Tombol Simpan Draft berada sejajar dengan Bayar / Simpan pada halaman Buat Nota, sebelum membuka dialog pembayaran. Desktop menampilkannya pada ringkasan total; mobile memakai bar tindakan tetap dengan total di atas dua tombol sejajar. Tombol draft dinonaktifkan sampai ada item. Pada nota final yang sedang diedit tombol draft tidak ditampilkan. Tombol draft dipindah dari panel pembayaran agar tidak diduplikasi. Draft tetap memakai repository/engine yang sama, tanpa pembayaran; jika pembayaran sempat diisi sebelum kembali ke item, simpan draft ditolak dengan pesan yang terlihat. Tidak menghapus pembayaran secara diam-diam.
### Melanjutkan editor setelah Android membuat ulang proses
Sesi editor sementara diamankan melalui SQLite native saat input berubah. Saat aplikasi dibuka kembali, sesi dipulihkan ke Buat Nota/Lanjutkan draft beserta panel pembayaran bila sebelumnya terbuka; pengguna tetap menekan Simpan Draft atau Simpan Nota untuk mengomit. Menu/tombol Kembali meminta konfirmasi jika ada perubahan belum disimpan. Batal tetap di editor; setuju meninggalkan membuang sesi, sedangkan draft terakhir tetap tersedia. Browser demo hanya menyimpan sesi dalam memori dan tidak menjanjikan recovery setelah browser ditutup.
### Pengisian angka tanpa awalan nol
Kolom jumlah, harga, diskon, pembayaran dan ukuran/margin dapat dikosongkan saat mengganti nilai. Mengetik5 sesudah0 menampilkan5, bukan05. Kolom master numerik yang ditinggalkan kosong kembali ke nilai sah sebelumnya; kolom override kosong tetap berarti tarif otomatis. Validasi lama tetap menentukan apakah nilai boleh dihitung/disimpan. Nomor WhatsApp tetap mempertahankan awalan0. Perubahan ini telah dibundel dan diuji pada APK Android QA.
### Navigasi mobile terbaru
Navigasi bawah berisi Beranda, Kalkulator, Transaksi, Pesanan dan Pengaturan. Tombol Pengaturan langsung membuka pusat pengaturan; tombol menu di header tetap membuka sidebar untuk akses Laporan serta seluruh navigasi utama. Label Lainnya di bawah sudah diganti dan tidak lagi menjadi langkah menuju Pengaturan.
### Panel cadangan demo dan kalkulator lanjutan
Browser: Pengaturan > Cadangan data menampilkan status terakhir, lokasi, jadwal/retensi, tombol cadangkan/pulihkan dan riwayat. Semuanya contoh tampilan nonaktif dengan label Mode demo, tanpa file atau perubahan data. Native mempertahankan workflow backup/restore yang ada.

Kalkulator: buka Harga, diskon dan pengaturan lanjutan melalui Disclosure; grosir, tarif manual independen, diskon dan pengaturan harga dikelompokkan dengan jarak jelas. Lisensi: lihat paket/perbandingan, lalu coba kode di Aktivasi simulasi; tidak ada aktivasi nyata.

Workflow Hapus Transaksi belum aktif. Rancangan alur berbeda dari pembatalan, syarat pembayaran dan Tempat Sampah/pulihkan/purge ada pada TRANSACTION_DELETE.md dan menunggu persetujuan schema/aturan bisnis.
### Transaksi: menu tiga titik dan Tempat Sampah

Ketuk kartu untuk detail atau tiga titik di kanan atas untuk tindakan. Pilih detail, edit, cetak, sematkan, duplikat, pembatalan atau hapus. Pembatalan memakai Dibatalkan; hapus final memeriksa pembayaran aktif. Bila ada, buka riwayat pembayaran dan batalkan secara eksplisit. Nota Dibatalkan juga memiliki riwayat, tanpa menerima pembayaran baru atau diaktifkan kembali.

Setelah konfirmasi hapus, nota masuk tab Tempat Sampah. Menu menyediakan detail hanya baca, pulihkan dan hapus permanen. Pemulihan memakai status/tanggal/ID asli. Purge memerlukan konfirmasi tambahan dengan mengetik nomor nota; rincian hilang tetapi nomor tetap dicadangkan. Hapus draft tetap memakai workflow lama. Arsip terpisah ditunda.

## Goal SI - workflow Smart Chat
Buat Nota > Smart Input. Ketik layanan/ukuran/jumlah/sisi atau halaman-rangkap. Hasil yang lengkap masuk rekap; bila kurang atau ambigu, lengkapi form yang sudah terisi data yang diketahui lalu Gunakan item. Input manual tetap tersedia dan itemnya sama.

Perintah: ubah item1 (ditulis dengan spasi: ubah item 1 20 lembar satu sisi), hapus item 2, undo; ubah item 1 tarif satu sisi 777 atau tarif dua sisi otomatis. Atas nama BuRina hanya mengisi nota; pelanggan tersimpan masih dipilih dari workflow lama. Diskon10persen dan bayar1000tunai dikirim sebagai pesan terpisah sesuai panduan UI. Simpan membuka panel pembayaran; draft/final baru dicatat setelah tombol penyimpanan eksplisit. Preview/cetak/PDF memakai renderer lama.

Voice Note hanya rekaman sementara; transkripsi offline belum tersedia karena model/benchmark ditunda. Tidak ada audio dikirim. Item terapan ikut pemulihan editor SQLite; percakapan/proposal yang belum diterapkan/rekaman tidak dipersistensikan. Lihat SMART_INPUT_IMPLEMENTATION.md untuk grammar dan batas cakupan.
### Optimalisasi Smart Input dan audit data bersama
Lihat [SMART_INPUT_UX_AUDIT.md](SMART_INPUT_UX_AUDIT.md). Form hanya meminta parameter yang kurang; informasi dikenali dapat diubah dari ringkasan. Mobile memakai chat/composer/rekap lipat dan satu total; desktop chat dan rekap berdampingan. Semua item memakai katalog/engine/workspace/repository yang sama. Undo kosong dinonaktifkan, respons dipendekkan, kontrol Voice Note disembunyikan sampai transkripsi tersedia. Tidak mengubah aturan harga/schema; tidak mengunduh model. Hasil browser/native/keyboard/artifact dicatat aktual di TESTING.md/PROGRESS.md; Goal 05 tidak dimulai.
### Kalkulator: pengaturan harga grosir terpusat
Atas permintaan pengguna, form tingkat harga, tombol tambah/hapus dan sakelar master grosir di Kalkulator dihapus dari UI. Bagian Harga grosir kini berisi badge status Aktif/Nonaktif dan tombol Atur harga grosir. Tombol membuka /pengaturan?bagian=services&layanan=<id>&kertas=<ukuran>#harga-grosir; kategori Layanan & harga, layanan dan ukuran terpilih langsung dibuka serta fokus diarahkan ke bagian grosir. Tautan dengan ID/ukuran tidak valid memakai fallback layanan/ukuran tersedia. Pengaturan biasa dan guard perubahan belum disimpan tetap.

Kalkulator tidak lagi memanggil updateCatalog atau menulis master harga. Engine tetap memakai harga grosir otomatis dari katalog; override satu/dua sisi dan diskon untuk hitungan lokal tetap tersedia. Keterangan tarif sementara yang menyesatkan diganti: harga mengikuti pengaturan layanan, tarif manual hanya untuk hitungan ini. Tidak mengubah schema, engine, snapshot atau repository. Master grosir tetap dapat diatur seluruhnya di Pengaturan.

File: CalculatorPage.tsx, SettingsHub.tsx, ServicesPage.tsx, styles/ui-patterns.css; scripts/calculator-wholesale-link-smoke.mjs dan skenario calculator-reports-smoke.mjs diperbarui mengikuti lokasi pengaturan baru. Browser tautan1366/399/320 PASS pada FotokopiF4,PrintwarnaA4,JilidA5: target tepat, tidak mengubah tarif saat navigasi, status master berubah di Pengaturan tercermin di Kalkulator, tidak overflow/errorJS. Default halaman/rangkap dan dua chart laporan PASS. Bukti/screenshot docs/testing/calculator-wholesale-link/. Quality gates/regresi lainnya dicatat setelah selesai. Belum membangun ulang executable/APK untuk perubahan kecil ini; jangan menganggap paket native lama telah diperbarui.
## Workflow Simplification & Smart Chat v2 - menggantikan alur navigasi sebelumnya
Navigasi Android: Beranda - Kalkulator - **Buat Nota** (utama/tengah) - Transaksi - Pesanan. Header menyediakan hamburger, identitas aplikasi/usaha dan ikon Pengaturan; tanpa breadcrumb atau tulisan Mode offline. Mode demo browser tetap diberi tanda. Laporan, master dan konfigurasi tersedia dari sidebar/Pengaturan; route lama dipertahankan.

Buat Nota - pilih layanan/Input Manual atau Smart Input - Bayar / Simpan - pilih Lunas, DP / Sebagian, atau Belum Bayar - **Simpan & Cetak Nota**. Alternatif: Simpan tanpa Cetak; Simpan Draft tetap sebelum checkout. Pesanan tertunda dan konfirmasi penyerahan opsional. Simpan & Cetak menyimpan satu kali, membuka preview dan meminta dialog cetak; pembatalan dialog tidak menghapus nota dan tidak menyatakan cetak fisik berhasil.

Dynamic Form selesai tetap menjadi kartu riwayat yang dapat dibuka; Edit Item memperbarui ID item yang sama. Kartu item terhapus/diurungkan ditandai. Form batal tetap tercatat. Konteks nota aktif dapat dilanjutkan dari sesi/draft tersimpan; tidak mencari nota lain berdasarkan kata "tadi". Pilihan ambigu meminta klarifikasi. Rincian, contoh perintah dan batas: [WORKFLOW_V2.md](WORKFLOW_V2.md). Ini menggantikan keterangan lama bahwa percakapan tidak dipersistensikan; rekaman suara tetap tidak dipersistensikan.

Pembaruan berikutnya: ringkasan hasil form sekarang langsung terbuka sebagai pesan berbaris, tanpa perlu membuka kartu. Contoh Ukuran: A4; Jumlah:50lembar; Dua sisi:50lembar; Tarif dua sisi dan Subtotal masing-masing pada baris tersendiri. Edit Item tetap menggunakan item yang sama; ringkasan konfirmasi sebelumnya tetap tersedia dalam riwayat sesi yang didukung.

## Pembayaran melalui kartu Rekap piutang
Transaksi > Pembayaran dan piutang menampilkan satu Rekap piutang beserta pencarian. Klik tiga titik pada kartu pelanggan/nota untuk Lihat detail, Catat pembayaran, Riwayat pembayaran, atau Batalkan pembayaran sesuai kondisi. Jika ada beberapa nota/pembayaran, pilih yang dimaksud; setiap pembayaran tetap terkait satu nota. Catat pembayaran menawarkan nominal sisa, dapat diubah untuk DP; pembayaran tersimpan setelah Simpan berhasil. Pembatalan selalu memerlukan konfirmasi dan tetap tercatat.

Untuk nota lunas atau dibatalkan, pilih Tampilkan > Semua nota dan riwayat. Riwayat tidak dihapus, hanya dipindahkan ke panel dialog agar halaman utama ringkas. Ringkasan total piutang tidak berubah ketika mencari. Pembeli tersimpan dikelompokkan menurut customer ID; pembeli umum per nota. Detail membaca nota/snapshot yang sama. Akses riwayat dari pembatalan/penghapusan transaksi tetap dipertahankan.


### Smart Input: pengantar form dan tarif belum siap
Pesan pengantar mendahului form; ringkasan tetap tersimpan dalam riwayat. Bila layanan/tarif otomatis belum siap, chat menautkan Pengaturan > Layanan & harga. Nilai nol tidak ditolak otomatis. Ketukan Kirim mempertahankan fokus kolom chat agar pengguna tidak perlu mengetuk dua kali saat keyboard terbuka.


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

Pengguna mengonfirmasi arti mode lembar manual: jumlah lembar fisik,3bolak-balik=3xtarifduasisi. Kalkulator sekarang satu kolom Jumlah rangkap dengan helperlembarfisik dan radio satu/bolak-balik; mode pages dan engine tidak diubah. Handoff quantity/doubleQuantity disesuaikan berdasarkan radio, sehingga jumlah/sisi/ukuran/tarif tetap cocok nota. Browser399/1440 ulang PASS termasuk jumlah3 manualduplex6000 pada tarif1000/2000 dan handoff/draft tanpa itemganda. Lint warning dependensi paperSizes composer diperbaiki; typecheck/lint231unit/buildfrontend PASS. Panduan rinci U01-U08 beserta fixture terpisah dan totalpasti di PANDUAN_UJI_PAKET_LAYANAN.md. BuildWindows/Android berjalan.


## Kalkulator satu form ? preview web 27 Desember 2026
Pengguna menyetujui satu tampilan dengan jumlah dan halaman opsional selalu terlihat, serta mengganti istilah lembar fisik menjadi lembar. Kalkulator copy/print kini tanpa tab mode: halaman kosong menghitung lembar dan radio sisi, halaman diisi menghitung halaman x jumlahrangkap dan radio sisi. Label jumlah berubah sesuai konteks tanpa mengubah angkanya; ringkasan menjelaskan masukan. Engine existing tetap menghitung halaman ganjil/tiers/override/diskon, item handoff menyesuaikan mode sumber. Unit tetap satu kolom jumlah. Ponsel menampilkan form sebelum hasil; desktop berdampingan. Browser320/399/1024/1440 PASS copy3lembar duplex1050,3halaman1rangkap600,2rangkap1200 (tarif250/350), ganti/kosongkan halaman mempertahankan jumlah, halaman0 tidak dihitung, print sheets/pages, unit dan kedua handoff tanpa overflow. Screenshot dan result docs/testing/calculator-one-form/,skripcalculator-one-form-smoke.mjs. Typecheck/lint231unit27file/frontendbuild PASS. Preview http://127.0.0.1:5233/kalkulator berjalan; buka tab otomatis gagal karena nativepipeCUAunavailable, bukan gagalnya previewHTTP200/browserE2E. Tidak build/pasang EXE/APK, tidak mengubahdata native ataupushGitHub. Instruksi pengguna webdahulu sampaifix dicatat diAGENTS.md; artifactnative sebelumnya tetap versi lama dan tidak diklaim memuat previewini.
