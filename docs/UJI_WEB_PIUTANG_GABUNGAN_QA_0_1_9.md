# Tinjauan web — Piutang gabungan QA 0.1.9

> Perubahan terbaru: Piutang hanya tagihan aktif. Kontrol Filter lainnya/status/tanggal dan Belum lunas/Semua nota telah dihapus. Gunakan [panduan terbaru](PIUTANG_TAGIHAN_AKTIF_QA_0_1_9.md); langkah filter di bawah merupakan arsip sebelum revisi ini.

Sasaran: meninjau hasil penggabungan tab sebelum persetujuan build. Ini bukan instruksi memasang paket lama atau mengulang tes otomatis yang sudah PASS. Jangan membuat pembayaran uji pada pelanggan usaha sebenarnya.

Laporan audit/hasil/batas: [PENGGABUNGAN_PIUTANG_QA_0_1_9.md](PENGGABUNGAN_PIUTANG_QA_0_1_9.md).

## 1. Buka hasil dan galeri

1. Buka http://localhost:5174/transaksi?tab=piutang.
2. Pastikan judul **Piutang**, deskripsi **Kelola tagihan dan pembayaran pelanggan.**
3. Periksa lima tab: **Semua · Piutang · Lunas · Draft · Sampah**. Tidak ada tab Belum lunas terpisah.
4. Galeri sebelum/sesudah: http://localhost:5174/artifacts/piutang-unified/review.html.

Gunakan data demo browser untuk eksplorasi. Screenshot fixture data Budi dengan beberapa nota diberi label sebagai data QA; bukan data usaha.

## 2. Tinjau Pelanggan dan Nota

1. Pilihan awal **Pelanggan**. Total piutang dan jumlah nota belum lunas paling menonjol di atas; Pembayaran diterima/jumlah lunas lebih ringan.
2. Pada kartu/tabel pelanggan periksa Total, Dibayar dan Sisa. Sisa paling menonjol. Keterangan daftar menyebut bahwa nilai mengikuti filter.
3. Pilih **Nota**. Data disajikan memakai kartu/tabel transaksi: nama, nomor, satu tanggal nota, dua status independen, Total/Dibayar/Sisa.
4. Revisi terbaru Piutang/Nota: Detail dibuka dengan klik kartu/baris/nama atau Enter/Space pada baris; tombol Detail dihapus. Bayar/Lunasi dan menu lainnya tampil di bagian atas panel ringkasan kanan padaHP/tablet, Sisa menjadi angka utama. Kartu Semua dan Pesanan yang sebelumnya diringkas tetap seperti sebelumnya.
5. Nama/nominal panjang boleh membungkus atau tabel desktop bergulir di dalam panel; halaman tidak melebar keluar layar.

Tidak perlu menilai ulang formula; konsistensi angka kedua pengelompokan sudah diuji otomatis/browser.

## 3. Pencarian, filter dan tautan lama

1. Masukkan nama pelanggan atau nomor nota pada satu pencarian yang tersedia.
2. Ganti Pelanggan/Nota: isian dan filter tetap. Ringkasan keuangan di atas tidak berubah hanya karena pergantian pengelompokan.
3. Buka **Filter lainnya** bila perlu status pengerjaan, rentang tanggal atau urutan. Tidak ada kotak pencarian kedua pada daftar Nota.
4. Pilih **Semua nota dan riwayat** untuk akses nota lunas/batal dan riwayat yang diizinkan. Default **Belum lunas** memusatkan tagihan aktif.
5. Opsional buka http://localhost:5174/transaksi?filter=unpaid. Harus masuk Piutang berdasarkan Nota. /pembayaran lama mengarah ke Piutang, bukan halaman baru.

Kompatibilitas alias sudah diuji; langkah ini untuk mengenali navigasinya, bukan tugas ulang wajib.

## 4. Akses pembayaran dan riwayat

1. Pelanggan satu nota bersisa dapat memakai Bayar langsung. Pelanggan beberapa nota membuka Lihat tagihan/menu Catat pembayaran lalu memilih nomor nota.
2. Tidak ada bayar gabungan/otomatis membagi uang ke beberapa nota. Dialog yang tampil tetap memiliki pilihan Lunasi/Sebagian dan nomor nota yang jelas.
3. Setelah pembayaran lunas, nota keluar dari daftar aktif; riwayat tetap ada pada **Semua nota dan riwayat**. Jika seluruh kelompok lunas, kelompok hilang dari aktif.
4. Riwayat dan koreksi tetap dikelola di Piutang, termasuk menu **Riwayat dan koreksi pembayaran** pada daftar Nota.
5. Detail Nota hanya informasi/riwayat baca saja dan Bayar bila memenuhi syarat. Tidak menampilkan PDF/cetak/edit/hapus/titik tiga.

Sebagian/pelunasan/koreksi/klik ganda/batal/identitas/same-name ID telah diuji pada fixture terisolasi dan suite. Tidak perlu Anda mengulang seluruh variasi untuk mengonfirmasi fungsi yang sama. Uji penyimpanan SQLite sesudah tutup-buka akan menjadi bagian paket native berikutnya.

## 5. Tampilan dan keyboard

Periksa secukupnya pada HP/desktop yang biasa dipakai, mode terang dan gelap. Warna kontrol mengikuti tema aplikasi existing; tab Transaksi selaras dengan Pesanan. Tab aktif biru. Lihat revisi PERBAIKAN_LAYOUT_PIUTANG_QA_0_1_9.md untuk hasil terbaru. Tabel desktop tetap; HP kartu. Kontrol terakhir dapat digulir sampai di atas bilah bawah.

Pada desktop, Tab memfokuskan tab aktif; panah kiri/kanan dan Home/End memilih tab. Pilihan pengelompokan dan dialog dapat dioperasikan keyboard. Modal/menu/pilihan tetap bisa ditutup lewat Escape/area luar sesuai pengaman saving.

Perbandingan computed style tab dengan Pesanan dan regresi layout sudah dikerjakan pengembang. Audit palet action-surfaces sebelumnya bersifat historis, tidak mewakili warna revisi ini.

## 6. Catatan batas

- Status **Dibatalkan** pada model existing tetap mengecualikan nota dari piutang aktif. Belum ada field terpisah “pengerjaan batal, tetapi nota tetap ditagih”. Implementasi ini tidak mengubah aturan tersebut; perubahan model memerlukan keputusan tersendiri.
- Hasil browser tidak membuktikan keyboard Android asli, SQLite, printer, Google atau scheduler OS. Skenario native S01–S08 dan daftar integrasi perangkat tetap ada.
- Jangan build EXE/APK sebelum pemilik produk menyetujui tinjauan web. Tidak ada hasil perangkat nyata baru dalam penyerahan ini.

Jika tampilan/alur sesuai, cukup beri persetujuan atau sebut bagian yang ingin direvisi. Hasil pengujian pengguna hanya dicatat setelah benar-benar dilaporkan; persetujuan desain tidak disalin menjadi PASS perangkat.
