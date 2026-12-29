# NotaCopy — Pekerjaan yang belum selesai, kekurangan, dan sisa pengujian

**Tanggal pencatatan:** 28 Desember 2026.

**Acuan source:** commit `f800423` pada repository `E:/xampp/htdocs/NotaCopy`.

**Roadmap pembanding:** `C:/Users/Jipau/Downloads/ROADMAP_NOTACOPY_TERBARU.md`, pembaruan 28 Desember 2026 pukul 21.46 WIB.

Dokumen ini membandingkan roadmap yang diberikan dengan progres repository, catatan pengujian, laporan pengguna, serta kode terkait backup, jadwal, lisensi, dan suara. Ini bukan audit seluruh kode aplikasi. Tidak ada pengujian perangkat baru atau implementasi fitur dalam penyusunan catatan ini. Roadmap asli tidak ditimpa; contoh prompt di dalamnya tidak dijalankan.

## 1. Cara membaca status

| Status | Artinya |
| --- | --- |
| **SUDAH ADA / PASS** | Fitur atau hasil uji sudah tercatat untuk cakupan tertentu. Tidak dimasukkan kembali sebagai pekerjaan dari nol. |
| **BELUM DIBUAT** | Bagian tersebut belum tersedia sebagai implementasi yang dimaksud roadmap. |
| **SEBAGIAN** | Dasarnya sudah ada, tetapi belum mencakup kebutuhan lengkap. |
| **BELUM DIUJI LENGKAP** | Fitur sudah ada; sebagian kondisi, perangkat, atau versi terbaru belum mempunyai hasil uji. Bukan berarti gagal. |
| **BELUM DIPUTUSKAN** | Memerlukan keputusan produk, harga, perangkat, distribusi, atau perilaku terlebih dahulu. |
| **DIJEDA / USULAN** | Bukan pekerjaan aktif; tidak otomatis dikerjakan hanya karena tertulis di roadmap. |

**PASS berlaku untuk versi, perangkat, dan langkah yang benar-benar diuji.** Tes otomatis, contoh browser, akun Google nyata, dan printer fisik adalah jenis bukti yang berbeda.

## 2. Ringkasan yang paling penting

1. Fitur transaksi utama, kalkulator, katalog, pembayaran, laporan, PDF, serta backup lokal sudah mempunyai implementasi dan berbagai hasil PASS. Tidak perlu dibuat ulang.
2. Google Drive manual sudah tersedia dan diuji pada browser, Windows QA, dan Android QA dalam cakupan yang tercatat.
3. **G01–G09 serta restore baru pada data Android QA sudah PASS menurut laporan pengguna.** Android Drive bukan lagi “belum dimulai”.
4. **Instalasi Windows baru/T08 sudah PASS menurut laporan pengguna untuk installer QA yang diuji.** Status lama “T08 belum pernah diuji” perlu dikoreksi.
5. Pekerjaan besar yang belum dibuat adalah **backup Google Drive otomatis/hybrid**, **lisensi nyata**, serta persiapan **beta dan rilis komersial**.
6. Smart Input teks sudah berjalan, tetapi penyempurnaan percakapan belum boleh dianggap selesai untuk semua variasi bahasa. **AI lokal dan transkripsi suara offline masih dijeda.**
7. Feedback tindakan dan nama backup bertanggal/jam sudah diperbaiki di source/web. **Perubahan terakhir ini belum dibuild ulang ke EXE/APK**, sehingga uji perangkatnya masih menunggu versi baru.

## 3. Bagian roadmap yang perlu dikoreksi

| Isi roadmap pembanding | Hasil pencocokan terbaru | Catatan yang seharusnya dipakai |
| --- | --- | --- |
| Pelanggan opsional | Nama pelanggan sudah diwajibkan untuk menyimpan nota/draft sesuai perubahan pengguna | Bedakan **nama pelanggan wajib di nota** dari pilihan **Simpan sebagai pelanggan** ke daftar master. Keduanya bukan hal yang sama. |
| T08/instalasi Windows bersih belum terverifikasi | Pengguna sudah melaporkan instal/buka dari Start Menu tanpa XAMPP/Vite/terminal PASS | T08 baseline PASS untuk installer QA tersebut. Installer revisi berikutnya tetap perlu pemeriksaan sesuai perubahan, bukan menghapus PASS sebelumnya. |
| Native Android Drive belum dimulai | APK Android Drive QA sudah dibuild, konfigurasi package dikoreksi, G01–G09 dan restore baru QA dilaporkan PASS | Tandai Android Drive **manual QA sudah tersedia dan lulus cakupan laporan**. WorkManager tetap belum dibuat. |
| Installer Windows hanya checklist tanpa hasil rinci | Ada laporan pengguna per nomor: instalasi, login, backup, unduh/batal restore, restart dan offline/retry | Gunakan laporan terperinci. Bagian putus/hubung akun, PDF/printer pada Windows baru masih perlu hasil terpisah. |
| Semua scheduler belum ada | Backup **lokal** otomatis saat aplikasi terbuka sudah ada | Yang belum dibuat adalah scheduler **Google Drive hybrid**. Jangan menyamakan keduanya atau menghapus mekanisme lokal existing. |
| Restore mengembalikan seluruh data ke checkpoint backup lama | Aturan terbaru mempertahankan rekaman versi sekarang dan menambahkan rekaman yang belum ada | Panduan “nota baru harus hilang setelah restore” sudah tidak sesuai. Restore baru Android QA sudah PASS; installer Windows lama belum membuktikan merge terbaru. |
| Fitur shortcut masih disebut sebagai cakupan prototype | Pengguna sudah meminta fitur shortcut dihapus | Jangan menjadikannya pekerjaan yang harus dikembalikan. Penyebutan pada riwayat prototype bukan kebutuhan aktif. |
| UX-A sampai UX-F seluruhnya belum ada laporan | Banyak bagiannya sudah mempunyai perubahan dan bukti uji, termasuk chat, grosir, input kosong, nama item dan layout | Nilai per kasus. Skenario yang persis belum diuji tetap terbuka; jangan mengerjakan ulang seluruh UX dari awal. |
| Jumlah tes Windows 314 frontend/23 Rust | Catatan terbaru: 337 tes frontend, 24 tes Rust lulus dan 1 tes Rust diabaikan | Jumlah ini adalah titik pemeriksaan terakhir, bukan ukuran seluruh kebutuhan produk sudah selesai. |
| Ukuran APK sekitar 13 MB dan installer lama | APK Android Drive QA yang diserahkan tercatat 16.306.518 byte; installer Windows berasal dari batch lebih lama | Cantumkan nama/hash/versi artifact setiap hasil. Ukuran file lama bukan identitas build terbaru. |
| Fokus berikutnya otomatis scheduler Windows | Itu arah yang tercantum di dokumen pembanding, bukan perintah pengerjaan pada permintaan ini | Catat sebagai usulan langkah berikutnya; tetap menunggu instruksi pengguna sebelum membuka subfase. |

