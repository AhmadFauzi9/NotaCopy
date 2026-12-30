> **Arsip paket lama.** Aturan tindakan dan alur web terbaru mengikuti [panduan QA0.1.9](UJI_NOTACOPY_QA_0_1_9.md). U13 kini memakai empat akses; U10/U11 dokumen dari Daftar Transaksi, bukan Detail Nota. Hasil perangkat lama tidak berlaku otomatis pada QA0.1.9.

# Panduan pengujian NotaCopy Drive QA 0.1.6

> **Pembaruan 30 Desember 2026:** [laporan terbaru](LAPORAN_PERKEMBANGAN_QA_0_1_6.md) membedakan paket QA 0.1.6 dari revisi source/web sesudahnya. Perbaikan pengukuran bilah bawah, feedback solid, dan layout riwayat backup terbaru **belum ada dalam EXE/APK QA 0.1.6 yang sudah dibuat**. Tinjau web dahulu memakai [V01–V05](UJI_PERBAIKAN_TAMPILAN_TERBARU.md); pengujian native revisi tersebut menunggu paket baru. U01–U21 di bawah tetap panduan paket historis dan hasil perangkatnya tidak diisi dari mock/browser.

**Dokumen pendamping:** [Audit stabilitas dan batas pengujian](AUDIT_STABILITAS_QA_0_1_6.md). Baca laporan untuk mengetahui yang sudah tersedia dan yang masih menunggu hasil Anda; gunakan panduan ini untuk langkah pengujiannya.

Panduan ini untuk aplikasi **QA**, bukan data usaha asli. Versi Windows dan Android adalah **0.1.6**. Android memakai **versionCode 1007**. Hasil perangkat belum diisi PASS oleh pengembang; isi sesuai percobaan Anda sendiri.


## Prioritas uji ulang QA0.1.6

- Lakukan U01 untuk update di atas QA0.1.5 tanpa uninstall.
- Prioritaskan U04/U20: ketuk Ubah Harga dan Reset dengan jari, coba setelah menggulir sampai bawah dan saat keyboard dibuka/ditutup. Backup dan Layanan juga tidak boleh tertutup navigasi bawah.
- Pada U05/U06/U10, keberhasilan simpan harus ditandai sukses. Jika kegagalan terjadi secara alami, pesan harus berupa error, bukan hijau/sukses; isian tetap. Jangan sengaja memenuhi disk atau merusak izin database untuk memaksa error. Kasus gagal/retry sudah diuji otomatis dengan adapter terisolasi.
- Teruskan U12?U19 jika penerimaan native alur pembayaran/Google dari QA sebelumnya belum lengkap. Hasil otomatis tidak mengisi kolom native.
- Konkurensi snapshot/upload tidak perlu dicoba dengan gerakan cepat melalui UI. Tes deterministik host sudah tersedia.
- Kirim hasil atau batas yang Anda setujui sebelum meminta implementasi tahap2. Task Scheduler/WorkManager belum termasuk paket ini.

## A. Arti hasil dan cara mencatat

- **PASS**: seluruh hasil yang diharapkan sesuai.
- **FAIL**: ada hasil yang salah. Tulis langkah terakhir, hasil sebenarnya, dan sertakan screenshot bila memungkinkan.
- **BELUM DIUJI**: belum dicoba atau alatnya tidak tersedia, misalnya printer fisik.
- Jalankan setiap nomor terpisah pada Windows dan Android jika platformnya mencakup keduanya.
- Isi file **HASIL_NOTACOPY_QA_0_1_6.csv**. Jangan menggabungkan hasil Windows dan Android dalam satu baris.
- Jika gagal, contoh catatan: `U03 Android; setelah Edit isian; label tarif hampir tidak terlihat; mode Gelap`.

## B. Persiapan sebelum memasang

1. Buka NotaCopy **QA** versi lama. Pastikan tidak sedang memakai aplikasi usaha/production.
2. Simpan atau batalkan isian yang belum disimpan. Selesaikan proses backup jika masih berjalan.
3. Buat backup pengaman melalui menu **Pengaturan → Cadangan data**. Simpan juga salinannya di luar penyimpanan internal aplikasi.
4. Catat tiga nomor nota lama, satu draft, nama layanan, logo, tema, pengaturan printer, dan email Google yang terhubung. Screenshot boleh dipakai sebagai pembanding.
5. Tutup aplikasi sebelum menjalankan installer Windows. Di Android, pasang APK di atas aplikasi QA lama.
6. **Jangan uninstall, hapus data aplikasi, atau reset database.** Jika pemasangan meminta uninstall, hentikan dan laporkan pesannya.
7. Gunakan akun Google pengujian yang boleh dipakai untuk percobaan. Akun kedua juga harus diizinkan sebagai Test user selama OAuth masih Testing.

