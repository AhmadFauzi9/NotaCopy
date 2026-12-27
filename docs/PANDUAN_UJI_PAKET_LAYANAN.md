# Uji ulang ukuran layanan dan Kalkulator

Gunakan NotaCopy QA terbaru pada Windows dan Android. Catat hasil masing-masing perangkat secara terpisah. Tes ini memakai layanan contoh khusus QA; jangan mengubah tarif usaha asli.

## Hasil yang sudah dilaporkan pengguna

- Daftar/dimensi ukuran kertas: PASS.
- Pengaturan lama setelah restart: PASS.
- Aktif/nonaktif ukuran: PASS.
- Tarif antarukuran tersimpan terpisah: PASS.
- Pilihan utama global yang mengganti ukuran layanan: GAGAL, perlu uji ulang setelah pembaruan.
- Harga Rp0 pada kartu layanan meski tarif ukuran sudah terisi: GAGAL, perlu uji ulang setelah pembaruan.
- Pengujian lain belum dinyatakan PASS hanya berdasarkan laporan tersebut.

## Persiapan satu kali

1. Buka Pengaturan > Ukuran kertas. Aktifkan A4, B4 dan B5 JIS. Jadikan B5 JIS pilihan utama. Catat pilihan utama awal agar bisa dikembalikan setelah tes.
2. Buka Pengaturan > Layanan & harga. Buat layanan QA dengan jenis Fotokopi dan satuan lembar:

| Nama | Kode | Satu ukuran yang diatur | Tarif satu sisi | Tarif dua sisi |
| --- | --- | --- | ---: | ---: |
| Uji Paket A4 | QA-A4 | A4 | 250 | 350 |
| Uji Paket B4 | QA-B4 | B4 | 500 | 800 |

3. Matikan harga grosir untuk kedua layanan QA. Jangan menambahkan ukuran lain pada layanan tersebut. Tandai sebagai favorit agar mudah ditemukan.
4. Untuk semua hitungan awal, kosongkan override tarif dan gunakan diskon nol.

## U01 — Ukuran dan harga kartu layanan

1. Buka Buat Nota baru yang kosong > Input manual.
2. Lihat kartu Uji Paket A4: harga awal harus Rp250/lembar dan ukuran A4.
3. Ketuk kartu tersebut. Buka Ubah item jika rincian belum terbuka.
4. Periksa ukuran A4, satu lembar satu sisi, total Rp250. Bukan B5 JIS/Rp0.
5. Tambahkan Uji Paket B4. Periksa item kedua memakai B4 dan bernilai Rp500.
6. Total dua item harus Rp750.
7. Tinggalkan nota dan pilih Buang perubahan, karena ini belum menguji penyimpanan.

## U02 — Default global tidak mengganti ukuran layanan

1. Jadikan A4 pilihan utama global.
2. Buat nota kosong dan pilih Uji Paket B4.
3. Ukuran item harus tetap B4, tarif Rp500/Rp800 sesuai sisi yang digunakan.
4. Batalkan nota uji. Kembalikan pilihan utama global ke B5 JIS untuk tes berikutnya.

Default global digunakan jika layanan belum mempunyai konfigurasi ukuran. Untuk layanan dengan beberapa ukuran terkonfigurasi, pengguna tetap dapat memilih di antara ukuran tersebut. Layanan satu ukuran langsung memakai ukuran miliknya.

## U03 — Kalkulator: Jumlah halaman

1. Buka Kalkulator > pilih Fotokopi > Uji Paket A4.
2. Ukuran layanan langsung A4, tidak perlu dipilih ulang.
3. Pilih Jumlah halaman. Isi Jumlah halaman 3 dan Jumlah rangkap 1.
4. Tekan Satu sisi: tiga lembar satu sisi, total Rp750.
5. Tekan Bolak-balik: satu lembar dua sisi dan satu lembar satu sisi, total Rp600.
6. Ubah Jumlah rangkap menjadi 2: dua lembar dua sisi dan dua lembar satu sisi, total Rp1.200.
7. Pilih Satu sisi lagi: enam lembar satu sisi, total Rp1.500.

