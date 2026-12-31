> **Pesanan terbaru:** lima tab, awal Proses, Menunggu lama dipetakan operasional ke Dalam proses, dropdown status diganti tindakan berikutnya, pencarian tunggal dan Bayar langsung. Gunakan [panduan Pesanan](UJI_WEB_PENYEDERHANAAN_PESANAN_QA_0_1_9.md). Pembatalan pengerjaan terpisah ditunda; Batalkan nota existing tetap. S01-S08 tidak berubah.

> **Paket QA terbaru:** gunakan [laporan build dan uji](LAPORAN_BUILD_DAN_UJI_QA_0_1_9.md), [panduan perangkat langkah demi langkah](PANDUAN_UJI_PERANGKAT_QA_0_1_9.md), dan [catatan rilis](RILIS_QA_0_1_9.md). Bagian tahap web atau larangan build di bawah adalah catatan historis sebelum izin build terbaru; jangan memakai hasil perangkat versi lama sebagai PASS paket baru.


> **Keputusan warna terbaru (30 Desember 2026):** atas permintaan pemilik produk, pewarnaan ulang V3 dibatalkan. Warna kembali mengikuti tema Antigravity sebelum V3. Pilihan tindakan, ikon, layout, target sentuh dan dialog pembayaran bersama tetap dipertahankan. Ketentuan palet `--act-*`, larangan transparan global dan hasil audit palet V3 di bawah merupakan riwayat, bukan syarat warna aktif. Lihat [pengembalian warna](PENGEMBALIAN_WARNA_QA_0_1_9.md).

> **Antrean uji terbaru:** gunakan [Daftar uji tersisa tanpa pengulangan](DAFTAR_UJI_TERSISA_TANPA_PENGULANGAN.md) dan HASIL_UJI_TERSISA_2026_12_30.csv. Panduan rinci ini tetap referensi langkah; bukan kewajiban mengulang seluruh skenario yang sudah PASS. HASIL_NOTACOPY_QA_0_1_9.csv merupakan template historis awal, bukan bukti bahwa semua alur belum pernah diuji. S01–S08 tetap dilacak; S08 host tidak ditugaskan ulang manual.

> **Revisi Piutang terbaru:** Piutang kini hanya berdasarkan pelanggan; pilihan Pelanggan/Nota dihapus. Gunakan [panduan web pelanggan](UJI_WEB_PIUTANG_PELANGGAN_QA_0_1_9.md). Tautan Belum lunas/group=nota lama tetap masuk Piutang pelanggan. Satu tagihan aktif memakai Bayar langsung, beberapa memakai Lihat tagihan. U10/U11 dokumen tetap dari Transaksi; U13 memakai dialog pembayaran bersama; U14/U15 tetap melindungi DP/lunas/koreksi. S01–S08 tidak dihapus atau dianggap PASS perangkat. Hasil/panduan pengelompokan Nota sebelumnya menjadi historis.

# Panduan pengujian NotaCopy QA 0.1.9 — tahap web V3

**Belum ada EXE/APK QA0.1.9. Jangan memasang ulang paket lama untuk menguji perubahan ini.**

Laporan: [Action System V3](ACTION_SYSTEM_V3_QA_0_1_9.md), [perkembangan QA0.1.9](LAPORAN_PERKEMBANGAN_QA_0_1_9.md). Hasil manual: HASIL_NOTACOPY_QA_0_1_9.csv. Semua hasil perangkat QA0.1.9 dimulai NOT VERIFIED; hasil paket sebelumnya tidak disalin.

## A. Persiapan dan cara mengisi

1. Untuk tinjauan sekarang, buka http://localhost:5174. Periksa Tentang aplikasi menunjukkan **0.1.9 (Web QA)**. Ini mode web/demo, bukan database usaha pada aplikasi terpasang.
2. Catat mode terang/gelap dan ukuran layar. Uji 320,399,768,1440px melalui browser; hasil ini ditulis sebagai PASS web/manual, bukan PASS perangkat.
3. Gunakan nota uji. Jangan memasukkan pembayaran palsu pada tagihan pelanggan nyata, menghapus file/data pengguna, uninstall atau reset database.
4. Utamakan U13, U10/U11 bagian browser, U14, U15, U20, V05 dan X01–X06. Langkah native/file/cetak/printer/Google/scheduler yang tidak tersedia di web ditandai SKIPPED pada web, **NOT VERIFIED** pada perangkat.
5. U01 dan S01–S08 di bawah adalah rencana QA perangkat berikutnya. Jalankan setelah pemilik produk menyetujui web dan paket baru tersedia. Jangan mengubah pengaturan akun/jadwal perangkat hanya untuk mengisi PASS web.
6. Saat paket berikutnya disetujui, cocokkan manifest/identity/signing dengan QA terpasang. Android code1009 punya masalah startup historis; hotfix1010 dipertahankan sebagai baseline source. VersionCode paket berikutnya belum dialokasikan pada tahap web ini.
7. Setiap skenario: catat PASS/FAIL, langkah yang gagal, platform, tema, screenshot dan catatan. PASS otomatis, PASS web/manual, PASS perangkat nyata, FAIL, SKIPPED dan NOT VERIFIED dipisahkan.
8. Scheduler native tetap opt-in dan memakai engine existing. Windows perlu pengguna pemilik kredensial sudah login. Android dapat tertunda dan tidak dijanjikan eksekusi tepat menit/setelah force stop.

## B. Urutan berdasarkan risiko

Pada tahap perangkat berikutnya mulai **U01 → S01 → S02 (Windows)/S03 (Android) → S06 → S05 → S07 → C10 → U12–U15**. Pada tinjauan web mulai U13 dan X01–X06. Lanjutkan kartu, tampilan, laporan dan fitur lain. Uji kedua tema saat memeriksa tampilan. Pemulihan C10 hanya pada data QA.

| Skenario lama | Diuji satu kali melalui |
| --- | --- |
| U01?U08, U10?U15, U17, U20?U21 | Langkah U dengan nomor yang sama di bawah. |
| U09, V04 | C02/C03/C05 untuk kartu lokal baru. |
| U16, C08/C09 | C10 untuk unduh, batal, verifikasi, restore dan idempotensi. |
| U18 | S07 untuk pergantian akun dan persetujuan jadwal. |
| U19, bagian busy C11 | S05 untuk offline/retry dan tombol saat proses. |
| V01 | U04 dengan tambahan item terakhir dan keyboard. |
| V02 | V02 untuk feedback solid. |
| V03, C07 | C07 untuk kartu Drive baru. |
| V05, C04 | V05 untuk jangkauan kontrol, nama panjang dan kedua tema. |
| C01 | U01 untuk identitas paket. |
| C06, sisa C11, C12 | Langkah C06, C11 dan C12 di bawah. |

## C. Stabilitas dan fitur inti

## U01 — Memasang pembaruan tanpa kehilangan data

> Rencana perangkat berikutnya. Belum ada installer QA0.1.9; jangan menjalankan pemasangan pada tahap web.

**Tujuan:** memastikan versi baru menggantikan versi QA lama dengan aman.

**Platform:** Windows dan Android.

**Kondisi awal:** persiapan bagian A selesai; aplikasi QA lama masih terpasang.

1. Windows: jalankan EXE di atas. Ikuti langkah pemasangan biasa. Tidak seharusnya ada pilihan `Uninstall NotaCopy` / `Don't uninstall` untuk pembaruan NSIS QA yang sama.
2. Android: buka APK, lalu pilih pembaruan/pemasangan di atas aplikasi yang ada. Jangan memilih uninstall.
3. Buka aplikasi dari Start Menu Windows atau ikon NotaCopy QA Android, tanpa menjalankan XAMPP, Vite atau terminal.
4. Buka **Pengaturan → Tentang aplikasi**. Periksa versi paket yang nantinya disetujui; pada tahap web harus **0.1.9 (Web QA)**.
5. Cocokkan tiga nota, draft, layanan, logo, tema, dan email Google dengan catatan sebelum update.
6. Tutup dan buka kembali aplikasi; periksa data sekali lagi.

