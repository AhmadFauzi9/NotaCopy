# Checklist manual NotaCopy QA 0.1.4 — revisi satu pintu

Gunakan data QA. Update di atas aplikasi lama, **jangan uninstall**. Sebelum update, buat cadangan pengaman melalui aplikasi dan simpan salinannya. Jangan memasukkan data usaha asli untuk percobaan pembatalan/penghapusan.

Build ini belum dinyatakan diterima. Setiap skenario dijalankan terpisah di Windows dan Android. Isi PASS/FAIL dan catatan pada CSV pendamping. Konkurensi snapshot/upload tidak perlu dilakukan melalui UI; sudah memakai tes otomatis deterministik.

## P01 — Update menjaga data

- **Tujuan:** memastikan update kompatibel.
- **Kondisi awal:** QA0.1.3 atau QA0.1.4 lama terpasang, ada nota/draft/pengaturan/koneksi Google dan cadangan pengaman.
- **Langkah:** tutup aplikasi, pasang installer/APK terbaru di atasnya, buka aplikasi; periksa Tentang aplikasi, beberapa nomor nota/DRF, layanan, logo, pengaturan dan email akun.
- **Hasil:** QA0.1.4 tampil; Android code1005; semua data/config/koneksi tetap. Installer tidak meminta menghapus data. Tidak perlu XAMPP/Vite untuk menjalankan aplikasi terpasang.
- **Platform:** Windows x64 / Android ARM64.
- **PASS/FAIL:** ____ **Catatan:** ____

## P02 — Batalkan login Google

- **Tujuan:** menghentikan proses login dengan aman.
- **Kondisi awal:** aplikasi QA belum terhubung, atau gunakan akun QA yang memang boleh diputuskan. Catat email awal. Jangan menghapus sesi Google global.
- **Langkah:** Pengaturan → Cadangan data → Hubungkan Akun Google; kembali ke aplikasi saat browser/picker terbuka; tekan Batal. Coba selesaikan tab login lama, lalu coba Hubungkan lagi.
- **Hasil:** loading berhenti, feedback dibatalkan, callback lama tidak menghubungkan akun, percobaan baru dapat dilakukan. Browser lama mungkin tetap terbuka tetapi tidak dapat mengaktifkan sesi batal.
- **Platform:** Windows / Android.
- **PASS/FAIL:** ____ **Catatan:** ____

## P03 — Tolak login, timeout dan percobaan ulang

- **Tujuan:** memastikan loading tidak tanpa batas.
- **Kondisi awal:** akun QA; internet dapat dimatikan sementara.
- **Langkah:** buka Hubungkan, tolak persetujuan atau tutup browser/picker. Jika browser Windows ditutup dan aplikasi belum mendeteksinya, gunakan Batal; pada percobaan terpisah biarkan tanpa callback selama maksimal3 menit. Coba lagi setelah internet aktif.
- **Hasil:** penolakan/pembatalan/timeout dijelaskan; bisa mencoba lagi; tidak ada token terlihat. Penutupan browser yang tidak terdeteksi ditangani Batal/timeout.
- **Platform:** Windows / Android.
- **PASS/FAIL:** ____ **Catatan:** ____

## P04 — Pergantian akun dan jadwal

- **Tujuan:** menutup bagian Uji11 yang belum lengkap.
- **Kondisi awal:** akun A dan B sudah menjadi Test Users, A terhubung, catat jadwal/riwayat A.
- **Langkah:** Putuskan Akun → Hubungkan → pastikan pemilih akun muncul → pilih B. Lihat status jadwal dan riwayat. Hubungkan kembali A bila diperlukan.
- **Hasil:** akun B benar, jadwal meminta persetujuan ulang dan belum berjalan atas persetujuan A. Jurnal/backup tertunda A tidak dikirim ke B; riwayat tidak tercampur. Data nota lokal tetap sama. Batal pada pemilihan akun tidak menyimpan akun pilihan tersebut.
- **Platform:** Windows / Android.
- **PASS/FAIL:** ____ **Catatan:** ____

## P05 — Sisa dan tampilan arsip

- **Tujuan:** memastikan Sisa nota lunas nol dan layout sesuai.
- **Kondisi awal:** siapkan layanan QA Fotokopi satu sisi Rp300/lembar dengan harga grosir nonaktif. Buat nota pelanggan QA, jumlah504 lembar (halaman0), total Rp151.200, bayar Lunas; buat nota kedua jumlah432 lembar, total Rp129.600 dengan DP Rp110.000. Gunakan nama pelanggan yang sama dan simpan sebagai pelanggan agar terkelompok.
- **Langkah:** buka Transaksi; periksa kolom Total/Dibayar/Sisa dan Detail; lihat PDF/preview. Di Windows gunakan jendela lebar lalu kecil, di Android portrait.
- **Hasil:** nota pertama Sisa Rp0; kedua Sisa Rp19.600. Desktop tetap tabel8 kolom, mobile kartu tanpa horizontal scrolling. Filter/pencarian/pin/duplikat tetap berfungsi. Tidak ada tombol Bayar pada arsip/Detail/Pesanan.
- **Platform:** Windows / Android.
- **PASS/FAIL:** ____ **Catatan:** ____

