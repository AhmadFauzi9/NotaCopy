# Daftar uji tersisa — tanpa mengulang yang sudah lulus

> **Paket QA terbaru:** gunakan [laporan build dan uji](LAPORAN_BUILD_DAN_UJI_QA_0_1_9.md), [panduan perangkat langkah demi langkah](PANDUAN_UJI_PERANGKAT_QA_0_1_9.md), dan [catatan rilis](RILIS_QA_0_1_9.md). Bagian tahap web atau larangan build di bawah adalah catatan historis sebelum izin build terbaru; jangan memakai hasil perangkat versi lama sebagai PASS paket baru.


> Revisi Piutang gabungan menambah bukti otomatis/browser pada [laporan baru](PENGGABUNGAN_PIUTANG_QA_0_1_9.md): Pelanggan/Nota, navigasi lama, identitas, pencarian, bayar dan koreksi telah diuji pengembang. Jangan menambah tugas manual ulang untuk itu. N03/N04 native nantinya memakai lima tab dan Piutang dengan pilihan pengelompokan; sisa uji perangkat/Google/S01–S08 tetap sesuai batasnya. Definisi status Dibatalkan existing tidak diubah.

Acuan: source af66bbe, 30 Desember 2026. Baca [laporan ringkas](LAPORAN_PENGEMBANGAN_DAN_SISA_UJI_2026_12_30.md). Status terperinci dicatat di HASIL_UJI_TERSISA_2026_12_30.csv.

**Yang sudah PASS otomatis/browser tidak menjadi PR ulang Anda.** Yang tersisa di sini menguji lapisan yang belum dibuktikan: penyimpanan aplikasi terpasang, sistem operasi, keyboard perangkat, berkas nyata, printer dan Google. Ini bukan mengulangi tes perhitungan/validasi yang sama.

Untuk hasil pengguna, istilah “belum tercatat” berarti belum ada laporan yang dapat saya cocokkan. Jika sudah dilakukan, cukup beri hasil/versi/perangkat; tidak perlu mengulang. Persetujuan visual tab yang sudah diberikan tidak perlu diulang.

## Sebelum menjalankan

- **Belum ada paket berisi seluruh UI terbaru.** Skenario N/B/S perangkat di bawah menunggu EXE/APK baru dan persetujuan build terpisah. Jangan memakai code1009 yang gagal startup untuk menguji UI terbaru.
- Gunakan profil/perangkat serta akun Google QA dan data contoh. Jangan memasukkan pembayaran uji pada utang pelanggan sebenarnya.
- Catat jumlah nota, pelanggan, saldo dan file sebelum tes. Jangan uninstall/reset atau menghapus data usaha untuk pengujian.
- Restore, hapus, pindah akun, pencabutan izin dan restart dilakukan hanya pada lingkungan QA yang aman. Jika tidak tersedia, tandai SKIPPED beserta alasan.
- Satu rangkaian integrasi bisa mencakup beberapa ID. Tidak perlu membuat nota/backup identik lagi untuk setiap ID. Pada CSV tambahkan baris terpisah bila hasil Windows dan Android berbeda.
- Jangan mengubah jam OS perangkat usaha. Mingguan/zona waktu diuji pada perangkat QA khusus atau menunggu jadwal sebenarnya.

## A. Tugas pengembang, bukan tugas ulang pengguna

| ID | Belum terverifikasi pada cakupan ini | Mengapa masih tersisa | Penanggung jawab |
|---|---|---|---|
| D01 | Audit gabungan seluruh route/tema/state pada source final | Audit luas terakhir mendahului sebagian revisi; audit palet V3 tidak mewakili warna yang dikembalikan. Uji terarah terakhir sudah PASS dan tidak perlu diulang manual. | Pengembang; browser/computed style/screenshot, keyboard, ukuran320/390/768/1440. |
| D02 | Harness end-to-end lama selaras dengan alur final | Sebagian skrip historis masih mengharapkan autosave layanan, tombol simpan rentang terpisah atau tombol langsung pada kartu HP. Jangan menjadikan assertion lama sebagai bug produk. | Pengembang; audit/update harness dan satu regresi gabungan. |
| D03 | Credential Manager nyata | Satu tes Rust ini SKIPPED/ignored; mock/host lain bukan bukti penyimpanan kredensial OS. | Pengembang pada akun Windows QA; kredensial uji, tanpa log secret. |
| D04 | Gangguan proses setelah upload Google nyata | Lock/jurnal/retry deterministik sudah PASS. Respons upload hilang/crash dengan Google dan runtime worker nyata belum ada buktinya. | Pengembang; lingkungan terisolasi, remote ID sama dan tidak upload ganda. **Jangan dicoba dengan mematikan proses restore usaha.** |