Untuk tiga halaman, halaman ganjil terakhir memakai satu sisi. Radio tidak selalu membuat nominal berbeda: tarif Rp1.000/Rp2.000 memberi total Rp3.000 pada tiga halaman, baik single maupun duplex. Periksa rincian lembar, bukan hanya total.

## U04 — Kalkulator: Input lembar manual

1. Tetap pilih Uji Paket A4. Pilih Input lembar manual.
2. Hanya satu kolom jumlah yang tampil, berlabel Jumlah rangkap dengan penjelasan bahwa jumlahnya adalah lembar fisik. Kolom Lembar dua sisi lama tidak ditampilkan.
3. Isi 3. Pilih Satu sisi: tiga lembar × Rp250 = Rp750.
4. Pilih Bolak-balik: tiga lembar × Rp350 = Rp1.050. Tidak dibagi dua seperti mode halaman.
5. Pilih Satu sisi kembali: total Rp750, angka jumlah tetap 3.
6. Pilih Uji Paket B4: ukuran langsung B4. Pada jumlah 3, Satu sisi Rp1.500 dan Bolak-balik Rp2.400.

## U05 — Bawa hasil Kalkulator ke nota

1. Pilih Uji Paket A4 > Input lembar manual > jumlah 3 > Bolak-balik.
2. Pastikan total Kalkulator Rp1.050, lalu tekan Buat Nota dari hasil ini.
3. Periksa rekap: satu item A4, tiga lembar dua sisi, nol lembar satu sisi, total Rp1.050.
4. Jangan memasukkan ulang item. Belum perlu menyimpan pembayaran.
5. Pilih Simpan Draft. Catat nomor draft.
6. Tutup dan buka aplikasi. Buka draft tersebut: ukuran A4/jumlah/tarif/total harus tetap sama.

## U06 — Ganti layanan pada item

1. Buka draft U05 > Ubah item.
2. Ganti layanan Uji Paket A4 menjadi Uji Paket B4.
3. Ukuran harus mengikuti B4. Jumlah tiga lembar dua sisi tetap, total menjadi Rp2.400.
4. Ganti kembali ke Uji Paket A4: ukuran A4 dan total Rp1.050.
5. Simpan draft. Tidak boleh muncul item/nota kedua akibat mengganti layanan.

## U07 — Layanan beberapa ukuran

Tes ini hanya diperlukan untuk layanan yang memang diatur menjual beberapa ukuran.

1. Buat layanan QA lain bernama Uji Multi, jenis Fotokopi, grosir nonaktif.
2. Atur A4 Rp500/Rp800 dan B5 JIS Rp1.000/Rp2.000.
3. Pilih Uji Multi di Kalkulator. Pilihan ukuran boleh muncul karena layanan ini memiliki dua ukuran.
4. Pada mode lembar manual jumlah 3, satu sisi A4 harus Rp1.500, B5 JIS Rp3.000.
5. Pada B5 JIS bolak-balik harus Rp6.000.
6. Beralih ke Uji Paket A4: ukuran kembali A4, bukan mengikuti B5 JIS yang baru digunakan.

## U08 — Tampilan dan restart

1. Ulangi U01, U03, U04 dan U05 pada Android serta Windows.
2. Android: isi jumlah saat keyboard terbuka. Pastikan pilihan sisi dan hasil bisa dijangkau dengan scroll.
3. Windows: kecilkan/besarkan jendela. Tidak ada kolom/tombol yang saling menimpa.
4. Tutup/buka aplikasi. Tarif master, default global dan draft tetap sesuai hasil simpan terakhir.

## U09 — Kesamaan Input Manual dan Smart Input

