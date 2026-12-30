# Lapisan blok mode gelap

Tanggal: **30 Desember 2026**. Status: **source/web, belum dibangun menjadi EXE/APK baru**. Paket QA 0.1.7 yang sudah diserahkan tetap merupakan paket historis sebelum revisi warna ini.

## Permintaan dan hasil perubahan

Blok abu-abu pada mode terang harus tetap terlihat sebagai kelompok terpisah pada mode gelap. Sebelumnya beberapa aturan tema meratakan kartu luar dan isi menjadi warna permukaan yang sama. Akibatnya editor item nota dan kartu Total tagihan kehilangan pengelompokan visual.

Revisi memakai dua token di `theme/tokens.css`:

- `--nc-inset`: hitam gelap untuk blok pengelompokan.
- `--nc-inset-nested`: warna kontrol/tarif di dalam blok tersebut agar tidak menyatu dengan wadahnya.

Pemetaan bersama berada di `theme/inset-surfaces.css`, dipanggil melalui `theme.css`. Ini hanya perubahan warna latar pada mode gelap. Tidak mengubah padding, ukuran, posisi, susunan kartu, perhitungan, atau alur nota. Mode terang menggunakan aturan sebelumnya.

Bagian yang dipetakan mencakup editor item nota, tarif manual, kartu pelanggan/opsional/pesanan/ringkasan pembayaran, opsi pembayaran yang belum dipilih, grosir, kalkulator rinci, filter, pengaturan format kertas, opsi desain nota, pelanggan, preview harga, informasi snapshot/riwayat, area kosong laporan/backup, ringkasan jadwal, serta utilitas latar netral bersama. Area di dalam editor memakai lapisan kontrol tersendiri. Warna status dan pilihan aktif tetap mengikuti tema semantiknya. Dokumen cetak/PDF dikecualikan dari aturan baru.

## Pemeriksaan

`scripts/surface-layers-smoke.mjs` meninjau **23 route**, termasuk pratinjau Android/scheduler terisolasi, ditambah editor nota terbuka dan dialog pembayaran. Lebar **399, 768, dan 1440** menghasilkan **78 entri route/keadaan** serta **112 blok netral** yang diperiksa. Kartu pelanggan, opsi, status pesanan dan ringkasan Total tagihan juga diperiksa secara eksplisit karena sebagian berwarna putih pada mode terang.

Perbandingan memakai CSS beku yang benar-benar dipakai paket QA 0.1.7 (`qa017-r2/frontend`):

- Mode terang: warna latar/teks/border, font, padding, radius, lebar dan tinggi elemen tetap sama.
- Mode gelap: font, padding, radius, lebar dan tinggi tetap sama dengan CSS lama.
- Blok netral yang sebelumnya berbeda dari induknya tetap memiliki pembeda pada mode gelap; tidak ada permukaan terang tersisa pada blok yang diperiksa.
- Tidak ada overflow horizontal pada route/keadaan yang diperiksa.

Animasi/transisi dimatikan hanya dalam harness saat mengambil nilai warna akhir. Ini menghindari membaca warna di tengah transisi dan tidak mengubah animasi produk. Pembanding geometri memakai tema yang sama sebelum/sesudah; tidak menyamakan perbedaan tema yang memang sudah ada.

Hasil aktual:

| Pemeriksaan | Hasil |
| --- | --- |
| Lapisan permukaan dan perbandingan CSS | PASS, 78 entri / 112 blok |
| Smart Input | PASS, 20 keadaan browser |
| Editor tarif dan Reset ke otomatis | PASS, 4 varian browser |
| Dokumen nota dan kontrol interaktif | PASS pada 320/399/768/1440; kertas identik antara terang/gelap, fokus/dropdown/status tetap |
| Vitest | PASS, 401 tes / 54 file |
| Typecheck, lint, build frontend | PASS; peringatan ukuran chunk existing tetap |
| Android/Windows terpasang untuk revisi ini | NOT VERIFIED; belum ada paket baru |

Bukti: `artifacts/surface-layers/verify.json`, screenshot editor dan pembayaran per ukuran, serta log `src-tauri/target/surface-layers-*.log`. Laporan ini tidak mengklaim seluruh kombinasi keadaan/data perangkat telah diuji; hasil otomatis/browser tidak dipindahkan menjadi PASS Android native.

Harness interaktif lama sempat gagal karena mengharapkan warna error pada input yang belum difokuskan. Kontrak fokus existing hanya menerapkan border error tersebut ketika fokus. Harness kini memfokuskan input invalid sebelum pemeriksaan; warna/fungsi produk tidak diubah untuk meluluskan tes. Sesudah penyesuaian, empat ukuran lulus.

## Tinjauan pengguna

1. Buka `http://localhost:5173/buat-nota` dan pilih mode gelap.
2. Tambahkan satu layanan dan buka rincian item. Kelompok Nama item, Layanan dipilih, Ukuran kertas, Jumlah dan Sisi cetak harus memiliki wadah hitam gelap yang berbeda dari kartu Item nota.
3. Buka Ubah Harga. Kontrol/tarif di dalam wadah tetap mudah dibedakan.
4. Tekan Bayar / Simpan. Kartu Nama pelanggan, opsi tambahan, pesanan dan ringkasan total harus terpisah dari latar dialog. Pilihan pembayaran aktif tetap berwarna penanda.
5. Ganti ke tema terang: warna dan susunan sebelumnya harus tetap. Ulangi pada ukuran tablet/desktop serta menu pengaturan/kalkulator/backup.

Tinjau web dahulu; APK/EXE QA 0.1.7 yang sudah ada tidak berubah secara otomatis oleh revisi source ini.
