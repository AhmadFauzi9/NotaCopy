# Panduan uji kartu cadangan ? langkah demi langkah

Tanggal: **30 Desember 2026**. Pendamping: [laporan perkembangan](LAPORAN_PERKEMBANGAN_TAMPILAN_TERBARU.md).

## Sebelum mulai

1. Revisi ini tersedia di source/web. **EXE/APK QA 0.1.7/code1008 historis belum memuatnya.** Pengujian aplikasi terpasang menunggu paket baru. Jangan uninstall, reset database atau menghapus data untuk mendapatkan tampilan baru.
2. Gunakan data QA dan cadangan uji. Untuk pemeriksaan tampilan, cukup membuka kartu dan membatalkan konfirmasi. Pemulihan nyata C10 hanya pada database QA yang telah disiapkan.
3. Untuk web development yang sudah berjalan, buka http://localhost:5173. Browser biasa tidak menyediakan backup/restore SQLite lokal. Data lokal contoh diperiksa pengembang melalui fixture terisolasi.
4. Windows Drive QA saat ini menampilkan panel Drive sebagai halaman cadangan. Jika riwayat lokal tidak tersedia pada build itu, catat TIDAK TERSEDIA PADA BUILD; jangan mencari menu yang tidak ada.
5. Siapkan tema terang dan gelap. Pada ponsel, gunakan tampilan tegak dan mendatar. Catat model perangkat, versi sistem, versi aplikasi dan ukuran teks.
6. Isi hasil setelah benar-benar menjalankan langkah: PASS, FAIL, BELUM DIUJI, atau TIDAK TERSEDIA PADA BUILD. Tulis alasan bila dilewati. PASS browser dan PASS perangkat dicatat terpisah.

## C01 ? Identitas paket dan halaman yang diuji

**Tujuan:** Identitas paket dan halaman yang diuji.

**Kondisi awal:** Web development aktif atau paket QA baru yang secara jelas memuat revisi kartu.

**Langkah pengujian:**

1. Catat tanggal, nama penguji dan perangkat.
2. Untuk aplikasi terpasang, buka Pengaturan ? Tentang aplikasi dan catat versi. Untuk web, catat alamat halaman dan revisi source bila tersedia.
3. Buka Pengaturan ? Cadangan data. Perhatikan apakah riwayat sudah berupa kartu terpisah seperti referensi.
4. Jika paket masih QA 0.1.7/code1008 historis, hentikan penilaian revisi baru di paket itu dan catat BELUM TERSEDIA PADA PAKET.

**Hasil yang diharapkan:** Acuan paket/source jelas. Paket lama tidak dicatat FAIL atau PASS untuk perubahan yang belum dimuat.

**Platform:** Web; Android/Windows setelah paket baru tersedia.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Isi perangkat, versi, tema, hasil aktual dan nama screenshot bila ada. |

## C02 ? Tampilan kartu cadangan lokal

**Tujuan:** Tampilan kartu cadangan lokal.

**Kondisi awal:** Ada minimal satu cadangan lokal QA yang valid; bagian Riwayat Cadangan Lokal tersedia.

**Langkah pengujian:**

1. Gulir ke Riwayat Cadangan Lokal.
2. Baca nama file, tanggal, jenis dan ukuran pada kartu pertama.
3. Periksa ikon database, status pemeriksaan, serta tombol Pulihkan dan Hapus.
4. Gulir sampai kartu terakhir, lalu kembali ke atas.

**Hasil yang diharapkan:** Setiap file mempunyai kartu sendiri. Nama dan metadata terlihat; tombol tidak menutup tulisan. Kartu terakhir dapat dijangkau di atas navigasi bawah.

**Platform:** Android; Windows bila bagian lokal tersedia; browser melalui fixture pengembang.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Isi perangkat, versi, tema, hasil aktual dan nama screenshot bila ada. |

## C03 ? Filter jenis cadangan lokal

**Tujuan:** Filter jenis cadangan lokal.

**Kondisi awal:** Ada data QA dengan jenis Manual dan/atau Otomatis. Catat jenis yang tersedia.

**Langkah pengujian:**

1. Tekan Semua dan catat jumlah pada label.
2. Tekan Manual, lalu baca jenis file yang ditampilkan.
3. Tekan Otomatis dan baca jenis file yang ditampilkan.
4. Jika Pengaman tersedia, tekan tab itu.
5. Kembali ke Semua. Jika suatu kategori kosong, baca pesan yang muncul.

**Hasil yang diharapkan:** Jumlah mengikuti data sebenarnya. Setiap kategori menampilkan jenis yang sesuai. Kategori kosong memiliki pesan yang jelas. Pengaman tidak dipaksakan muncul bila tidak ada data.

**Platform:** Android; Windows bila bagian lokal tersedia; browser fixture.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Isi perangkat, versi, tema, hasil aktual dan nama screenshot bila ada. |

## C04 ? Tema dan nama file panjang

**Tujuan:** Tema dan nama file panjang.

**Kondisi awal:** Ada file QA dengan nama panjang. Tidak perlu mengganti nama file usaha.

**Langkah pengujian:**