Catatan tambahan: penomoran Goal SI lama pernah berubah. Implementasi menggunakan SI.07 untuk Voice Note dan SI.08 untuk STT offline sesuai prompt yang lebih baru. Goal 07/08 pemasaran dan maintenance pada roadmap pembanding masih usulan, bukan nomor resmi yang dikunci.

## 4. Peta status seluruh kelompok pekerjaan

| Kelompok | Status sekarang | Yang masih kurang |
| --- | --- | --- |
| Goal 01 — prototype | Implementasi awal selesai | Tidak ada pekerjaan membuat ulang prototype. Pengujian revisi UI terbaru mengikuti perubahan masing-masing. |
| Goal 02 — workflow dan SQLite | Implementasi utama dan pengujian QA tersedia | Pengujian ketahanan ekstrem, seluruh jalur upgrade database lama, dan perilaku beberapa proses bersamaan belum dibuktikan lengkap. |
| Goal 03 — Windows, cetak, PDF | Implementasi tersedia; berbagai uji PASS | Matriks printer/ukuran/driver dan versi terbaru belum lengkap; kesiapan distribusi produksi belum selesai. |
| Goal 04 — backup lokal, Android, lifecycle | Implementasi utama tersedia; T08 baseline sudah PASS | Pengamatan harian, cakupan update dan revisi terbaru, serta penutupan checklist resmi masih perlu dirapikan. Tidak ada dasar untuk membuka kembali semua PASS lama. |
| K01–K05 — hapus/pulihkan transaksi | Implementasi dan uji tercatat | Pemeriksaan ulang jika terkena perubahan restore/update; bukan fitur baru yang belum dibuat. |
| Goal SI — Smart Input | Chat tersedia; suara sebagian; model/STT dijeda | Skenario bahasa yang belum terjangkau, mikrofon fisik, transkripsi dan benchmark model. |
| Workflow v2 dan UX lanjutan | Banyak bagian sudah diterapkan | Cocokkan kasus spesifik dan lakukan uji perangkat untuk revisi yang belum masuk build. |
| Goal 05 Phase 08 — Drive | Manual QA tersedia di tiga lingkungan | Scheduler Drive hybrid, pengujian ketahanan/izin lanjutan, dan penyiapan produksi. |
| Goal 05 Phase 09 — lisensi/distribusi | Belum dibuat sebagai lisensi nyata | Keputusan paket, aktivasi, pembatasan fitur, transfer, signing dan rilis. |
| Goal 06 — beta dan peluncuran | Belum tercatat sebagai fase beta yang selesai | Kandidat rilis, beta pengguna, pencatatan masalah, panduan dan kesiapan layanan. |
| Pemasaran | Backlog/usulan pada roadmap pembanding | Funnel, materi, pembelian/onboarding, metrik dan keputusan anggaran; bukan pekerjaan software otomatis. |
| Maintenance dan riset lanjutan | Backlog/usulan | Prosedur dukungan/update; AI/sync/ekspansi tetap mengikuti persetujuan terpisah. |

## 5. Goal 05 Phase 08 — pekerjaan implementasi yang belum selesai

### 5.1 Backup Google Drive otomatis saat aplikasi terbuka — BELUM DIBUAT

Yang sudah ada adalah tombol backup manual dan engine bersama untuk membuat, memeriksa, mengunggah, mengunduh, serta memulihkan cadangan.

Yang belum tersedia sebagai scheduler Drive lengkap:

- Pengaturan jadwal Drive yang tersimpan dan tetap sama setelah aplikasi ditutup.
- Pilihan jadwal serta aturan kapan backup perlu dijalankan.
- Pemeriksaan “data berubah atau tidak” agar tidak mengunggah salinan sama tanpa kebutuhan.
- Menjalankan jadwal yang terlewat ketika aplikasi/perangkat kembali memungkinkan.
- Mencoba lagi setelah internet kembali dengan jeda yang wajar, bukan mencoba terus-menerus.
- Pencegahan backup ganda ketika tombol manual, timer aplikasi dan tugas OS berjalan berdekatan.
- Informasi kapan backup terakhir berhasil, kapan jadwal berikutnya, serta alasan ditunda/gagal.
- Pengujian bahwa proses backup tidak merusak atau mengganggu penyimpanan nota yang sedang berlangsung.

