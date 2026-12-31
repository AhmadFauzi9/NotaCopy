# Tinjauan web Pesanan — QA 0.1.9

Gunakan browser/demo, bukan transaksi usaha nyata. Belum membuat paket baru. Uji otomatis yang sudah lulus tidak menjadi kewajiban Anda untuk diulang semuanya.

1. Buka http://localhost:5174/pesanan. Judul **Pesanan**, lima tab **Semua/Proses/Selesai/Diambil/Batal**, awal **Proses**. Pencarian langsung terlihat tanpa pembuka/filter tambahan.
2. Periksa galeri http://localhost:5174/artifacts/orders-simplification/review.html. Bandingkan header/sidebar/bilah bawah, font, warna, border/radius dan letak informasi kartu dengan baseline. Perbedaan dibatasi tab/judul/pencarian/tindakan yang disetujui.
3. Cari nama atau nomor nota. Ganti tab; pencarian tetap. Hapus pencarian untuk melihat seluruh antrean di tab tersebut. Proses mencakup Menunggu lama dan Dalam proses; pemetaan ini tidak membuat riwayat palsu.
4. Pada nota uji belum selesai, buka **titik tiga → Tandai selesai**. Nota berpindah ke Selesai. Di tab Selesai, **titik tiga → Tandai diambil** memindahkannya ke Diambil. Pembayaran dan total tidak berubah.
5. Menu lainnya → **Ubah status manual** untuk koreksi, misalnya kembali ke Dalam proses. Batal/tutup dialog tidak mengubah transaksi. Selesai/Diambil/Batal tidak mempunyai tombol kemajuan yang tidak relevan.
6. **Bayar** berikon dompet biru pada kartu muncul hanya jika memenuhi syarat, termasuk nota Diambil yang masih berutang. Dialog sama dengan halaman lain dan menyediakan sebagian/pelunasan. Setelah lunas, slot ini menampilkan **Lunas** hijau yang disabled, bukan tombol pembayaran; badge Bayar:Lunas pada kartu dihapus. Pembayaran tidak memajukan pengerjaan. Jangan mencatat pembayaran uji pada data usaha nyata.
7. Pada kartu HP/tablet, tekan area kartu untuk membuka Detail Nota; tombol Detail disembunyikan. Fokus kartu lalu Enter/Spasi juga membuka detail. Bayar dan titik tiga berada sejajar di kanan atas panel ringkasan. Tabel desktop tetap memiliki tombol Detail.
8. Sematkan/lepas sematan melalui **titik tiga → Sematkan pesanan / Lepas sematan**, tanpa tombol pin terpisah. Dalam Proses, pin di atas; tenggat paling awal berikutnya, kemudian tanpa tenggat berdasarkan antrean tertua. Informasi Tanpa tenggat/Terlambat/pengingat tetap ada.
9. **Batalkan nota** hanya muncul saat boleh. Ini membatalkan transaksi dengan konsekuensi existing, bukan sekadar menghentikan pengerjaan. Wajib alasan, pembayaran aktif menolaknya. Pemisahan pembatalan pengerjaan belum dibuat dan resmi ditunda.
10. Buka Piutang untuk memastikan tampilan/perilaku yang sudah final tetap. Tidak ada kontrol Piutang yang ditambah/dihapus pada pekerjaan ini.

## Apa yang sudah diuji pengembang

486Vitest, typecheck/lint, Rust74PASS/1ignored,13kasus alur/navigasi browser,4checkout nota baru,8kombinasi visual dan52regresi modal. Data beberapa status/DP/lunas/legacy/deadline/pin diuji pada repository mock yang menjalankan policy, bukan database pengguna. Lihat [laporan lengkap](PENYEDERHANAAN_PESANAN_QA_0_1_9.md) untuk batas dan percobaan awal yang gagal.

## Setelah tinjauan disetujui

Build/install EXE/APK tetap menunggu persetujuan terpisah. QA perangkat perlu memeriksa persistensi setelah tutup-buka, pembaruan tanpa hilang data, input OS, serta skenario integrasi native yang tersisa. Jangan mengulang logika yang sudah PASS pada lingkungan sama hanya untuk mengisi checklist. Jangan menandai hasil browser/host sebagai PASS perangkat. Pertahankan S01–S08 pada panduan QA existing.
