# Panduan tinjauan Tahap A r8

## Yang sudah dikerjakan pengembang

Windows QA sudah diperbarui ke r8. Pembayaran, Pesanan, ATK, Smart Input, Piutang tiga nota,5restoremerge,20tutup-buka,50penyimpanan nota/30pembayaran/20perubahan status dan satu jadwal Drive alami sudah diuji sesuai [laporan](LAPORAN_TAHAP_A_QA_0_1_9_R8_2027_01_02.md). Tidak perlu mengulang pengujian yang sama pada paket dan lingkungan tersebut.

70nota/51pembayaran pada database Windows QA adalah hasil fixture percobaan. Data awal tetap tersedia; aplikasi usaha nyata tidak digunakan. Pelanggan Budi khusus uji native sudah dilunasi sebagai bagian skenario; ini bukan pengubahan data demo bawaan atau data pelanggan nyata.

## Meninjau pengalaman penggunaan Windows

1. Buka **NotaCopy Drive QA** yang sudah terpasang. Tidak perlu uninstall atau memasang ulang.
2. Buka **Pengaturan → Layanan & harga**. Nilai yang dipakai uji adalah PensilRp2.000 dan PulpenRp0 yang sengaja diisi. Nilai kosong pada ATK lain memang belum dikonfigurasi. Tinjau apakah daftar, Edit, dan modal terasa nyaman.
3. Buka **Buat Nota**. Tinjau pilihan layanan/ATK, pencarian, nama item dan ringkasan. Bila ingin mencoba tanpa menyimpan nota, tutup checkout/kembali setelah meninjau. Pengembang sudah membuktikan penyimpanan native.
4. Buka **Transaksi → Piutang** dan **Pesanan**. Tinjau keterbacaan kartu/menu dan kemudahan akses. Tidak perlu membayar ulang data yang sudah dipakai pengujian.
5. Buka **Cadangan data**. Akun QA tetap terhubung, jadwal sudah dikembalikan ke **nonaktif**. Satu backup r8 hasil jadwal alami sudah diperiksa pengembang.
6. Sampaikan masalah kenyamanan atau tampilan yang ingin dinilai. Pekerjaan A tidak melakukan redesign.

Untuk melihat snapshot web yang sama dengan paket r8, gunakan `http://127.0.0.1:5188/` selama preview lokal berjalan. Source workspace mempunyai dua perubahan CSS Kalkulator sesudah freeze; tampilan tersebut belum ada di paket r8. Jangan menyamakan hasil snapshot r8 dengan seluruh source yang terus berubah.

## Menyiapkan Android agar pengembang dapat melanjutkan

1. Gunakan HP khusus QA yang telah disetujui. Sambungkan ke komputer dengan kabel data dan buka kunci layar.
2. Pada Redmi/MIUI, buka **Setelan → Tentang telepon**. Ketuk **Versi MIUI**7kali. Pada beberapa versi, pilih **Keseluruhan spesifikasi** dahulu.
3. Kembali ke Setelan, lalu buka **Setelan tambahan → Opsi pengembang → Debugging USB**.
4. Aktifkan Debugging USB. Cabut-pasang kabel jika diperlukan dan pilih **Izinkan** pada permintaan debugging komputer.
5. Beri tahu pengembang ketika siap. Tidak perlu mengirim password, PIN atau kode apa pun di percakapan.

Pengembang akan memeriksa identitas perangkat, versi/signature APK terpasang, mengamankan data QA, kemudian memperbarui tanpa uninstall dan menjalankan pengujian. APK yang disiapkan adalah **QA0.1.9/code1015/r8**; paket code1014/r7 tetap tersedia sebagai artefak historis. Instalasi dan hasil perangkat belum diklaim berhasil.

## Pekerjaan yang tetap ditangani pengembang

-Pembaruan dan pengujian Android setelah ADB tersedia.
-Verifikasi penyimpanan, pembayaran, Pesanan, ATK/SmartInput, backup/restore serta UI Android pada paket code1015.
-Scheduler WorkManager alami dibuktikan terpisah dari Windows dan dari uji host.
-Dialog file/PDF/printer setelah alat otomatisasi OS dapat digunakan; cetak fisik hanya jika perangkatnya tersedia.
-Matriks scheduler lanjutan sesuai kemampuan lingkungan; hasil yang belum dibuktikan tetap NOT VERIFIED/BLOCKED.

Tahap selanjutnya belum otomatis dibuka. A diselesaikan dahulu sesuai cakupan yang tersedia; eksperimen AI D menunggu instruksi terpisah dan lisensi tetap ditunda.
