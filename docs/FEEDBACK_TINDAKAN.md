# Feedback tindakan dan nama backup

Pembaruan 28 Desember 2026. Ditinjau melalui web dahulu; belum masuk installer EXE/APK baru.

- **Berhasil** (hijau): tindakan selesai, seperti nota/draft/pembayaran/pengaturan tersimpan atau cadangan lolos pemeriksaan. Pesan nota tetap terlihat setelah pindah ke Daftar Transaksi.
- **Belum berhasil** (merah): tindakan gagal. Pesan tidak hilang otomatis, dapat ditutup dengan tombol silang. Tidak ada pesan berhasil untuk operasi yang gagal.
- **Perhatian** (kuning): ada hasil yang perlu diperhatikan, misalnya backup sudah tersimpan tetapi daftar riwayat belum dapat diperbarui.
- **Informasi** (biru): pembatalan, unduhan diserahkan ke browser, atau permintaan cetak/berbagi. Pesan ini tidak menyatakan printer sudah mencetak atau PDF sudah dikirim ke penerima.
- **Sedang diproses**: tunggu hasil sebelum menekan tindakan lain. Untuk backup, pesan diganti dengan hasil akhir.

Notifikasi memuat paling banyak tiga pesan, dapat ditutup, dan tidak menghalangi tombol aplikasi di bawah teksnya. Pesan berhasil hilang setelah sekitar 5,5 detik, informasi setelah 7 detik; fokus/hover tombol tutup menghentikan hitungan waktu agar dapat dibaca. Validasi kolom tetap ditampilkan di dekat isian; aturan jumlah, tarif, pembayaran dan restore tidak diubah.

Nama backup baru memuat tanggal dan waktu lokal perangkat, zona waktu, serta ID jika dibuat engine. Contoh: `NotaCopy-QA-2026-12-28_21-45-30+0700-abc123.notacopy`. `+0700` berarti zona waktu UTC+7. Backup lokal `.sqlite` dan snapshot browser `.json` juga memuat tanggal/jam. ID unik menjaga agar dua backup tidak saling menimpa. Nama dan format backup lama tidak diubah; tetap dapat diperiksa/dipulihkan.

## Uji web singkat

1. Buka `http://localhost:5173`, buat nota QA dengan nama pelanggan, simpan. Setelah Daftar Transaksi terbuka, pesan **Nota berhasil disimpan** harus terlihat.
2. Simpan draft atau ubah nota/pembayaran. Pesan harus sesuai tindakan; jumlah dan riwayat pembayaran tetap benar.
3. Buka `http://localhost:5173/backup?drivePreview=android`, hubungkan akun contoh, lalu **Backup Sekarang**. Pesan berhasil muncul dan riwayat contoh memiliki nama bertanggal/jam. Pratinjau ini tidak menghubungi Google atau membaca database HP.
4. Tekan **Unduh & periksa**, lalu **Pulihkan backup ini → Batal**. Pesan menyatakan dibatalkan, bukan berhasil dipulihkan. Coba konfirmasi restore contoh: pesan menjelaskan bahwa data aplikasi tidak diubah.
5. Periksa pada lebar ponsel dan desktop. Pesan panjang harus membungkus, tombol silang berfungsi dan tombol aplikasi tetap dapat ditekan.

Nama file native/feedback setelah reload restore nyata memerlukan build berikutnya dan pengujian perangkat. Jangan menganggap pratinjau sebagai backup Google nyata.
