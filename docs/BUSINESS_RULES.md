# Aturan bisnis

## Phase 01.3 — nota dan ukuran kertas (riwayat keputusan subfase)

- Harga per item dihitung oleh engine 01.2 memakai master layanan + ukuran kertas yang dipilih, lalu snapshot item menyimpan ukuran, tarif efektif, tier, jumlah sisi, subtotal dan diskon item. Transaksi historis memakai snapshot, tidak lookup master terbaru.
- Tarif ukuran/layanan adalah konfigurasi mock. Daftar ukuran prototype A3/A4/A5/F4/Legal/Letter/Custom. CRUD, default, favorit, aktivasi ukuran dan master tarif lengkap selesai sebagai katalog demo pada Phase 01.6.
- Diskon item sudah dikurangkan dari subtotal item; diskon nota dikurangkan sesudah penjumlahan total item. Keduanya nominal/persen mengikuti engine: persen integer 0–100 dan Math.round Rupiah; diskon melebihi subtotal ditolak.
- Pembayaran awal disimpan sebagai payment valid sampai sebesar total. Kelebihan uang ditampilkan sebagai kembalian dan tidak dicatat sebagai pembayaran/piutang negatif. Sisa = max(0,total−pembayaran valid).
- Draft disimpan di mock repository dengan tanda draft, dapat dilihat pada Daftar Transaksi, dan tidak masuk jumlah/nilai/penerimaan/piutang Dashboard. Menyimpan draft dan nota menggunakan model yang sama; workflow edit transaksi final ditambahkan pada Phase 01.4.
- Preview nota adalah preview UI demo. Tidak ada cetak/share native.

## Phase 01.2 — keputusan Calculation Engine disetujui pengguna

- Harga grosir opsional pada setiap layanan; metode all-units. Satu tier terpilih berdasarkan kuantitas item mengenakan tarif tier itu pada seluruh unit item. Bukan progresif.
- Tier dipilih per item transaksi, tidak digabung dengan item lain. Fotokopi/print memakai jumlah lembar fisik; layanan lain memakai satuan layanan.
- Untuk copy bolak-balik, lembar dua sisi = floor(halaman/2) × rangkap; lembar satu sisi = halaman modulo 2 × rangkap; kuantitas fisik acuan tier = jumlah lembar dua sisi + satu sisi. Subtotal tetap lembar dua sisi × tarif dua sisi + lembar satu sisi × tarif satu sisi.
- Tarif satu dan dua sisi diatur terpisah. Tidak menurunkan tarif dua sisi otomatis dari tarif satu sisi.
- Tier memakai minimum quantity, dimulai 1; batas maksimum adalah satu kurang dari minimum tier sesudahnya; tier terakhir tidak berbatas atas. Minimum integer positif dan unik. Tarif integer Rupiah nonnegatif. Editor tidak mengubah tarif otomatis. Dampak total yang turun saat melewati batas grosir mengikuti tarif yang dimasukkan pengguna dan tidak lagi menampilkan peringatan.
- Override manual satu sisi dan dua sisi adalah input Rupiah integer nonnegatif yang independen. Setiap sisi yang kosong memakai tarif otomatis pada tier yang berlaku; sisi yang diisi memakai override item tersebut. Tidak ada pengalian tarif satu sisi untuk membentuk tarif dua sisi. Layanan satuan tetap memakai satu override. Reset sisi mengembalikan sisi itu ke tarif otomatis. Override tidak mengubah master. Snapshot menyimpan tarif otomatis dan aktual kedua sisi serta nilai override yang diisi.
- Diskon nominal atau persen diterapkan setelah subtotal tier/override. Persen 0–100 integer; pembulatan persentase menggunakan Rupiah terdekat (`Math.round`). Diskon tidak boleh melebihi subtotal.
- Snapshot kalkulasi merekam layanan, satuan, kuantitas fisik, breakdown sisi, minimum tier, tarif otomatis dan tarif aktual tiap sisi, nilai override per sisi, sumber harga, subtotal dan diskon. Snapshot masuk ke model nota Phase 01.3 dan tersimpan di SQLite Windows Phase 03.

