# Tinjauan web Piutang pelanggan

Gunakan http://localhost:5173/transaksi?tab=piutang. Pengujian otomatis sudah dilakukan pada salinan/konteks browser terisolasi; tidak perlu mengulang seluruh tes untuk mengisi PASS. Tinjauan berikut untuk menilai hasil yang Anda inginkan.

1. Pastikan pilihan Pelanggan/Nota sudah hilang. Periksa galeri sebelum/sesudah di http://localhost:5173/artifacts/piutang-customer-only/review.html. Bandingkan font, kartu, panel nominal dan ukuran tombol pada mode terang/gelap. Struktur lainnya mengikuti baseline aktual.
2. Budi Santoso (demo) harus satu kelompok,3nota belum lunas, TotalRp200.000, DibayarRp50.000, SisaRp150.000. Bima/Alya/Danu tetap tersedia untuk membandingkan satu tagihan. Budi memakai Lihat tagihan; satu tagihan memakai Bayar hijau.
3. Cari Budi lalu cari NC-001030. Pencarian nomor menyaring ke nota tersebut sesuai perilaku existing. Hapus pencarian sebelum menilai total kelompok lengkap.
4. Lihat tagihan Budi:3nota unik,50.000/100.000/50.000; dibayar0/25.000/25.000. Detail memakai dialog lama. Bayar pada setiap nota membuka dialog bersama dengan nomor yang benar.
5. Opsional pada demo terisolasi saja: lunasiNC-001029 sebesar50.000, sisa kelompok100.000/2tagihan/Lihat tagihan. LunasiNC-001030 sebesar75.000, sisa25.000/1tagihan/Bayar. Terakhir lunasi25.000, kartu hilang dari daftar aktif sesuai baseline; riwayat tetap pada data/dialog. Jangan lakukan ini pada data usaha. Reload browser demo baru mengembalikan seed awal; tidak ada instruksi reset data usaha.
6. Menu titik tiga → Riwayat pembayaran. Koreksi tetap meminta alasan dan menyimpan pembayaran asal sebagai Dibatalkan; tidak otomatis mengembalikan uang nyata. Pembayaran/koreksi tidak mengubah status pengerjaan.
7. Buka tautan lama `/transaksi?filter=unpaid` atau `/transaksi?tab=piutang&group=nota`: tetap pelanggan, tidak kosong/error. Shortcut yang membawa identitas nota tetap memakai requestedId existing.
8. Tinjau320/399/768/1440px dan scroll hingga tindakan terakhir tetap terjangkau. Pesanan dan Transaksi tetap memakai desain/kontrol terakhir yang Anda setujui. Tidak ada halaman/tab baru.

Catatan source: sebelum pekerjaan ini UI Piutang memang hanya pencarian dan pilihan pengelompokan. Dropdown Semua nota/Belum lunas serta filter tambahan tidak ada pada baseline aktual. Tidak ditambah/hapus kembali dalam pekerjaan ini; filter domain tetap diuji dan akses riwayat/koreksi existing tetap tersedia. Bila ingin menampilkan kembali kontrol lama, itu perubahan terpisah, bukan hasil yang diam-diam dimasukkan.

Frontend build teknis telah dilakukan sesuai izin terbaru. EXE/APK tetap menunggu persetujuan. Pengujian perangkat nyata belum dinyatakan PASS. Panduan S01–S08 tetap berlaku.