1. Buat nota kosong > Input manual > pilih Uji Paket A4. Pada rincian item, gunakan jumlah lembar langsung: satu sisi 3 dan dua sisi 0. Total harus Rp750. Batalkan nota uji.
2. Buat nota kosong > Smart Input. Kirim `QA-A4 satu sisi 3 lembar`. Jika diminta memilih layanan, pilih Uji Paket A4; jangan memilih layanan usaha lain yang namanya mirip.
3. Rekap harus tepat satu item A4, tiga lembar satu sisi, total Rp750.
4. Ubah jumlah item tersebut menjadi 5 melalui Edit Item lalu konfirmasi. Total Rp1.250 dan jumlah item tetap satu.
5. Gunakan Undo bila tersedia: periksa hasil kembali ke keadaan sebelumnya, tidak menambah item ganda. Batalkan sesi uji setelah mencatat hasil.

## U10 — Override satu sisi dan dua sisi

1. Kalkulator > Uji Paket A4 > Input lembar manual > jumlah 3 > Satu sisi.
2. Buka Harga, diskon dan pengaturan lanjutan > aktifkan Ubah tarif manual.
3. Isi tarif manual satu sisi 300, biarkan dua sisi kosong: total Rp900.
4. Pilih Bolak-balik: total Rp1.050 karena dua sisi masih memakai master350.
5. Isi tarif manual dua sisi 400: total Rp1.200.
6. Pilih Satu sisi lagi: total tetap Rp900. Kedua override tidak boleh saling menimpa.
7. Buka Pengaturan layanan dan periksa master Uji Paket A4 tetap250/350, bukan300/400.

## U11 — Diskon, DP dan pelunasan

1. Buat nota QA baru dengan Uji Paket A4,20lembar satu sisi. Tanpa override/grosir, subtotal harus Rp5.000.
2. Buka Bayar / Simpan. Atur diskon nota nominal1.000: total tagihan Rp4.000.
3. Pilih pembayaran sebagian/DP, isi1.500. Gunakan pelanggan QA tersimpan, buat pelanggan QA jika diminta. Simpan tanpa cetak.
4. Di detail transaksi, pembayaran harus Rp1.500 dan sisa Rp2.500. Jangan menekan simpan ulang untuk membuat nota kedua.
5. Buka Pembayaran & piutang > cari nomor nota tadi > Catat pembayaran. Bayar sisa2.500.
6. Status Lunas, sisa0, riwayat menampilkan pembayaran1.500 dan2.500. Nomor nota tetap sama.

## U12 — Ukuran nota, PDF dan snapshot historis

1. Buka detail nota QA yang sudah tersimpan. Catat jumlah, harga, total, pembayaran dan sisa.
2. Pengaturan > Desain nota > pilih Letter > Simpan desain nota.
3. Kembali ke detail nota > preview/cetak ulang > simpan PDF melalui dialog yang tersedia.
4. Buka PDF: halaman Letter sekitar215,9x279,4mm; logo/nomor/isi/nominal tidak terpotong. Ukuran halaman nota berbeda dari ukuran layanan yang dicetak sebagai rincian item: layanan A4 tetap A4.
5. Ubah tarif master Uji Paket A4 menjadi260/360. Buka nota lama: nominal yang dicatat pada langkah1 tidak berubah.
6. Buat item baru Uji Paket A4: satu lembar satu sisi mengikuti tarif baru260. Batalkan item baru dan kembalikan tarif QA ke250/350 bila akan mengulang panduan ini.
7. Kembalikan ukuran desain nota ke pilihan awal setelah tes.

## Format laporan lengkap

```text
Perangkat: Windows / Android
U01: PASS / GAGAL / BELUM DIUJI
U02:
U03:
U04:
U05:
U06:
U07:
U08:
U09:
U10:
U11:
U12:
Jika gagal: langkah nomor berapa, angka yang diisi, total yang muncul, screenshot.
```

Tes ini tidak menggantikan T08 instalasi Windows bersih pada Goal 04. Hasil uji pembayaran, cetak, backup/restore dan Smart Input yang belum dilakukan tetap dicatat terpisah.