## Arsip rancangan V1.1 sebelum persetujuan Phase 01.2 (superseded)

Bagian ini merekam pertanyaan sebelum pengguna menyetujui aturan Volume Pricing Phase 01.2. Ketentuan yang bertentangan telah digantikan oleh keputusan Phase 01.2 yang disetujui di atas.

### Mode cepat dan kuantitas

Quick dan terperinci memakai engine/model yang sama. Jumlah halaman, lembar fisik dan sisi cetak bukan satuan yang saling menggantikan. Input langsung harus memiliki satuan/sisi yang jelas agar tidak melewati rumus bolak-balik. Nama pelanggan tetap opsional; tipe customer:string pada kode saat ini dapat berisi string kosong tetapi belum memodelkan identitas opsional secara eksplisit.

### Volume pricing: keputusan wajib sebelum implementasi

| Pertanyaan yang harus disepakati | Alternatif / dampak |
| --- | --- |
| Kuantitas acuan | Lembar fisik, sisi/halaman, per rangkap atau jumlah seluruh rangkap |
| Pengelompokan | Per item, layanan sejenis dalam satu nota, atau seluruh nota; beda ukuran/sisi tidak boleh digabung tanpa aturan |
| Metode tier | Satu tarif untuk seluruh kuantitas yang memenuhi batas, atau tarif progresif per rentang |
| Batas rentang | Inklusif/eksklusif; batas terakhir terbuka; rentang kosong memakai tarif dasar atau ditolak |
| Cakupan tarif | Satu sisi/dua sisi, kertas, jenis print dan biaya tambahan |
| Urutan biaya | Harga dasar/tier → override → diskon → pembulatan; urutan final wajib disetujui |
| Override | Kapan boleh, alasan wajib atau tidak, dan kapan kembali otomatis |
| Edit/duplikasi | Mempertahankan snapshot atau menawarkan hitung ulang dengan konfirmasi |
| Validasi | Batas kuantitas integer positif, tarif integer nonnegatif, urutan rentang, overlap/duplikasi dan gap |

Contoh untuk memilih metode (bukan tarif produk): 1–99 lembar Rp300 dan mulai 100 lembar Rp250; untuk 120 lembar, metode seluruh kuantitas menghasilkan Rp30.000, sedangkan progresif menghasilkan 99 × Rp300 + 21 × Rp250 = Rp34.950. Jangan memilih metode diam-diam.

Rancangan snapshot item menyimpan identitas/nama layanan, parameter kuantitas/satuan/sisi/kertas, tarif dasar dan efektif, acuan/tier/versi aturan saat transaksi serta sumber otomatis/manual. Histori menyimpan perubahan snapshot bila direvisi. Data lama tidak direkonstruksi dengan katalog terbaru.

### Pengingat

Tenggat opsional; tanpa tenggat tidak dianggap terlambat. Usulan: pesanan menunggu/dalam proses yang melewati tenggat mendapat indikator terlambat; selesai mendapat pengingat belum diambil yang terpisah. Sudah diambil/dibatalkan tidak diingatkan. Ambang pengambilan, frekuensi, zona waktu dan notifikasi saat aplikasi tertutup belum diputuskan. Pin tidak mengubah nominal atau status pembayaran.

### Piutang dan histori

Usulan identitas stabil pelanggan/instansi ditautkan opsional pada nota, disertai snapshot nama. Jangan menggabungkan berdasarkan nama saja. Tagihan anonim tidak hilang dari total. Rekap berdasarkan pembayaran valid dan sisa tagihan, bukan laba atau pendapatan diterima. Definisi saldo kini vs saldo per tanggal, pembayaran lintas nota dan pengelompokan instansi perlu persetujuan.