**File yang digunakan:**

- Windows: `NotaCopy-Drive-QA-0.1.6-Windows-x64-setup.exe`.
- Android ARM64: `NotaCopy-Drive-QA-0.1.6-Android-arm64-code1007.apk`.
- Keduanya disediakan di folder delivery `src-tauri/target/qa-delivery/qa-0.1.6-2026-12-30/`.
- Gunakan `SHA256SUMS.txt` pada folder yang sama bila ingin mencocokkan checksum file.

## C. Urutan yang disarankan

Mulai U01–U10 untuk pembaruan dan tampilan terbaru. Lanjut U11–U21 untuk alur transaksi, backup dan verifikasi native yang masih diperlukan. Hasil lama yang sudah PASS tetap dicatat sebagai riwayat; pengujian di bawah memeriksa paket baru, bukan menghapus hasil lama.

## U01 — Memasang pembaruan tanpa kehilangan data

**Tujuan:** memastikan versi baru menggantikan versi QA lama dengan aman.

**Platform:** Windows dan Android.

**Kondisi awal:** persiapan bagian B selesai; aplikasi QA lama masih terpasang.

1. Windows: jalankan EXE di atas. Ikuti langkah pemasangan biasa. Tidak seharusnya ada pilihan `Uninstall NotaCopy` / `Don't uninstall` untuk pembaruan NSIS QA yang sama.
2. Android: buka APK, lalu pilih pembaruan/pemasangan di atas aplikasi yang ada. Jangan memilih uninstall.
3. Buka aplikasi dari Start Menu Windows atau ikon NotaCopy QA Android, tanpa menjalankan XAMPP, Vite atau terminal.
4. Buka **Pengaturan → Tentang aplikasi**. Periksa versi **0.1.6**.
5. Cocokkan tiga nota, draft, layanan, logo, tema, dan email Google dengan catatan sebelum update.
6. Tutup dan buka kembali aplikasi; periksa data sekali lagi.

**Hasil yang benar:** data dan pengaturan tetap; tidak muncul aplikasi QA duplikat akibat identitas berubah. Pemasangan berhasil tidak otomatis membuktikan semua fitur lulus. Windows yang belum memiliki WebView2 mungkin memerlukan komponen runtime tersebut.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______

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

**Hasil yang benar:** warna sesuai tema, reset bekerja, dan tidak ada perubahan tarif master akibat pengisian manual ini. Regresi QA0.1.6 sudah memakai klik/tap browser biasa; sentuhan dan keyboard Android terpasang tetap perlu diperiksa langsung.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______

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

## U07 — Kartu layanan, ukuran terkunci dan grosir

**Tujuan:** memastikan pilihan layanan satu set tetap berlaku.

**Platform:** Windows dan Android.

**Kondisi awal:** gunakan layanan QA yang ukuran dan tarifnya diketahui.

1. Buka **Pengaturan → Layanan & harga**. Tambahkan layanan khusus uji jika diperlukan, tanpa mengubah layanan usaha.
2. Saat mengaktifkan harga grosir pada layanan baru, periksa rentang awal berjumlah **dua**, bukan tiga. Layanan lama tidak boleh kehilangan rentang yang sudah diatur.
3. Nonaktifkan grosir pada layanan uji untuk hitungan sederhana. Simpan.
4. Buka **Buat Nota**, pilih kartu layanan tersebut. Item langsung memakai layanan pilihan; tidak diminta memilih layanan yang sama lagi.
5. Jika layanan A4, ukuran item tetap A4 walaupun pilihan utama kertas berbeda. Periksa harga satu/dua sisi.
6. Periksa daftar kartu pada Windows lebar dan Android. Tidak boleh ada nominal terpotong atau ruang kosong besar akibat susunan berubah.

**Hasil yang benar:** konfigurasi layanan dipakai sebagai satu set, harga mengikuti sumber tarif yang benar dan data layanan lama tetap.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______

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

## U09 — Riwayat cadangan lokal dan nama file

**Tujuan:** memeriksa layout riwayat dan nama bertanggal yang stabil.