**Hasil yang benar:** data dan pengaturan tetap; tidak muncul aplikasi QA duplikat akibat identitas berubah. Pemasangan berhasil tidak otomatis membuktikan semua fitur lulus. Windows yang belum memiliki WebView2 mungkin memerlukan komponen runtime tersebut.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______


| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk U01. |

## U02 — Tema gelap, fokus form dan tombol sidebar

**Tujuan:** memeriksa warna terbaca dan layout tetap.

**Platform:** Windows dan Android; sidebar diperiksa pada Windows lebar.

**Kondisi awal:** aplikasi terbuka.

1. Aktifkan tombol tema gelap pada bar atas.
2. Buka Beranda, Kalkulator, Buat Nota, Transaksi, Pesanan, Laporan, dan Pengaturan satu per satu.
3. Tekan kolom pencarian, input angka, textarea, dropdown dan pilihan radio yang tersedia.
4. Periksa teks, latar, border, status pembayaran serta tombol aktif. Fokus input tidak boleh berupa garis putih tebal yang menyilaukan.
5. Di Windows, buka **Buat Nota**. Tombol sidebar tetap biru, tetapi tidak dikelilingi halo pucat permanen. Tekan Tab untuk melihat penanda fokus keyboard.
6. Kecilkan jendela Windows; di Android periksa portrait dan landscape. Pastikan nominal dan tombol tetap terbaca.
7. Matikan tema gelap. Periksa halaman yang sama secara singkat, lalu tutup/buka aplikasi untuk memeriksa pilihan tema tersimpan.

**Hasil yang benar:** warna mengikuti tema; ukuran/posisi kontrol tetap; tidak ada teks hilang atau isi terpotong. **Kertas preview nota tetap putih adalah perilaku yang benar.**

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______


| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk U02. |

## U03 — Percakapan Smart Input dan warna form edit

**Tujuan:** memeriksa seluruh keadaan Smart Input yang baru diperbaiki.

**Platform:** Windows dan Android.

**Kondisi awal:** mode gelap; layanan fotokopi A4 aktif. Gunakan kode layanan yang benar di aplikasi Anda.

1. Buka **Buat Nota → Smart Input**.
2. Kirim `FC-A4 100 lembar satu sisi`. Jika kode Anda berbeda, ganti `FC-A4` dengan kode tersebut.
3. Saat muncul **Apa nama itemnya?**, periksa warna kotak pertanyaan dan tombol **Lewati**, **Edit isian**, **Batal**.
4. Tekan **Edit isian**. Periksa label, informasi yang dikenali, sisi cetak, input jumlah dan bagian **Ubah Harga** jika ditampilkan.
5. Isi nama `QA warna chat`, periksa jumlah/sisi, lalu tekan **Gunakan item**.
6. Periksa kartu hasil dan subtotal. Pastikan item hanya ditambahkan sekali.
7. Kirim kode layanan saja untuk memunculkan pertanyaan berikutnya. Coba **Lewati** saat pertanyaan nama muncul, kemudian coba **Batal** pada usulan baru yang lain.
8. Di Android, buka keyboard dan kirim pesan; pastikan composer tetap dapat digunakan.
9. Ulangi pemeriksaan warna singkat pada mode terang. Batalkan nota percobaan jika tidak ingin menyimpannya.

**Hasil yang benar:** tidak ada kotak pertanyaan/form putih di mode gelap; teks terbaca; tombol bekerja; pembatalan usulan tidak menghapus item yang sudah dipakai. Tarif mengikuti layanan, bukan contoh harga di panduan ini.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______


| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk U03. |

## U04 — Ubah Harga pada item nota

**Tujuan:** memeriksa kotak tarif manual, warna dan Reset ke otomatis.

**Platform:** Windows dan Android.

**Kondisi awal:** mode gelap; nota baru, layanan fotokopi dipilih melalui kartu.

1. Buka editor item yang ditambahkan, lalu tekan **Ubah Harga**.
2. Pastikan wadah editor gelap, label tarif terbaca, dan teks **Otomatis: Rp…** terlihat.
3. Catat tarif otomatis dan jumlah item. Isi tarif manual satu sisi `450`, gunakan satu sisi dan jumlah `2`.
4. Periksa harga item menjadi **Rp900**, selama tidak ada diskon item.
5. Tekan **Reset ke otomatis**. Pastikan kolom manual kosong dan hitungan kembali memakai tarif otomatis layanan.
6. Di Android, pastikan tombol Ubah Harga dan Reset bisa ditekan dengan jari, termasuk saat keyboard tertutup. Jika tertutup bar bawah, catat screenshot dan posisi gulir.
7. Ubah tema ke terang; pastikan latar dan teks normal, tidak ada perubahan susunan form.

**Hasil yang benar:** warna sesuai tema, reset bekerja, dan tidak ada perubahan tarif master akibat pengisian manual ini. Regresi QA0.1.8 sudah memakai klik/tap browser biasa; sentuhan dan keyboard Android terpasang tetap perlu diperiksa langsung.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______


**Tambahan V01:** tambahkan tiga item QA, buka item terakhir, gulir hingga Ubah Harga/Reset, lalu buka pembayaran dan fokus nama pelanggan/nominal. Coba keyboard terbuka/tertutup dan rotasi. Semua kontrol terakhir harus dapat dijangkau di atas bilah bawah.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk U04. |

## U05 — Profil usaha dan logo

**Tujuan:** memeriksa pemindahan pengaturan dan penyimpanan profil.

**Platform:** Windows dan Android.

**Kondisi awal:** siapkan gambar logo JPG/PNG kecil, maksimal sesuai batas yang ditampilkan aplikasi; catat profil awal.

1. Buka **Pengaturan → Profil usaha**.
2. Windows lebar: foto/logo berada pada kartu kiri dan identitas usaha di kanan. Android: kartu boleh bertumpuk.
3. Unggah logo percobaan, ubah nama/alamat pengujian dan pilih kategori usaha yang sesuai.
4. Simpan perubahan. Buka menu lain, kembali, lalu tutup/buka aplikasi.
5. Periksa profil dan logo tetap. Periksa lingkaran foto di navbar tetap memiliki pembatas terhadap latar.
6. Buka **Desain nota**; pengunggahan foto tidak perlu muncul lagi di sana. Preview tetap dapat menampilkan logo profil.
7. Kembalikan profil awal dan simpan jika perubahan tadi hanya untuk uji.

**Hasil yang benar:** nilai tersimpan, gambar tidak terpotong secara aneh, dan perubahan profil tidak mengganti nomor nota lama.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______


**Tambahan profil:** pilih kategori Lainnya, isi kategori usaha sendiri, simpan, lalu buka ulang. Isian kosong harus ditolak.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk U05. |

## U06 — Desain nota, penomoran dan textarea

**Tujuan:** memeriksa lokasi pengaturan dan form yang dipendekkan.

**Platform:** Windows dan Android.

**Kondisi awal:** catat awalan/digit/metode reset nomor dan header/footer saat ini.

1. Buka **Pengaturan → Desain nota**.
2. Periksa pengaturan penomoran ada di menu ini. Amati contoh nomor saat mengganti pilihan; tidak perlu menyimpan percobaan jika tidak ingin memengaruhi nota berikutnya.
3. Periksa header/footer tidak terlalu tinggi saat pendek. Isi beberapa baris dan pastikan masih dapat diedit atau digulir.
4. Periksa border dan fokus textarea pada tema gelap lalu terang.
5. Simpan satu perubahan teks QA yang mudah dikenali, buka preview, lalu tutup/buka aplikasi dan periksa teks tetap.
6. Kembalikan nilai awal dan simpan. Periksa nota lama tetap memakai nomor aslinya.