Rancangan event histori: ID event/nota, waktu, jenis tindakan, revisi terkait, perubahan sebelum/sesudah dan alasan. Identitas operator hanya jika ada konteks operator lokal yang benar; jangan menambah autentikasi online. Riwayat pembayaran saat ini bukan audit trail lengkap. Usulan histori append-only melalui repository; prototype in-memory tidak tahan manipulasi dan bukan audit keamanan produksi. Edit nilai setelah pembayaran, kelebihan bayar, pembatalan dan refund masih membutuhkan aturan eksplisit. Jangan menghilangkan penerimaan uang historis hanya dengan mengubah status nota menjadi dibatalkan.

### Backup dan batas produk

Backup lokal otomatis Basic ditargetkan fase 06, Drive Pro fase 08; tanpa langganan wajib. Jadwal, retensi, restore dan penanganan kegagalan dirinci pada fase terkait. Tidak ada klaim fungsi filesystem nyata pada frontend.

- Uang integer Rupiah. Total = max(0, jumlah kuantitas × harga snapshot − diskon nominal).
- Pembayaran valid mengecualikan pembatalan. Piutang = max(0, total − pembayaran valid).
- Lunas jika sisa nol; Bayar sebagian jika pembayaran positif dan masih ada sisa; lainnya Belum bayar.
- Status pesanan: Menunggu, Dalam proses, Selesai, Sudah diambil, Dibatalkan; terpisah dari pembayaran.
- Transaksi dibatalkan dikeluarkan dari ringkasan. Tidak ada hapus permanen.
- Nilai/jumlah mengikuti tanggal nota; penerimaan mengikuti tanggal pembayaran, termasuk nota periode sebelumnya.
- Asumsi prototype: piutang adalah sisa saat ini dari nota periode terpilih, bukan saldo historis akhir periode. Pesanan mengikuti periode terpilih.
- Minggu dimulai Senin; zona waktu perangkat, tampilan id-ID. Hari mencakup seluruh hari kalender.
- Tidak menghitung laba. Perubahan tarif tidak mengubah snapshot transaksi lama.

Kalkulator subfase berikut: dua sisi = floor(halaman/2) × rangkap; satu sisi = (halaman modulo 2) × rangkap; biaya mengikuti tarif lembar fisik + tambahan per rangkap. Manual menerima jumlah lembar fisik. Print warna harus dapat diubah tarifnya.

Belum diimplementasikan/diputuskan: pembulatan diskon persen, kelebihan pembayaran/kembalian, edit nota berbayar dan refund. Konfirmasi aturan sebelum fitur terkait dibangun.


## Aturan prototype Phase 01.5–01.9

- Pengelompokan piutang dilakukan hanya memakai customerId yang dipilih eksplisit; nama tidak dijadikan kunci. Nota tanpa identitas ditampilkan terpisah per nota.
- Pembayaran batal ditandai, bukan dihapus; pembayaran valid dan sisa tagihan dihitung ulang. Nota batal tetap diarsipkan.
- Status order terpisah dari status bayar. Tenggat bersifat opsional. Ambang belum diambil 24 jam setelah status Selesai adalah asumsi prototype sementara; indikator hanya aktif di halaman.
- Tarif satu sisi, dua sisi dan tier dapat berbeda per layanan dan ukuran kertas. Snapshot item historis tidak berubah saat katalog diedit.
- localStorage hanya persistensi katalog demo; bukan database, backup atau jaminan penyimpanan produksi.

## Penerapan Phase 03 — sumber data dan snapshot