**Platform:** Windows dan Android.

**Kondisi awal:** ada backup lokal lama atau buat satu backup QA baru.

1. Buka **Pengaturan → Cadangan data**.
2. Tekan **Cadangkan sekarang** pada bagian backup lokal, bukan tombol Google Drive.
3. Periksa feedback berhasil dan riwayat baru. Nama, tanggal/jam, ukuran, status serta tombol Hapus harus terbaca.
4. Gunakan layar sempit atau portrait. Pastikan nama panjang membungkus di tempatnya tanpa menimpa ukuran/tombol.
5. Catat nama file baru. Nama baru diawali NotaCopy dan tanggal/jam; file lama boleh mempertahankan nama lamanya.
6. Jangan menghapus backup pengaman satu-satunya. Jika ingin memeriksa Hapus, gunakan backup uji tambahan, baca konfirmasi, lalu coba Batal terlebih dahulu.

**Hasil yang benar:** tidak ada teks/tombol bertumpuk; backup baru muncul dan feedback sesuai hasil sebenarnya.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______

## U10 — Printer Windows native, dialog dan hasil kertas

**Tujuan:** membuktikan pilihan printer tersimpan dan cetak fisik benar.

**Platform:** Windows; Android lihat U11.

**Kondisi awal:** driver printer sudah dipasang, printer menyala/terhubung, kertas tersedia. Gunakan nota QA.

1. Buka **Pengaturan → Printer** pada aplikasi Windows terpasang, bukan web localhost.
2. Tekan **Muat ulang printer**. Cocokkan daftar dengan printer di pengaturan Windows.
3. Pilih metode **Printer Windows**, pilih printer tertentu pada **Printer terpasang di Windows**, lalu **Simpan perubahan**.
4. Tutup/buka aplikasi dan periksa pilihan tersimpan. Default printer sistem Windows tidak boleh berubah akibat pilihan ini.
5. Buka detail nota QA → **Cetak ulang nota**. Pada konfirmasi pertama pilih **Batal**. Tidak boleh ada kertas tercetak.
6. Ulangi dan konfirmasi **Cetak**. Periksa printer yang dipilih menerima tepat satu cetakan.
7. Cocokkan pelanggan, nomor, item, total, pembayaran, footer dan ukuran kertas. Periksa margin, teks tidak terpotong, tidak mencetak halaman aplikasi/sidebar.
8. Coba pilihan **Printer default Windows**, lalu cetak satu nota QA. Pastikan tujuannya sesuai default Windows.
9. Matikan/lepas printer sementara. Coba sekali. Windows dapat menerima pekerjaan ke antrean meskipun printer fisik offline; periksa antrean dan pesan aplikasi. Jangan klik berulang karena bisa menambah pekerjaan cetak.
10. Sebelum menyalakan lagi, periksa/hapus pekerjaan QA yang tidak ingin dicetak dari antrean Windows. Jangan menghapus pekerjaan orang lain.
11. Coba metode **Dialog cetak Windows** untuk membuka dialog sistem, lalu Batal.

**Hasil yang benar:** daftar driver terbaca, pilihan tersimpan, Batal tidak mencetak, satu permintaan menghasilkan satu pekerjaan. Pesan berhasil mengirim **bukan bukti kertas sudah keluar**; hasil fisik dan margin harus dicocokkan. Jika tidak punya printer, tandai bagian cetak fisik BELUM DIUJI, bukan PASS.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan printer/driver/ukuran kertas:** ______

## U11 — Cetak Android dan simpan PDF

**Tujuan:** memeriksa layanan cetak sistem dan file PDF.

**Platform:** Android; PDF juga Windows.

**Kondisi awal:** nota QA tersedia. Printer Android hanya jika perangkat/layanan cetak mendukung.

1. Buka detail nota QA, tekan cetak. Di Android, pilih printer melalui layar cetak sistem; coba Batal dulu.
2. Ulangi dan pilih printer yang tersedia atau **Simpan sebagai PDF** jika layanan sistem menyediakannya.
3. Coba tombol **Simpan PDF** aplikasi secara terpisah. Buka file yang disimpan.
4. Cocokkan nomor, pelanggan, ukuran kertas, diskon, total, pembayaran dan sisa dengan detail aplikasi.
5. Coba bagikan file lewat aplikasi lain jika diperlukan, lalu kembali ke NotaCopy.

