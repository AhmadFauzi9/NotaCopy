# Login Google akun non-penguji — hasil aktual

Tanggal31Desember2026. Android0.1.9/code1013,HPQA M2003J15SC.

1. Penolakan Google403access_denied direproduksi saat akun B belum menjadi testuser. Halaman Google menjelaskan aplikasi masih Testing. Source menggunakan drive.file. Kegagalan kandidat tidak mengganti akun A;data lokal tetap aman.
2. Pemilik menyetujui External/Inproduction dan masuk sendiri ke Google Cloud proyek notacopy. Tidak meminta password/OTP/token melalui chat.
3. Dengan persetujuan terpisah,publikasi homepage/privasi menggunakan repo publik AhmadFauzi9/notacopy-info dan email dukungan existing. Kedua URL HTTP200. Repo hanya website dan verifikasi,tidak memuat source aplikasi.
4. Nama NotaCopy dipertahankan;URL homepage/privasi/authorizeddomain disimpan. Audience diubah resmi menjadi External/Inproduction. DataAccess dideklarasikan hanya https://www.googleapis.com/auth/drive.file,tergolong non-sensitive;tidak ada sensitive/restrictedscopes.
5. Pengguna mengonfirmasi akun non-penguji berhasil masuk. Pemeriksaan native code1013 connectedtrue,binding berbeda dari A,riwayat akun B0file,dan file backup uji A tidak muncul. Jadwal tetap nonaktif. **PASS_PERANGKAT_ANDROID untuk login/pergantian akun yang diuji.** Tidak menambahkan B ke Testusers.
6. Branding Google masih memerlukan verifikasi kepemilikan homepage. SearchConsole sudah memverifikasi URLprefix melalui berkas HTML resmi yang dipublikasikan pada repo website. Google meminta menunggu24jam sebelum retry Branding. Tidak mengklaim Branding sudah disetujui Google.

Homepage:https://ahmadfauzi9.github.io/notacopy-info/

Privasi:https://ahmadfauzi9.github.io/notacopy-info/privacy.html

Bukti di src-tauri/target/qa019-independent:cloud-audience-published.txt,cloud-scopes-published.txt,cloud-branding-issues.txt,google-site-ownership.txt,google-site-ownership-verified.png,android-account-switch.json,android-public-google-login-verified.json.

Percobaan otomatis sebelum konfirmasi pengguna berakhir pembatalan/timeout. Log tersebut tetap disimpan sebagai riwayat,dan tidak dipalsukan menjadi sukses. Bukti sukses terpisah berasal dari konfirmasi pengguna serta status native sesudahnya. Upload akunB,pencabutan izin,reauth dan pembandingan seluruh riwayat lintas akun belum diuji. Tidak ada token atau alamat akun privat di laporan ini.
