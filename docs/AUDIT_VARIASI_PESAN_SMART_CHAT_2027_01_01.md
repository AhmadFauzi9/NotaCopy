# Audit variasi pesan Smart Chat

Tanggal: 1 Januari 2027. Source QA0.1.9 existing; tidak mengubah parser, UI, data usaha atau aturan bisnis. Pemeriksaan host dengan salinan objek fixture katalog `src/repositories/mock/data.ts`, bukan tes perangkat atau seluruh katalog pengguna.

## Hasil yang benar-benar diperiksa

- Diulang97tes existing pada parser.test.ts, conversation.test.ts dan followUp.test.ts: PASS_AUTO, 3file, exit0. Cakupan mencakup sinonim, normalisasi angka, multi-item, sisi/halaman/rangkap, harga aktual engine, kurang lengkap, ambigu, typo nama layanan, referensi item dan angka meragukan.
- Dicatat20pesan terpisah melalui parser, nextFollowUp, adapter dan engine tanpa repository. Ini observasi diagnostik, bukan20assertion lulus atau sertifikasi semua pesan aman.
- Diuji3konteks untuk pesan persis `a4 50 lembar`: nota kosong, satu item sebelumnya dan beberapa item. Assertion klarifikasi/konfirmasi/pilihan konteks lulus dalam satu tes tambahan terisolasi. Runner diagnostik total2tes: satu pencatat20pesan dan satu tes konteks; jangan menambahkan keduanya ke hitungan501tes produk.
- Bukti lokal: `target/smart-chat-message-audit-2027-01-01/`: existing-tests.log, probes.json, context.json, probes.test.ts, vitest.config.ts, probe-run.log. Config terpisah diperlukan karena konfigurasi produk hanya memasukkan tes `src/**/*.test.{ts,tsx}`.

## Contoh hasil

| Pesan / konteks | Hasil aktual |
|---|---|
| `a4 50 lembar`, nota kosong | Klarifikasi layanan belum dikenali; tidak mengasumsikan fotokopi atau print |
| `a4 50 lembar`, satu item sebelumnya | Mengikuti layanan/sisi item sebelumnya sebagai usulan dengan peringatan pemeriksaan; adapter menolak sebelum konfirmasi |
| `a4 50 lembar`, beberapa item tanpa fokus | Meminta pengguna memilih item acuan |
| `a4`, `50 lembar`, `asdfgh` | Klarifikasi layanan |
| `fotocpy a4 50 lembar` | Typo ini belum dikenali oleh fixture; klarifikasi, bukan diperbaiki otomatis |
| `fotokopi a4 50 lembar` | Jumlah50 dikenali; pertanyaan satu sisi/dua sisi; belum bisa menjadi item lengkap |
| `fc a4 50 lembar satu sisi` / `dua sisi` | Item valid; engine fixture menghitungRp15.000 / Rp25.000. Tarif fixture, bukan janji harga pengguna |
| `print a4 50 lembar` | Meminta pilihan print hitam-putih atau warna; tidak memilih diam-diam |
| `print warna a4 50 lembar satu sisi` | Item valid sesuai katalog fixture |
| `fc a4 1O lembar satu sisi` | Parser menangkap1, tetapi sisa karakter memunculkan issue/review dan adapter memblokir item sebelum konfirmasi; bukan otomatis10 |
| `fc a4 -5 lembar satu sisi` | Parser menangkap5, tetapi tanda tersisa memunculkan issue/review dan blokir sebelum konfirmasi; bukan penolakan khusus angka negatif |
| Nol atau angka di luar safe integer | Belum dapat dikonversi; pertanyaan jumlah/validasi |
| `1,5 lembar` / `satu dua lembar` | Klarifikasi angka pecahan/urutan angka tidak jelas |
| Layanan dicampur `dan bayar 1000` | Meminta pemisahan instruksi agar bagian tidak terlewat |
| `DP 20rb` | Usulan nominal20000, tanpa menebak metode pembayaran |
| `bayar dua puluh ribu transfer` | Usulan20000/Transfer; tidak menulis pembayaran ke database pada probe |
| `fc a4 7 halaman 3 rangkap bolak balik` | Engine fixture mengolah halaman ganjil/rangkap; totalRp5.400 |

## Batas keamanan dan kekurangan

Smart Chat existing menggunakan aturan, bukan AI yang memahami semua bahasa. Tes PASS membuktikan kontrak yang tercakup, bukan semua kemungkinan typo/pesan salah menghasilkan maksud yang benar. Klarifikasi adalah hasil aman ketika maksud tidak dapat diketahui; bukan kegagalan yang harus diganti tebakan.

Ada celah kenyamanan/risiko salah konfirmasi: `1O` dan `-5` diblokir sebagai issue generik, tetapi proposal telah berisi1 atau5. Cabang review pada followUp menghapus issue setelah jawaban `Isian sudah benar`; bila pengguna menyetujuinya tanpa membaca, nilai hasil ekstraksi dapat dipakai. Karena itu belum boleh menjamin semua angka salah ditolak secara khusus. Perlu regresi lanjutan untuk variasi huruf mirip angka, minus, separator, perintah berulang, konflik informasi dan koreksi lintas giliran, beserta UI konfirmasi nyata.

Typo `fotocpy` juga belum diperbaiki pada fixture ini. Kemampuan fuzzy nama master yang lulus tes lain tidak berarti seluruh typo alias dikenali. Katalog aktual pengguna dapat menghasilkan kandidat berbeda; perlu corpus pada katalog representatif, termasuk nama/kode mirip dan layanan nonaktif.

Belum diuji ulang UI/browser/native pada siklus ini, tidak membuat nota/pembayaran atau mengubah data, tidak ada benchmarkAI/STT, buildEXE/APK atau push. Tidak memperbaiki source otomatis berdasarkan pertanyaan audit ini. Temuan menjadi masukan TahapC Smart Input, dengan prioritas validasi angka/konfirmasi sebelum klaim tahan berbagai pesan salah.