**Hasil yang benar:** tampilan form ringkas; penyimpanan sesuai tombol; nota lama tidak dinomori ulang. Jangan mengubah jam/tanggal komputer untuk menguji reset nomor pada data yang ingin dipertahankan.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______


**Tambahan tata letak:** Awalan nomor nota dan Contoh nomor tampil kiri-kanan, termasuk pada HP. Nomor lama tidak berubah.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk U06. |

## U07 — Kartu layanan, ukuran terkunci dan grosir

**Tujuan:** memastikan pilihan layanan satu set tetap berlaku.

**Platform:** Windows dan Android.

**Kondisi awal:** gunakan layanan QA yang ukuran dan tarifnya diketahui.

1. Buka **Pengaturan → Layanan & harga**. Tambahkan layanan khusus uji jika diperlukan, tanpa mengubah layanan usaha.
2. Saat mengaktifkan harga grosir pada layanan baru, periksa rentang awal berjumlah **dua**, bukan tiga. Layanan lama tidak boleh kehilangan rentang yang sudah diatur.
3. Nonaktifkan grosir pada layanan uji untuk hitungan sederhana. Tekan **Simpan perubahan** pada bagian bawah editor layanan dan tunggu feedback berhasil. Penambahan, tarif dan rentang masih berupa draft sebelum tombol ini ditekan; tombol simpan rentang terpisah sudah digabung. Uji juga Batal dan konfirmasi meninggalkan draft mengikuti [panduan Simpan/Batal layanan](PANDUAN_SIMPAN_LAYANAN_DAN_HARGA.md).
4. Buka **Buat Nota**, pilih kartu layanan tersebut. Item langsung memakai layanan pilihan; tidak diminta memilih layanan yang sama lagi.
5. Jika layanan A4, ukuran item tetap A4 walaupun pilihan utama kertas berbeda. Periksa harga satu/dua sisi.
6. Periksa daftar kartu pada Windows lebar dan Android. Tidak boleh ada nominal terpotong atau ruang kosong besar akibat susunan berubah.

**Hasil yang benar:** konfigurasi layanan dipakai sebagai satu set, harga mengikuti sumber tarif yang benar dan data layanan lama tetap.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______


| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk U07. |

## U08 — Label Buang ke Sampah dan pemulihan

**Tujuan:** memastikan label singkat satu baris dan tindakan tetap aman.

**Platform:** Windows dan Android.

**Kondisi awal:** siapkan draft QA dan nota QA final tanpa pembayaran aktif. Jangan gunakan nota usaha asli.

1. Buka **Transaksi**. Tekan menu titik tiga pada draft QA.
2. Pastikan label **Buang ke Sampah** terlihat satu baris.
3. Pilih label tersebut, lalu coba **Batal** di konfirmasi. Draft harus tetap ada.
4. Ulangi dan setujui. Buka tab **Tempat Sampah**, pilih **Pulihkan transaksi**.
5. Periksa draft kembali dengan identitas dan isi yang sama, tanpa duplikat.
6. Pada nota final tanpa pembayaran aktif, coba buang tanpa alasan; aplikasi harus meminta alasan. Setelah alasan diisi dan dipindahkan, periksa tidak tersedia Hapus permanen untuk nota final.
7. Jika ada nota berbayar QA, coba tindakan buang; harus ditolak dan pembayaran tetap.

**Hasil yang benar:** label menu singkat. **Judul konfirmasi masih boleh “Pindahkan ke Tempat Sampah”** agar tindakan jelas. Nota berbayar dilindungi, final tidak dapat dihapus permanen.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______


| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk U08. |

## U10 — Printer Windows native, dialog dan hasil kertas

**Tujuan:** membuktikan pilihan printer tersimpan dan cetak fisik benar.

**Platform:** Windows; Android lihat U11.

**Kondisi awal:** driver printer sudah dipasang, printer menyala/terhubung, kertas tersedia. Gunakan nota QA.

1. Buka **Pengaturan → Printer** pada aplikasi Windows terpasang, bukan web localhost.
2. Tekan **Muat ulang printer**. Cocokkan daftar dengan printer di pengaturan Windows.
3. Pilih metode **Printer Windows**, pilih printer tertentu pada **Printer terpasang di Windows**, lalu **Simpan perubahan**.
4. Tutup/buka aplikasi dan periksa pilihan tersimpan. Default printer sistem Windows tidak boleh berubah akibat pilihan ini.
5. Buka **Transaksi → Daftar Transaksi**. Pada nota lunas tekan **Cetak**; pada nota belum lunas buka **Lainnya (titik tiga) → Cetak ulang nota**. Pada konfirmasi pertama pilih **Batal**. Tidak boleh ada kertas tercetak.
6. Ulangi dan konfirmasi **Cetak**. Periksa printer yang dipilih menerima tepat satu cetakan.
7. Cocokkan pelanggan, nomor, item, total, pembayaran, footer dan ukuran kertas. Periksa margin, teks tidak terpotong, tidak mencetak halaman aplikasi/sidebar.
8. Coba pilihan **Printer default Windows**, lalu cetak satu nota QA. Pastikan tujuannya sesuai default Windows.
9. Matikan/lepas printer sementara. Coba sekali. Windows dapat menerima pekerjaan ke antrean meskipun printer fisik offline; periksa antrean dan pesan aplikasi. Jangan klik berulang karena bisa menambah pekerjaan cetak.
10. Sebelum menyalakan lagi, periksa/hapus pekerjaan QA yang tidak ingin dicetak dari antrean Windows. Jangan menghapus pekerjaan orang lain.
11. Coba metode **Dialog cetak Windows** untuk membuka dialog sistem, lalu Batal.

**Hasil yang benar:** daftar driver terbaca, pilihan tersimpan, Batal tidak mencetak, satu permintaan menghasilkan satu pekerjaan. Pesan berhasil mengirim **bukan bukti kertas sudah keluar**; hasil fisik dan margin harus dicocokkan. Jika tidak punya printer, tandai bagian cetak fisik BELUM DIUJI, bukan PASS.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan printer/driver/ukuran kertas:** ______


| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk U10. |

## U11 — Cetak Android dan simpan PDF

**Tujuan:** memeriksa layanan cetak sistem dan file PDF.

**Platform:** Android; PDF juga Windows.

**Kondisi awal:** nota QA tersedia. Printer Android hanya jika perangkat/layanan cetak mendukung.

1. Buka **Transaksi → Daftar Transaksi**. Pada HP buka **titik tiga → Cetak nota** untuk nota lunas; bila belum lunas pilih **titik tiga → Cetak ulang nota**. Pada desktop nota lunas tetap memiliki tombol Cetak langsung. Di Android, pilih printer melalui layar cetak sistem; coba Batal dulu.
2. Ulangi dan pilih printer yang tersedia atau **Simpan sebagai PDF** jika layanan sistem menyediakannya.
3. Dari Daftar Transaksi buka **Lainnya → Simpan PDF** secara terpisah. Buka file yang disimpan.
4. Cocokkan nomor, pelanggan, ukuran kertas, diskon, total, pembayaran dan sisa dengan detail aplikasi.
5. Pada Android buka **Lainnya → Bagikan PDF**, pilih aplikasi tujuan atau Batal, lalu kembali ke NotaCopy. Ini memakai kemampuan berbagi existing; web/Windows tanpa bridge tidak menampilkan kemampuan palsu.