**Hasil yang benar:** file terbaca dan angka sama. Integrasi Android saat ini memakai layanan cetak sistem, bukan pengaturan Bluetooth/USB thermal langsung. Cetak fisik tanpa perangkat tetap BELUM DIUJI.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______

## D. Alur transaksi dan Google yang belum diterima sepenuhnya pada paket terbaru

Gunakan layanan uji **QA-TEST-A4**, satu sisi **Rp300**, dua sisi **Rp500**, ukuran A4, **grosir nonaktif**. Buat melalui Layanan & harga dan pastikan tarif tersimpan. Gunakan mode jumlah lembar dengan halaman/dokumen0 jika menghitung lembar langsung. Jangan gunakan tarif contoh jika layanan Anda masih memakai grosir/diskon; hasilnya tentu bisa berbeda.

## U12 — Nota baru, DP dan kolom Sisa

**Tujuan:** memeriksa angka dasar dan pembayaran pertama.

**Platform:** Windows dan Android.

**Kondisi awal:** layanan QA-TEST-A4 di atas, pelanggan baru bernama QA Uji 015.

1. Buat nota **504 lembar satu sisi**, tanpa diskon. Isi nama pelanggan, pilih **Lunas**, simpan.
2. Catat nomor nota A. Buka Transaksi dan Detail: Total **Rp151.200**, Dibayar **Rp151.200**, Sisa **Rp0**.
3. Buat nota B, pelanggan yang sama, **432 lembar satu sisi**. Pilih **DP / Sebagian**, isi **Rp110.000**, simpan.
4. Periksa Total **Rp129.600**, Dibayar **Rp110.000**, Sisa **Rp19.600**.
5. Periksa preview/PDF dan ringkasan pembayaran memakai angka yang sama.

**Hasil yang benar:** tidak ada nota ganda, Sisa lunas nol, DP menyisakan Rp19.600, dan status pesanan tidak ditentukan oleh lunas/tidaknya pembayaran.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan nomor A/B:** ______

## U13 — Pembayaran tambahan hanya melalui Pembayaran & piutang

**Tujuan:** memastikan satu pintu pembayaran dan validasi nominal.

**Platform:** Windows dan Android.

**Kondisi awal:** nota B dari U12 tersisa Rp19.600.

1. Buka **Transaksi → Pembayaran & piutang**. Cari QA Uji 015 atau nomor B.
2. Tekan **Lihat tagihan**, pilih nota B, tekan **Bayar**.
3. Pilih **Sebagian**, masukkan **Rp10.000**, pilih metode lalu **Simpan pembayaran**. Klik sekali; bila sedang loading jangan mengulang.
4. Periksa Dibayar menjadi **Rp120.000**, Sisa **Rp9.600**, nomor nota tetap.
5. Buka Bayar lagi. Coba kosong, 0, angka negatif dan 10.000. Semua harus ditolak untuk sisa9.600.
6. Pilih **Lunasi**. Nominal menjadi9.600; simpan. Periksa Lunas, Dibayar129.600, Sisa0.
7. Buka Transaksi, Detail dan Pesanan: tidak ada pintu pembayaran tambahan di sana. Detail tetap menyediakan riwayat baca saja.

**Hasil yang benar:** pembayaran ditambahkan sebagai riwayat, bukan nota baru; tidak menggandakan pembayaran; status pengerjaan tetap.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______

## U14 — Edit DP dan penguncian nota lunas

**Tujuan:** memastikan edit tidak menambah pembayaran atau menurunkan total di bawah uang yang sudah dibayar.

**Platform:** Windows dan Android.

**Kondisi awal:** buat nota QA lain500 lembar satu sisi, total150.000, DP110.000.

1. Edit nota itu menjadi400 lembar, total120.000. Simpan perubahan.
2. Periksa pembayaran tetap110.000 dan tidak ada record pembayaran baru; Sisa10.000.
3. Edit lagi; isi diskon nominal20.000 agar total100.000. Coba simpan: harus ditolak.
4. Ganti diskon menjadi10.000 agar total110.000. Simpan: harus sah dan menjadi Lunas.
5. Buka menu nota lunas. Edit tidak boleh tersedia. Detail, PDF/cetak dan duplikat tetap dapat digunakan.
6. Di Pesanan, status pengerjaan tetap dapat diubah walau lunas.

**Hasil yang benar:** tidak ada pilihan pembayaran tambahan pada Edit final; uang historis tetap; lunas terkunci; pekerjaan tetap independen.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______

