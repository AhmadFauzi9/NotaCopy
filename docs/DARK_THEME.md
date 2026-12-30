> **Keputusan warna terbaru (30 Desember 2026):** atas permintaan pemilik produk, pewarnaan ulang V3 dibatalkan. Warna kembali mengikuti tema Antigravity sebelum V3. Pilihan tindakan, ikon, layout, target sentuh dan dialog pembayaran bersama tetap dipertahankan. Ketentuan palet `--act-*`, larangan transparan global dan hasil audit palet V3 di bawah merupakan riwayat, bukan syarat warna aktif. Lihat [pengembalian warna](PENGEMBALIAN_WARNA_QA_0_1_9.md).

> **Kontrak kontrol V3 QA0.1.9:** warna tombol kini menggunakan token --act-* pada src/styles/actions.css dengan intent/emphasis di Button bersama. Layer nc-actions dideklarasikan lebih dahulu untuk memusatkan prioritas !important legacy. Kartu/kanvas tetap --nc-* dan renderer cetak dikecualikan. Jangan menambah override warna tombol per halaman. Lihat [spesifikasi V3](ACTION_SYSTEM_V3_QA_0_1_9.md).

# Warna tema NotaCopy

## Struktur bersama

Aplikasi memakai **Tailwind CSS 4** melalui plugin Vite, beserta CSS komponen existing. Sebelumnya banyak warna CSS tetap dan aturan dark yang bertumpuk. Tema sekarang mempunyai satu sumber palet di `src/styles/theme/tokens.css`.

`src/styles/theme.css` menjadi titik masuk modul:

| Modul | Tanggung jawab |
| --- | --- |
| tokens | Palet terang/gelap dan peran warna semantik |
| base | Kanvas, hierarki teks dan border dasar |
| surfaces | Kartu, tabel, panel, chat dan ringkasan |
| controls | Input, pilihan, tombol, hover dan nonaktif |
| focus | Fokus form gelap, satu halo, fokus keyboard dan validasi |
| overlays | Dialog, dropdown, menu tindakan dan lapisan belakang |
| utilities | Jembatan kelas Tailwind lama ke peran tema |
| feedback | Wadah feedback dan interaksi terkait |
| status | Sukses, informasi, peringatan, kesalahan dan validasi |
| paper | Isolasi warna nota cetak/PDF |
| toggle | Kontrol pergantian tema existing |

`theme/tailwind.css` dipanggil dari `src/index.css`. `@theme inline` menghubungkan kelas seperti `bg-primary`, `bg-surface`, `text-foreground`, `border-border`, dan `bg-success-subtle` ke token yang sama. Variant `dark:` mengikuti atribut `data-theme` existing. Komponen Button bersama menggunakan kelas semantik ini.

## Cara memperbaiki warna berikutnya

- Ubah `--nc-action` untuk warna aksi utama; link dan aksen gelap diturunkan dari peran tersebut.
- Ubah `--nc-surface`, `--nc-surface-muted`, dan `--nc-input` untuk kartu, panel sekunder, dan kolom.
- Ubah `--nc-text`, `--nc-text-strong`, dan `--nc-text-muted` untuk hierarki teks.
- Ubah pasangan `--nc-success-*`, `--nc-warning-*`, `--nc-danger-*` untuk seluruh status yang sesuai, termasuk badge dan feedback.
- Gunakan kelas semantik pada komponen baru. Hindari menambahkan kode warna baru per halaman atau override dark lokal.
- Bila komponen lama belum mengikuti tema, hubungkan selector ke **peran** dalam modul terkait. Aturan kompatibilitas existing tetap diperlukan selama kelas warna lama belum dimigrasikan seluruhnya.

Warna kertas nota sengaja tetap mengikuti desain cetak, terpisah dari latar aplikasi. Jangan menggelapkan atau membalik warna logo/nota.

## Verifikasi web 29 Desember 2026

- PASS: typecheck, lint, 377 Vitest pada 52 file, build frontend. Peringatan ukuran chunk Vite existing masih ada.
- PASS: 16 halaman/menu pada lebar 399 dan 1440 piksel diperiksa untuk kontras teks yang dirender dan overflow horizontal. Pemeriksaan otomatis memakai batas 4,5:1 untuk teks biasa dan 3:1 untuk teks besar; mengecualikan elemen nonaktif, SVG/grafik dan nota cetak. Ini pemeriksaan terarah, bukan sertifikasi aksesibilitas seluruh aplikasi.
- PASS: dropdown normal/terpilih/hover, modal pilihan ponsel, tombol, fokus input, border invalid dan empat jenis feedback pada 320/399/768/1440 piksel.
- PASS: perubahan token aksi, input dan sukses diterapkan ke komponen bersama tanpa mengubah CSS halaman.
- PASS: fingerprint warna/font/ukuran nota detail identik antara terang dan gelap pada empat ukuran layar.
- PASS: regresi penyimpanan tema, keyboard, reload, kegagalan penyimpanan dan alur pemilihan layanan existing pada empat ukuran layar.
- PASS: 16 keadaan alur pada 399/1440 piksel: checkout, DP, Diskon, Catatan, Tenggat, Lunas/Uang Pas hover, pratinjau Drive Android dan scheduler terisolasi. Tidak ada temuan kontras teks, panel terang yang tersisa, atau overflow pada keadaan yang diuji. Pratinjau Drive memakai adapter contoh, tanpa akun Google nyata.
- PASS: 32 perbandingan mode terang pada struktur halaman yang sama menggunakan CSS tema sebelum/sesudah; tidak ada perubahan ukuran, font, warna atau border yang diperiksa.

Baseline historis `before` tidak ditimpa. Perbandingan baseline historis terakhir menemukan perbedaan struktur pada **Desain nota**, berupa pembungkus kontrol penomoran yang berubah di luar pekerjaan warna ini. Karena itu pemeriksaan `paired-light.mjs` membandingkan kedua CSS pada DOM source terkini yang sama. Baseline awal dan hasil perbandingan tetap disimpan sebagai bukti, bukan dihapus untuk meluluskan tes.

Bukti tersedia di `artifacts/dark-theme/`. Skrip ada di `scripts/theme-qa/`: `architecture.mjs`, `audit.mjs`, `interactive.mjs`, `capture.mjs`, `compare-light.mjs`, dan `paired-light.mjs`. Pemeriksaan paired memakai checkpoint lokal `src-tauri/target/dark-theme-before-2026-12-29/`; pemeriksaan lainnya memakai aplikasi development di `http://localhost:5173`.

NOT VERIFIED: tampilan langsung runtime Android/Windows terpasang dan seluruh kombinasi data pengguna. Tidak membuat EXE/APK atau mengakses database/akun Google pengguna untuk pekerjaan tema ini.
# Penyelarasan Smart Input

`src/styles/theme/smart-input.css` menghubungkan pertanyaan lanjutan, form dinamis, chip informasi, radio, tautan tindakan dan total ke token pusat. Hanya selector tema gelap; tanpa aturan geometri atau perubahan alur. Bukti20 pemeriksaan browser terang/gelap,399/1440 px: `artifacts/smart-input-dark/results.json`. Mode terang dan layout dibandingkan pada DOM sama; runtime native belum diverifikasi.
