# Tombol Kembali di kanan judul seluruh menu

Tanggal: 1 Januari 2027. Pemilik menyetujui posisi pada judul utama Pengaturan lalu meminta pola yang sama pada seluruh menu.

Komponen bersama `PageBackButton` memakai ikon panah, permukaan neutral existing dan aria-label/title Kembali. Riwayat React Router di dalam aplikasi digunakan bila tersedia. Jika halaman dibuka langsung, menu utama kembali ke Beranda, halaman pengaturan mandiri kembali ke Pengaturan. Beranda tanpa riwayat menampilkan tombol nonaktif agar tidak mengulang navigasi ke halaman yang sama atau keluar ke situs lain.

Pengaturan kategori tetap memakai callback khusus untuk kembali ke daftar kategori atau Kalkulator, termasuk guard perubahan belum disimpan. Edit Nota tetap memakai akses Kembali ke Transaksi existing sehingga tidak memiliki tombol ganda. Subhalaman embedded tidak mendapat tombol duplikat. Status draft, penyimpanan dan transaksi tidak diubah.

## Cakupan UI

- Beranda, Kalkulator (termasuk kondisi katalog belum siap), Buat Nota, Transaksi, Piutang, Pesanan, Laporan.
- Pengaturan utama; kategori terpilih tetap memakai tombol yang telah disetujui.
- Daftar layanan mandiri, Profil usaha mandiri, Desain nota mandiri, Lisensi mandiri.
- Cadangan mandiri diberi header UI dengan tombol kembali, tanpa mengubah isi/engine BackupPage.
- Header fallback yang sudah memiliki kembali tetap dipertahankan.

Warna, ikon dan area sentuh existing digunakan kembali. Pada ponsel, aksi header tambahan seperti Buat Nota/Ekspor tetap tersedia pada baris berikutnya supaya judul dan Kembali tidak bertumpuk. Desktop mempertahankan aksi tersebut sebaris bila ruang cukup.

## File

`src/components/ui/page-back-button.tsx`, `src/styles/back-navigation.css`, header pada halaman di atas, serta wrapper UI route cadangan di `src/App.tsx`. `LicensePage` menerima penanda embedded agar tombol hanya ada pada halaman mandiri; tidak ada implementasi/perubahan lisensi. Script aktif: `scripts/all-menu-back-smoke.mjs`.

## Pengujian dan batas

Typecheck, lint, 584 Vitest/70 file dan frontend build lulus; warning chunk existing tetap ada. Browser Edge terisolasi memeriksa 14 variasi route × 4 lebar (320/399/768/1440) × 2 tema: tombol ikon saja dengan label aksesibel, satu tombol pada judul, posisi kanan, tidak ada overflow halaman dan navigasi kembali. Juga diuji navigasi melalui link aplikasi Beranda → Kalkulator → Kembali. Bukti: `src-tauri/target/all-menu-back-2027-01-01/`.

Ini bukti browser, bukan perangkat Android/Windows terpasang. Tidak build EXE/APK, install/reset, perubahan domain/schema/scheduler atau push. Alur konfirmasi draft existing tidak diganti; pengujian menu menggunakan data demo terisolasi tanpa menyimpan transaksi usaha.

Tinjau http://localhost:5173/. Buka menu, tekan panah kanan judul; coba juga membuka URL menu langsung untuk memeriksa tujuan fallback.

Posisi B/UI menunggu tinjauan. Rekomendasi berikutnya A QA native sesuai izin, sisa C Smart Input, D/E AI, F/G VN/model, H stabilisasi, I lisensi ditunda, J beta, K peluncuran, L pemeliharaan. Tidak mengaktifkan milestone berikut otomatis.

Penyempurnaan atas permintaan pemilik: ukuran tampak tombol menjadi36x36px dan ikon16px. Area sentuhmobile tetap48x48px lewat pseudo-element. Bukti ukuran dan hit-test ada di src-tauri/target/back-size-2027-01-01/.
# Pembaruan warna tombol kembali — 1 Januari 2027

Pengecualian terbaru atas permintaan pemilik: tombol kembali di Beranda dihapus; tombol Buat Nota diposisikan di kanan judul Dashboard. Tombol kembali halaman lainnya tetap. Bukti responsif dua tema ada di `src-tauri/target/dashboard-heading-2027-01-01/`.

Atas permintaan pemilik, tombol bersama `.header-back-icon` memakai permukaan biru sekunder existing: `--nc-accent-hover`, ikon `--nc-accent-ink`, border `--nc-accent-border`. Hover memakai accent-border, pressed memakai action/on-action. Berlaku konsisten pada tombol kembali halaman/dialog yang memakai kelas bersama, tanpa mengganti warna tombol aksi lain. Ukuran 36 × 36 px, posisi dan navigasi tidak berubah.

Typecheck, lint, 601 Vitest/72 file dan frontend build dijalankan ulang dan lulus. Pengujian browser empat lebar × dua tema mengukur warna efektif, ukuran, kontras ikon minimal 3:1, perubahan hover dan navigasi kembali. Bukti `src-tauri/target/back-color-2027-01-01/`. Belum diuji sebagai paket native; tidak build EXE/APK/push. Posisi B/UI menunggu tinjauan, berikutnya QA native setelah persetujuan.
