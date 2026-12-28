# Hasil penerimaan pengguna — Windows baru dan pratinjau Android Drive

Dicatat 28 Desember 2026 dari laporan pengguna. Pengujian Windows menggunakan installer yang telah dibagikan sebelumnya, belum berisi perbaikan restore merge dan regresi Android terakhir. Tidak menebak versi Windows/hasil printer atau menyalin PASS ke seluruh checklist.

## Windows baru

| Nomor laporan | Pengujian | Hasil | Batas hasil |
| --- | --- | --- | --- |
| 1 | Instal dan buka dari Start Menu tanpa XAMPP/Vite/terminal | PASS | Bukti penerimaan instalasi Windows bersih/T08 untuk installer QA yang diuji |
| 2 | Impor OAuth Desktop dan hubungkan Gmail | PASS | Akun nyata pada Windows baru |
| 3 | Buat transaksi QA, backup, periksa file Drive | PASS | Tidak otomatis membuktikan seluruh pengujian folder/perangkat lintas akun |
| 4 | Unduh backup dan batalkan konfirmasi restore | PASS | Pembatalan mempertahankan data |
| 5 | Restore backup lama setelah membuat nota baru | PASS untuk mekanisme restore lama; aturan baru BELUM DIUJI pada installer | Pengguna melaporkan nota setelah backup hilang. Ini perilaku installer snapshot lama, bukan hasil uji source merge terbaru. Keberadaan/isi file safety belum dikonfirmasi terpisah |
| 6 | Restart aplikasi dan komputer, periksa data/koneksi Google | PASS | Tidak membuktikan token kedaluwarsa alami >1 jam |
| 7 | Internet diputus, coba backup, sambungkan lalu ulangi | PASS | Tidak otomatis membuktikan power-loss atau pemutusan di tengah transfer |
| 8 | Putus/hubung akun, PDF dan printer | BELUM DIUJI | Pengguna meminta penjelasan; jangan dicatat PASS atau GAGAL |

## Pratinjau web Android Drive

Kelima langkah dilaporkan PASS: hubungkan akun contoh; backup dan riwayat contoh; unduh dan tombol restore; restore batal/setuju dengan penjelasan mempertahankan versi sekarang; putus/hubung kembali dengan riwayat tetap. Ini persetujuan alur pratinjau web dan data contoh, **bukan login/upload/download Google nyata pada Android**. Tidak menjadi instruksi otomatis untuk build atau memasang APK.

## Koreksi konfigurasi Android

Pengguna menyatakan client Android yang dibuat memakai package `id.notacopy.app`. APK QA existing memakai `id.notacopy.app.goal04qa` melalui `applicationIdSuffix`, dan adapter Google QA juga menolak package selain QA tersebut.

Client yang dilaporkan sebelumnya (`217919245890-ir15bhmgarnb20por7cko46fjt852lol.apps.googleusercontent.com`) belum dianggap cocok untuk APK QA. Buat client Android QA pada proyek Google yang sama, dengan:

- Package: `id.notacopy.app.goal04qa`.
- SHA-1: `D2:2F:29:F0:40:B5:72:EC:AD:95:51:83:36:5E:81:A6:F1:25:31:8A`.

Client `id.notacopy.app` dapat dibiarkan sebagai konfigurasi terpisah; tidak perlu mengganti package APK, uninstall, mengganti tanda tangan, atau menghapus client browser/desktop yang sudah bekerja. SHA-1 produksi kelak harus mengikuti sertifikat produksi yang benar. Login Android nyata menunggu konfigurasi cocok dan APK terbaru. [Persyaratan package/SHA-1 Google](https://developer.android.com/identity/authorization).

## Penjelasan langkah 8, dipisahkan agar jelas

### 8A — Putuskan dan hubungkan kembali akun

1. Buka NotaCopy Drive QA di Windows → Pengaturan → Cadangan Data. Pastikan tidak ada proses upload/download berjalan.
2. Tekan **Putuskan Akun**. Status harus menjadi belum terhubung dan tombol **Hubungkan Akun Google** muncul. Nota lokal tetap ada.
3. Tutup aplikasi sepenuhnya dan buka lagi. Status tetap belum terhubung.
4. Tekan **Hubungkan Akun Google**, lalu pilih Gmail yang sama dan selesaikan izin Google.
5. Tekan **Muat riwayat**. File backup lama harus tetap tampil; periksa folder perangkat yang sama di Drive. Putuskan akun tidak seharusnya menghapus file backup.

**PASS:** dapat putus/hubung kembali, nota lokal tetap dan backup lama tetap dapat diakses. Tidak perlu menghapus akun Gmail dari Windows, menghapus aplikasi, atau mencabut izin melalui halaman akun Google untuk tes ini. Batalkan login dapat dicatat sebagai pengujian tambahan terpisah.

### 8B — Simpan dan buka PDF

1. Di Transaksi, pilih satu nota QA yang totalnya sudah diketahui.
2. Buka **Lihat detail → Simpan PDF**, pilih folder/nama baru, lalu simpan.
3. Buka file itu melalui File Explorer menggunakan Edge atau pembaca PDF.
4. Cocokkan nomor nota, nama pelanggan, item/jumlah/tarif, diskon, total, pembayaran dan sisa dengan detail nota.

**PASS:** file ada, dapat dibuka, isinya terbaca dan nilainya sama. Menyimpan PDF tidak boleh membuat nota/pembayaran baru.

### 8C — Cetak, bila printer tersedia

1. Pada nota QA yang sama tekan **Cetak ulang nota**.
2. Pilih printer yang memang terpasang, sesuaikan kertas dan cetak satu salinan.
3. Periksa hasil kertas: teks tidak terpotong dan hitungan sesuai.

Jika tidak punya printer, pilih **Microsoft Print to PDF** jika tersedia, simpan dan buka hasilnya. Catat **print-to-PDF PASS**, tetapi **printer fisik BELUM DIUJI**. Jika tidak ada keduanya, uji membuka dialog lalu Batal; catat hanya dialog/batal, bukan cetak fisik. Tidak perlu membeli atau memasang printer baru untuk tes ini.

Format balasan: `8A PASS`, `8B GAGAL — ...`, `8C BELUM DIUJI — tidak ada printer`.
