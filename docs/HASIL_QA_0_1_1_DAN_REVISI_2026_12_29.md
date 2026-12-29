# Hasil NotaCopy QA 0.1.1 dan revisi berikutnya

## Hasil yang dilaporkan pengguna — 29 Desember 2026

| Pengujian versi 0.1.1 | Hasil |
| --- | --- |
| Update Windows dan Android | PASS |
| Feedback tindakan | PASS |
| Nama file backup versi 0.1.1 | PASS; format baru berikutnya diminta lebih sederhana |
| Restore merge Windows | PASS |
| Duplikat nota | PASS; perilaku status dan kemudahan identifikasi diminta diperbaiki |
| Riwayat pembayaran | PASS |
| Pull-to-refresh Android | PASS; petunjuk teks diminta diganti animasi |

Ini laporan pengguna pada versi 0.1.1, bukan hasil pengujian perubahan source sesudah laporan tersebut. Model perangkat, versi OS dan screenshot tambahan tidak diberikan. PASS yang sudah ada tidak dibatalkan karena ada permintaan penyempurnaan baru.

## Perubahan berikutnya — web dahulu

### Hapus backup

- Riwayat Google Drive mendapat tombol **Hapus**. Setelah konfirmasi, hanya file cadangan NotaCopy pada folder akun/perangkat yang sesuai yang dipindahkan ke **Sampah Google Drive**. Tidak menghapus nota dalam aplikasi atau folder Drive.
- Riwayat backup lokal mendapat tombol Hapus untuk file cadangan aplikasi pada folder cadangan yang dipilih. File backup dan manifest lokal dihapus; data aplikasi tetap. File di luar folder, symlink dan file tanpa manifest backup valid ditolak.
- Pembatalan tidak menghapus apa pun. Kegagalan ditampilkan; file lain tidak ikut dihapus. Ticket pemulihan unduhan native dibersihkan setelah penghapusan Drive.
- Tidak melakukan penghapusan pada Drive atau file cadangan nyata pengguna saat pengujian. Uji memakai adapter contoh, HTTP tiruan, dan file SQLite sementara.

### Nama backup

Nama baru: `NotaCopy_2026-12-29_08-30-15-123.notacopy`, atau ekstensi `.sqlite`/`.json` sesuai jenis backup existing. Hanya nama aplikasi dan tanggal/jam lokal; `123` adalah milidetik, bukan angka acak. ID operasi tetap internal untuk menjaga idempotensi dan tidak ditambahkan ke nama backup. Format isi/manifest dan kemampuan membaca backup lama dipertahankan. File lama di Drive tidak diganti namanya otomatis.

### Status duplikat

Sebelumnya kode selalu menetapkan status pesanan salinan menjadi **Selesai**, meskipun sumber **Menunggu**. Sekarang Menunggu, Dalam proses dan Selesai mengikuti sumber. Sumber yang sudah diambil atau dibatalkan disalin sebagai pekerjaan baru **Menunggu**; waktu penyerahan/penyelesaian lama tidak dibawa. Salinan tetap **Draft**, ID nota/item baru, dan pembayaran sumber tidak disalin.

### Nomor draft dan pencarian

- Draft tersimpan mendapat nomor tetap seperti `DRF-000001`, berbeda untuk setiap draft. Nomor tetap sama setelah diedit/dibuka ulang di native.
- Draft lama yang belum mempunyai referensi dilengkapi melalui repository native; tidak mengganti ID transaksi, jumlah, tarif, pembayaran atau tanggal. Jika nomor impor bertabrakan setelah restore, draft yang sudah ada diprioritaskan dan draft impor mendapat nomor berikutnya.
- Nomor draft memakai penghitung terpisah. Nomor nota final tetap dibuat atomik saat finalisasi, bukan diambil terlebih dahulu untuk draft. Referensi draft dipertahankan sebagai metadata pencarian setelah finalisasi.
- Daftar dapat dicari dengan nomor draft, nomor final, pelanggan dan nama item. Sesudah duplikat berhasil, tab Draft dibuka dan salinan terbaru ditandai **Baru disalin**.
- Badge `#1`, `#2`, dan seterusnya ditambahkan pada kartu/baris Transaksi dan Pesanan. Ini urutan daftar yang sedang tampil; dapat berubah saat filter/urutan berubah. Ini berbeda dari nomor draft/nota yang tetap.

### Tombol Kembali Android

Tombol Kembali memanggil penutup lapisan UI teratas terlebih dahulu. Bila modal/pilihan/menu masih terbuka, hanya lapisan itu yang ditutup; tidak menjalankan riwayat navigasi sekaligus. Tekanan berikutnya menuju lapisan/halaman sebelumnya. Berlaku pada checkout, preview, detail nota, riwayat/pembayaran, dialog konfirmasi, pilihan ukuran/rentang dan menu yang didaftarkan.

Handler JavaScript diuji melalui browser dan Kotlin berhasil dikompilasi tanpa membuat APK. Respons tombol/gesture Kembali fisik, interaksi dengan keyboard dan lifecycle Android tetap perlu diuji setelah build berikutnya disetujui.

### Pull-to-refresh

Petunjuk visual “Tarik untuk memperbarui” dan “Lepaskan untuk memperbarui” dihapus. Ikon berputar mengikuti tarikan, lalu spinner selama proses muat. Status tetap tersedia untuk pembaca layar. Perlindungan isian belum disimpan dan scroll modal/chat dipertahankan.

## Cara meninjau sekarang

1. Buka `http://localhost:5173/transaksi`. Duplikat nota Menunggu, lihat nomor DRF, penanda salinan dan nomor urut. Coba pencarian nomor DRF.
2. Buka `http://localhost:5173/backup?drivePreview=android`. Hubungkan akun **contoh**, buat dua backup contoh, lalu coba Hapus → Batal dan Hapus → konfirmasi. Ini tidak menghubungi Google atau mengubah data HP.
3. Tinjau layar ponsel/tablet/desktop. Tombol Hapus dan nama backup tidak boleh meluap.
4. Tombol Kembali Android fisik baru dapat diperiksa sesudah ada APK baru. Versi EXE/APK 0.1.1 yang sudah diserahkan sebelumnya belum memuat revisi pada dokumen ini.

Belum membangun atau memasang EXE/APK baru. Tidak memulai scheduler, licensing, AI/Whisper atau sync.