## P06 — Pembayaran tambahan sebagian

- **Tujuan:** memakai pintu pembayaran tunggal.
- **Kondisi awal:** nota kedua P05 sisa Rp19.600.
- **Langkah:** Transaksi → Pembayaran & piutang → Lihat tagihan pelanggan → pilih nota kedua → Bayar → Sebagian → isi Rp10.000, pilih metode → Simpan pembayaran. Ketuk Simpan cepat dua kali.
- **Hasil:** satu record Rp10.000, pembayaran aktif total Rp120.000, sisa Rp9.600. Nomor nota/items/tarif dan status pengerjaan tetap. Empat ringkasan diperbarui.
- **Platform:** Windows / Android.
- **PASS/FAIL:** ____ **Catatan:** ____

## P07 — Lunasi dan nominal tidak sah

- **Tujuan:** validasi nominal dan pelunasan.
- **Kondisi awal:** nota P06 sisa Rp9.600.
- **Langkah:** buka Bayar → Sebagian; coba kosong,0, negatif, lebih dari9600. Jangan menyimpan jika tidak sah. Pilih Lunasi; nominal otomatis9600; Simpan pembayaran.
- **Hasil:** nominal tidak sah ditolak; Lunasi menghasilkan Lunas/Sisa0, tanpa nota baru dan tanpa mengubah status pesanan. Nota lunas tidak memiliki Bayar. Di rekap pilih Semua nota dan riwayat agar nota lunas tetap dapat ditemukan.
- **Platform:** Windows / Android.
- **PASS/FAIL:** ____ **Catatan:** ____

## P08 — Edit DP tanpa menambah pembayaran

- **Tujuan:** memisahkan edit isi dari pembayaran.
- **Kondisi awal:** gunakan layanan QA Rp300/lembar tanpa grosir, buat500 lembar sehingga totalRp150.000; pembayaran awalSebagianRp110.000, belum lunas.
- **Langkah:** Transaksi → Edit nota; ubah jumlah menjadi400 lembar sehingga totalRp120.000, simpan. Lihat riwayat pembayaran; ulangi Edit, buka Diskon nominal dan isi20000 sehingga totalRp100.000; coba simpan dan pastikan ditolak. Ganti diskon menjadi10000 sehingga totalRp110.000 lalu simpan.
- **Hasil:** total120000 sah, pembayaran tetap110000 tanpa record baru. Total100000 ditolak. Total110000 sah dan menjadi Lunas. Di Edit final tidak ada Lunasi/Sebagian/Nanti atau Uang Pas; pembayaran pertama nota baru/draft tetap tersedia.
- **Platform:** Windows / Android.
- **PASS/FAIL:** ____ **Catatan:** ____

## P09 — Nota lunas terkunci, operasional tetap berjalan

- **Tujuan:** hak edit sesuai kondisi terkini.
- **Kondisi awal:** nota lunas dengan pesanan Menunggu.
- **Langkah:** lihat menu arsip dan Detail; periksa Edit tidak tersedia. Di Pesanan ubah Menunggu → Dalam proses → Selesai → Sudah diambil. Coba detail, cetak/PDF dan duplikat.
- **Hasil:** lunas tidak dapat diedit/dibayar; operasional tetap dapat berubah. Detail/cetak/PDF tetap, duplikat menjadi draft dengan DRF baru tanpa pembayaran/status batal.
- **Platform:** Windows / Android.
- **PASS/FAIL:** ____ **Catatan:** ____

## P10 — Koreksi pembayaran beralasan

- **Tujuan:** mempertahankan riwayat dan menghitung ulang tagihan.
- **Kondisi awal:** nota QA lunas hasilP07, pencatatan tambahan sengaja salah untuk uji ini.
- **Langkah:** Pembayaran & piutang → Semua nota dan riwayat → pelanggan → riwayat → Batalkan pada record uji. Periksa total/nominal/metode/tanggal/sisa sekarang dan sesudah. Coba tanpa alasan; pilih Alasan lainnya tanpa penjelasan; lalu isi penjelasan dan konfirmasi.
- **Hasil:** kosong ditolak, alasan lain wajib penjelasan. Record tetap sebagai Dibatalkan dengan waktu/alasan; sisa/status diperbarui; status pengerjaan tetap. Tidak ada klaim uang nyata dikembalikan. Record batal tidak dapat dibatalkan lagi. Detail Nota menampilkan riwayat ini sebagai baca saja.
- **Platform:** Windows / Android.
- **PASS/FAIL:** ____ **Catatan:** ____

## P11 — Pembatalan nota dan pintu Pesanan