**Batas mekanisme lokal existing:** aplikasi memeriksa backup lokal ketika dibuka dan sekitar setiap 30 menit, lalu menerapkan interval harian/mingguan. Ini bukan upload Drive. Jalur jadwal lokal dinonaktifkan khusus aplikasi Windows Drive QA agar pengujian tetap manual.

### 5.2 Windows Task Scheduler — BELUM DIBUAT

Tujuannya agar Windows dapat menjalankan backup ketika jendela NotaCopy ditutup, selama kondisi perangkat memungkinkan.

Pekerjaan tersisa:

1. Menentukan cara menjalankan engine tanpa membuka seluruh jendela aplikasi.
2. Membuat, mengubah dan menonaktifkan tugas OS dengan kontrol pengguna yang jelas.
3. Menjalankan tugas pada akun Windows yang mempunyai akses kredensial Google yang benar.
4. Menggunakan engine dan aturan penguncian yang sama dengan backup manual/aplikasi.
5. Menangani sleep, restart, jadwal terlewat, offline dan izin Google berakhir.
6. Membersihkan/memperbarui tugas saat uninstall atau update agar tidak ada tugas ganda atau menunjuk EXE lama.
7. Menampilkan hasil tugas di riwayat aplikasi saat aplikasi dibuka kembali.

Belum ada pengujian scheduler Windows nyata karena fitur ini belum dibuat. Jadwal “harian pukul 21.00” pada roadmap masih usulan, bukan perilaku yang sudah aktif.

### 5.3 Android WorkManager — BELUM DIBUAT

Drive Android manual sudah PASS; jangan mengulang implementasi login/upload manual dari nol.

Pekerjaan tersisa:

- Membuat pekerjaan background yang tidak terdaftar berulang kali untuk jadwal yang sama.
- Menentukan aturan jaringan, pilihan Wi-Fi, retry dan jadwal terlewat.
- Memastikan worker memperoleh otorisasi secara benar tanpa menaruh token pada database/backup/log.
- Menggunakan engine backup yang sama dan menghindari tabrakan dengan tindakan manual.
- Menangani pembatasan baterai, sleep, reboot dan force-stop sesuai kemampuan OS.
- Menunjukkan kapan tugas tertunda dan kapan pengguna harus membuka aplikasi/menghubungkan ulang akun.
- Menguji pada HP fisik, termasuk saat aplikasi tidak sedang terlihat.

**Belum diputuskan:** rincian jadwal, retensi Drive, syarat jaringan dan pilihan pengguna. Jangan menjanjikan backup selalu tepat jam pada semua HP.

### 5.4 Retensi dan pengelolaan kapasitas Drive — BELUM LENGKAP

Retensi backup lokal sudah mempunyai implementasi dan tes. Retensi Google Drive terjadwal yang dijelaskan roadmap belum tersedia sebagai fitur selesai.

Yang perlu ditentukan/dikerjakan kelak:

- Jumlah backup Drive yang disimpan per perangkat dan pengecualian manual/pengaman.
- Kapan cadangan lama boleh dihapus, dengan backup baru sudah terverifikasi terlebih dahulu.
- Batas tindakan hanya pada cadangan yang memang dikelola aplikasi, bukan file pengguna lain.
- Pesan jika kuota Drive penuh, akses hilang atau ukuran cadangan melampaui batas QA.
- Pengujian dengan file contoh dan persetujuan tersendiri untuk tindakan penghapusan.

Pada scope QA sekarang, tidak ada izin untuk mulai menghapus file Drive. Angka tujuh cadangan pada roadmap adalah usulan; jangan menganggap pembersihan Drive otomatis sudah aktif.

### 5.5 Penyiapan Google Drive untuk pelanggan umum — BELUM SELESAI

Login akun penguji sudah bekerja. Itu belum membuktikan distribusi ke semua pelanggan sudah siap.

- Konfigurasi OAuth produksi sesuai identitas aplikasi dan sertifikat rilis Windows/Android.
- Alur pelanggan cukup menghubungkan akun; impor JSON Desktop pada Windows QA belum merupakan alur penjualan yang siap dipakai pelanggan umum.
- Pemeriksaan status publikasi, branding, kebutuhan verifikasi, kebijakan privasi dan informasi dukungan.
- Pemeriksaan ulang ketentuan, kuota dan potensi biaya Google yang berlaku ketika akan rilis. Dokumen ini tidak memverifikasi kebijakan Google secara online.
- Penjelasan apa yang dicadangkan, lokasi cadangan, cara putus akun dan cara pengguna mengelola datanya.
- Uji akun nonpengembang yang memang diizinkan untuk konfigurasi rilis tersebut.

Phase 08 belum dapat dinyatakan selesai penuh sebagai **hybrid automatic backup** hanya karena backup manual sudah PASS.

## 6. Pengujian yang masih diperlukan pada fitur yang sudah ada

### 6.1 Regresi revisi transaksi dan tampilan terbaru

Tabel berikut adalah daftar **uji terarah yang belum mempunyai laporan lengkap pada kedua platform untuk revisi terbaru**. Sebagiannya sudah PASS otomatis di web dan/atau pada build lama. Jangan membaca seluruh tabel sebagai daftar bug yang masih gagal.