S08 dipetakan ke D04 hanya untuk celah integrasi nyata. S08 host deterministik sudah PASS, manual pengguna SKIPPED karena tidak perlu memaksa konkurensi/crash. Tidak perlu Anda menjalankan ulang74 tes Rust atau451 Vitest.

## B. Integrasi aplikasi terpasang yang masih perlu bukti

Untuk N01–N12, status pengembang/perangkat source terbaru **NOT VERIFIED**. Status pengguna **BELUM ADA HASIL TERCATAT**. Bila pengembang sudah menyelesaikan suatu ID pada paket/perangkat yang sama, hapus ID itu dari tugas pengguna.

### N01 — Upgrade dan keutuhan data (Windows + Android)

1. Catat versi lama, beberapa nomor nota/saldo, pelanggan, layanan, pengaturan, akun dan jadwal yang tersimpan.
2. Pasang paket baru melalui update biasa, tanpa uninstall/reset. Pengembang memeriksa identity/signing/versionCode terhadap manifest.
3. Buka aplikasi dan cocokkan catatan, termasuk nota lama, draft dan koneksi/jadwal nonaktif.

Harus tetap utuh. Ini menguji **upgrade paket baru**, bukan mengulang PASS pemasangan code1010 pada satu HP Android12. Ref U01/C01.

### N02 — Startup/lifecycle paket baru (Windows + Android)

1. Buka paket baru dari keadaan tertutup; Dashboard harus tampil, tidak hanya berkedip.
2. Pindah Transaksi lalu Pesanan; tutup normal dan buka ulang.
3. Pengembang mencocokkan log crash/PID jika bermasalah; sertakan model/OS.

Startup code1010 pada HP Android12 sudah PASS historis. Yang belum terbukti adalah paket terbaru dan lingkungan lain. Tidak menuntut uji semua merek HP. Ref hotfix HF02/HF05, U01.

### N03 — Pembayaran tersimpan setelah restart (Windows + Android)

1. Gunakan satu nota QA bersisa. Windows: akses bayar langsung; HP Transaksi: titik tiga → Bayar/Lunasi, HP Pesanan: nama/kartu → Detail → Bayar/Lunasi.
2. Simpan satu pembayaran QA, lalu tutup normal dan buka ulang.
3. Nomor nota, sisa dan riwayat tetap, tanpa pembayaran baru saat dibuka ulang; lihat dari halaman asal dan Piutang.

Ini smoke penyimpanan SQLite/bridge. **Tidak perlu mengulang** seluruh variasi nominal/overpay/klik ganda/empat akses di browser yang sudah PASS. Ref U12/U13.

### N04 — Edit, koreksi, arsip tersimpan di native (Windows + Android)

1. Pada data QA, edit nota DP dalam batas sah, buka Preview lalu Tutup dan Simpan perubahan; lakukan satu koreksi pembayaran dari Piutang dengan alasan.
2. Gunakan satu draft QA untuk Buang ke Sampah/Pulihkan.
3. Tutup dan buka ulang, cocokkan perubahan serta riwayat; tidak ada record pembayaran akibat edit/preview.

Gabungkan dengan N03. Validasi batas DP/lunas/tombstone sudah otomatis, tidak perlu memaksa kasus yang sama lagi. Ref U08/U14/U15.

### N05 — Simpan/Batal layanan bertahan setelah tutup (Windows + Android)

1. Ubah satu harga/nama contoh, Batal melalui konfirmasi; tutup/buka, nilai awal tetap.
2. Ubah lagi lalu Simpan; tutup/buka, nilai baru muncul pada pilihan layanan/nota baru.
3. Coba meninggalkan draft layanan melalui Back/tutup native; konfirmasi tidak membuang perubahan diam-diam.

Tidak mengulang14 alur mock. Jangan mengubah harga usaha untuk uji. Ref U07 dan PANDUAN_SIMPAN_LAYANAN_DAN_HARGA.md.