- **Tujuan:** mencegah pembatalan nota berbayar dan bypass.
- **Kondisi awal:** satu nota dengan pembayaran aktif dan satu nota belum bayar.
- **Langkah:** coba Batalkan transaksi pada nota berbayar. Di Pesanan pilih Dibatalkan pada nota itu. Pada nota belum bayar coba batal tanpa alasan lalu isi alasan QA yang jelas.
- **Hasil:** dua jalur nota berbayar ditolak, tanpa membatalkan pembayaran otomatis. Jangan membatalkan pembayaran sah demi melewati validasi. Nota belum bayar memerlukan alasan; setelah batal hanya arsip, tidak bisa diedit/dibayar/diaktifkan ulang, tidak masuk piutang aktif. PDF/cetak menandai DIBATALKAN; nominal historis tetap.
- **Platform:** Windows / Android.
- **PASS/FAIL:** ____ **Catatan:** ____

## P12 — Tempat Sampah dan pemulihan

- **Tujuan:** menghapus secara aman tanpa menghilangkan sejarah final.
- **Kondisi awal:** nota berbayar, final tanpa pembayaran aktif, final batal, draft.
- **Langkah:** menu nota → Pindahkan ke Tempat Sampah. Coba pada tiap kondisi. Final wajib alasan, draft boleh kosong. Buka tab Tempat Sampah; pulihkan final batal. Periksa menu Hapus permanen.
- **Hasil:** berbayar ditolak; final tanpa pembayaran aktif boleh ditrash, tidak boleh purge. Draft boleh ditrash/purge jika tidak punya pembayaran historis. Restore mempertahankan ID/nomor/tanggal/items/payments/history; final batal tetap batal. Tidak ada hapus massal.
- **Platform:** Windows / Android.
- **PASS/FAIL:** ____ **Catatan:** ____

## P13 — Backup metadata dan draft purge

- **Tujuan:** backup/restore tetap current-wins dan tidak menghidupkan draft purge baru.
- **Kondisi awal:** data QA dengan pembayaran dibatalkan/alasan, nota batal, nota di Sampah, dan draftD. Buat backupA sebelum draftD dipurge.
- **Langkah:** purge draftD lewat Sampah, buat backupB. RestoreA dua kali dengan konfirmasi setelah membaca dialog. Tambahkan nota baruN, restoreB. Restart aplikasi; periksa metadata dan N.
- **Hasil:** draftD tetap hilang karena tombstone baru, N tetap ada, tidak duplikasi/penimpaan perubahan terbaru; alasan/waktu/history yang sudah ada tetap. Cadangan pengaman tersedia. Backup lama tetap dapat dibaca. Draft yang dipurge oleh versi lama tanpa bukti persisten mempunyai keterbatasan terdokumentasi.
- **Platform:** Windows / Android.
- **PASS/FAIL:** ____ **Catatan:** ____

## P14 — Laporan lintas bulan dan ekspor

- **Tujuan:** memisahkan periode penerimaan dan kelompok nota.
- **Kondisi awal:** data QA nota29DesRp100.000/DP30.000 dan pembayaran2JanRp70.000. Gunakan data QA yang tanggalnya dapat dipilih; jangan mengubah jam komputer usaha untuk pengujian ini. Jika data lintas bulan tidak tersedia, tandai BELUM DIUJI; rumus sudah diuji otomatis.
- **Langkah:** Laporan → Rentang tanggal Desember; periksa Penerimaan dan Rasio Pelunasan Transaksi; ulangi Januari; Ekspor laporan CSV dan buka file.
- **Hasil:** penerimaan Desember30.000, Januari70.000. Rasio Desember memakai kondisi terkini kelompok notaDesember: lunas100%; Januari tidak menggabungkan penerimaan70.000 dengan piutang kelompok lain. CSV menjelaskan tanggal nota vs pembayaran. Draft/batal/Sampah tidak masuk ringkasan.
- **Platform:** Windows / Android.
- **PASS/FAIL:** ____ **Catatan:** ____

## P15 — Regresi terfokus setelah update

- **Tujuan:** memastikan fitur utama tetap berjalan.
- **Kondisi awal:** data QA dan akun Google nyata yang diizinkan.
- **Langkah:** buat nota baru/DP/draft, lanjutkan DRF, duplikat, gunakan kalkulator/Smart Input, PDF dan printer bila tersedia. Lakukan backup manual dan unduh/periksa, lalu Batal pada restore. Cek jadwal/status saat offline lalu online; jangan ulang seluruh pengujian scheduler yang tidak terdampak.
- **Hasil:** snapshot harga dan perhitungan tetap, tidak ada data hilang/ganda, PDF sesuai dan backup terverifikasi. Batal restore tidak mengubah data. Offline sementara mempertahankan email/koneksi dan retry existing. Cetak fisik boleh BELUM DIUJI bila printer tidak tersedia.
- **Platform:** Windows / Android.
- **PASS/FAIL:** ____ **Catatan:** ____

Pengujian native langsung, pemilihan Google nyata, kestabilan update, dan printer hanya dapat ditandai PASS setelah hasil aktual diterima. Build berhasil atau tes adapter tidak menggantikannya.
