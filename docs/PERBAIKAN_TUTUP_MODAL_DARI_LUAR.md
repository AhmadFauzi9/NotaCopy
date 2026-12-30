# Tutup pilihan dan modal dengan menekan area luar

Tanggal: 30 Desember 2026. Status: selesai di source/web; belum dimasukkan ke EXE/APK baru.

## Perubahan

Pilihan form pada ponsel sebelumnya memakai AlertDialog yang tidak menutup saat latarnya ditekan. Sebagian modal lain juga belum memiliki penangan ketukan latar. Komponen bersama `ModalBackdrop` dan `DialogBackdrop` sekarang meneruskan ketukan latar ke tindakan tutup/batal masing-masing modal.

Cakupan: pilihan form, pesan informasi, konfirmasi, input singkat, reset demo, editor rentang harga, detail nota, riwayat/tagihan pelanggan, formulir pembayaran, pembatalan pembayaran/nota, tempat sampah/pemulihan/hapus permanen, ringkasan pembayaran Buat Nota, pelanggan dan preview nota. Dropdown desktop, menu titik tiga dan latar sidebar sebelumnya sudah mendukung tutup dari luar. Saran nama pelanggan kini ikut menutup saat area luarnya ditekan.

Ketukan di isi modal tetap berfungsi. Satu ketukan hanya menutup lapisan teratas. Gerakan yang dimulai dari isi modal dan berakhir di latar tidak dianggap ketukan latar. Menutup konfirmasi menghasilkan Batal, bukan persetujuan. Pengaman simpan pembayaran, pembatalan nota dan tindakan tempat sampah tetap berlaku. Ringkasan pembayaran tidak ditutup ketika penyimpanan nota berlangsung; kembali ke item tidak menghapus isian nota. Listener pilihan/pelanggan dibersihkan saat tidak digunakan.

Tidak mengubah CSS Antigravity, aturan transaksi, identitas aplikasi, database, migrasi, kredensial atau scheduler. Dialog milik sistem operasi (pemilih file, cetak, izin Google) mengikuti perilaku platform dan bukan modal web yang diubah di sini.

## Hasil aktual

| Pemeriksaan | Hasil |
|---|---|
| Vitest | PASS otomatis: 407 tes, 55 file |
| Typecheck | PASS otomatis |
| Lint | PASS otomatis; satu warning existing variabel `name` pada bottom-visibility-smoke |
| Build frontend | PASS otomatis; warning ukuran chunk existing |
| Regression tutup dari luar | PASS browser: 52 skenario/kombinasi; 399 dan 1440 px, terang/gelap, tap ponsel simulasi dan klik desktop |
| Regression tombol modal ringkas | PASS browser: 176 kasus |
| Android/Windows aplikasi terpasang setelah revisi | NOT VERIFIED |
| Build/pasang EXE/APK untuk revisi ini | SKIPPED; menunggu persetujuan web atau perintah build |

Bukti otomatis: `artifacts/outside-dismiss/`. Jalankan ulang dengan `node scripts/outside-dismiss-smoke.mjs` ketika dev server aktif pada port 5173. Skenario mencakup tombol tetap berfungsi, tidak terjadi mutasi saat menutup, pilihan bertumpuk, pembatalan konfirmasi/input/reset/rentang, perlindungan pembayaran saat menyimpan, saran pelanggan serta isian Buat Nota yang bertahan. Pengujian browser tidak membuktikan perilaku WebView/perangkat nyata.

## Panduan uji langkah demi langkah

Kondisi awal: gunakan source web terbaru, lalu ulangi pada paket baru setelah tersedia. Coba mode terang dan gelap. Untuk Android, gunakan APK yang benar-benar memuat revisi ini; APK code1010 sebelumnya belum memuatnya. Jangan melakukan pembayaran atau penghapusan nyata hanya untuk mencoba tombol tutup.

| ID / Tujuan | Langkah | Hasil yang diharapkan | Platform | PASS/FAIL | Catatan |
|---|---|---|---|---|---|
| M01 Tutup pilihan | 1. Buka Pengaturan → Profil usaha. 2. Buka Kategori usaha. 3. Tekan area luar kotak pilihan. 4. Buka kembali. | Pilihan menutup, nilai tidak berubah, dapat dibuka kembali. | Android dan Windows | Belum diisi | NOT VERIFIED perangkat |
| M02 Isi modal tetap dapat digunakan | 1. Buka pilihan kategori lagi. 2. Pilih satu kategori. 3. Jangan simpan perubahan jika hanya mencoba. | Pilihan yang ditekan diterapkan pada form; form induk tidak tertutup. | Android dan Windows | Belum diisi | NOT VERIFIED perangkat |
| M03 Tagihan pelanggan | 1. Buka Transaksi → Pembayaran & piutang. 2. Tekan Lihat tagihan. 3. Tekan isi kartu nota. 4. Tekan latar di luar modal. | Isi kartu tidak menutup modal. Latar menutupnya tanpa mengubah nota/pembayaran. | Android dan Windows | Belum diisi | NOT VERIFIED perangkat |
| M04 Pembayaran tambahan tanpa menyimpan | 1. Pilih pelanggan dengan sisa tagihan. 2. Tekan Bayar. 3. Buka pilihan Metode. 4. Tekan luar pilihan. 5. Tekan luar form pembayaran. | Ketukan pertama menutup pilihan saja. Ketukan berikutnya menutup form. Tidak ada pembayaran baru. | Android dan Windows | Belum diisi | NOT VERIFIED perangkat |
| M05 Pertahankan isian nota | 1. Buka Buat Nota. 2. Tambahkan layanan. 3. Tekan Bayar / Simpan. 4. Isi nama pelanggan. 5. Tekan luar ringkasan. 6. Buka Bayar / Simpan lagi. | Kembali ke item, lalu nama dan item sebelumnya tetap ada. Nota belum disimpan final. | Android dan Windows | Belum diisi | NOT VERIFIED perangkat |
| M06 Modal pelanggan bertumpuk | 1. Dari ringkasan pembayaran tekan Simpan sebagai pelanggan. 2. Buka pilihan Jenis. 3. Tekan luar pilihan. 4. Tekan luar form pelanggan. | Menutup pilihan, lalu form pelanggan; ringkasan nota tetap terbuka. Tidak menambah pelanggan tanpa Simpan. | Android dan Windows | Belum diisi | NOT VERIFIED perangkat |
| M07 Batalkan tindakan berisiko | 1. Buka detail nota atau dialog Buang ke sampah. 2. Tekan luar modal tanpa menyetujui tindakan. 3. Periksa nota masih ada. | Modal menutup; tidak menghapus, membatalkan atau mengubah nota. | Android dan Windows | Belum diisi | NOT VERIFIED perangkat |
| M08 Saran pelanggan | 1. Buka ringkasan Buat Nota. 2. Ketik nama pelanggan. 3. Tekan judul Total tagihan. | Saran menutup; nama tetap ada dan ringkasan tetap terbuka. | Android dan Windows | Belum diisi | NOT VERIFIED perangkat |

Kondisi simpan yang sengaja ditahan diuji otomatis dengan adapter terkontrol. Pemilik produk tidak perlu memutus aplikasi atau memaksa kondisi konkurensi untuk menguji pengaman tersebut.
