# Hasil perbaikan responsif web

Tanggal: 27 Desember 2026. Tahap web preview; tidak build atau memasang EXE/APK.

## Batas perubahan
Desain yang telah disetujui dipertahankan: ukuran kartu layanan, identitas kiri/harga kanan pada desktop, ringkasan bawah pada ponsel/tablet, ikon, badge, warna, tombol, card per bagian dan aturan bisnis. Tidak mengubah ukuran kertas cetak, snapshot, repository, schema atau engine.

## Perbaikan
- Ukuran kertas: pilihan Aktif/Favorit/Pilihan utama tetap satu baris apabila lebar panel cukup (container >=480 px); panel kecil tetap membungkus. Preferensi mm/cm dan penjelasannya memanfaatkan ruang yang tersedia.
- Pelanggan: identitas dan tombol tetap sebaris jika card cukup lebar (container >=420 px), tanpa mewajibkan nama turun/mengambil satu baris sendiri.
- Laporan: filter tanggal tidak lagi mewarisi min-width satu halaman. Beberapa filter bisa sejajar saat muat.
- Kalkulator: tombol Lihat hasil perhitungan konsisten sampai1023 px, mengikuti breakpoint tablet yang sudah disetujui.
- Desain Nota: pada panel <=700 px konfigurasi dan preview disusun satu kolom agar tidak memaksakan minimum300+360 px. Halaman1024 px sebelumnya overflow; hasil akhir tidak.
- Grid/form: min-width:0 diterapkan pada konten agar elemen dapat menyusut sesuai panel, tanpa menutupi overflow menggunakan overflow-x:hidden pada halaman.

## Hasil
| Pemeriksaan | Hasil |
|---|---|
| 21 rute/kategori x10 lebar (320,399,600,780,914,1023,1024,1280,1440,1920) | PASS210 kombinasi |
| Overflow halaman horizontal | Tidak ditemukan pada hasil akhir |
| Kontrol keluar layar selain area scroll yang disengaja | Tidak ditemukan pada hasil akhir |
| Runtime pageerror |0 |
| Baris ukuran kertas, pelanggan, filter tanggal, tombol hasil kalkulator pada9 lebar | PASS |
| Satu deretan semua layanan, ruang kanan914 px, pencarian dan penambahan item | PASS |
| Checkout320/399/760/1440, DP/Lunas/BelumBayar, opsi terpisah, preview/kembali | PASS |
| Smart Input320/399/1440: kirim, rekap buka/tutup, item tetap | PASS |
| Typecheck/lint/unit235 dalam28 file/frontend build | PASS |

Audit awal mendeteksi overflow pada Desain Nota1024px. Laporan awal juga menandai kartu di luar area tampak pada daftar layanan yang sengaja dapat digeser; audit final mengecualikan area scroll tersebut secara eksplisit, bukan menyembunyikan atau menghapus kartu.

## Bukti dan cara melihat
- Jalankan scripts/responsive-all-audit.mjs untuk audit rute akhir, dan scripts/responsive-fit-smoke.mjs untuk interaksi susunan form.
- Data: docs/testing/responsive-all/audit.json (awal), audit-final.json (akhir).
- Screenshot: docs/testing/responsive-all/ dan docs/testing/responsive-fit/.
- Preview http://127.0.0.1:5233.

## Keterbatasan
Pengujian memakai browser Edge headless dan katalog/demo bawaan. Tidak mencakup semua kemungkinan teks/data pengguna, zoom OS, keyboard fisik Android, printer, atau native Windows/Android. Tabel, preview kertas ukuran nyata, dan carousel tetap dapat menggulir di panelnya bila diperlukan. Peringatan bundle >500kB masih ada. Desain kosong/data tidak tersedia tidak diisi dummy tambahan untuk mengejar ruang.

Koreksi lanjutan: kartu riwayat Transaksi/Pesanan/Piutang kini mengisi baris dengan auto-fit minimum320px, termasuk dua kolom pada768px. Script tablet-record-grid-smoke.mjs PASS24 kombinasi rute/lebar. Pemeriksaan ini menambahkan verifikasi pemanfaatan kolom, bukan hanya ketiadaan overflow.