### N06 — Profil, logo dan desain tersimpan di native (Windows + Android)

1. Pada profil QA gunakan file picker nyata untuk logo, isi kategori Lainnya dan simpan.
2. Ubah pengaturan desain/awalan contoh QA yang aman, simpan lalu tutup/buka.
3. Preview/hasil PDF memakai pengaturan tersimpan; nomor nota yang sudah terbit tidak berubah.

Ini menguji berkas/persistensi, bukan mengulang format nomor/perhitungan. Gabungkan dengan N09. Ref U05/U06.

### N07 — Keyboard, sentuhan, Back dan viewport Android

1. Buka input item/diskon/pelanggan serta dialog pembayaran; tampilkan keyboard HP nyata, gulir ke kontrol terakhir dan coba simpan/batal.
2. Nama terisi tidak memanggil keyboard otomatis saat checkout; nama kosong memanggil fokus. Tombol tidak tertutup keyboard/bilah sistem.
3. Back menutup satu lapisan; tarik refresh tidak menggandakan pembayaran/menghilangkan input. Coba ukuran teks dan orientasi yang biasa Anda pakai.
4. Pastikan tab satu baris yang sudah disetujui masih mudah ditekan. Tidak perlu audit ulang warna/piksel screenshot.

Browser viewport/keyboard adapter sudah PASS; keyboard Android asli belum dibuktikan. Ref U02/U03/U04/U20/V01/V05/X03/X04.

### N08 — Jendela, DPI dan penutupan Windows

1. Gunakan DPI/jendela kerja normal; pastikan modal, menu dan kontrol terakhir terjangkau.
2. Ubah draft layanan/nota QA, lalu coba tutup jendela; konfirmasi penyimpanan/pembatalan sesuai kondisi.
3. Batal menutup harus mempertahankan isian; tidak kehilangan data atau menjalankan dua instance saat dibuka lagi.

Tidak mengulang semua ukuran browser. Ref U02/V05/X03/X04.

### N09 — PDF/berkas nyata dan berbagi (Windows + Android)

1. Dari Transaksi → menu nota pilih Simpan PDF; pilih lokasi lewat dialog sistem lalu buka file dengan pembaca PDF perangkat.
2. Cocokkan nomor, pelanggan, item dan total dengan nota; ubah tema tanpa mengubah warna kertas.
3. Android: Bagikan PDF ke aplikasi tujuan QA; coba Batal. Tidak mengirim ke kontak nyata hanya untuk tes.

PDF browser/adapter sudah diuji; lokasi berkas/share sheet/permission native belum. Ref U11/X02/X05.

### N10 — Printer Windows nyata

1. Pilih driver/printer dan ukuran kertas QA dari aplikasi terpasang; coba Batal pada dialog sistem.
2. Cetak satu nota contoh, periksa satu pekerjaan, hasil kertas, margin/skala dan angka.

Pesan berhasil mengirim bukan bukti kertas keluar. Tanpa printer tandai SKIPPED, bukan PASS. Tidak perlu printer thermal langsung. Ref U10.

### N11 — Layanan cetak Android nyata

1. Dari menu nota jalankan Cetak melalui layanan cetak Android; Batal dahulu.
2. Pilih Simpan sebagai PDF atau printer yang tersedia dan periksa hasil.

Tidak mengulang N09 jika sistem menyimpan PDF lewat jalur yang sama persis; catat bukti gabungan. Ref U11.

### N12 — Data native dan laporan setelah reopen/restore

1. Sesudah N03/N04 atau B03, buka Laporan untuk periode nota/pembayaran QA yang tersedia dan ekspor berkas CSV.
2. Cocokkan angka dengan data persisten yang dicatat, bukan mencoba ulang semua formula.
3. Jika data lintas bulan tersedia, pastikan penerimaan mengikuti tanggal pembayaran; jika tidak tersedia, cukup catat bagian itu NOT VERIFIED dan gunakan hasil engine otomatis sebagai bukti logika.

Ref U21. Jangan mengubah jam OS atau membuat transaksi palsu pada usaha.

## C. Backup/file/Google nyata yang masih perlu bukti

Status source terbaru tetap NOT VERIFIED; gabungkan file uji agar tidak mengulang langkah identik. Tidak ada instruksi memulihkan database usaha.

### B01 — Backup lokal dan direktori native (Windows + Android)