1. Aktifkan tema terang menggunakan tombol tema di bagian atas.
2. Buka kartu lokal dan kartu Drive yang tersedia; baca seluruh nama file.
3. Aktifkan tema gelap dan ulangi pemeriksaan.
4. Pada ponsel, coba posisi tegak lalu mendatar. Pada desktop, perkecil lalu lebarkan jendela.
5. Jika biasa memakai teks perangkat lebih besar, ulangi dengan pengaturan teks tersebut dan kembalikan sesudah uji.

**Hasil yang diharapkan:** Nama dapat turun baris di dalam kartu. Teks, ikon, status dan tombol tetap terlihat pada kedua tema. Tidak perlu menggeser halaman ke samping untuk membaca tindakan.

**Platform:** Web desktop/ponsel; Android/Windows paket baru.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Isi perangkat, versi, tema, hasil aktual dan nama screenshot bila ada. |

## C05 ? Memuat ulang daftar

**Tujuan:** Memuat ulang daftar.

**Kondisi awal:** Riwayat lokal atau Drive telah tersedia; tidak ada proses backup/pemulihan berlangsung.

**Langkah pengujian:**

1. Catat jumlah dan nama file teratas.
2. Tekan Muat ulang pada bagian riwayat yang dipilih.
3. Tunggu proses selesai.
4. Baca kembali jumlah dan nama file; ulangi pada bagian lain jika tersedia.

**Hasil yang diharapkan:** Riwayat dimuat tanpa mengubah file atau membuat cadangan baru. Tidak muncul kartu ganda akibat penekanan tombol. Perubahan jumlah hanya mengikuti data sebenarnya.

**Platform:** Web sesuai adapter; Android/Windows paket baru.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Isi perangkat, versi, tema, hasil aktual dan nama screenshot bila ada. |

## C06 ? Membatalkan pemulihan lokal

**Tujuan:** Membatalkan pemulihan lokal.

**Kondisi awal:** Cadangan QA valid tersedia; gunakan bagian lokal.

**Langkah pengujian:**

1. Pilih satu kartu dan catat namanya.
2. Tekan ikon Pulihkan pada kartu tersebut.
3. Baca nama file dan penjelasan pada konfirmasi.
4. Tekan Batal atau tombol tutup konfirmasi.
5. Periksa bahwa halaman tetap tersedia dan data QA belum dipulihkan.

**Hasil yang diharapkan:** Konfirmasi menyebut file yang benar. Pembatalan tidak menjalankan pemulihan. Tombol dapat dipakai kembali setelah dialog ditutup.

**Platform:** Android; Windows bila bagian lokal tersedia. Browser biasa tidak memulihkan SQLite.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Isi perangkat, versi, tema, hasil aktual dan nama screenshot bila ada. |

## C07 ? Tampilan riwayat Drive

**Tujuan:** Tampilan riwayat Drive.

**Kondisi awal:** Akun Google QA sudah terhubung dan memiliki cadangan; atau gunakan pratinjau browser terisolasi.

**Langkah pengujian:**

1. Untuk aplikasi QA, buka Cadangan data, lalu tekan Muat riwayat bila daftar belum tampil.
2. Untuk pratinjau web, buka http://localhost:5173/backup?drivePreview=android, tekan Hubungkan Akun Google lalu Backup Sekarang untuk membuat contoh. Tidak ada login Google nyata pada pratinjau ini.
3. Gulir ke Riwayat Drive perangkat ini.
4. Periksa ikon Drive, nama, tanggal, ukuran, status serta tombol Unduh & periksa, Pulihkan dan ikon Hapus.

**Hasil yang diharapkan:** Informasi dan tombol terpisah. Nama panjang tidak tertutup. Status Pernah diverifikasi dibaca sebagai pemeriksaan sebelumnya. Hasil pratinjau dicatat sebagai browser, bukan Google nyata.

**Platform:** Web pratinjau; Android/Windows paket baru.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Isi perangkat, versi, tema, hasil aktual dan nama screenshot bila ada. |

## C08 ? Membatalkan pemulihan Drive

**Tujuan:** Membatalkan pemulihan Drive.

**Kondisi awal:** Riwayat Drive memiliki minimal satu cadangan QA.

**Langkah pengujian:**

1. Catat nama satu kartu.
2. Tekan Pulihkan pada kartu itu.
3. Pastikan nama pada konfirmasi sesuai.
4. Tekan Batal.
5. Pastikan tidak ada pesan pemulihan berhasil dan tombol kembali dapat digunakan.

**Hasil yang diharapkan:** Pembatalan tidak melanjutkan unduh/pemulihan. Pengembang memverifikasi tidak adanya panggilan adapter melalui tes otomatis; penguji cukup memeriksa alur UI normal.

**Platform:** Web pratinjau; Android/Windows paket baru.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Isi perangkat, versi, tema, hasil aktual dan nama screenshot bila ada. |

## C09 ? Mengunduh dan memeriksa file Drive

**Tujuan:** Mengunduh dan memeriksa file Drive.

**Kondisi awal:** Ada cadangan QA yang valid dan jaringan tersedia untuk Google nyata.

**Langkah pengujian:**

