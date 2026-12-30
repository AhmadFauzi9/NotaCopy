# Pintasan Bayar dan Lunasi

Tanggal: 30 Desember 2026. Status: implementasi source/web; belum dibangun ke EXE/APK baru.

## Keputusan dan perilaku

Arahan terbaru pemilik produk mengizinkan akses pembayaran dari beberapa halaman agar pelanggan yang hendak membayar tidak perlu menunggu operator berpindah ke menu piutang. Ketentuan lama yang melarang tombol Bayar di Daftar Transaksi, Detail Nota dan Pesanan digantikan untuk akses pencatatan pembayaran ini.

- Daftar Transaksi: tombol Bayar/Lunasi langsung di baris atau kartu nota.
- Detail Nota: tombol yang sama di bagian tindakan.
- Pesanan Aktif: tombol berdampingan dengan pengelolaan pesanan.
- Pembayaran & Piutang tetap tersedia untuk rekap, tagihan, riwayat dan koreksi pembatalan pembayaran.

Tombol hanya muncul pada nota final aktif dengan sisa tagihan. Label **Lunasi** digunakan jika sudah ada pembayaran aktif; **Bayar** jika belum ada. Keduanya membuka form Catat pembayaran existing untuk nomor nota yang dipilih, dengan pilihan Lunasi aktif dan nominal sisa terisi. Operator tetap memeriksa nominal, tanggal dan metode sebelum Simpan pembayaran; membuka tombol tidak mencatat pembayaran. Pilihan Sebagian existing tetap tersedia.

Tidak membuat sistem pembayaran lain: `PaymentShortcut` memanggil `PaymentsPage` dengan `initialMode="pay"`; pencatatan tetap lewat `addPayment` existing dan validasi repository. ID permintaan unik, penguncian simpan, batas sisa tagihan, pembayaran aktif dan histori tetap berlaku. Konfirmasi sukses atau Batal menutup form dan kembali ke halaman asal; ketukan luar dan tombol kembali memakai penangan yang sama. Selama menyimpan, ketukan luar tidak menutup form. Riwayat yang dibuka dari Detail Nota tetap baca saja; koreksi tidak ditambahkan ke pintasan ini.

Detail Nota sekarang membaca transaksi terbaru dari state. Sebelumnya objek pilihan dapat tetap lama setelah pembayaran, sehingga tombol Edit bisa masih terlihat ketika receipt sudah lunas. Setelah perbaikan, status, receipt, riwayat dan larangan edit langsung mengikuti hasil pembayaran.

Perubahan tidak mencakup schema/migrasi, harga, snapshot, scheduler atau identitas aplikasi. Tampilan Antigravity dipertahankan; tambahan CSS mengatur tombol baru di kontrol Pesanan dan baris tindakan kartu Daftar Transaksi. Slot ikon menu di kartu tidak digunakan sebagai lebar tombol pembayaran, sehingga label terbaca dan nilai tagihan tidak tertutup.

## Pengujian

Script: `node scripts/payment-shortcuts-smoke.mjs` dengan dev server port 5173. Cakupan browser: 24 kombinasi tiga pintu masuk, empat lebar 360/399/768/1440 px dan dua tema. Menggunakan data uji terisolasi dan adapter pembayaran terkontrol, bukan database atau akun pengguna. Memeriksa sasaran nota, nominal sisa, kelayakan tombol, Batal, latar, tombol kembali, kelebihan nominal, klik ganda, pengaman simpan, status lunas, penguncian edit dan horizontal overflow.

Hasil aktual: **24 kombinasi PASS browser**, **176 regresi tombol modal PASS browser**, **407 Vitest/55 file PASS otomatis**, serta typecheck, lint dan build frontend PASS. Lint masih memiliki satu warning existing variabel `name` di bottom-visibility-smoke; build memberi warning ukuran chunk existing. Tidak ada kegagalan yang dibiarkan pada implementasi ini.