**Hasil yang benar:** file terbaca dan angka sama. Integrasi Android saat ini memakai layanan cetak sistem, bukan pengaturan Bluetooth/USB thermal langsung. Cetak fisik tanpa perangkat tetap BELUM DIUJI.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______


| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk U11. |

## U12 — Nota baru, DP dan kolom Sisa

**Tujuan:** memeriksa angka dasar dan pembayaran pertama.

**Platform:** Windows dan Android.

**Kondisi awal:** layanan QA-TEST-A4 di atas, pelanggan baru bernama QA Uji 018.

1. Buat nota **504 lembar satu sisi**, tanpa diskon. Isi nama pelanggan, pilih **Lunas**, simpan.
2. Catat nomor nota A. Buka Transaksi dan Detail: Total **Rp151.200**, Dibayar **Rp151.200**, Sisa **Rp0**.
3. Buat nota B, pelanggan yang sama, **432 lembar satu sisi**. Pilih **DP / Sebagian**, isi **Rp110.000**, simpan.
4. Periksa Total **Rp129.600**, Dibayar **Rp110.000**, Sisa **Rp19.600**.
5. Periksa preview/PDF dan ringkasan pembayaran memakai angka yang sama.

**Hasil yang benar:** tidak ada nota ganda, Sisa lunas nol, DP menyisakan Rp19.600, dan status pesanan tidak ditentukan oleh lunas/tidaknya pembayaran.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan nomor A/B:** ______


| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk U12. |

## U13 — Bayar dan lunasi melalui empat akses

**Tujuan:** memastikan empat tombol membuka form Catat pembayaran yang sama, dengan nomor/sisa yang benar, tanpa berpindah ke menu piutang.

**Platform:** web desktop/ponsel sekarang; Windows dan Android native setelah paket baru tersedia.

**Kondisi awal:** siapkan empat nota uji final A–D, masing-masing total Rp100.000 dan DP Rp30.000. Catat nomor, pelanggan dan status pengerjaan. Gunakan data uji, bukan piutang nyata.

1. **Daftar Transaksi:** pada HP buka menu titik tiga A lalu pilih **Lunasi**; pada desktop tekan tombol **Lunasi**. Periksa nomor A, total100.000/dibayar30.000/sisa70.000. Tekan Batal, lalu buka lagi. Tidak boleh ada pembayaran baru karena Batal.
2. Pilih **Sebagian**, isi10.000, simpan sekali. A menjadi dibayar40.000/sisa60.000 tanpa mengubah nomor atau status pengerjaan. Buka lagi, pilih Lunasi, periksa60.000 lalu simpan. A menjadi Lunas dan tombol Bayar/Lunasi hilang.
3. **Detail Nota:** dari daftar tekan Detail B. Periksa rincian, status dan sisa. Tekan Lunasi dekat sisa, pilih Sebagian10.000 dan simpan. Tetap di detail B, sisa60.000. Lunasi60.000; status Lunas. Buka/tutup Riwayat pembayaran melalui disclosure; tidak ada tombol koreksi atau tindakan dokumen di detail.
4. **Pesanan:** cari C. Pada HP dan desktop tekan tombol Bayar hijau langsung. Periksa nomor C/sisa70.000; pilih pelunasan di dialog bersama. Tetap di Pesanan; status pengerjaan sebelumnya tidak berubah, sisa0 dan tombol Bayar hilang. Label tombol kartu selalu Bayar, bukan Lunasi.
5. **Piutang:** cari D, tekan Lihat tagihan, lalu Bayar pada D. Periksa data D. Pilih Sebagian10.000, simpan; buka tagihan lagi dan lunasi60.000. Rekap sesuai pembayaran aktif dan nomor tetap.
6. Pada nota uji yang masih punya sisa, coba Sebagian kosong,0,negatif dan nominal di atas sisa. Simpan tidak boleh dapat dijalankan. Tekan Batal sesudah memeriksa.
7. Pada keempat akses, nota lunas/batal/draft/sampah tidak menawarkan pembayaran tambahan. Riwayat nota lunas tetap tersedia melalui filter Semua nota dan riwayat.

**Hasil yang diharapkan:** satu proses addPayment existing, data nota tujuan benar, cicilan/pelunasan sah; Batal tanpa perubahan. Koreksi historis hanya melalui Piutang. Klik ganda dan perubahan data saat dialog terbuka diuji otomatis dengan adapter terkontrol, bukan diminta dipaksakan pada data usaha.

| PASS/FAIL | Catatan |
|---|---|
| NOT VERIFIED | Isi platform/tema/nomor nota uji dan hasil aktual. |


## U14 — Edit DP dan penguncian nota lunas

**Tujuan:** memastikan edit tidak menambah pembayaran atau menurunkan total di bawah uang yang sudah dibayar.

**Platform:** Windows dan Android.

**Kondisi awal:** buat nota QA lain500 lembar satu sisi, total150.000, DP110.000.

1. Dari **Daftar Transaksi → Lainnya → Edit nota**, ubah nota itu menjadi400 lembar, total120.000. Tekan Tinjau perubahan: tombol **Preview Nota** tetap tersedia dalam modal Total tagihan sesuai revisi pengguna. Buka pratinjau, cocokkan nomor dan isian sementara lalu Tutup; modal Total tagihan dan isian tetap, belum menyimpan transaksi. Setelah itu tekan Simpan perubahan. Tidak ada kumpulan cetak/PDF/bagikan/riwayat/pembayaran tambahan pada halaman Edit final; pratinjau adalah pengecualian yang dipertahankan.
2. Periksa pembayaran tetap110.000 dan tidak ada record pembayaran baru; Sisa10.000.
3. Edit lagi; isi diskon nominal20.000 agar total100.000. Coba simpan: harus ditolak.
4. Ganti diskon menjadi10.000 agar total110.000. Simpan: harus sah dan menjadi Lunas.
5. Buka menu nota lunas. Edit tidak boleh tersedia. Detail tetap informasi; Cetak langsung serta PDF/duplikat dari Lainnya di Daftar Transaksi tetap dapat digunakan.
6. Di Pesanan, status pengerjaan tetap dapat diubah walau lunas.

**Hasil yang benar:** tidak ada pilihan pembayaran tambahan pada Edit final; uang historis tetap; lunas terkunci; pekerjaan tetap independen.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______


| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk U14. |

## U15 — Koreksi pembayaran, pembatalan nota dan duplikat

**Tujuan:** memeriksa perlindungan dan riwayat.

**Platform:** Windows dan Android.

**Kondisi awal:** gunakan nota QA, bukan pembayaran pelanggan sebenarnya.

1. Di **Piutang**, pilih tampilan **Semua nota dan riwayat** untuk menemukan nota lunas B.
2. Buka riwayatnya, pilih **Batalkan** pada pembayaran uji10.000. Periksa informasi sebelum/sesudah.
3. Coba tanpa alasan; coba **Alasan lainnya** tanpa penjelasan. Keduanya harus ditolak. Isi alasan pengujian lalu konfirmasi.
4. Periksa record asli tetap ada sebagai Dibatalkan; Sisa kembali10.000; status pengerjaan tetap. Ini hanya koreksi pencatatan, bukan pengiriman uang kembali.
5. Coba batalkan nota yang masih punya pembayaran aktif melalui arsip. Di Pesanan, menu Batalkan nota hanya muncul jika eligible; nota dengan pembayaran aktif tidak menawarkannya. Validasi domain/native juga harus menolak jika permintaan pembatalan tetap dikirim. Tidak ada pembatalan pengerjaan independen pada tahap ini.
6. Buat nota QA lain tanpa pembayaran; batalkan dengan alasan. Nota batal tidak boleh diedit/dibayar, dan PDF menandai DIBATALKAN.
7. Duplikat nota batal itu. Periksa menjadi draft DRF baru, item dan jumlah sesuai, tanpa membawa pembayaran atau status pembatalan; tidak ada error UNIQUE.