| ID | Yang perlu diuji | Cara sederhana dan hasil yang diharapkan | Batas hasil sekarang |
| --- | --- | --- | --- |
| R01 | Feedback simpan nota/draft | Simpan nota QA, lalu lihat pesan setelah Daftar Transaksi terbuka. Ubah dan simpan draft; pesan harus sesuai tindakan. | PASS otomatis web; feedback terbaru belum masuk EXE/APK. |
| R02 | Feedback gagal/proses/batal | Gunakan simulasi kegagalan QA terisolasi; jangan memenuhi disk pengguna. Gagal tidak boleh disertai pesan sukses. Batal restore harus menyatakan data tetap. | Skenario fixture web PASS; semua jalur OS/native terbaru belum diuji. |
| R03 | Nama backup bertanggal dan jam | Buat dua cadangan; nama memuat tanggal, jam/zona waktu dan tidak saling menimpa. Buka kembali file lama untuk memastikan kompatibel. | Helper/frontend/Rust PASS; nama baru pada aplikasi terpasang belum diuji. |
| R04 | Pelunasan setelah edit nota lunas | Nota Rp1.000 dilunasi, edit menjadi Rp1.500, bayar selisih Rp500 dari checkout. Ulangi pada nota lain dengan bayar sebagian dan nanti. | PASS otomatis web. Laporan restore Android mencakup pembayaran tambahan, tetapi bukan bukti seluruh cabang checkout terbaru lulus di kedua platform. |
| R05 | Jumlah tidak kembali menjadi 1 | Isi 432, isi/hapus halaman lalu ketik 2. Jumlah/rangkap harus tetap sesuai; simpan dan buka edit kembali. | Unit/web PASS; retest perangkat spesifik belum dilaporkan terpisah. |
| R06 | Duplikat nota | Duplikat nota dibayar dua kali; hasilnya dua draft berbeda, tanpa menyalin pembayaran dan tanpa error ID item. | Unit/SQLite uji/web PASS; pengujian ulang UI native terbaru belum lengkap. |
| R07 | Riwayat pembayaran satu nota | Buat dua nota pelanggan sama, buka riwayat dari satu nota. Hanya nota itu tampil; tutup kembali ke konteks asal. | Unit/web PASS; catatan perangkat terbaru belum lengkap. |
| R08 | Smart Input setelah nama item | Kirim `FC-F4 6120 satu sisi`, jawab `Ljk mtsa v2`. Jumlah tidak diminta ulang dan item tidak ganda; gunakan tarif QA yang diketahui. | Kasus unit/web PASS; bukan bukti semua kalimat native sudah dipahami. |
| R09 | Paket layanan dan tier pertama | Ubah tarif dua sisi layanan, hitung jumlah pada tier pertama. Tarif utama dan tier pertama harus sama, ukuran layanan terkunci, nota historis tidak berubah. | Implementasi dan tes terkait ada; perlu laporan terpadu versi terbaru Windows/Android. |
| R10 | Input kosong | Kosongkan jumlah yang tidak dipakai: dianggap 0. Bila seluruh jumlah 0, tampilkan instruksi isi jumlah dan cegah tambah/simpan item; tarif belum diatur bukan otomatis gratis. | Aturan sudah disetujui/diterapkan; perlukan pemeriksaan seluruh mode yang masih tersedia pada build terbaru. |
| R11 | Pull-to-refresh | Di bagian atas halaman tarik ke bawah. Data dimuat ulang; jangan mengambil alih scroll chat/modal. Isian belum tersimpan tetap aman. | Gesture sintetis browser PASS; gesture jari Android belum dilaporkan PASS khusus. |
| R12 | Padding, dropdown, notifikasi | Buka Layanan, Pengaturan Nota, Backup, checkout dan dropdown pada portrait/landscape; aktifkan keyboard dan ukuran teks besar. | Web berbagai lebar PASS; seluruh kombinasi menu/native belum diuji. Hasil umum rotasi/dropdown lama tetap berlaku. |

Pengujian R01–R03 native menunggu tinjauan web dan build baru yang diizinkan. File EXE/APK lama tidak dapat dipakai untuk membuktikan perubahan source setelah file tersebut dibuat.

### 6.2 Backup/restore dan akun Google

