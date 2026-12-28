# Contoh percakapan Smart Input

Panduan web, diperbarui 28 Desember 2026. Kirim setiap pesan secara terpisah. Gunakan nama/kode layanan yang benar-benar tersedia pada daftar layanan Anda.

Untuk membandingkan angka contoh, siapkan layanan **FC-A4 / Fotokopi A4**, ukuran A4, tarif satu sisi **Rp250**, dua sisi **Rp350**, dan **matikan grosir sementara pada layanan QA tersebut**. Bila grosir aktif, angka mengikuti rentang tiap item. Jangan mengubah tarif usaha hanya untuk mengikuti contoh.

Nama pelanggan wajib sebelum preview/simpan. Nama item tetap opsional: chat menanyakannya dan menyediakan **Lewati**. Pilihan Lewati hanya berlaku untuk item itu. Memilih layanan yang sudah terdaftar selalu mengikuti ukuran paketnya.

## 1. Mulai dari kode layanan

| Pengirim | Pesan / tindakan |
| --- | --- |
| Anda | `FC-A4` |
| Aplikasi | Apa nama itemnya? |
| Anda | `KTP` |
| Aplikasi | Mau berapa lembar? |
| Anda | `3` |
| Aplikasi | Satu sisi atau dua sisi? |
| Anda | Ketuk **Satu sisi** |

Hasil: satu item KTP, A4, 3 lembar satu sisi, **Rp750**. Nama master layanan tidak berubah.

## 2. Tidak ingin memberi nama item

```text
FC-A4
```

Ketuk **Lewati**, kirim `3`, lalu ketuk **Dua sisi**. Hasil: 3 lembar dua sisi, **Rp1.050**, tanpa nama item buatan.

## 3. Pesan lengkap dengan nama

```text
FC-A4 untuk KTP 5 lembar satu sisi
```

Hasil: KTP ditambahkan, **Rp1.250**. Nama/jumlah/sisi sudah lengkap sehingga tidak ditanyakan lagi.

Alternatif penempatan nama:

```text
FC-A4 5 lembar satu sisi untuk KTP
```

**Pilih salah satu format untuk mencoba.** Mengirim keduanya berarti meminta dua item, bukan koreksi item pertama.

## 4. Pesan lengkap tanpa nama

```text
FC-A4 3 lembar dua sisi
```

Chat tetap menanyakan nama. Jawab `Surat pengantar` atau ketuk **Lewati**. Setelah itu item ditambahkan, **Rp1.050**.

## 5. Dua nama, layanan sama

Kirim satu per satu:

```text
FC-A4 untuk KTP 5 lembar satu sisi
```

```text
FC-A4 untuk Surat pengantar 10 lembar satu sisi
```

Hasil: **dua item**, bukan satu item 15 lembar. Pada nota, judul Fotokopi A4 tampil sekali dengan KTP dan Surat pengantar masing-masing di bawahnya. Dengan tarif contoh dan grosir mati: Rp1.250 + Rp2.500 = **Rp3.750**. Jika grosir aktif, tarif tetap ditentukan per item.

## 6. Ukuran berbeda

Siapkan juga layanan **FC-F4 / Fotokopi F4** yang memang memakai ukuran F4. Kirim:

```text
FC-A4 untuk KTP 5 lembar satu sisi
```

```text
FC-F4 untuk Surat pengantar 10 lembar satu sisi
```

Hasil: kelompok A4 dan F4 terpisah; setiap item memakai tarif layanannya sendiri. Mengirim F4 pada paket FC-A4 tidak boleh mengganti ukuran paket A4.

## 7. Halaman dan rangkap sekaligus

```text
FC-A4 untuk Materi kelas 3 halaman 2 rangkap dua sisi
```

Hasil: 2 lembar satu sisi dan 2 lembar dua sisi, **4 lembar total**, biaya **Rp1.200**. Halaman ganjil menyisakan satu lembar satu sisi pada setiap rangkap.

## 8. Gabungan jumlah satu sisi dan dua sisi

```text
FC-A4 untuk Berkas pendaftaran 3 lembar satu sisi dan 2 lembar dua sisi
```

Hasil: 3 × Rp250 + 2 × Rp350 = **Rp1.450**. Ini satu item gabungan, bukan dua layanan terpisah.

## 9. Mengubah metode di tengah percakapan

| Pengirim | Pesan / tindakan |
| --- | --- |
| Anda | `FC-A4` |
| Anda | Saat ditanya nama, ketuk **Lewati** |
| Anda | Saat ditanya jumlah, kirim `50` |
| Anda | Saat ditanya sisi, kirim `3 halaman 2 sisi` |
| Aplikasi | Meminta konfirmasi apakah 50 adalah jumlah rangkap |
| Anda | Ketuk **Ya, 50 rangkap** |

Hasil: 50 lembar satu sisi + 50 lembar dua sisi, **Rp30.000** pada tarif contoh tanpa grosir. Angka 50 tidak boleh berubah menjadi rangkap tanpa konfirmasi.

## 10. Menjawab beberapa informasi saat ditanya nama

Kirim `FC-A4`. Ketika chat bertanya nama, kirim:

```text
5 lembar dua sisi
```