**Hasil yang benar:** alasan dan riwayat tersimpan, pembayaran aktif dihitung ulang, duplikat menjadi draft berbeda, nota lain tidak berubah. Jangan membatalkan pembayaran sah untuk memaksa pembatalan nota.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______


| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk U15. |

## U17 — Membatalkan login Google dan mencoba lagi

**Tujuan:** memeriksa tombol Batal membatalkan sesi sebenarnya.

**Platform:** Windows dan Android.

**Kondisi awal:** gunakan akun QA yang boleh diputuskan; catat akun dan pengaturan jadwal. Jangan menghapus sesi Google global.

1. Jika perlu, putuskan akun melalui aplikasi. Tekan **Hubungkan Akun Google**.
2. Saat browser/pemilih akun terbuka, kembali ke NotaCopy dan tekan **Batal**.
3. Loading harus berhenti dan feedback dibatalkan tampil. Coba selesaikan tab/pemilih akun lama; aplikasi tidak boleh terhubung dari sesi yang sudah dibatalkan.
4. Tekan Hubungkan lagi. Selesaikan percobaan baru; akun dapat terhubung.
5. Pada percobaan terpisah, tolak persetujuan atau tutup pemilih akun. Jika Windows tidak mendeteksi tab ditutup, gunakan Batal; boleh mencoba menunggu timeout sekitar3 menit.

**Hasil yang benar:** bisa mencoba lagi, tidak loading tanpa batas, callback lama tidak mengaktifkan sesi baru. Tidak ada token terlihat. Gagal access_denied harus dijelaskan tanpa memastikan penyebab yang belum diketahui.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______


| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk U17. |

## U20 — Android: tombol Kembali, tarik untuk refresh dan jarak halaman

**Tujuan:** memeriksa kenyamanan interaksi perangkat sebenarnya.

**Platform:** Android; jarak halaman juga Windows jendela kecil.

**Kondisi awal:** tidak ada isian belum disimpan untuk pengujian refresh.

1. Buka Transaksi → Detail nota, perluas Riwayat pembayaran, lalu buka Bayar/Lunasi bila nota eligible. Riwayat adalah disclosure informasi, bukan modal terpisah.
2. Tekan tombol/gestur Kembali Android satu kali. Hanya modal teratas yang ditutup. Tekan lagi untuk menutup modal berikutnya; tidak langsung melompat beberapa halaman.
3. Kembali ke Beranda atau Transaksi, gulir sampai paling atas, tarik ke bawah dan lepaskan.
4. Periksa indikator animasi loading, data tetap dan tidak ada nota ganda. Teks instruksi tarik/lepas tidak perlu tampil terus-menerus.
5. Buka Layanan, Profil usaha, Desain nota dan Cadangan data. Gulir sampai bawah; periksa isi terakhir dan tombol tidak tertutup navigasi/bar aksi serta tidak ada ruang kosong sangat lebar tanpa kebutuhan.
6. Di Buat Nota, ketuk Ubah Harga dan tombol yang dekat bagian bawah. Jika tertutup navigasi, catat menu dan screenshot; jangan menganggap simulasi tap browser sebagai bukti sentuhan Android terpasang sudah benar.

**Hasil yang benar:** modal tutup bertahap, refresh tidak menghapus data, padding konsisten dan tombol dapat dijangkau. Peringatan meninggalkan isian nota yang belum disimpan tetap berlaku.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______


| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk U20. |

## U21 — Laporan lintas bulan dan restore draft yang sudah dihapus permanen

**Tujuan:** memeriksa dua kasus penting yang tidak terlihat dari warna UI.

**Platform:** Windows dan Android.

**Kondisi awal:** hanya data QA; perlu nota dan pembayaran yang memang terjadi pada periode berbeda untuk bagian laporan. Jangan mengubah jam OS untuk memaksa tanggal.

1. Jika ada contoh nota Desember100.000, DP Desember30.000, pelunasan Januari70.000, buka Laporan periode Desember lalu Januari.
2. Pembayaran diterima harus mengikuti tanggal pembayaran:30.000 Desember,70.000 Januari. Rasio Pelunasan Transaksi memakai kelompok nota berdasarkan tanggal nota dan keadaan pelunasan terkini.
3. Ekspor laporan bila tersedia; cocokkan angka dengan definisi di atas. Jika belum mempunyai data lintas bulan, tandai bagian ini BELUM DIUJI; regresi otomatis tetap dilaporkan terpisah.
4. Untuk draft yang dihapus permanen: buat draft QA D, buat backup yang masih memuat D, lalu Buang ke Sampah dan Hapus permanen draft D dengan konfirmasi yang diminta.
5. Pulihkan backup tersebut memakai restore merge. Draft D yang memiliki penanda penghapusan permanen dari versi baru tidak boleh hidup kembali.
6. Ulangi restore: tidak boleh menggandakan rekaman. Nota final tidak boleh mempunyai Hapus permanen.

**Hasil yang benar:** periode laporan konsisten dan penanda penghapusan permanen dihormati. Draft yang dihapus oleh versi sangat lama tanpa penanda penghapusan tidak dapat dikenali secara pasti; laporkan asal versinya. Konkurensi simpan nota saat snapshot/upload **tidak perlu dipaksakan lewat UI** karena sudah mempunyai empat skenario otomatis deterministik pada engine host Windows.

**Hasil laporan:** PASS / FAIL / BELUM DIUJI. **Hasil hapus permanen/pemulihan:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______


| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk U21. |


## D. Kartu, tampilan dan scheduler native

## C02 - Kartu riwayat lokal

**Tujuan:** Kartu riwayat lokal.

**Kondisi awal:** Bagian lokal tersedia dan ada backup QA.

**Platform:** Windows/Android bila bagian lokal tersedia.

1. Buka Pengaturan ? Cadangan data dan gulir ke Riwayat Cadangan Lokal.
2. Periksa ikon, nama, tanggal, jenis, ukuran, Pulihkan dan Hapus pada setiap kartu.
3. Gulir sampai kartu terakhir.

**Hasil yang diharapkan:** Kartu terpisah; tulisan tidak tertutup tombol. Kartu terakhir dapat dijangkau di atas navigasi bawah.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk C02. |

## C03 - Filter jenis cadangan lokal

**Tujuan:** Filter jenis cadangan lokal.

**Kondisi awal:** Ada backup QA manual/otomatis atau pengaman sesuai data yang tersedia.

**Platform:** Windows/Android bila bagian lokal tersedia.

1. Tekan Semua, Manual, lalu Otomatis. Catat jumlah masing-masing.
2. Jika Pengaman tersedia, buka kategori itu.
3. Kembali ke Semua. Baca pesan jika kategori kosong.

**Hasil yang diharapkan:** Jenis dan jumlah sesuai data. Tidak ada batas maksimal 10 baru. Pengaman hanya muncul bila tersedia.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk C03. |

## C05 - Muat ulang riwayat

**Tujuan:** Muat ulang riwayat.

**Kondisi awal:** Daftar lokal/Drive sudah tampil; tidak ada operasi berjalan.

**Platform:** Windows/Android.

1. Catat jumlah dan nama kartu teratas.
2. Tekan Muat ulang, tunggu selesai.
3. Bandingkan jumlah dan nama. Ulangi untuk bagian lain yang tersedia.

**Hasil yang diharapkan:** Riwayat diperbarui sesuai file sebenarnya, tidak membuat backup baru atau kartu ganda.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk C05. |

## C06 - Batal memulihkan backup lokal

**Tujuan:** Batal memulihkan backup lokal.

**Kondisi awal:** Backup QA valid tersedia di bagian lokal.

**Platform:** Windows/Android bila bagian lokal tersedia.