| ID | Sisa pengujian | Cara dan hasil yang diharapkan | Platform/status |
| --- | --- | --- | --- |
| D01 | Restore merge pada Windows versi baru | Backup A; ubah A dan bayar tambahan; buat B serta draft C; restore backup lama. A terbaru/B/C tetap, ulang restore tidak menggandakan. | Android QA dilaporkan PASS. Windows installer merge terbaru belum dilaporkan lulus. |
| D02 | Menambahkan rekaman yang hanya ada dalam backup | Gunakan dua dataset QA yang disiapkan aman, satu mempunyai nota unik yang tidak ada di tujuan. Restore harus menambahnya sekali tanpa menimpa rekaman sekarang. | Tes engine PASS; laporan pengguna untuk kasus tambahan ini belum terpisah. Jangan menghapus nota usaha untuk menyiapkan tes. |
| D03 | Cadangan pengaman dapat digunakan | Setelah restore, identifikasi file pengaman, periksa integritas dan lakukan pemulihan pada lingkungan QA terisolasi. | Keberadaan safety pernah diverifikasi di Windows QA otomatis. Kemampuan pemulihan seluruh skenario perangkat terbaru belum dilaporkan lengkap. |
| D04 | Token berakhir secara alami | Biarkan sesi lebih dari satu jam, lalu muat riwayat/backup. Aplikasi memperbarui izin atau meminta hubung ulang dengan jelas. | Restart PASS tidak otomatis membuktikan expiry alami. Masih perlu uji nyata per platform. |
| D05 | Izin dicabut melalui Akun Google | Cabut akses aplikasi QA melalui pengaturan Google, lalu coba muat riwayat. Data lokal aman; pesan meminta hubung ulang. | Berbeda dari tombol Putuskan Akun. Belum lengkap di akun nyata. |
| D06 | Pindah akun Google | Putuskan akun A, hubungkan B. Jangan tampilkan riwayat/ticket unduhan A sebagai milik B. | Android AD10 dan skenario Windows/browser nyata belum tercatat lengkap. |
| D07 | Batal login dan gangguan dialog Google | Batalkan pemilihan akun; coba ulang, putar layar atau tinggalkan/kembali ke aplikasi. Isian tidak hilang dan UI tidak macet. | Fixture cancel PASS; G02 hanya membuktikan koneksi berhasil, bukan semua cabang pembatalan/rotasi. |
| D08 | Internet putus di tengah upload/readback | Pada dataset QA, putus jaringan setelah proses dimulai. Jangan ada sukses palsu; sesudah online cek riwayat sebelum retry. | Offline sebelum proses/retry sudah PASS. Momen putus ketika transfer berlangsung belum diverifikasi lengkap. |
| D09 | Kuota, rate limit, server error | Simulasikan respons gagal di adapter uji; jangan sengaja memenuhi Drive pribadi. Pesan jelas, data lokal tetap. | Sejumlah unit/API tiruan PASS; kondisi nyata kuota/layanan belum dibuktikan. |
| D10 | File rusak atau versi tidak sesuai | Gunakan salinan backup QA yang dirusak, lalu pilih restore. Harus ditolak sebelum mengubah data. | Unit/Rust/fixture PASS; jalur dialog perangkat terbaru belum dilaporkan lengkap. Jangan merusak satu-satunya cadangan. |
| D11 | Backup bersamaan dengan simpan nota | Buat transaksi QA saat snapshot/unggah berjalan; periksa file backup valid dan isi sesuai satu keadaan yang konsisten. | Tes transaksi/snapshot ada; beban bersamaan UI/perangkat dan lintas proses belum lengkap. |
| D12 | Putus/hubung Windows baru, PDF dan printer | Ulangi langkah 8A akun, 8B PDF, 8C printer pada panduan Windows yang dipisahkan. Catat masing-masing. | Pengguna sebelumnya meminta penjelasan; belum ada laporan PASS baru untuk ketiganya. |
| D13 | Jalur backup lokal Android setelah merge | Uji impor/ekspor file lokal lewat pemilih file Android, Batal, izin lokasi dan pemulihan merge. | Backup lokal lama PASS; PASS restore Drive Android tidak otomatis menutup semua jalur file lokal. |

G01–G09 tetap PASS sesuai laporan, tidak perlu diulang seluruhnya untuk mengisi daftar ini. AD01/03/04/05/08/09 sebagian besar sudah terwakili; sisa AD02/06/07/10/11 dinilai hanya bagian yang belum tercakup, seperti pembatalan login, safety, expiry dan pergantian akun.

Untuk browser QA, Gmail/upload/download/checksum nyata sudah PASS. Korpus API tiruan mencakup banyak kasus gagal, tetapi hasil nyata per langkah `G08-07` sampai `G08-12` belum semuanya dilaporkan terpisah. Ini pengujian lingkungan pengembang; prioritasnya tidak harus sama dengan aplikasi native yang akan dijual.

### 6.3 Instalasi, pembaruan, printer dan ketahanan

- **Pembaruan tanpa uninstall:** G01 terbaru dilaporkan PASS mengikuti panduan yang memeriksa data sesudah update. Itu lebih baru daripada laporan awal pengguna yang sempat uninstall. Namun versi asal/tujuan dan OS belum dirinci; belum membuktikan semua jalur upgrade database atau pembaruan Windows. Catat versi dan jumlah nota/draft sebelum/sesudah untuk uji berikutnya.
- **Instalasi bersih:** T08 baseline PASS. Pengujian berikutnya adalah kandidat rilis yang benar-benar akan didistribusikan, termasuk kondisi WebView2 dan offline yang ditargetkan; bukan menganggap T08 belum pernah dilakukan.
- **Printer:** T01–T07/T09 pernah dilaporkan PASS, termasuk cetak fisik yang diuji. Yang kurang adalah rincian model/driver, seluruh ukuran target, kombinasi USB/Wi-Fi yang dipilih, dan hasil versi terbaru. Jangan menulis “belum pernah cetak” atau “semua printer kompatibel”.
- **Dialog file:** simpan/buka PDF, logo, backup, Batal, file sudah ada, lokasi tidak dapat ditulis, serta berbagi ke aplikasi lain perlu hasil per jalur/perangkat. Keberhasilan memanggil fungsi simpan bukan selalu bukti semua dialog OS sudah diuji.
- **Kembali dari aplikasi berat:** pemulihan setelah Reels dan force-stop pernah PASS. Perlu regresi pada kandidat rilis jika sesi/chat berubah, bukan membatalkan PASS lama. Periksa tidak ada nota/pembayaran ganda.
- **Pemakaian berulang:** pengamatan QA beberapa hari dengan transaksi/draft/pembayaran/backup harian belum mempunyai laporan penutupan. Catat selisih jumlah dan total, bukan hanya aplikasi bisa dibuka.
- **Ketahanan ekstrem:** simulasi `SQLITE_FULL`, penghentian proses dan rollback sudah mempunyai PASS terbatas. Pemadaman perangkat nyata, disk OS penuh dan pengujian jangka panjang belum terbukti. Uji ekstrem hanya di lingkungan terisolasi; bukan instruksi mencabut listrik atau memenuhi disk usaha.
- **Migrasi:** beberapa fixture backup/schema lama sudah diuji. Itu bukan bukti seluruh database pelanggan lama, semua kombinasi versi dan pemakaian beberapa proses sekaligus sudah aman.

