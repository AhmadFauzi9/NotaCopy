# Hasil uji Android dan perbaikan web — 28 Desember 2026

**Pembaruan keputusan restore:** pengguna selanjutnya menyetujui penggabungan yang mempertahankan versi sekarang. Bagian restore snapshot di laporan awal ini mencatat versi lama. Untuk versi perbaikan berikutnya, nota/draft baru harus tetap ada setelah restore; gunakan [aturan dan langkah uji terbaru](RESTORE_MEMPERTAHANKAN_DATA.md).

## Hasil yang dilaporkan pengguna

| Pengujian Android | Hasil | Keterangan |
| --- | --- | --- |
| Pembaruan APK mempertahankan nota dan pengaturan | BELUM DIUJI | Versi sebelumnya dihapus sebelum pemasangan. Instalasi baru tidak membuktikan pembaruan mempertahankan data. |
| Kalkulator QA-A4, 4 lembar: satu sisi Rp1.000 / dua sisi Rp1.400 | PASS | Sesuai laporan pengguna. |
| Keyboard Smart Input, kirim sekali ketuk, edit tanpa menggandakan item | PASS | Sesuai laporan pengguna. |
| Nama pelanggan wajib, diskon/DP dan PDF sesuai hitungan | PASS | Sesuai laporan pengguna. |
| Backup lokal dan restore | PASS | Restore berhasil mengembalikan snapshot. Nota/draft yang dibuat setelah backup tidak ada pada snapshot tersebut. |
| Tutup/buka, rotasi, dropdown, berbagi PDF, tanpa internet | PASS | Sesuai laporan pengguna. |

Hasil ini tidak menutup seluruh checklist Android atau pengujian Windows bersih T08. Temuan di bawah berasal dari pengujian pengguna dan tetap perlu diuji kembali pada APK setelah persetujuan web serta build berikutnya.

## Temuan dan perbaikan

| Temuan | Perubahan | Hasil pengujian saat ini |
| --- | --- | --- |
| Nota lunas diedit hingga total naik, tetapi tidak dapat langsung membayar selisih | Checkout edit menyediakan Lunasi, Sebagian, atau Nanti. Pembayaran sebelumnya dipertahankan; hanya pembayaran tambahan dicatat sebagai entri baru. | PASS web; Android BELUM DIUJI ulang |
| Jumlah 432 kembali menjadi 1 ketika halaman dikosongkan lalu diisi 2 | Pergantian lembar/halaman mempertahankan jumlah yang telah diketik. Input awal memakai 1 lembar dan 0 halaman. Konteks halaman/rangkap juga disimpan untuk edit nota final. | PASS unit dan web; Android BELUM DIUJI ulang |
| Beberapa halaman Android menempel ke tepi | Tambahkan padding pada halaman mandiri Daftar Layanan, Pengaturan Nota, dan Cadangan Data; rapikan margin pesan global. | PASS 20 kombinasi route/lebar browser dengan Android user-agent; WebView Android BELUM DIUJI ulang |
| Nota/draft setelah backup hilang saat restore | Ini sesuai restore snapshot, bukan penggabungan data. Konfirmasi diperjelas: batalkan dan backup data terbaru terlebih dahulu jika masih ingin menyimpannya. Cadangan pengaman mengikuti mekanisme restore yang sudah ada. | Teks diperiksa; restore native tidak dijalankan pada pekerjaan ini |
| `FC-F4 6120 satu sisi` meminta jumlah ulang setelah nama `Ljk mtsa v2` | Jumlah tanpa kata “lembar” dipakai sesuai sisi; angka dalam nama item tidak mengganti jumlah pesanan. | PASS unit dan web: 6.120 × Rp300 = Rp1.836.000; bukan klaim seluruh variasi bahasa Smart Input lulus |
| Riwayat satu nota menampilkan nota lain pelanggan yang sama | Dialog dari nota dibatasi ke ID nota tersebut. Rekap seluruh pelanggan tetap tersedia melalui Pembayaran & Piutang. | PASS unit dan web; Android BELUM DIUJI ulang |
| Duplikat gagal `UNIQUE constraint failed: transaction_items.id` | ID nota dan setiap item duplikat dibuat baru, pembayaran tidak disalin, referensi konteks editor disesuaikan. Nota sumber tidak diubah. | PASS unit, SQLite in-memory memakai migration asli, dan web; adapter native Android BELUM DIUJI ulang |
| Belum ada tarik untuk memperbarui | Tarik layar ke bawah dari posisi paling atas lalu lepaskan. Memuat ulang repository tanpa reload halaman; tidak mengambil gesture modal, kolom input atau chat yang memiliki scroll sendiri. Isian belum disimpan memblokir refresh. | PASS gesture sintetis browser dan guard isian; gesture jari pada Android BELUM DIUJI |