## U15 — Koreksi pembayaran, pembatalan nota dan duplikat

**Tujuan:** memeriksa perlindungan dan riwayat.

**Platform:** Windows dan Android.

**Kondisi awal:** gunakan nota QA, bukan pembayaran pelanggan sebenarnya.

1. Di **Pembayaran & piutang**, pilih tampilan **Semua nota dan riwayat** untuk menemukan nota lunas B.
2. Buka riwayatnya, pilih **Batalkan** pada pembayaran uji10.000. Periksa informasi sebelum/sesudah.
3. Coba tanpa alasan; coba **Alasan lainnya** tanpa penjelasan. Keduanya harus ditolak. Isi alasan pengujian lalu konfirmasi.
4. Periksa record asli tetap ada sebagai Dibatalkan; Sisa kembali10.000; status pengerjaan tetap. Ini hanya koreksi pencatatan, bukan pengiriman uang kembali.
5. Coba batalkan nota yang masih punya pembayaran aktif melalui arsip dan melalui status Dibatalkan di Pesanan. Keduanya harus ditolak.
6. Buat nota QA lain tanpa pembayaran; batalkan dengan alasan. Nota batal tidak boleh diedit/dibayar, dan PDF menandai DIBATALKAN.
7. Duplikat nota batal itu. Periksa menjadi draft DRF baru, item dan jumlah sesuai, tanpa membawa pembayaran atau status pembatalan; tidak ada error UNIQUE.

**Hasil yang benar:** alasan dan riwayat tersimpan, pembayaran aktif dihitung ulang, duplikat menjadi draft berbeda, nota lain tidak berubah. Jangan membatalkan pembayaran sah untuk memaksa pembatalan nota.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______

## U16 — Backup Drive, unduh dan restore merge

**Tujuan:** memeriksa paket baru tetap memakai akun dan data dengan aman.

**Platform:** Windows dan Android.

**Kondisi awal:** Gmail QA terhubung; backup pengaman tersedia; tidak ada isian belum disimpan.

1. Buat nota QA bernama `QA Sebelum Backup 015`. Catat nomornya.
2. Buka **Cadangan data → Google Drive → Backup Sekarang**. Tunggu hasil terverifikasi, periksa riwayat aktual.
3. Catat nama file backup. Setelah jam/menit berganti secara alami, tekan **Unduh & periksa** pada backup yang sama.
4. Nama file dasarnya harus tetap sama. Tambahan `(1)` dari penyimpanan OS/browser saat nama sudah ada boleh terjadi; tanggal/jam asal jangan diganti menjadi waktu unduh.
5. Buat nota/draft `QA Sesudah Backup 015`, dan ubah catatan pada nota QA lama jika diperlukan. Simpan semuanya.
6. Pilih pemulihan backup langkah2. Coba **Batal** dahulu: data tetap.
7. Ulangi dan setujui pemulihan merge setelah membaca konfirmasi. Periksa cadangan pengaman dibuat.
8. Periksa nota/draft sesudah backup tetap ada; perubahan lokal terbaru tidak ditimpa. Rekaman dari backup yang belum ada boleh ditambahkan.
9. Pulihkan backup yang sama sekali lagi: tidak boleh menghasilkan transaksi ganda.

**Hasil yang benar:** backup lolos integritas, nama stabil saat diunduh, merge mempertahankan data lokal. Ini **bukan pengembalian seluruh data ke kondisi lama** dan bukan cloud sync. Periksa riwayat pembatalan, Sampah dan alasan dari uji sebelumnya tetap dapat dibaca.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______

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

## U18 — Akun A ke B dan persetujuan jadwal

**Tujuan:** menuntaskan bagian pergantian akun yang belum diterima sepenuhnya.

**Platform:** Windows dan Android.

**Kondisi awal:** A dan B sudah menjadi Test users; A terhubung. Catat jadwal dan riwayat A. Hanya gunakan file backup QA.

1. Putuskan akun A, lalu Hubungkan kembali. Pemilih akun harus tersedia.
2. Coba Batal sekali; jangan sampai akun tersimpan dari pilihan yang dibatalkan.
3. Hubungkan lagi dan pilih B. Pastikan email benar.
4. Periksa jadwal meminta persetujuan ulang; persetujuan A tidak otomatis mengizinkan backup ke B.
5. Periksa riwayat tidak menampilkan backup A sebagai milik B. Backup tertunda A tidak boleh langsung diunggah ke B.
6. Jika ingin melanjutkan dengan B, setujui pengaturan jadwal untuk B secara sengaja. Kembalikan akun A setelah uji bila diperlukan.