- Dalam browser, aturan prototype/mock tetap berlaku. Dalam runtime Tauri Windows, SQLite AppConfig menjadi sumber transaksi, pelanggan, katalog, profil usaha, preferensi, dan template.
- Satu penyimpanan transaksi meng-commit atau rollback bersama baris nota, item, pembayaran, event histori, dan payload domain. Snapshot item tetap menyimpan JSON perhitungan penuh serta kolom tarif otomatis/aktual/override terpisah.
- Harga master hanya dipakai untuk hitungan baru. Membaca nota historis tidak mencari harga master aktif.
- Draft dapat dihapus melalui repository setelah pemeriksaan status draft. Nota final dipertahankan sebagai arsip.
- Customer ID UUID menjadi kunci pengelompokan piutang. Nama tetap opsional untuk nota umum; nota anonim ditampilkan terpisah. Kesamaan nama tidak pernah otomatis menggabungkan pelanggan/transaksi.
- Perubahan nama master tidak mengubah nama snapshot pada transaksi lama. Pelanggan yang dipakai transaksi dinonaktifkan, bukan dihapus destruktif.
- Nomor final memakai prefix tersimpan dan sequence monoton. Alokasi sequence dan simpan nota berada dalam transaksi yang sama; rollback tidak menghabiskan nomor. Nomor yang pernah dipakai (termasuk nota dibatalkan) tidak digunakan ulang. Mengubah prefix tidak mereset sequence.
- Profil usaha, logo, preferensi tampilan/printer, prefix, template nota, margin dan visibilitas field tersimpan lokal; pengubahan setelan tidak menghitung ulang nota lama.

## Receipt, print dan PDF Goal 03

- Satu ReceiptDocument menggunakan data transaksi dan snapshot item tersimpan. Perubahan master layanan, tarif atau template tidak menulis ulang snapshot finansial historis.
- Payment status dihitung dari pembayaran yang belum dibatalkan; nota belum lunas harus menampilkan sisa tagihan dan status parsial/belum bayar secara eksplisit. Draft dan nota batal tetap diberi penanda.
- Dimensi receipt kertas terpisah dari dimensi kertas layanan. F4 default 210×330 mm; A4/A5/A6 dan Thermal 58/80 mm memakai dimensi fisik mm. Custom: width 30–500 mm, height 50–2000 mm. Margin mengikuti pengaturan tersimpan.
- Override sisi dan all-units tier yang ditampilkan berasal dari snapshot item; renderer tidak menjalankan calculation engine untuk menghitung ulang transaksi lama.
- Ekspor PDF tidak mengirim data ke cloud. Save dialog dibatalkan berarti tidak ada file; file existing memerlukan konfirmasi sebelum ditimpa.
- Cetak ulang tidak membuat transaksi atau pembayaran baru. Dialog Windows memilih driver yang terpasang. Hasil cetak fisik hanya dapat dinyatakan setelah diverifikasi terpisah.
- SQLite Android belum diaktifkan; tidak ada migrasi data dari mock/localStorage. Android tetap Phase 07.
# Status aturan yang diverifikasi — Phase 02

Tidak ada aturan bisnis baru yang disimpulkan oleh tes. Otomasi memverifikasi aturan yang telah disepakati: tarif master yang berubah tidak menghitung ulang snapshot transaksi; pembayaran batal tetap di histori namun tidak dihitung sebagai valid; draft tidak merekam pembayaran sampai difinalisasi; status pesanan dan pembayaran terpisah; pembatalan final mengarsipkan nota.

Reminder 24 jam setelah Selesai tetap asumsi prototype yang telah dicatat sebelumnya, bukan notifikasi/aturan jadwal produksi. Piutang tanpa customer ID tetap ditampilkan terpisah per nota. Lihat `TESTING.md` untuk bukti skenario dan batas cakupan.



## Invariant rancangan Smart Input