1. Catat nama satu file, lalu tekan Pulihkan pada kartunya.
2. Cocokkan nama pada konfirmasi.
3. Tekan Batal, lalu periksa data belum dipulihkan.

**Hasil yang diharapkan:** Konfirmasi sesuai file; pembatalan tidak mengubah data.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk C06. |

## C07 - Kartu riwayat Drive

**Tujuan:** Kartu riwayat Drive.

**Kondisi awal:** Akun Google QA terhubung dan memiliki file backup.

**Platform:** Windows/Android.

1. Di Cadangan data, tekan Muat riwayat bila daftar belum tampil.
2. Periksa ikon Drive, nama, tanggal, ukuran dan status pada kartu.
3. Periksa baris Unduh & periksa, Pulihkan dan ikon Hapus.
4. Ulangi pada tema terang dan gelap.

**Hasil yang diharapkan:** Nama dapat turun baris; tombol ringkas tidak menutupi nama. Pernah diverifikasi menunjukkan pemeriksaan sebelumnya.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk C07. |

## C10 - Unduh, batal, verifikasi dan restore merge

**Tujuan:** Unduh, batal, verifikasi dan restore merge.

**Kondisi awal:** Database QA aman; akun pengujian dan backup yang isinya diketahui. Ini menggantikan U16/C08/C09.

**Platform:** Windows/Android.

1. Buat nota/draft penanda QA Sebelum Backup 018 dan lakukan Backup Sekarang. Catat nama file.
2. Tekan Unduh & periksa pada kartu itu. Tunggu pesan selesai dan cocokkan nama file asal.
3. Buat nota/draft QA Sesudah Backup 018. Catat pembayaran serta perubahan lokal terbaru.
4. Tekan Pulihkan pada kartu backup pertama. Periksa nama, lalu Batal. Pastikan data tetap.
5. Tekan Pulihkan lagi, baca penjelasan dan konfirmasi. File dipilih harus diunduh/diperiksa ulang sebelum restore.
6. Setelah aplikasi memuat ulang, periksa data yang belum ada ditambahkan, data sesudah backup tetap ada dan perubahan lokal terbaru tidak tertimpa. Periksa cadangan pengaman dan riwayat pembayaran/pembatalan.
7. Pulihkan file yang sama sekali lagi: periksa tidak ada transaksi ganda.

**Hasil yang diharapkan:** Restore merge mempertahankan data lokal. Tidak ada sukses palsu jika unduh/verifikasi gagal. Ini bukan mengembalikan seluruh database ke masa lalu atau sync antarperangkat.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk C10. |

## C11 - Backup lokal tidak valid

**Tujuan:** Backup lokal tidak valid.

**Kondisi awal:** Hanya jika tersedia file uji tidak valid; jangan merusak cadangan usaha.

**Platform:** Windows/Android bila contoh tersedia.

1. Buka kartu yang menampilkan manifest tidak cocok/tidak ada.
2. Periksa tombol Pulihkan.
3. Catat pesan dan kondisi tombol. Jika tidak ada contoh, isi SKIPPED dengan alasan.

**Hasil yang diharapkan:** Pulihkan tidak dapat dipakai pada kartu yang tidak valid. Kasus gagal verifikasi Drive deterministik sudah diuji otomatis.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk C11. |

## C12 - Konfirmasi Hapus tanpa menghapus data

**Tujuan:** Konfirmasi Hapus tanpa menghapus data.

**Kondisi awal:** Ada backup QA yang mudah dikenali.

**Platform:** Windows/Android.

1. Tekan ikon Hapus pada satu kartu lokal/Drive yang tersedia.
2. Cocokkan nama pada konfirmasi.
3. Tekan Batal. Periksa kartu masih tersedia.

**Hasil yang diharapkan:** Konfirmasi memilih file yang benar dan batal tidak menghapusnya. Tidak perlu menghapus file Google untuk uji layout.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk C12. |

## V02 - Feedback tidak tembus

**Tujuan:** Feedback tidak tembus.

**Kondisi awal:** Tema gelap aktif, halaman berisi tulisan di belakang posisi notifikasi.

**Platform:** Windows/Android.

1. Lakukan tindakan ringan seperti Muat riwayat atau simpan pengaturan QA.
2. Perhatikan notifikasi informasi/proses/berhasil/gagal yang muncul secara normal.
3. Pastikan tulisan halaman di bawah notifikasi tidak tembus.
4. Ulangi pada tema terang. Tidak perlu memicu kerusakan data agar muncul pesan gagal.

**Hasil yang diharapkan:** Latar feedback solid dan teks tidak bertumpuk dengan halaman. Lima tone diperiksa otomatis; manual mengikuti kondisi yang tersedia.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk V02. |

## V05 - Jangkauan halaman, nama panjang dan tema

**Tujuan:** Jangkauan halaman, nama panjang dan tema.

**Kondisi awal:** Ada data QA; simpan pekerjaan sebelum berpindah menu.

**Platform:** Windows/Android.

1. Buka Buat Nota, Piutang, Pesanan, Layanan & harga, Desain nota dan Cadangan data bergantian.
2. Gulir tiap halaman sampai akhir; periksa tombol/kolom terakhir tidak tertutup.
3. Buka detail nota dan riwayat pembayaran: tombol modal ringkas tetap terbaca, isi modal dapat digulir.
4. Periksa nama pelanggan/file panjang pada kartu; ulangi tema terang/gelap.
5. Pada HP coba tegak/mendatar dan ukuran teks yang biasa dipakai. Pada Windows coba jendela lebih sempit.
6. Periksa blok editor item/Total tagihan tetap dibedakan dalam mode gelap, serta panah bulat carousel terlihat.

**Hasil yang diharapkan:** Tidak ada overlap permanen, nama tidak tertutup tombol, dan tidak perlu gulir horizontal halaman. Empat akses bayar menggunakan form yang sama; dokumen melalui Daftar Transaksi, Detail tetap informasi.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk V05. |

## S01 - Mengaktifkan background dengan persetujuan

> S01–S08 dipertahankan sebagai regresi native. Seluruh hasil QA0.1.9 masih NOT VERIFIED perangkat; jangan mengisinya dari browser/adapter.

**Tujuan:** Mengaktifkan background dengan persetujuan.

**Kondisi awal:** Akun Google QA terhubung. Jadwal lama boleh tetap tersimpan dari versi sebelumnya.

**Platform:** Windows/Android.

1. Buka Pengaturan ? Cadangan data ? Backup Drive otomatis.
2. Periksa frekuensi/jam lama tetap. Pilihan Jalankan juga saat aplikasi ditutup normal tidak otomatis aktif dari konfigurasi lama.
3. Centang Aktifkan jadwal backup dan Jalankan juga saat aplikasi ditutup normal. Pilih harian beberapa menit ke depan, lalu Simpan jadwal.
4. Baca konfirmasi, coba Batal dahulu. Ulangi dan tekan Setujui & simpan.
5. Tunggu status menyebut Task Scheduler atau WorkManager terdaftar. Jika belum terkonfirmasi, catat pesan dan jangan beri PASS registrasi.
6. Tutup dan buka kembali aplikasi; periksa pilihan/jam/akun tetap.

**Hasil yang diharapkan:** Aktivasi sengaja; status registrasi berdasarkan OS. Tidak muncul menu scheduler baru. Jadwal tersimpan dan tidak mendaftarkan task/worker ganda saat dibuka ulang.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk S01. |

## S02 - Windows backup saat jendela ditutup

**Tujuan:** Windows backup saat jendela ditutup.

**Kondisi awal:** S01 lulus, internet tersedia, pengguna Windows pemilik kredensial sudah login. Ada data QA berubah sejak backup terakhir.

**Platform:** Windows.