**Hasil yang benar:** pemilihan akun bekerja, data nota lokal tetap, persetujuan dan pekerjaan backup terpisah per akun. Jika hanya koneksi B berhasil, catat itu; jangan tandai seluruh skenario PASS sebelum isolasi jadwal/riwayat diperiksa.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______

## U19 — Jadwal in-app ketika offline lalu online

**Tujuan:** pemeriksaan singkat agar revisi UI tidak merusak scheduler yang sudah lulus.

**Platform:** Windows dan Android.

**Kondisi awal:** akun QA terhubung, ada perubahan nota sejak backup terakhir; atur jadwal beberapa menit di depan melalui UI.

1. Simpan dan setujui jadwal untuk akun tersebut. Catat waktu berikutnya.
2. Biarkan aplikasi tetap terbuka; matikan internet sebelum waktu jadwal.
3. Lewati waktu jadwal, lalu periksa status tertunda/gagal jaringan dan waktu retry. Email akun tetap terlihat.
4. Nyalakan internet kembali. Jangan menekan Muat ulang sebagai syarat retry; tunggu sesuai waktu retry yang ditampilkan.
5. Setelah backup terverifikasi, periksa error lama hilang, status sinkron dan riwayat tidak berisi upload ganda untuk pekerjaan sama.
6. Kembalikan jadwal ke pilihan awal Anda; nonaktifkan jika hanya dipakai uji.

**Hasil yang benar:** gangguan jaringan tidak dianggap disconnect; retry berjalan saat aplikasi aktif. Scheduler ini **belum dijanjikan berjalan saat aplikasi ditutup penuh**; Task Scheduler/WorkManager belum termasuk tahap ini. Tidak perlu mengulangi seluruh G01–G09 yang telah diterima.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______

## U20 — Android: tombol Kembali, tarik untuk refresh dan jarak halaman

**Tujuan:** memeriksa kenyamanan interaksi perangkat sebenarnya.

**Platform:** Android; jarak halaman juga Windows jendela kecil.

**Kondisi awal:** tidak ada isian belum disimpan untuk pengujian refresh.

1. Buka Transaksi, Detail salah satu nota, lalu riwayat pembayaran.
2. Tekan tombol/gestur Kembali Android satu kali. Hanya modal teratas yang ditutup. Tekan lagi untuk menutup modal berikutnya; tidak langsung melompat beberapa halaman.
3. Kembali ke Beranda atau Transaksi, gulir sampai paling atas, tarik ke bawah dan lepaskan.
4. Periksa indikator animasi loading, data tetap dan tidak ada nota ganda. Teks instruksi tarik/lepas tidak perlu tampil terus-menerus.
5. Buka Layanan, Profil usaha, Desain nota dan Cadangan data. Gulir sampai bawah; periksa isi terakhir dan tombol tidak tertutup navigasi/bar aksi serta tidak ada ruang kosong sangat lebar tanpa kebutuhan.
6. Di Buat Nota, ketuk Ubah Harga dan tombol yang dekat bagian bawah. Jika tertutup navigasi, catat menu dan screenshot; jangan menganggap simulasi tap browser sebagai bukti sentuhan Android terpasang sudah benar.

**Hasil yang benar:** modal tutup bertahap, refresh tidak menghapus data, padding konsisten dan tombol dapat dijangkau. Peringatan meninggalkan isian nota yang belum disimpan tetap berlaku.

**Hasil:** PASS / FAIL / BELUM DIUJI. **Catatan:** ______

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

## E. Cara mengirim hasil

Kirim CSV yang sudah diisi atau pesan seperti berikut:

```text
Versi: 0.1.6
Platform: Android / Windows
Model HP atau versi Windows:
Versi sebelum update:
U01 PASS
U02 PASS
U03 FAIL — setelah Edit isian, label ...; screenshot terlampir
U10 BELUM DIUJI — belum ada printer
U18 BELUM DIUJI — belum mencoba akun B
```

Jika muncul error, salin **teks error**, halaman, dan langkah pemicu. Jangan mengirim access token, Client Secret, file kredensial, atau database usaha asli. Pengujian langsung native/Google/printer baru dinyatakan PASS setelah ada hasil Anda, bukan hanya karena installer berhasil dibuat.
