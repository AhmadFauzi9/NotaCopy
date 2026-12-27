# Rancangan Kalkulator satu form

Status terbaru: rancangan awal di bawah digantikan satu form dengan kolom halaman opsional yang selalu terlihat, sesuai persetujuan pengguna. Sudah diterapkan pada web untuk ditinjau; EXE/APK belum diperbarui.

## Revisi yang diterapkan di web

- Jumlah lembar dan Halaman per dokumen (opsional) selalu tampil, bersama radio Satu sisi/Bolak-balik. Tidak ada tab atau tautan membuka mode lain.
- Jika halaman kosong, jumlah berarti lembar. Jika halaman diisi, label berubah menjadi Jumlah rangkap. Angka jumlah dipertahankan; ringkasan menjelaskan cara menghitung yang aktif.
- Contoh tarif250/350:3lembar bolak-balik1050;3halaman1rangkap bolak-balik600;3halaman2rangkap1200.
- Istilah lembar fisik diganti menjadi lembar. Form tampil di atas rincian pada ponsel, berdampingan dengan rincian pada desktop.
- Menggunakan engine existing untuk copy/print/unit dan handoff draft existing. Halaman0/negatif/pecahan tetap invalid; kosong adalah masukan lembar, bukan halaman0.
- Alur kerja selanjutnya web dahulu sampai disetujui, baru build EXE/APK atas permintaan/persetujuan pengguna.

## Rancangan awal (riwayat, tidak diterapkan)

## Tampilan awal yang disarankan

```text
Layanan          [Fotocopy A4                  v]
Ukuran layanan   A4

Jumlah lembar    [3                             ]
Sisi cetak       (●) Satu sisi   ( ) Bolak-balik

Hitung dari halaman dokumen…

3 lembar × Rp250                         Rp750
[Buat Nota dari hasil ini]
```

- Satu form, tanpa tab Jumlah halaman/Input lembar manual.
- Kolom utama bernama Jumlah lembar, karena angka berarti lembar fisik, sesuai keputusan pengguna. Ini menghindari istilah rangkap yang dapat berarti salinan dokumen.
- Layanan satu ukuran langsung memakai ukuran yang dikonfigurasi. Pilihan ukuran hanya ditampilkan jika layanan memiliki beberapa ukuran aktif yang dikonfigurasi.
- Harga grosir dan override tetap menggunakan engine/master saat ini; rincian dan tombol membuat nota dipertahankan.

## Bila pengguna mengetahui halaman dan rangkap

Tautan kecil Hitung dari halaman dokumen membuka alat bantu pada tempat yang sama:

```text
Jumlah halaman per dokumen [3]
Jumlah rangkap             [2]
Sisi cetak                 ( ) Satu sisi (●) Bolak-balik

Hasil: 4 lembar fisik
  2 lembar satu sisi × Rp250 = Rp500
  2 lembar dua sisi  × Rp350 = Rp700
Total                              Rp1.200

[Kembali ke jumlah lembar]
```

- Halaman/rangkap tetap dikirim ke calculation engine existing. Tidak membuat engine baru atau menganggap halaman ganjil sebagai lembar dua sisi penuh.
- Pada alat bantu ini jumlah lembar fisik adalah hasil, bukan input yang ditimpa diam-diam.
- Ketika berpindah dari hasil campuran ke input lembar biasa, harus ada pilihan jelas: pertahankan rincian campuran atau mulai ulang jumlah biasa. Tidak mengubah dua lembar satu sisi+dua lembar dua sisi menjadi empat lembar dua sisi.
- Handoff ke nota memakai parameter sumber yang sebenarnya: halaman/rangkap/sisi atau jumlah fisik tiap sisi, berikut tarif/override/diskon.
- Tidak menyimpan transaksi hanya karena pengguna mengubah metode memasukkan jumlah.

## Mengapa tidak menggabungkan angka tanpa penjelasan

Dengan tarif satu sisi250/dua sisi350:

| Masukan | Lembar fisik | Total |
| --- | --- | ---: |
| 3 lembar fisik bolak-balik | 3 lembar dua sisi | Rp1.050 |
| 3 halaman, 1 rangkap, bolak-balik | 1 lembar dua sisi + 1 lembar satu sisi | Rp600 |

Kedua maksud harus tetap dapat diwakili. Satu form dapat menyederhanakan tampilan, tetapi menghapus informasi halaman/rangkap akan mengubah hasil untuk dokumen ganjil.

## Persetujuan yang diperlukan

Persetujuan desain satu form di atas sebelum mengganti UI Kalkulator. Tidak ada usulan schema, dependency, backend, atau perubahan aturan harga. Implementasi saat ini belum diubah menjadi desain ini.