1. Buat/simpan satu nota QA penanda.
2. Atur jadwal harian beberapa menit ke depan, simpan dan setujui. Catat nama/jumlah backup terakhir.
3. Tutup jendela NotaCopy. Tetap login Windows; tidak perlu membuka terminal atau Vite.
4. Tunggu melewati jadwal dan beberapa menit pemeriksaan/transfer.
5. Buka NotaCopy kembali. Periksa waktu terakhir terverifikasi dan riwayat Drive.
6. Pastikan ada satu backup operasi yang sesuai; catat waktunya. Buka aplikasi saja tidak membuktikan pekerjaan background: cocokkan waktu bukti dengan rentang saat jendela ditutup.

**Hasil yang diharapkan:** Backup dapat dijalankan runner tanpa UI. Jika waktunya baru setelah aplikasi dibuka, catat belum terbukti background dan lampirkan waktu. Tidak dijanjikan saat logout.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk S02. |

## S03 - Android backup setelah ditutup normal

**Tujuan:** Android backup setelah ditutup normal.

**Kondisi awal:** S01 lulus; internet tersedia dan ada perubahan data QA.

**Platform:** Android.

1. Simpan satu nota QA penanda dan atur jadwal beberapa menit ke depan.
2. Tutup NotaCopy secara normal atau keluarkan dari daftar aplikasi terbaru. Jangan gunakan Force stop/Hentikan paksa untuk skenario ini.
3. Biarkan perangkat memiliki jaringan dan tunggu cukup lama. Android boleh menunda pekerjaan; jangan memakai batas tepat satu menit sebagai syarat.
4. Buka NotaCopy, cocokkan waktu terakhir terverifikasi/riwayat dengan rentang aplikasi ditutup.
5. Jika baru berjalan setelah dibuka atau belum ada hasil, catat waktu, pengaturan baterai dan pesan status; jangan mengisi PASS background dari hasil foreground.

**Hasil yang diharapkan:** WorkManager dapat mengeksekusi tanpa Activity/WebView. Waktu tunduk OS/OEM; tidak ada janji eksekusi setelah force stop.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk S03. |

## S04 - Jadwal terlewat dan restart

**Tujuan:** Jadwal terlewat dan restart.

**Kondisi awal:** Perangkat QA aman, jadwal background aktif dan data QA berubah.

**Platform:** Windows/Android.

1. Atur jadwal beberapa menit ke depan. Simpan dan tutup aplikasi.
2. Restart perangkat sebelum jadwal. Windows: login kembali sebagai pengguna yang sama. Android: biarkan perangkat selesai boot dan terbuka kuncinya.
3. Setelah waktunya lewat dan jaringan tersedia, beri waktu OS bekerja.
4. Buka NotaCopy dan periksa hasil/akun/jadwal.
5. Tidak perlu membuat satu backup untuk setiap hari terlewat. Perubahan zona waktu hanya diuji pada perangkat QA khusus; jika tidak tersedia, catat SKIPPED untuk bagian zona waktu.

**Hasil yang diharapkan:** Jadwal persisten; pemeriksaan menyusul memakai slot/jurnal yang sama tanpa backfill ganda. Windows menunggu login. Batas force stop Android tetap berlaku.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk S04. |

## S05 - Offline, retry dan tombol selama proses

**Tujuan:** Offline, retry dan tombol selama proses.

**Kondisi awal:** Background aktif, akun QA valid dan data QA berubah. Menggantikan U19/bagian busy C11.

**Platform:** Windows/Android.

1. Putuskan internet sebelum jadwal jatuh tempo, lalu tutup aplikasi normal.
2. Biarkan jadwal lewat. Sambungkan internet kembali.
3. Beri waktu retry/WorkManager menjalankan tugas. Buka Cadangan data untuk membaca status bila diperlukan, tetapi catat bahwa ini dapat memicu foreground.
4. Pastikan tidak ada pesan backup berhasil ketika belum terverifikasi. Setelah sukses, cocokkan hanya satu file operasi.
5. Saat transfer normal berlangsung dan UI dibuka, amati tombol tindakan terkunci. Tidak perlu memaksa ketukan bersamaan.
6. Bila retry habis atau perlu login ulang, ikuti pesan UI, jangan reset data.

**Hasil yang diharapkan:** Offline tidak menghasilkan sukses palsu. Retry dan jurnal bertahan setelah proses dibuka ulang; tidak ada backup ganda. Pengujian konkurensi ketat dikerjakan otomatis.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk S05. |

## S06 - Perubahan jadwal dan penonaktifan

**Tujuan:** Perubahan jadwal dan penonaktifan.

**Kondisi awal:** Background aktif; operasi uji sebelumnya sudah idle.

**Platform:** Windows/Android.

1. Ubah jam/frekuensi (coba mingguan dan pilih hari), simpan dan setujui.
2. Tutup/buka aplikasi untuk memeriksa pengaturan tidak kembali ke nilai lama.
3. Matikan Aktifkan jadwal backup, lalu Simpan jadwal.
4. Pastikan status menjadi Tidak aktif dan pekerjaan background tidak lagi terdaftar/aktif setelah diperiksa.
5. Buat perubahan QA lalu tutup aplikasi melewati jadwal lama. Periksa tidak ada upload otomatis baru dari jadwal yang dimatikan.
6. Jika HTTP sudah berjalan saat dinonaktifkan, catat waktunya; request yang telah diterima Google bisa selesai, tetapi tahap baru tidak boleh diteruskan.

**Hasil yang diharapkan:** Pemicu diperbarui tanpa duplikasi dan pembatalan tidak bergantung UI tetap terbuka. Riwayat backup lama tidak dihapus.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk S06. |

## S07 - Akun, logout dan kebutuhan izin ulang

**Tujuan:** Akun, logout dan kebutuhan izin ulang.

**Kondisi awal:** Dua akun QA A/B yang diizinkan Test Users bila OAuth masih Testing. Tidak mengubah Google Cloud production.

**Platform:** Windows/Android.

1. Aktifkan jadwal untuk akun A dan catat identitas/statusnya.
2. Putuskan akun melalui UI. Periksa jadwal berhenti dan background tidak melanjutkan upload.
3. Hubungkan B menggunakan account picker existing. Pastikan jadwal meminta persetujuan lagi.
4. Aktifkan background untuk B secara sengaja. Periksa riwayat/folder akun B, bukan jurnal akun A.
5. Hubungkan A kembali dan periksa pekerjaan lama tetap milik A, tanpa mengirim arsip A ke B.
6. Jika akun QA memang disiapkan untuk uji pencabutan izin, cabut izin akun uji lalu tunggu percobaan berikutnya. Background harus menampilkan perlu hubungkan ulang dan tidak membuka dialog login sendiri. Hubungkan ulang melalui UI. Jika tidak diuji, catat NOT VERIFIED pada bagian revoke.

**Hasil yang diharapkan:** Binding akun berdasarkan identitas Google, bukan asumsi email. Putus/ganti akun membatalkan pekerjaan otomatis terkait; izin ulang hanya lewat UI. Error403 Testing tidak otomatis dianggap bug pemilih akun.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk S07. |

## S08 - Pemulihan setelah proses terputus dan konkurensi

**Tujuan:** Pemulihan setelah proses terputus dan konkurensi.

**Kondisi awal:** Tidak memerlukan tindakan pemilik produk melalui UI.

**Platform:** Pengembang otomatis; manual SKIPPED dengan alasan pengujian deterministik.

1. Baca hasil otomatis pada laporan/manifest: lock lintas proses, jurnal ID remote, snapshot ketika transaksi berlangsung dan retry/restart terisolasi.
2. Jangan memaksa crash, mematikan proses saat restore atau menekan bersamaan untuk mencoba mereproduksi kondisi deterministik.
3. Eksekusi native dengan crash/Google nyata tetap NOT VERIFIED bila tidak ada bukti perangkat.

