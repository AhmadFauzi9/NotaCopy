# Pemulihan yang mempertahankan data sekarang

Keputusan pengguna 28 Desember 2026: data yang sudah ada memakai **versi sekarang**, bukan versi lama dari backup.

- Nota dan draft baru yang belum dicadangkan tetap ada.
- Nota yang sama tidak ditimpa. Item, harga snapshot, pembayaran, pembatalan pembayaran, dan riwayatnya tetap satu paket versi sekarang. Pembayaran dari versi lama tidak ditambahkan ulang.
- Nota yang hanya ada di backup ditambahkan beserta item, pembayaran, riwayat, dan metadata editnya.
- Pelanggan, layanan, ukuran kertas, dan pengaturan yang sudah ada dipertahankan. Rekaman yang belum ada ditambahkan; tarif/tier layanan yang sudah ada tidak dicampur dengan tarif lama. Pilihan utama ukuran kertas sekarang dipertahankan.
- Identitas ditentukan dari ID rekaman, bukan nama pelanggan atau nama layanan. Nomor nota sama tetapi ID berbeda merupakan konflik, bukan alasan untuk menimpa atau menggandakan.
- Jika ada konflik nomor/ID unik atau hubungan data tidak valid, seluruh penggabungan dibatalkan. Data sekarang tetap utuh. Cadangan pengaman tetap dibuat melalui alur lokal/Drive yang sudah ada.
- Nomor urut nota tetap mengikuti nilai tertinggi agar nomor lama tidak dipakai ulang. Berkas backup sumber tidak diubah.

Aturan berlaku pada engine restore SQLite bersama untuk lokal Windows/Android dan manual Windows Drive QA. Format backup, schema, dan calculation engine tidak berubah. Ini bukan cloud sync.

## Contoh

Backup berisi QA-001 Rp1.000 dan QA-002 Rp500. Aplikasi sekarang berisi QA-001 yang sudah diedit dan dilunasi Rp1.500, QA-003 baru, dan draft baru.

Setelah pemulihan: QA-001 tetap Rp1.500/lunas; QA-002 ditambahkan; QA-003 dan draft tetap ada. Memulihkan file yang sama dua kali tidak menggandakan nota atau pembayaran.

## Tinjauan web

Buka `http://localhost:5173/backup`, lalu tekan **Coba contoh pemulihan**. Bagian ini hanya muncul pada browser development dan memakai contoh terisolasi. Tidak memulihkan SQLite atau mengubah data aplikasi. Konfirmasi native menggunakan penjelasan aturan yang sama.

## Uji perangkat setelah build disetujui

1. Gunakan aplikasi/data QA. Buat nota A lalu backup.
2. Edit A, tambah jumlah dan bayar kekurangannya. Buat nota B serta draft C setelah backup.
3. Pulihkan backup langkah 1. A harus tetap memakai jumlah dan pembayaran terbaru; B dan C tetap ada.
4. Pulihkan file yang sama lagi. Jumlah nota dan pembayaran tidak bertambah.
5. Untuk menguji penambahan data yang hilang, gunakan database QA terpisah yang belum berisi salah satu nota backup. Pulihkan: nota tersebut harus muncul lengkap. Jangan menghapus nota usaha demi pengujian ini.
6. Tutup dan buka kembali; seluruh hasil tetap tersimpan. Periksa nama pelanggan, rincian item, PDF, sisa tagihan, riwayat pembayaran, serta pengaturan layanan/kertas.

EXE/APK belum dibangun ulang untuk perubahan ini. Pengujian pada perangkat fisik tetap diperlukan setelah build berikutnya.