## Pemeriksaan teknis

- `pnpm.cmd run typecheck`, `pnpm.cmd run lint`, `pnpm.cmd test`, `pnpm.cmd run build`: lihat ringkasan terkini di PROGRESS.md dan TESTING.md.
- `node scripts/android-feedback-web-smoke.mjs`: 399, 768, 1440 px; edit/pembayaran tambahan, 432, riwayat satu nota, duplikat, Smart Input dan refresh.
- `node scripts/android-route-gutters.mjs`: 10 route × 399/768 px; gutter kiri/kanan minimal 12 px dan tidak ada overflow horizontal.
- Bukti lokal: `docs/testing/android-feedback-web/` (screenshot dan `route-gutters.json`, tidak dilacak Git).
- Pengujian browser memakai repository mock dalam konteks terisolasi. Tidak membuka database usaha asli, menjalankan restore pengguna, atau mengubah SQLite native.
- Tidak build/pasang EXE/APK pada pekerjaan ini. Installer sebelumnya belum berisi perbaikan ini.

## Cara uji ulang setelah versi baru tersedia

1. **Pembayaran tambahan:** buat nota Rp1.000 dan lunasi. Edit hingga total Rp1.500. Buka Bayar/Simpan, pilih Lunasi dan simpan. Total diterima harus Rp1.500, sisa Rp0; riwayat berisi pembayaran awal Rp1.000 dan tambahan Rp500. Ulangi dengan Sebagian Rp200 (sisa Rp300) dan Nanti (sisa Rp500), masing-masing pada nota uji terpisah.
2. **Input jumlah:** pada nota baru isi jumlah 432, lalu isi halaman 2. Hapus halaman 2 dan ketik kembali 2. Jumlah/rangkap harus tetap 432. Simpan, buka edit, dan pastikan konteks halaman/rangkap tetap sesuai.
3. **Riwayat:** buat dua nota pelanggan sama. Buka riwayat dari salah satu nota: hanya nomor nota itu yang tampil. Tutup dialog: tetap pada halaman asal. Rekap Pembayaran & Piutang tetap dapat menampilkan keduanya.
4. **Duplikat:** duplikat nota yang sudah dibayar dua kali. Keduanya harus tersimpan sebagai draft terpisah tanpa pembayaran; finalisasikan dengan nama pelanggan. Nota sumber dan totalnya tidak berubah, tidak muncul error ID.
5. **Smart Input:** gunakan layanan FC-F4 dengan tarif satu sisi Rp300. Kirim `FC-F4 6120 satu sisi`, jawab nama `Ljk mtsa v2`. Harus ditambahkan sekali, 6.120 lembar, Rp1.836.000, tanpa mengulang jumlah.
6. **Margin:** buka Daftar Layanan, Pengaturan Nota dan Cadangan Data. Isi tidak menempel tepi layar; coba portrait dan landscape.
7. **Refresh:** di Beranda paling atas tarik ke bawah dan lepaskan: indikator memuat lalu selesai, tanpa berpindah halaman. Coba saat nota/pengaturan belum disimpan: harus diminta menyimpan atau membatalkan terlebih dahulu; isian tetap ada. Geser percakapan dan buka dropdown: gesture tidak mengambil alih.
8. **Restore versi baru:** gunakan data QA. Backup nota A, edit A dan bayar kekurangannya, lalu buat nota B serta draft C. Pulihkan backup tadi: A tetap memakai versi/pembayaran terbaru; B dan C tetap ada. Ulangi pemulihan: tidak muncul nota atau pembayaran ganda. Lihat panduan terbaru di atas; jangan menguji dengan data usaha yang belum dicadangkan.

## Peringatan file pemasangan

Screenshot Play Protect menyebut aplikasi belum pernah dilihat dan menyarankan pemindaian; itu belum merupakan hasil deteksi malware. Peringatan WhatsApp juga merupakan peringatan membuka file. Ini berbeda dari hasil pemindaian yang secara khusus menyatakan aplikasi berbahaya. Jangan menyimpulkan APK bebas malware hanya dari screenshot ini, dan tidak perlu mematikan proteksi. Rujukan: [Google Play Protect](https://support.google.com/googleplay/answer/2812853?hl=en).