Smart Input hanya menyiapkan usulan perubahan draft. Angka/satuan/sisi/katalog yang ambigu harus diklarifikasi; jangan menebak tarif, menggabungkan item untuk grosir, membuat master layanan, atau menggabungkan customer ID dari kesamaan nama. Halaman/rangkap, lembar fisik, harga per ukuran, All-Units per item, override kedua sisi independen, diskon/pembulatan, pembayaran, status dan snapshot mengikuti engine/aturan yang sudah disetujui. Nama tetap opsional. Simpan final membutuhkan konfirmasi eksplisit rekap terbaru dan repository atomik yang sama. Undo sesi tidak membatalkan nota atau pembayaran historis. Rancangan lengkap di SMART_INPUT.md; tidak mengubah aturan finansial atau schema.
### Sesi editor bukan transaksi
Pemulihan input sementara tidak membuat nota, tidak mengalokasikan nomor final, tidak mencatat pembayaran sah, dan tidak masuk Dashboard/piutang/laporan. Uang diterima yang ada dalam sesi tetap teks input sampai pengguna menyimpan nota final melalui validasi yang sama. Simpan Draft tetap eksplisit dan tidak mencatat pembayaran. Konfirmasi meninggalkan halaman membuang sesi tanpa mengubah draft/nota historis yang sudah tersimpan. Clear sesi berjalan atomik dengan save transaksi; kegagalan save mempertahankan sesi. Aturan tarif, snapshot dan pembulatan tidak berubah.
### Usulan pemisahan pembatalan dan penghapusan
Aturan yang berlaku tetap: final dibatalkan sebagai arsip, penghapusan fisik hanya draft. Permintaan soft delete final, Tempat Sampah/pemulihan/purge untuk Basic dan Pro dicatat di TRANSACTION_DELETE.md. Usulan syarat tanpa pembayaran aktif, restore tanggal/status asli, purge detail dengan registry minimum dan penggabungan reservasi nomor pada restore membutuhkan persetujuan. Tidak ada perubahan business rules, schema atau perhitungan oleh pembaruan rancangan ini.
### K01-K05 disetujui dan diimplementasikan

Final boleh masuk Tempat Sampah hanya tanpa pembayaran aktif; pembayaran tidak dibatalkan otomatis. Silang tetap untuk pembatalan. Transaksi terhapus dikeluarkan dari ringkasan, laporan, pesanan dan piutang aktif. Pemulihan memakai ID, status, tanggal, customer ID, snapshot dan pembayaran semula; Dibatalkan tetap Dibatalkan.

Hapus permanen hanya dari Tempat Sampah dan membutuhkan konfirmasi kedua dengan mengetik nomor nota. Rincian/histori hilang, tetapi nomor/ID minimum dan invoice_request tetap dicadangkan. Cadangan lama tidak ikut dihapus. Nomor final tidak dipakai ulang setelah ganti prefix, purge, restart atau restore lama pada instalasi yang sama. Tidak ada purge otomatis. Basic dan Pro mendapat fungsi yang sama. Lihat TRANSACTION_DELETE.md dan TESTING.md.

## Goal SI - aturan penerapan input
Parser hanya menyiapkan data dan tidak menetapkan harga/statuslunas/customerID secara spekulatif. Item selalu memakai helper/engine yang sama dengan manual, tier peritem, sisi independen dan snapshot aktual. Halaman sumber dan lembar fisik tidak boleh dicampur tanpa klarifikasi. Nominal/kuantitas harus bilangan bulat valid; metode pembayaran belum jelas harus dipilih. Diskon nota tidak boleh melebihi tagihan. Uang diterima yang diketik belum menjadi pembayaran sampai simpan final.

Simpan/draft/cetak tetap memerlukan tindakan eksplisit pada workflow lama; chat tidak menambah SQL baru, nomor final atau payment otomatis. Undo hanya perubahan workspace sebelum commit dan tidak menimpa perubahan manual lain yang tidak cocok. Memilih nama pelanggan lewat chat mengosongkan customerID pilihan lama; tidak menggabungkan orang berdasarkan nama. Perubahan master tidak mengubah snapshot historis.
## Workflow v2 - keputusan pengguna 26 Desember 2026
Nota biasa baru menggunakan status pekerjaan **Selesai**. Opsi Pesanan tertunda menggunakan **Menunggu**. **Sudah diambil** hanya setelah pengguna secara eksplisit mengonfirmasi pekerjaan telah diserahkan. Draft/editor dan transaksi lama mempertahankan statusnya; tidak melakukan pembaruan massal. Status pekerjaan tetap independen dari Lunas/Bayar sebagian/Belum bayar. Selesai tetap berarti pekerjaan selesai dan belum otomatis diambil.