Bukti disimpan di `artifacts/payment-shortcuts/`. Hasil browser/adapter tidak menjadi PASS perangkat nyata. Pengujian Android dan Windows terpasang sesudah revisi masih **NOT VERIFIED**. Tidak melakukan build/pasang EXE/APK pada perubahan ini.

## Panduan manual

Gunakan nota uji, bukan tagihan pelanggan nyata. Ulangi pada mode terang dan gelap. Platform: web ponsel/desktop sekarang, Windows/Android native setelah paket yang memuat revisi tersedia.

| ID / Tujuan | Kondisi awal | Langkah | Hasil yang diharapkan | Platform | PASS/FAIL | Catatan |
|---|---|---|---|---|---|---|
| P01 Bayar dari daftar | Nota uji Rp100.000, belum bayar | 1. Buka Transaksi → Daftar Transaksi. 2. Tekan Bayar pada nota uji. 3. Periksa nomor nota dan nominal. 4. Tekan Batal. | Form menampilkan nota yang dipilih dan sisa Rp100.000. Tetap di daftar, tidak ada pembayaran baru. | Web/Windows/Android | Belum diisi | Native NOT VERIFIED |
| P02 Lunasi dari detail | Nota uji Rp100.000, DP Rp30.000 | 1. Buka detail nota uji. 2. Tekan Lunasi. 3. Periksa sisa Rp70.000. 4. Pilih metode yang benar. 5. Tekan Simpan pembayaran sekali. | Kembali ke detail yang sama. Pembayaran menjadi Rp100.000, status lunas, tombol Lunasi dan Edit hilang. Riwayat menunjukkan pembayaran baru. | Web/Windows/Android | Belum diisi | Native NOT VERIFIED |
| P03 Lunasi dari pesanan | Pesanan uji aktif dengan sisa tagihan | 1. Buka Pesanan. 2. Tekan Bayar/Lunasi pada pesanan uji. 3. Periksa nomor nota. 4. Simpan pembayaran uji. | Tidak pindah ke menu piutang; nominal/status bayar diperbarui. Status pengerjaan pesanan tidak berubah. | Web/Windows/Android | Belum diisi | Native NOT VERIFIED |
| P04 Cegah pembayaran tidak sah | Tersedia nota lunas, batal, draft dan sampah | 1. Temukan masing-masing nota melalui tab/filter yang sesuai. 2. Buka detail jika tersedia. | Tombol Bayar/Lunasi tidak ditawarkan pada keempat kondisi tersebut. | Web/Windows/Android | Belum diisi | Native NOT VERIFIED |
| P05 Batal tanpa perubahan | Nota uji masih berutang | 1. Buka pintasan pembayaran. 2. Tekan latar luar. 3. Buka lagi dan tekan tombol kembali perangkat. 4. Buka lagi. | Hanya form pembayaran yang menutup; halaman asal tetap. Tidak ada pembayaran baru. Bisa mencoba lagi. | Web/Windows/Android | Belum diisi | Native NOT VERIFIED |
| P06 Validasi nominal | Nota uji memiliki sisa Rp70.000 | 1. Buka pembayaran. 2. Pilih Sebagian. 3. Isi Rp70.001. 4. Periksa tombol Simpan. 5. Isi Rp20.000 dan simpan sebagai pembayaran uji. | Kelebihan ditolak. Pembayaran sebagian yang sah menambah pembayaran Rp20.000 dan menyisakan Rp50.000. | Web/Windows/Android | Belum diisi | Native NOT VERIFIED |
| P07 Rekap dan koreksi | Pembayaran uji sudah tercatat | 1. Buka Pembayaran & Piutang. 2. Cari pelanggan uji. 3. Periksa total, sisa dan riwayat; gunakan filter Semua nota dan riwayat untuk nota lunas. | Angka sama dengan nota/pesanan. Koreksi tetap memakai alur pembatalan pembayaran dengan alasan existing. | Web/Windows/Android | Belum diisi | Native NOT VERIFIED |

Klik ganda dan penyimpanan yang sengaja ditunda diuji otomatis secara deterministik; pemilik produk tidak perlu memutus aplikasi atau memaksa konkurensi pada data nyata.