**Hasil yang diharapkan:** Bukti otomatis dipisahkan dari runtime perangkat. Tidak ada PASS manual yang diambil dari mock/host.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Catat perangkat, tema, langkah yang gagal, pesan dan screenshot untuk S08. |


## E. Catatan hasil

CSV memakai satu baris per skenario/platform yang berlaku. Salin baris bila perlu memisahkan tema atau bagian revoke/zona waktu. S08 dicatat sebagai otomatis dalam laporan dan tidak memerlukan uji manual berbahaya. Untuk kegagalan, tulis langkah, waktu, pesan, versi dan screenshot. Jangan menyertakan token/credential. QA0.1.9 belum diterima sampai tinjauan web dan pengujian perangkat pemilik produk selesai.

## X01 — Warna tema sebelumnya dan hierarki tindakan

**Tujuan:** warna kembali ke tema Antigravity sebelum V3, sementara pilihan tombol dan layout terbaru tetap tersedia.
**Platform:** web 320/399/768/1440; perangkat setelah build disetujui.

1. Periksa Beranda, Kalkulator, Buat Nota, Transaksi, Pesanan, Piutang, Laporan dan setiap kategori Pengaturan dalam kedua tema.
2. Cocokkan warna navigasi, tombol, tab dan menu dengan tampilan sebelum pewarnaan ulang V3; jangan menggunakan palet per fungsi V3 sebagai acuan.
3. Pastikan Detail tetap berfokus pada informasi, tindakan dokumen berada di Daftar Transaksi, dan empat akses pembayaran membuka dialog yang sama.
4. Periksa ukuran tombol, posisi, baris tindakan ringkas, target sentuh ponsel dan label; tidak boleh terjadi overflow atau overlap.
5. Periksa hover, fokus keyboard, loading dan disabled mengikuti tema existing. Feedback tetap berlatar solid dan perbaikan blok gelap tetap ada.

**Hasil yang diharapkan:** warna lama kembali, pilihan tindakan dan layout V3 dipertahankan.
**PASS/FAIL:** ______ **Catatan:** ______

## X02 — Tindakan dokumen tetap ditemukan

**Tujuan:** tidak ada fungsi hilang akibat pemindahan.
**Platform:** web, Windows, Android sesuai kemampuan.
**Kondisi awal:** nota uji belum bayar, DP, lunas, draft, batal dan sampah.

1. Pada daftar desktop periksa Detail, Bayar/Lunasi bila bersisa; pada lunas periksa Cetak. Khusus HP, kartu tidak memiliki baris tombol bawah: Detail, Bayar/Lunasi dan Cetak tersedia melalui menu titik tiga di kanan atas ringkasan. Detail juga dapat dibuka dengan mengetuk kartu/nama pelanggan. Pastikan tidak ada menu pembayaran pada draft/batal/lunas/sampah dan tidak ada tindakan cetak ganda.
2. Buka Lainnya tiap status. Periksa Edit/Lanjutkan draft, Cetak bila belum menjadi tombol langsung, PDF, Bagikan bila Android didukung, sematkan, duplikat dan tindakan aman yang sesuai.
3. Pada lunas pastikan Cetak tidak juga ada di Lainnya, dan tidak ada Edit/Bayar.
4. Buka Detail: hanya informasi, riwayat baca saja, Bayar bila eligible dan Tutup. Tidak ada PDF/cetak/edit/duplikat/hapus/titik tiga.
5. Sampah menawarkan pulihkan; purge hanya draft eligible. Jangan menjalankan penghapusan permanen pada data usaha.

**Hasil yang diharapkan:** fungsi tetap tersedia di tempat yang sesuai, tanpa tindakan duplikat dalam kelompok.
**PASS/FAIL:** ______ **Catatan:** ______

## X03 — Keyboard, fokus dan modal bertumpuk

**Tujuan:** kontrol dapat dioperasikan tanpa mouse dan hanya modal teratas yang ditutup.
**Platform:** desktop web/Windows; ketukan luar dan Back pada Android.
**Kondisi awal:** nota uji masih berutang; tidak ada proses simpan berjalan.

1. Gunakan Tab/Shift+Tab. Fokus terlihat; Enter/Space mengaktifkan kontrol yang tepat.
2. Buka pembayaran, gunakan Tab sampai akhir dan kembali; fokus tidak masuk halaman di belakang.
3. Buka pilihan Metode. Gunakan panah/Enter atau ketuk pilihan. Pilihan diterapkan tanpa menutup form pembayaran.
4. Buka lagi, ketuk luar atau Escape. Hanya pilihan teratas yang tutup. Tutup form dan pastikan fokus kembali ke pemicu yang masih tersedia.
5. Buka menu lainnya dan gulir; menu mengikuti pemicu yang masih terlihat atau menutup bila pemicunya keluar viewport, tanpa terpotong bilah bawah.

**Hasil yang diharapkan:** fokus jelas, label aksesibel benar, Back/Escape/Batal tidak mencatat pembayaran.
**PASS/FAIL:** ______ **Catatan:** ______

## X04 — Jangkauan dan ruang tampilan

**Tujuan:** target sentuh dan isi tidak bertumpuk.
**Platform:** web320/399/768/1440; Android nyata setelah paket tersedia.
**Kondisi awal:** pakai nama pelanggan/file panjang dan beberapa item nota.

1. Gulir setiap halaman ke bagian terbawah.
2. Buka modal pembayaran, detail, konfirmasi, pilihan serta kartu cadangan.
3. Periksa tombol tidak menutupi angka/nama, modal dapat digulir, dan halaman tidak melebar horizontal.
4. Pada Android coba keyboard terbuka/tertutup, tegak/mendatar dan ukuran teks biasa. Periksa target ikon nyaman disentuh; bukti browser48px bukan pengganti uji dp/perangkat.

**Hasil yang diharapkan:** item/form terbawah tetap terjangkau dan tidak tertutup bilah tindakan/navigasi.
**PASS/FAIL:** ______ **Catatan:** ______

## X05 — Tampilan cetak terisolasi

**Tujuan:** sistem warna tombol tidak mewarnai kertas nota/PDF.
**Platform:** web/PDF; fisik Windows/Android setelah paket tersedia.
**Kondisi awal:** nota uji dan kedua tema.

1. Dari Daftar Transaksi simpan PDF pada tema terang lalu gelap.
2. Cocokkan identitas, angka, margin, warna kertas dan isi kedua file.
3. Buka Cetak dari daftar dan periksa preview hanya kertas nota, tanpa navigasi/tombol aplikasi.

**Hasil yang diharapkan:** dokumen tetap konsisten; hasil cetak fisik hanya ditandai PASS sesudah kertas diperiksa.
**PASS/FAIL:** ______ **Catatan:** ______

## X06 — Regresi backup tanpa mengubah scheduler

**Tujuan:** perubahan tombol tidak mengubah account binding, opt-in atau alur file.
**Platform:** web adapter untuk UI; Windows/Android nyata untuk scheduler/Google.
**Kondisi awal:** pengaturan dan riwayat cadangan tercatat; gunakan backup QA.

1. Periksa tombol lokal/Drive, filter dan status jadwal pada kedua tema.
2. Coba Batal pada pemeriksaan/pemulihan; data tidak boleh berubah.
3. Untuk runtime nyata, gunakan C10 dan S01–S08 yang tetap tersedia, jangan menganggap status preview sebagai scheduler OS aktif.

**Hasil yang diharapkan:** UI tetap jujur tentang kemampuan; pemeriksaan file, restore merge dan jadwal existing dipertahankan.
**PASS/FAIL:** ______ **Catatan:** ______