Pengujian teknis terisolasi dapat dikerjakan pengembang. Login/izin Google, printer fisik, variasi perangkat, update aplikasi nyata dan penggunaan harian memerlukan perangkat/akun yang sesuai serta keterlibatan pengguna. Tidak semua pengujian tersisa harus dibebankan kepada pengguna.

## 7. Goal SI dan UX lanjutan — apa yang masih kurang

### 7.1 Smart Input teks — SEBAGIAN SUDAH PASS, PENYEMPURNAAN TETAP TERBUKA

Yang sudah ada: parser, percakapan, klarifikasi, Dynamic Form, nama item opsional yang tetap ditanyakan, edit/undo, draft, perhitungan memakai engine bersama, serta integrasi Windows/Android QA.

Sisa yang perlu dicatat:

1. Perlu korpus uji lebih luas dari kalimat pengguna: singkatan layanan, kalimat koreksi, beberapa item dalam satu pesan, angka dalam nama item, penghapusan dan jawaban pendek.
2. Skenario persis UX-A pada roadmap—`Fotocopy F4` → `50` → `3 halaman 2 sisi`—belum ditemukan sebagai hasil PASS terpisah dalam dokumen yang dibandingkan. Jangan otomatis dianggap gagal atau sudah selesai hanya karena kasus lain PASS.
3. Jika arti 50 belum jelas, chat harus meminta kejelasan; jika dikonfirmasi 50 rangkap dengan 3 halaman bolak-balik, hitungan mengikuti engine yang sama, bukan tafsir baru dari chat.
4. Respons tidak boleh menanyakan ulang angka/sisi yang sudah jelas atau menambahkan item dua kali sesudah koreksi.
5. Uji kesamaan hasil manual/kalkulator/chat untuk kasus sama, termasuk tier, dua sisi, diskon, jumlah kosong dan tarif belum diatur.
6. Tidak semua UX-A–F masih kosong: editor rentang, warning baris penuh, kartu, opsi kertas, input kosong, sinkron tarif awal/tier pertama dan revisi checkout sudah memiliki perubahan/uji. Kelanjutannya harus berdasarkan kasus yang belum selesai, bukan redesign menyeluruh.
7. Bagian onboarding UX-D “minimal satu layanan aktif valid” dan seluruh jalur harga belum diatur belum mempunyai bukti penerimaan lengkap dari perbandingan ini. Periksa perilaku yang ada sebelum menentukan masih perlu perubahan. Tarif kosong tidak boleh berubah diam-diam menjadi transaksi gratis.

### 7.2 Smart Voice — SEBAGIAN; TRANSKRIPSI BELUM ADA

Recorder tersedia untuk pemeriksaan rekaman. Adapter `offlineSpeech` masih menyatakan transkripsi tidak tersedia. Karena itu suara belum dapat dinyatakan menjadi fitur input nota yang selesai.

Yang belum selesai:

- Izin mikrofon fisik Windows/Android, rekam/berhenti/batal, interupsi aplikasi dan audio kosong pada perangkat target.
- Integrasi STT offline, hasil transkripsi yang dapat diperbaiki, lalu masuk ke parser yang sama dengan chat.
- Uji bahasa Indonesia, angka/rupiah, nama layanan, kondisi bising, serta salah dengar yang dapat mengubah nilai transaksi.
- Pengukuran waktu proses, RAM, penyimpanan, baterai dan kompatibilitas perangkat.
- Penanganan model belum diunduh, unduhan gagal/terputus, file tidak valid dan kehabisan ruang secara aman.

### 7.3 Gemma/Qwen/Whisper — DIJEDA, BELUM ADA HASIL BENCHMARK

Daftar kandidat pada roadmap bukan model yang sudah tertanam atau terbukti layak. Penamaan “111M” sementara identifier memuat “270m” juga perlu dicocokkan dengan model yang benar ketika riset dilanjutkan. Ukuran teoritis bukan ukuran artifact terverifikasi.

Masih perlu pemeriksaan lisensi penggunaan komersial, kompatibilitas runtime, ukuran nyata, integritas paket, kualitas bahasa dan performa. Unduhan model terpisah dari installer adalah arah rancangan, belum bukti sistem distribusi model selesai. Tidak mengunduh model atau melanjutkan eksperimen dalam pencatatan ini.

## 8. Goal 05 Phase 09 — lisensi dan distribusi belum nyata

Halaman lisensi saat ini masih menyatakan **simulasi**. Google Drive QA yang sudah berjalan tidak berarti paket Pro komersial sudah aktif.

