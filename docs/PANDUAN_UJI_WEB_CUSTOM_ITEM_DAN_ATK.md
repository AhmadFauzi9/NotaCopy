# Panduan meninjau Custom Item dan ATK melalui web

Gunakan **mode demo browser** pada `http://localhost:5173/buat-nota`. Pengujian teknis sudah dijalankan pengembang; panduan ini membantu pemilik menilai kemudahan alur. Tidak perlu mengulang seluruh tes otomatis. Jangan memakai nota pelanggan nyata untuk percobaan.

## 1. Menambah barang sekali pakai

1. Buka Buat Nota dan pilih Input manual.
2. Pada bagian Item nota, tekan **Custom / ATK**.
3. Isi nama **Pulpen**, jenis **Barang**, satuan **pcs**, jumlah **5**, harga **2000**.
4. Pastikan subtotal Rp10.000. Biarkan Simpan ke daftar layanan tidak dicentang.
5. Tekan **Tambah ke nota**. Pulpen masuk ke nota, tanpa menjadi layanan master.
6. Buka Ubah item bila ingin memperbaiki nama, jumlah atau harga. Item ini tidak meminta ukuran kertas.

## 2. Menyimpan barang/jasa agar dapat dipakai lagi

1. Tekan Custom / ATK lagi.
2. Isi **Biaya antar**, jenis **Jasa**, satuan **jasa**, jumlah1 dan harga5000.
3. Centang **Simpan ke daftar layanan**, lalu tekan Tambah ke nota.
4. Jasa tersebut masuk ke nota sekaligus daftar layanan. Penyimpanan master terjadi pada tombol ini, bukan menunggu nota disimpan.
5. Pada nota berikutnya, pilih layanan tersebut atau gunakan nama/kodenya melalui Smart Input. Jangan membuat master bernama sama lagi; gunakan layanan yang sudah tersedia.

## 3. Nota campuran dan pembayaran

1. Tambahkan layanan fotokopi dari pilihan layanan yang sudah ada.
2. Contoh: 10lembar satu sisi dengan tarifRp300. Digabung contoh sebelumnya, totalRp18.000.
3. Tekan Bayar / Simpan, isi nama pelanggan percobaan, pilih DP/Sebagian dan masukkan3000.
4. Buka Preview Nota. Periksa Pulpen5pcs, jasa antar1jasa, fotokopi10lembar, totalRp18.000, dibayarRp3.000 dan sisaRp15.000.
5. Bila perlu, Simpan PDF untuk meninjau dokumen. Ini tidak membuktikan printer fisik sudah diuji.
6. Simpan tanpa Cetak hanya bila memang ingin membuat nota demo tersebut. Pembayaran memakai proses existing yang sama.

Tarif mengikuti katalog yang dipakai. Jika tarif fotokopi Anda berbeda, sesuaikan angka harapan; jangan mengubah harga usaha nyata hanya agar cocok contoh.

## 4. Menggunakan Custom/ATK dari Smart Input

1. Buka Smart Input, lalu **Rekap item**.
2. Tekan **Custom / ATK** dan tambahkan barang seperti contoh di atas.
3. Tutup rekap untuk kembali ke percakapan. Item tetap bagian nota yang sama.
4. Jika hanya satu item, coba pesan **yang tadi jadi 3**. Perubahan harus mengenai item tersebut, tanpa membuat master/nota/pembayaran baru.
5. Untuk master yang sudah disimpan, contoh **Biaya antar 2 jasa**. Jawab pertanyaan nama item bila muncul atau pilih Lewati.

Pesan yang belum jelas tetap dapat meminta pilihan/konfirmasi. Fitur ini masih memakai parser existing, bukan AI/VN yang sudah aktif.

## 5. Batal, harga kosong dan harga Rp0

1. Buka dialog, isi beberapa kolom, lalu pilih Batal atau klik area luar. Item/master tidak bertambah.
2. Harga kosong harus dilengkapi; tidak otomatis menjadi gratis.
3. Jika harga diisi0, muncul konfirmasi layanan gratis existing. Pilih Batal bila harga seharusnya berbayar, atau Ya, layanan gratis bila memang disengaja.
4. Jika muncul gagal simpan, periksa pesan dan coba ulang setelah hambatannya selesai. Jangan berulang kali membuat master baru sebagai jalan pintas.

## 6. Apa yang masih menunggu paket native

Browser responsif sudah diuji pada320/399/768/1440 dalam dua tema. Pengujian Windows/Android terpasang, keyboard perangkat, restart native dan backup/restore berisi item baru belum dilakukan pada revisi ini. Tidak perlu memasang ulang atau uninstall aplikasi lama untuk tinjauan web.

Desain utama dipertahankan. Tinjauan pemilik cukup berfokus pada letak akses baru, kejelasan isian dan kenyamanan alur. Detail hasil: [laporan TahapB](TAHAP_B_CUSTOM_ITEM_DAN_ATK_QA_0_1_9.md).

## 7. Menyimpan daftar barang atau jasa agar harga otomatis

1. Buka web demo http://localhost:5173/, lalu Pengaturan → Layanan & harga.
2. Pilih kelompok **Barang ATK / Jasa**, lalu **Tambah**. Kartu baru langsung terpilih dan kursor masuk ke Nama layanan.
3. Isi nama, misalnya **Pulpen biru**. Pilih jenis **Barang ATK**, satuan **pcs**, harga **2500**. Harga tidak boleh dibiarkan kosong.
4. Tekan **Simpan perubahan**. Tunggu pemberitahuan berhasil. Jika tidak ingin menyimpan, tekan **Batal**, lalu **Buang perubahan** pada konfirmasi.
5. Untuk jasa, ulangi Tambah, isi misalnya **Jasa antar**, pilih **Jasa**, satuan **jasa**, harga **4000**, lalu simpan.
6. Buka **Buat Nota → Input manual**. Kartu fotokopi/print ada di kelompok Layanan; Pulpen dan Jasa antar ada di kelompok Barang ATK / Jasa. Cari memakai nama atau kode jika diperlukan.
7. Tekan kartu Pulpen. Harga Rp2.500 langsung dipakai. Ubah jumlah menjadi 3; total item menjadi Rp7.500. Anda tidak perlu mengetik harga lagi.
8. Tambahkan kartu jasa bila diperlukan. Lanjutkan alur nota existing setelah memeriksa jumlah dan total.
9. Untuk mengubah harga berikutnya, kembali ke pengaturan, pilih kartu terkait, ubah harga dan simpan. Nota lama tetap memakai harga snapshot sebelumnya.
10. Muat ulang halaman dan periksa katalog tetap ada. Mode demo tersimpan di browser yang sama; jangan menghapus data browser saat meninjau.

Pemeriksaan teknis di atas sudah dijalankan secara otomatis pada konteks QA terpisah; tinjauan pemilik cukup menilai kenyamanan akses dan pengelompokan. Windows/Android terpasang pada revisi terbaru belum diuji. Belum ada EXE/APK baru. [Laporan dan bukti](KATALOG_BARANG_JASA_QA_0_1_9.md).