Jumlah dan sisi dikenali; chat masih menawarkan nama. Kirim `untuk Surat pengantar` atau ketuk **Lewati**. Hasil: 5 lembar dua sisi, **Rp1.750**. Jumlah dan sisi tidak ditanya ulang.

## 11. Mengoreksi item yang sudah ditambahkan

Pastikan nomor item di rekap terlebih dahulu. Untuk mengubah item pertama:

```text
ubah item 1 10 lembar satu sisi
```

Hasil yang diharapkan: item nomor 1 diperbarui, nama item tetap, jumlah item tidak bertambah. Biaya pada tarif contoh **Rp2.500**. Jika chat meminta melengkapi isian atau konfirmasi, jawab hanya yang diminta.

Untuk mengubah nama saja, gunakan **Edit Item → Nama item → Gunakan item**. Pada Input manual, buka item melalui tombol panah lalu ubah Nama item.

## 12. Menghapus item dan mengurungkan

```text
hapus item 1
```

Menghapus item pertama dari nota berjalan. Alternatif:

```text
hapus FC-A4
```

Jika ada beberapa item FC-A4, pilih salah satu dari tombol yang menampilkan nomor/nama item. Jika tidak ada, aplikasi memberi penjelasan, bukan menanyakan jumlah layanan baru. Master layanan dan nota lain tidak dihapus.

```text
undo
```

Mengurungkan perubahan terakhir dalam sesi selama tersedia. Bukan pemulihan transaksi historis setelah aplikasi ditutup.

## 13. Membatalkan usulan yang belum selesai

Kirim `FC-A4`, lalu ketika pertanyaan nama/jumlah muncul kirim:

```text
batal
```

Hasil: usulan dibatalkan, item yang sudah ada tetap. Batal bukan perintah menghapus seluruh nota.

## 14. Nama pelanggan, catatan, diskon, dan pembayaran

Kirim masing-masing sebagai pesan tersendiri:

```text
atas nama Budi Uji
```

```text
catatan diambil besok sore
```

```text
diskon 5 persen
```

```text
bayar 500 transfer
```

Periksa rekap: nama pelanggan Budi Uji dan catatan muncul pada pembayaran. Diskon persen dihitung dari subtotal nota setelah diskon item, dibulatkan ke Rupiah. Contoh subtotal Rp1.050 → Diskon (5%) Rp53 → total **Rp997**. Pembayaran Rp500 → sisa **Rp497**.

Alternatif diskon nominal, **menggantikan** diskon persen nota:

```text
diskon 100
```

Contoh subtotal Rp1.050 → potongan Rp100 → total Rp950. Diskon nota tidak ditumpuk dengan diskon nota sebelumnya.

Alternatif pembayaran:

```text
DP 500
```

Jika metode belum disebutkan, pilih metode yang diminta chat. Pembayaran baru menjadi catatan transaksi setelah nota disimpan. Tenggat diisi melalui **Bayar / Simpan → Tenggat**; jangan mengandalkan perintah chat tenggat yang belum tersedia.

## 15. Total, preview dan menyimpan

```text
berapa totalnya
```

Menampilkan total sementara, tidak menyimpan nota.

```text
simpan
```

Membuka pembayaran; periksa nama pelanggan wajib, diskon, metode/jumlah pembayaran, dan status pekerjaan. **Preview Nota** menampilkan nota. **Simpan tanpa Cetak** atau **Simpan & Cetak Nota** menyimpan final. Mengirim kata simpan saja belum mengesahkan transaksi.

```text
simpan draft
```

Chat mengarahkan ke tombol **Simpan Draft**. Tekan tombol tersebut. Jika nama pelanggan belum diisi, aplikasi membuka kolom pelanggan; isi nama, lalu tekan **Simpan Draft**. Draft tidak digunakan mencatat pembayaran: gunakan Belum Bayar/nilai pembayaran 0 saat menyimpan draft.

## 16. Layanan atau tarif belum tersedia

Lakukan pada data QA. Jika layanan belum ada, contoh:

```text
Laminasi untuk KTP 3 buah
```

Jika nama itu belum terdaftar, chat meminta tarif per buah. Jawab `5000`, lalu pilih **Gunakan sekali saja**, **Simpan sebagai layanan baru**, atau **Batal**. Pilihan simpan master harus dilakukan secara eksplisit; nama KTP adalah nama item, bukan nama layanan master. Hasil dengan tarif Rp5.000: **Rp15.000**.

Jika layanan terdaftar tetapi tarif yang diperlukan belum tersedia, jawab tarif yang diminta chat. Jangan mengisi 0 untuk melewati pertanyaan harga. Jika memang gratis, gunakan pilihan Gratis dan konfirmasi gratis yang diminta aplikasi.

## Cara melaporkan hasil Smart Input

Kirim nomor contoh, pesan Anda **urut dari awal**, respons aplikasi, jumlah/nama item pada rekap, total, serta screenshot jika berbeda. Bila tarif/grosir Anda berbeda, catat tarif dan rentangnya agar angka dapat dibandingkan. Contoh yang belum dicoba tetap **BELUM DIUJI**; PASS W02 Kalkulator sebelumnya tidak otomatis berarti seluruh percakapan di panduan ini sudah diuji pengguna.