| Bagian | Kekurangan / keputusan yang diperlukan | Kapan dianggap selesai |
| --- | --- | --- |
| Paket dan harga | Daftar fitur Basic/Pro, harga Pro/upgrade, posisi Smart Chat dan Voice belum final | Ada keputusan tertulis yang disetujui; harga usulan tidak dipasarkan sebagai harga resmi. |
| Jumlah perangkat | Satu lisensi untuk PC, HP, atau paket keduanya; batas perangkat belum dikunci | Aturan pembelian dan penggunaan jelas bagi pelanggan. |
| Aktivasi nyata | Kode di halaman simulasi belum menerbitkan/memeriksa hak akses nyata | Aktivasi bekerja sesuai rancangan yang disetujui, termasuk kebutuhan offline dan pesan gagal. |
| Penerbitan/pemulihan lisensi | Prosedur penerbitan, penyimpanan material privat di luar aplikasi, dan penggantian lisensi belum jadi workflow produk | Dapat diterbitkan/dipulihkan oleh pengelola tanpa membocorkan material privat. |
| Pembatasan fitur | Belum ada penerimaan feature gating Basic/Pro nyata | Hak akses diperiksa di jalur yang relevan; upgrade tidak mengubah atau menghilangkan nota lama. |
| Pindah perangkat/reinstall | Kebijakan dan mekanisme transfer belum selesai | Pelanggan mengetahui cara pindah, batasnya, dan prosedur jika perangkat rusak. |
| Build produksi | Identitas, sertifikat rilis, versi, arsitektur target, catatan rilis dan saluran distribusi belum ditutup | Kandidat rilis yang sama dipasang dan diuji, terpisah dari QA. |
| Update aplikasi | Cara pembaruan manual/otomatis dan dukungan versi lama belum final | Update mempertahankan data/lisensi; tersedia prosedur recovery. Jangan menganggap updater otomatis sudah ada. |
| Pengujian lisensi | Valid/tidak valid/offline/upgrade/reinstall/perubahan file belum diuji sebagai sistem nyata | Hasil PASS per skenario sesuai rancangan yang disetujui. |

Peringatan SmartScreen/Play Protect yang pernah dilaporkan juga belum “diselesaikan” hanya dengan build ulang. Signing, identitas penerbit, cara distribusi dan reputasi aplikasi perlu keputusan serta pengujian rilis. Jangan menjanjikan semua peringatan akan hilang atau meminta pengguna mematikan proteksi perangkat.

## 9. Goal 06 — beta dan kesiapan jual

Belum ada bukti fase beta produk komersial selesai. Yang masih dibutuhkan:

1. Tentukan fitur yang benar-benar masuk versi pertama dan fitur yang ditunda secara resmi.
2. Buat satu kandidat rilis dengan versi/hash jelas, bukan mencampur hasil beberapa EXE/APK QA.
3. Jalankan checklist transaksi, snapshot harga, diskon, pembayaran, piutang, laporan dan backup pada kandidat tersebut.
4. Uji pemasangan, update, offline, restart dan pemulihan pada perangkat target, termasuk printer yang akan dinyatakan didukung.
5. Lakukan beta terbatas dan pengamatan pemakaian yang mempunyai daftar masalah/hasil, tanpa menganggap test otomatis menggantikan pemakaian nyata.
6. Prioritaskan masalah uang/data hilang terlebih dahulu, lalu workflow yang terhenti, baru kenyamanan tampilan.
7. Lengkapi panduan instalasi, penggunaan, backup/restore, upgrade/pindah perangkat, batas kompatibilitas dan cara meminta bantuan.
8. Siapkan kebijakan privasi, pembelian, dukungan dan penanganan pemulihan data/lisensi sesuai keputusan produk.
9. Pastikan demo dan data usaha terpisah; materi tidak menampilkan fitur QA/Voice yang belum siap sebagai fitur jual.
10. Dapatkan persetujuan pengguna untuk rilis. Tidak perlu menunggu seluruh riset AI jika fitur itu resmi ditunda dan tidak dijanjikan kepada pembeli.

## 10. Pemasaran dan maintenance — backlog/usulan

### Pemasaran

Roadmap menyebut materi ELITE Phase 1 pernah dibahas sampai Value Ladder. Repository yang diperiksa bukan bukti pelaksanaan bisnis atau hasil penjualan; status tersebut mengikuti dokumen pembanding, belum diverifikasi dari sumber pemasaran.

Yang belum mempunyai bukti pelaksanaan dalam pencocokan ini:

- Alur konten/demo → penawaran paket nyata → pembelian → unduh → instalasi → onboarding.
- Keputusan format kalkulator gratis/demo dan cara memisahkan data contoh dari data usaha.
- Materi edukasi, follow-up dan dukungan pelanggan yang sesuai fitur sebenarnya.
- Eksperimen traffic, metrik konversi/biaya, Dream 100, serta kebijakan reseller jika dipilih.
- Persetujuan anggaran dan saluran pemasaran. Ini bukan izin menjalankan iklan atau mengirim pesan ke calon pelanggan.

### Maintenance dan riset

- Prosedur menerima masalah, menentukan prioritas, membuat patch, menguji migrasi dan menyampaikan catatan rilis.
- Matriks dukungan versi OS, perangkat, printer dan masa dukungan yang realistis.
- Evaluasi biaya dukungan dan kualitas pemakaian setelah rilis.
- Riset sinkronisasi lintas PC/HP, jika kelak disetujui. **Backup Drive sekarang bukan sinkronisasi**, tidak otomatis menyamakan nota dua perangkat.
- Produk niche lain dan ekspansi tetap di luar scope aktif. Arsip terpisah juga tidak otomatis dimulai kembali.

## 11. Kekurangan dokumentasi dan bukti