1. Pilih satu kartu dan catat namanya.
2. Tekan Unduh & periksa.
3. Tunggu sampai pesan selesai atau pesan gagal muncul.
4. Periksa bahwa tombol tidak bertabrakan dengan nama dan status.
5. Jika gagal karena jaringan/izin, catat pesan persisnya dan jangan mengisi PASS untuk transfer nyata.

**Hasil yang diharapkan:** File yang dipilih diperiksa. Keberhasilan pemeriksaan memberi pesan yang sesuai; kegagalan memberi informasi yang terlihat. Tindakan ini sendiri tidak memulihkan database.

**Platform:** Web pratinjau untuk alur; Android/Windows untuk Google nyata.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Isi perangkat, versi, tema, hasil aktual dan nama screenshot bila ada. |

## C10 ? Pemulihan file yang dipilih

**Tujuan:** Pemulihan file yang dipilih.

**Kondisi awal:** Hanya database QA dengan cadangan pengaman. Catat nomor nota dan jumlah pembayaran sebelum uji. Paket baru tersedia.

**Langkah pengujian:**

1. Pilih cadangan QA yang isinya diketahui. Catat nama file.
2. Tekan Pulihkan pada kartu itu dan cocokkan nama pada konfirmasi.
3. Baca penjelasan lalu konfirmasi pemulihan.
4. Tunggu sampai proses selesai; jangan menutup aplikasi selama pemulihan.
5. Setelah aplikasi memuat ulang, periksa nota dan pembayaran pembanding.
6. Periksa bahwa data yang sudah ada tidak tertimpa dan tidak muncul nota ganda. Catat hasil secara terpisah untuk lokal dan Drive yang tersedia.

**Hasil yang diharapkan:** File terpilih diproses melalui mekanisme pemulihan existing. Drive mengunduh dan memverifikasi ulang sebelum restore. Data QA yang sudah ada dipertahankan sesuai restore merge; konflik ditolak dengan pesan, bukan dianggap berhasil.

**Platform:** Android/Windows paket baru. Pratinjau browser tidak membuktikan pemulihan database.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Isi perangkat, versi, tema, hasil aktual dan nama screenshot bila ada. |

## C11 ? Tombol saat proses berlangsung dan kondisi gagal

**Tujuan:** Tombol saat proses berlangsung dan kondisi gagal.

**Kondisi awal:** Ada backup QA. Untuk skenario file rusak/invalid gunakan fixture pengembang atau cadangan uji sekali pakai.

**Langkah pengujian:**

1. Jalankan Unduh & periksa atau pemulihan QA yang memang telah direncanakan.
2. Selama proses, amati bahwa tombol tindakan tidak dapat dijalankan berulang. Tidak perlu mengetuk cepat atau memaksa konkurensi.
3. Tunggu selesai dan periksa tombol aktif kembali.
4. Jika tersedia kartu lokal tidak valid, pastikan Pulihkan tidak dapat dipakai.
5. Untuk verifikasi Drive gagal, gunakan hasil tes otomatis terisolasi; jangan merusak file usaha untuk menguji ini.

**Hasil yang diharapkan:** Tidak ada tindakan ganda selama proses. File tidak valid tidak dipulihkan. Tes kegagalan deterministik dilakukan oleh pengembang, bukan dipaksakan melalui UI perangkat.

**Platform:** Web fixture/adapter; Android/Windows untuk pengamatan proses normal.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Isi perangkat, versi, tema, hasil aktual dan nama screenshot bila ada. |

## C12 ? Konfirmasi hapus dan pembatalannya

**Tujuan:** Konfirmasi hapus dan pembatalannya.

**Kondisi awal:** Ada cadangan QA sekali pakai; pastikan nama dapat dikenali.

**Langkah pengujian:**

1. Tekan ikon Hapus pada satu kartu.
2. Cocokkan nama file dalam konfirmasi.
3. Tekan Batal.
4. Pastikan kartu tetap tersedia. Ulangi untuk lokal dan Drive bila tersedia.

**Hasil yang diharapkan:** Ikon mengarah ke file yang benar; pembatalan tidak menghapus file. Tidak perlu menghapus cadangan nyata untuk menilai tata letak.

**Platform:** Web sesuai adapter; Android/Windows paket baru.

| PASS/FAIL | Catatan |
| --- | --- |
| BELUM DIUJI | Isi perangkat, versi, tema, hasil aktual dan nama screenshot bila ada. |

## Menyimpan hasil

Gunakan [HASIL_UJI_KARTU_CADANGAN.csv](HASIL_UJI_KARTU_CADANGAN.csv). Setiap skenario disediakan untuk Android, Windows dan Web. Bila perlu, salin baris untuk tema atau perangkat lain. Semua baris awal BELUM DIUJI; jangan menyalin PASS otomatis ke kolom perangkat nyata.

Jika menemukan masalah, catat nomor skenario, langkah yang bermasalah, hasil yang terlihat, hasil yang diharapkan, perangkat/versi dan screenshot. Untuk transfer/restore gagal, simpan pesan kesalahan yang tampil. Jangan menyalin token, credential atau isi rahasia ke catatan.