1. Pada profil QA buat satu cadangan lokal melalui aplikasi terpasang.
2. Cocokkan direktori/nama/waktu/ukuran aktual; tutup/buka lalu Muat ulang.
3. Filter Semua/Manual/Otomatis mengikuti file nyata. Jika belum ada otomatis, jangan membuat data palsu agar jumlahnya bertambah.

Layout/filter mock sudah PASS; yang diuji adalah akses file nyata. Ref U09/V04/C02/C03/C05.

### B02 — Google manual, unduh dan pemeriksaan (Windows + Android)

1. Hubungkan akun QA, coba Batal login lalu hubungkan normal; jangan mengubah konfigurasi Cloud production.
2. Backup manual, pastikan ada satu file aktual pada akun yang benar.
3. Muat riwayat, Unduh & periksa pada file pilihan; cocokkan file/status pemeriksaan. Kebutuhan login ulang harus jujur.

Hasil mock OAuth/download bukan bukti akun Google nyata. Ref U17/C07/C08/C09, juga prasyarat S01. Error403 akun Testing harus dibedakan dari bug aplikasi.

### B03 — Restore lokal dan proteksi file nyata (Windows + Android)

1. Pakai backup QA dari B01, batalkan restore dahulu; tidak ada perubahan.
2. Pada lingkungan QA terisolasi jalankan restore merge; catat nomor/saldo sebelum-sesudah dan buka ulang aplikasi.
3. Gunakan satu salinan berkas QA tidak valid; harus ditolak sebelum menulis database, lalu backup valid tetap bisa diperiksa.
4. Bila fixture berisi draft yang sudah dipurge/tombstone, pastikan tidak hidup lagi. Engine idempotensi/tombstone sudah PASS; tidak perlu mengulang semua variasinya manual.

Ref C06/C10/C11/U21. Ini memeriksa adapter file/SQLite/perintah UI final, bukan menguji ulang algoritma merge.

### B04 — Restore Drive ke database native (Windows + Android)

1. Gunakan berkas QA yang terverifikasi dari B02, coba Batal lalu restore hanya pada profil QA.
2. Pastikan file/akun yang dimaksud digunakan dan hasilnya tersimpan setelah restart.

Gunakan skenario/data yang sama dengan B03 bila memungkinkan; yang berbeda adalah jalur unduh Google. Ref U16/C10.

### B05 — Hapus file backup yang tepat (Windows + Android)

1. Pilih cadangan QA disposable, coba Batal pada konfirmasi.
2. Hapus salinan QA itu, muat ulang; hanya target lokal/Drive yang dipilih hilang, nota aplikasi dan file lain tetap.

Satu lokal dan satu Drive cukup untuk membuktikan kedua adapter. Tidak perlu mengulang dialog/layout yang sudah PASS. Ref C12.

## D. Native Background Scheduler — S01 sampai S08 tetap dilacak

Gunakan akun serta data QA B02. Pengujian berikut dapat dilakukan pengembang dengan alat perangkat; pengguna tidak perlu mengulang hasil yang sudah memiliki bukti pada versi/lingkungan yang sama.

| ID | Platform | Langkah minimum dan bukti yang masih diperlukan |
|---|---|---|
| S01 | Windows + Android | Aktifkan background melalui satu halaman Cadangan data, Batal consent dahulu lalu setujui. Status harus berasal dari OS; tutup/buka memelihara akun/jadwal dan hanya satu task/worker. UI consent/registrasi mock sudah PASS. |
| S02 | Windows | Jadwalkan data QA, tutup seluruh UI tetapi pengguna pemilik kredensial tetap login. Cocokkan timestamp file Google dengan interval UI tertutup. Headless host disabled sudah PASS; upload nyata belum. |
| S03 | Android | Tutup normal/keluarkan dari recent apps, biarkan OS bekerja. Bukti file dan timestamp harus saat Activity/WebView tidak terbuka. Jangan force stop dan jangan menuntut menit persis. |
| S04 | Windows + Android | Pada perangkat QA, restart/jadwal terlewat, login/unlock kembali, pastikan jadwal menyusul tanpa backfill ganda. Bagian perubahan zona waktu memakai perangkat QA khusus; jika tidak tersedia SKIPPED. |
| S05 | Windows + Android | Offline melewati jadwal, sambungkan lagi; retry menghasilkan satu file operasi dan tidak melaporkan sukses palsu. Gabungkan dengan S02/S03. Validasi retry/deduplikasi deterministik sudah PASS. |
| S06 | Windows + Android | Ganti harian ke mingguan/hari/jam, periksa pembaruan OS; matikan jadwal dan pastikan tidak ada upload baru dari jadwal lama. Request yang sudah diterima Google saat dimatikan dicatat waktunya, bukan diasumsikan bisa ditarik kembali. |
| S07 | Windows + Android | Akun QA A → putus → B → aktifkan ulang sengaja. Pastikan arsip/jurnal akun A tidak dikirim ke B. Cabut izin akun uji bila disiapkan; perlu login ulang ditampilkan, tanpa membuka login sendiri di background. |
| S08 | Pengembang | Host lock/snapshot/jurnal/retry/merge sudah PASS, manual pengguna SKIPPED. Yang belum ada bukti hanya fault injection Google/runtime nyata → D04. Jangan mematikan proses saat restore usaha. |