Lunas mengisi uang pas dan tetap dapat memasukkan uang lebih untuk kembalian. DP meminta nominal positif di bawah total. Belum Bayar menyimpan pembayaran nol. Pembayaran sah tetap dibuat pada penyimpanan final, bukan saat chat memahami kata DP. Draft tetap tidak menerima pembayaran. Nota tanpa identitas pelanggan tetap diperbolehkan; piutang anonim terpisah per nota dan rekap pelanggan tetap berdasarkan customer ID. Harga, diskon, snapshot, K01-K05 dan registry nomor tidak berubah.


## Workflow v2.1 - Conversation-first (27 Desember 2026)
Percakapan menanyakan satu slot yang kurang (layanan, ukuran, jumlah/halaman/rangkap, sisi, tarif). Jawaban teks dan quick reply memakai followUp yang sama. Input lengkap langsung masuk rekap melalui proposalToItem/itemCalculation; koreksi chat mempertahankan ID, Edit Item membuka form opsional. Pertanyaan sebelumnya tetap menjadi pesan riwayat; proposal pending tersimpan dalam JSON sesi/draft existing. Form memakai label pada nilai yang dikenal dan isian satu/dua sisi yang jelas.

Tarif Rp0 yang terpakai memerlukan konfirmasi gratis eksplisit per item/ukuran/sisi. Tarif dua sisi yang belum tersedia ditanyakan, tidak diam-diam memakai tarif satu sisi. Manual, Kalkulator dan Smart Input memakai pricingReadiness/confirmFreePrices. Diskon penuh bertarif positif bukan layanan gratis. Minimal satu layanan aktif dengan konfigurasi dan tarif yang dapat dihitung diperlukan untuk input manual/kalkulator; tidak mewajibkan semua master diisi dan tidak menyuntikkan tarif contoh ke data usaha.

Layanan baru: nama/jumlah/satuan dibaca dari pesan yang jelas, tarif diminta, lalu pilih Simpan sebagai layanan baru atau Gunakan sekali saja. Pilihan master menulis lewat updateCatalog setelah konfirmasi; sekali-pakai menyimpan customService pada item JSON dan snapshot, bukan katalog alternatif. Semua memakai engine lama. Metadata ikut draft/restart, tanpa tabel transaksi baru.

Rentang grosir eksplisit dan migration disetujui pengguna melalui jawaban Setuju rancangan rentang dan migration. PriceTier.maximumQuantity: angka batas akhir, null tanpa batas; field tidak ada mempertahankan aturan legacy. Migration005 menambah maximum_quantity/explicit_range serta trigger overlap, tanpa drop/recreate. Semua rentang eksplisit dimulai1 untuk rentang pertama; celah boleh, overlap/terbalik/pecahan ditolak. Di luar rentang memakai tarif dasar; jika belum siap tanyakan tarif/gratis. Editor menyimpan sekumpulan rentang setelah valid. Sesuai revisi pengguna27 Desember2026, saat batas akhir diedit pada draft, awal rentang berikutnya otomatis menjadi batas akhir+1; tarif dan batas akhir lainnya tidak ikut diubah. Tidak melakukan pembaruan massal konfigurasi tersimpan. Preview memakai itemCalculation yang sama. Snapshot mencatat batas terpilih dan konfirmasi gratis; snapshot lama tidak dihitung ulang. Backup schema5 dapat memulihkan v3/v4 lewat salinan staging yang dimigrasi; file sumber tidak diubah.

Smart Voice/model, sinkronisasi dan Goal05 tetap ditunda. Detail rancangan docs/WORKFLOW_V2_1_DESIGN.md. Quality gates/artifact final dicatat setelah build dan QA, bukan diasumsikan PASS.

Aturan batas maksimum turunan pada bagian Phase01.2 tetap berlaku untuk konfigurasi legacy; konfigurasi yang disimpan eksplisit mengikuti batas akhir yang dimasukkan pengguna. Aturan lama Rp0 cukup petunjuk telah digantikan persetujuan v2.1: Rp0 perlu konfirmasi gratis eksplisit saat digunakan.