1. **Status lama bercampur dengan status baru.** Bagian awal beberapa dokumen sudah diperbarui, tetapi tabel lama masih menyebut Android belum ada/T08 belum diuji. Perlu indeks status final yang menunjuk riwayat tanpa membuat pembaca bingung.
2. **CSV belum seragam.** Beberapa baris di `HASIL_UJI_MANUAL_PENUTUPAN.csv`, `HASIL_UJI_WINDOWS_BARU_DAN_ANDROID.csv` dan `HASIL_UJI_TERBARU_2026_12_28.csv` belum mengikuti seluruh laporan terbaru. Jangan mengubah semua menjadi PASS sekaligus; cocokkan skenario, versi dan platform.
3. **Detail lingkungan uji kurang.** Laporan PASS pengguna umumnya belum mencantumkan model perangkat, versi OS, waktu tepat, artifact/hash dan printer/driver. PASS tidak dibatalkan, tetapi cakupannya perlu dicatat lebih rapi ke depan.
4. **Source lebih baru daripada installer.** Daftar perbaikan perlu menyatakan “sudah di source/web”, “sudah dibuild”, dan “sudah diuji perangkat” secara terpisah. Saat catatan ini dibuat, feedback/nama backup terbaru belum masuk native installer.
5. **Panduan Windows restore lama bertentangan.** Teks kembali ke checkpoint harus diberi rujukan aturan merge terbaru agar penguji tidak menganggap nota baru yang tetap ada sebagai kesalahan.
6. **Penutupan goal belum menjadi satu keputusan final.** Bukti T08 sudah ada, tetapi bukan berarti semua kesiapan komersial Goal 03/04/05 otomatis selesai. Perlu daftar kriteria yang ditutup, yang diterima sebagai batas, dan yang benar-benar masih memblokir rilis.
7. **Peringatan build belum hilang.** Chunk frontend besar dan sejumlah deprecation Android pernah tercatat. Bukan bukti aplikasi gagal, tetapi perlu dinilai dampaknya pada ukuran/waktu muat dan kompatibilitas sebelum rilis; jangan mengklaim build tanpa peringatan.

Format hasil yang disarankan untuk pengujian berikutnya:

```text
ID uji:
Platform / model perangkat / versi OS:
Versi aplikasi / nama file / hash bila ada:
Tanggal:
Langkah dan angka kontrol:
Hasil: PASS / GAGAL / BELUM DIUJI
Yang benar-benar terlihat:
Bukti jika ada:
Batas: bagian yang belum dicoba
```

Jangan melampirkan token, secret OAuth, database usaha atau identitas pelanggan asli ke laporan publik.

## 12. Urutan tindak lanjut yang disarankan

Urutan ini adalah rekomendasi pencatatan, **bukan persetujuan memulai implementasi**.

1. Tinjau feedback dan nama backup terbaru di web, lalu lakukan build native hanya setelah diminta/disetujui.
2. Uji revisi native terarah, terutama Windows restore merge, feedback/nama backup, duplikat, riwayat dan gesture Android. Pertahankan hasil G01–G09/T08 yang sudah PASS.
3. Jika prioritas Goal 05 tetap dipilih: kerjakan scheduler Drive dalam aplikasi Windows, lalu Windows Task Scheduler.
4. Lanjutkan scheduler Android/WorkManager memakai engine bersama; manual Android tidak dibuat ulang.
5. Tutup pengujian lanjutan Phase 08 dan kesiapan OAuth produksi sesuai target rilis.
6. Putuskan paket/harga/perangkat dan lingkup lisensi, kemudian mulai Phase 09 setelah persetujuan.
7. Lanjutkan Goal SI/AI/Voice hanya sesuai prioritas baru; fitur eksperimental boleh ditunda secara resmi dari rilis pertama.
8. Jalankan Goal 06 beta dan kesiapan jual dengan kandidat rilis yang jelas.
9. Pemasaran berbayar, publikasi dan ekspansi memerlukan persetujuan tersendiri.

## 13. Sumber pencocokan

- Roadmap eksternal yang diberikan pengguna: `ROADMAP_NOTACOPY_TERBARU.md`; dokumen asli tidak diubah.
- [PROGRESS.md](PROGRESS.md), [ROADMAP.md](ROADMAP.md), [TESTING.md](TESTING.md), [PENDING_CONFIRMATIONS.md](PENDING_CONFIRMATIONS.md), [DECISIONS.md](DECISIONS.md).
- [Hasil Windows baru dan penerimaan Android](HASIL_PENERIMAAN_WINDOWS_DAN_ANDROID_DRIVE_2026_12_28.md).
- [G01–G09 dan restore Android QA](HASIL_UJI_ANDROID_DRIVE_2026_12_28.md), [panduan G01–G09](MULAI_UJI_ANDROID_DRIVE.md).
- [Browser Drive QA](GOAL05_PHASE08_BROWSER_QA.md), [Windows Drive QA](GOAL05_PHASE08_WINDOWS_QA.md), [Android Drive QA](GOAL05_PHASE08_ANDROID_QA.md).
- [Feedback tindakan](FEEDBACK_TINDAKAN.md), [aturan restore terbaru](RESTORE_MEMPERTAHANKAN_DATA.md).
- [Hasil uji sebelumnya](HASIL_UJI_DAN_SISA_MANUAL.md), [laporan regresi Android](HASIL_UJI_ANDROID_2026_12_28.md), [panduan uji terarah](PANDUAN_UJI_TERBARU_2026_12_28.md), [Goal 04 acceptance](GOAL04_ACCEPTANCE.md), [implementasi Smart Input](SMART_INPUT_IMPLEMENTATION.md).
- Kode terkait: `src/App.tsx`, `src-tauri/src/lib.rs`, `src-tauri/src/native_backup_engine.rs`, `src-tauri/src/native_drive.rs`, `src/features/settings/BackupPage.tsx`, `src/features/settings/NativeDriveBackupPanel.tsx`, `src/features/settings/LicensePage.tsx`, `src/features/smart-input/components/VoiceInput.tsx`, `src/features/smart-input/platform/speechToText.ts`.

Tidak ada pengujian baru, build EXE/APK, koneksi akun Google, perubahan database, pemasangan tugas OS, atau publikasi dalam penyusunan dokumen ini. Pemeriksaan source/dokumen tidak dapat menggantikan pengujian perangkat dan persetujuan rilis.