Untuk mingguan tidak wajib menunggu seminggu jika alat QA pengembang dapat menjalankan skenario terkontrol yang sah; jangan mengganti bukti runtime dengan memanggil frontend. Tidak menjanjikan backup ketika pengguna Windows logout atau Android force stop.

## E. Pemetaan semua skenario lama agar tidak ada yang hilang

| Skenario | Bagian yang sudah diuji/tidak perlu diulang | Hanya bagian tersisa |
|---|---|---|
| U01/C01 | Packaging/startup hotfix1010 historis | N01/N02 paket baru |
| U02/U03/U04/V01 | Tema/form/Smart Input/override browser dan unit | N07/N08 keyboard/OS |
| U05/U06 | Form/profil/kategori/penomoran/browser | N06 file/persistensi |
| U07 | Draft Simpan/Batal/grosir2tier/fokus/filter | N05 native persist/close |
| U08 | Trash/purge/pemulihan/policy otomatis | N04/B03 jalur native |
| U09/V04/C02/C03/C05 | Layout/filter/busy browser | B01 file nyata |
| U10 | Receipt/PDF/print adapter | N10 printer Windows |
| U11/X05 | Dokumen dan isolasi kertas browser | N09/N11 berkas/OS/printer |
| U12/U13/U14/U15 | Formula,4akses,validasi,stale,double-submit,koreksi,edit,lunas,pembatalan/duplikat otomatis | N03/N04 smoke simpan/reopen native |
| U16/C08/C09 | Verifikasi/restore/batal/idempotensi adapter/engine | B02/B04 Google/database nyata |
| U17 | Batal/retry OAuth adapter | B02 Google nyata |
| U18 | Account binding/generation unit/host | S07 akun nyata |
| U19 | Retry/locking/status deterministic | S05 offline jaringan nyata |
| U20 | Back/modal/viewport adapter | N07 Android |
| U21 | Periode pembayaran/tombstone/merge engine | N12/B03 persist/berkas |
| C04/V05/X04 | Nama panjang, ukuran, kartu dan jangkauan browser | N07/N08 perangkat/OS |
| C06/C10/C11 | Batal/verifikasi/merge/invalid otomatis | B03/B04 file/native |
| C07/V03 | Kartu Drive/status/aksi adapter | B02 Google/file |
| C12 | Konfirmasi/target/batal mock | B05 hapus salinan QA nyata |
| V02 | Feedback solid browser PASS | Ikut diamati pada N07/N08, bukan skenario ulang |
| X01 | Warna dikembalikan dan tinjauan tab pengguna sudah ada | D01 audit source final, bukan palet V3 lama |
| X02 | Menu/dokumen sesuai status browser | N09/N10/N11 jalur native |
| X03 | Keyboard/modal/back browser PASS | N07/N08 OS |
| X06 | Kartu/opsi/consent/status adapter | B01–B05/S01–S07 |
| S01–S07 | Registrasi host/JVM, jadwal/lock/account/retry logic PASS | Bukti runtime OS/Google tabel D |
| S08 | Host deterministik PASS; manual pengguna tidak diperlukan | D04 saja |

Jika satu smoke native gagal, pengembang memperbaiki lalu mengulang bagian yang terdampak; jangan meminta pengguna mengulang seluruh daftar. Status NOT VERIFIED tidak boleh otomatis diubah PASS hanya karena source di-push atau build berhasil.
