# Layout input manual nota

Tanggal: 1 Januari 2027. Penyempurnaan Tahap B/UI sesuai sketsa pemilik, termasuk instruksi lanjutan agar pencarian tetap tersedia.

## Alur dan susunan

1. **Cari layanan** tetap tersedia, memakai pencarian nama/kode existing dan menyaring kedua kelompok.
2. Dua dropdown berdampingan: **Layanan Fotokopi** (termasuk print/jilid layanan existing) dan **ATK/Jasa**. Memilih satu layanan menambahkan satu item lalu pilihan kembali ke placeholder, sehingga layanan yang sama dapat ditambahkan lagi.
3. Setiap item menampilkan **#nomor Nama item**, form nama, serta panah lipat dan X hapus di kanan. Form item manual terbuka secara default; setiap item dapat dilipat sendiri.
4. Fotokopi/print: baris **Kertas | Lembar**, lalu **Sisi 1/2 | Halaman**. Pilihan Kertas memakai layanan beserta ukuran terkunci existing agar tidak menciptakan tarif kertas yang belum diatur. Setelah halaman diisi, label jumlah menjadi **Rangkap** mengikuti arti perhitungan existing.
5. Barang/jasa satuan menampilkan **Jumlah (satuan)**, tanpa kertas, sisi atau halaman.
6. **Ubah Harga**, **Diskon item** dan **Rincian** tetap tersedia di setiap editor, menggunakan perhitungan dan kontrol existing. **Custom / ATK**, Simpan Draft, Bayar/Simpan, checkout, preview dan Smart Input tetap tersedia.

Tidak mengubah rumus: contoh 3 halaman bolak-balik × 10 rangkap menghasilkan 10 lembar satu sisi dan 10 lembar dua sisi. Halaman ganjil tetap dihitung satu sisi. Harga manual, diskon, harga grosir, snapshot nota dan pembayaran memakai jalur existing. Nama item fotokopi tetap opsional; nama barang/jasa menggunakan snapshot item seperti sebelumnya.

## Batas desain dan file

CSS baru dibatasi ke input manual di `src/features/invoice/manual-invoice.css`. Palet, ikon panah/X 36 px, tinggi input 32 px, header/navigasi/dialog tetap memakai pola existing. `SidednessChoice` mendapat opsi compact yang hanya digunakan di input manual; tampilan default di halaman lain tidak diubah.

File produk: `InvoiceBuilder.tsx`, `ManualInvoiceFields.tsx`, `manual-invoice.css`, `components/ui/SidednessChoice.tsx`. Skrip utama: `scripts/manual-invoice-layout-smoke.mjs`. Selector dua skrip katalog disesuaikan dari kartu layanan lama ke dropdown. Tidak mengubah domain perhitungan, database, scheduler, versi atau signing.

Checkpoint source sebelum perubahan: `checkpoints/manual-invoice-before-compact-2027-01-01/`. Salinan InvoiceBuilder dapat dipulihkan secara terarah; tidak menyentuh database atau perubahan lain. CSS/komponen baru tidak dipakai setelah import dari InvoiceBuilder dipulihkan. Tangkapan sebelum dan sesudah ada di `src-tauri/target/manual-invoice-2027-01-01/`.

## Hasil aktual

- PASS_AUTO: typecheck, lint, 601 Vitest/72 file, frontend build. Peringatan ukuran chunk existing tetap ada.
- PASS_BROWSER manual: 320/399/768/1440 piksel, terang/gelap. Pencarian FC-A4 menyaring pilihan, tambah fotokopi dan Pensil, nama/jumlah, sisi 2, halaman ganjil, override tarif, diskon item, rincian, lipat/buka, hapus, serta pindah Smart Input → manual tanpa kehilangan nilai. Geometri dua kolom sesuai dan tidak ada overflow horizontal halaman.
- PASS_BROWSER regresi Smart Input/rekap: delapan kombinasi; tambah Custom/ATK dari Smart Input dan koreksi jumlah melalui chat tetap berjalan. Assertion geometri diperbaiki agar mengukur kontrol yang terlihat, bukan pseudo-element area sentuh yang diperluas atau tombol tersembunyi pada desktop. Tidak mengubah UI produk untuk assertion historis.
- PASS_BROWSER regresi ATK bawaan: delapan kombinasi; pengisian harga, pemakaian di nota, pelestarian katalog lama dan penghapusan tanpa registrasi ulang tetap lulus.
- Bukti JSON/log: `manual-invoice-2027-01-01/results.json`, `custom-atk-2027-01-01/smart-recap-results.json`, `default-goods-2027-01-01/results.json`, serta `catalog-groups-2027-01-01/`, semuanya di `src-tauri/target/`.

Percobaan awal pengujian memperbaiki dua asumsi skrip: halaman ganjil bukan seluruhnya dua sisi, dan sesi browser demo berada dalam memori sehingga tidak diklaim bertahan setelah reload penuh. Pengujian perpindahan mode mempertahankan sesi yang sama. Satu percobaan navigasi preview terputus ketika frontend build sedang mengganti dist; rangkaian browser diulang setelah build selesai.

Paket Windows/Android belum dibuat atau diuji untuk revisi ini. Persistensi native, keyboard perangkat fisik, dan cetak fisik tidak diklaim PASS dari browser.

## Panduan tinjauan web

1. Buka http://127.0.0.1:5174/buat-nota dan pilih Input manual.
2. Cari nama/kode layanan, lalu pilih melalui Layanan Fotokopi. Satu item baru muncul.
3. Isi nama item, jumlah lembar, sisi dan halaman jika diperlukan. Periksa perubahan label Rangkap dan Rincian saat memakai halaman.
4. Buka Ubah Harga, isi tarif manual, lalu coba Reset ke otomatis. Buka Diskon item dan isi nominal/persen yang valid.
5. Kosongkan pencarian, pilih barang dari ATK/Jasa yang sudah diberi harga. Masukkan jumlah sesuai satuannya; tidak ada isian kertas/sisi.
6. Coba panah lipat/buka, X hapus dan perpindahan Smart Input → Input manual. Nilai item yang tidak dihapus tetap utuh.
7. Tinjau mode terang/gelap pada desktop dan ponsel, lalu lanjutkan checkout atau Simpan Draft sesuai kebutuhan QA.

Posisi: B/UI menunggu peninjauan pemilik. Berikutnya rekomendasi A QA native source terbaru setelah persetujuan paket; sisa C, AI/VN dan milestone lainnya tidak diaktifkan otomatis. Tidak membuat EXE/APK, push atau menaikkan versi.

## Penyempurnaan tipografi dan kesejajaran

Permintaan lanjutan pemilik: tipografi kembali mengikuti item sebelum dropdown, tanpa mengembalikan pilihan layanan lama. Ringkasan manual memakai kelas `invoice-item-copy` dan `invoice-item-price` existing: total 16 px/700, nama layanan serta detail mengikuti style sebelumnya. Ringkasan terlihat saat terbuka maupun dilipat; tarif 1 sisi dan/atau 2 sisi berasal dari hasil hitung aktual, termasuk override/grosir. Barang/jasa menampilkan jumlah, satuan dan harga per satuan. Total tetap sesudah diskon seperti sebelumnya.

Label #Nama item dan input memakai grid dengan row-gap 2 px (jarak efektif terukur 4 px karena input 32 px sejajar tombol 36 px). Tombol panah/X ditempatkan pada baris input dan dipusatkan secara vertikal, tanpa mengubah ukuran, warna atau area sentuh.

File tambahan `ManualInvoiceSummary.tsx`; perubahan lokal InvoiceBuilder dan manual-invoice.css. Typecheck, lint, 601 Vitest/72 file dan frontend build lulus. Delapan kombinasi browser diulang dan lulus: font total terukur 16 px/700, pusat tombol/input selaras kurang dari 1 px, jarak label/input maksimal 4 px, tarif kedua sisi dan override tampil benar, total tetap terlihat saat dilipat, seluruh perhitungan/diskon/pencarian sebelumnya tetap lulus. JSON `manual-invoice-2027-01-01/results.json` mencatat typography dan alignment. Tidak mengubah rumus maupun UI Smart Input; tanpa paket native/push. Tetap B/UI untuk tinjauan, berikutnya QA native setelah persetujuan.

Penyempurnaan berikutnya: informasi layanan di kiri diberi margin-left12 px, mengikuti posisi teks input (border1 px + padding11 px). Hanya `.manual-item-summary .invoice-item-copy` disesuaikan; total kanan, tipografi, kontrol dan perhitungan tetap. Browser mengukur selisih posisi kiri ringkasan terhadap awal teks input di bawah1 px pada delapan kombinasi. Typecheck/lint/601 Vitest/frontend build dijalankan ulang, lulus. Posisi tetap B/UI; QA native sesudah persetujuan.

Permintaan berikutnya memberi label #Nama item padding-top8 px agar tidak menempel pada isi item sebelumnya. Jarak label ke input serta pusat tombol/input tetap menggunakan grid existing. Hanya aturan label di CSS manual yang diubah; warna, font dan fungsi tetap.

Placeholder nama item manual kini **Masukkan nama item**, menggantikan nama layanan dinamis. Ini hanya petunjuk pada input kosong; tidak mengisi/mengganti nama item atau nama layanan. Tampilan dan validasi lainnya tetap.

Penyelarasan form ATK/Jasa berikutnya: lebar dan garis kiri Jumlah mengikuti input Nama item (ruang kanan tetap untuk dua tombol36 px + gap existing). Margin label dihapus, gap label/jumlah4 px, serta padding kiri Ubah Harga dan disclosure Diskon diseragamkan ke garis form. Margin ringkasan12 px, total kanan, font, tinggi input32 px, tombol36 px dan perhitungan tetap. Hanya CSS manual lokal; `unitAlignment` pada skrip browser mencatat selisih posisi/lebar input serta posisi label.

## Petunjuk pengaturan pada pilihan layanan

Pilihan Layanan Fotokopi dan ATK/Jasa kini menampilkan **Tambah layanan atau ubah harga melalui Pengaturan → Layanan & harga.** Pada ponsel, teks berada di bawah judul modal; pada tablet/desktop berada di dalam dropdown. Informasi tidak menambah tombol navigasi atau mengubah layanan/harga. Warna teks memakai token muted existing.

AppSelect memiliki prop opsional `choiceDescription` yang diteruskan ke ChoiceSelect; default undefined menjaga pilihan lain tetap seperti sebelumnya. Di modal teks menjadi AlertDialog.Description yang terlihat, di desktop listbox terhubung melalui aria-describedby. Pemilihan dan penutupan modal tetap memakai proses existing.

Perubahan produk: `components/ui/app-select.tsx`, `choice-select.tsx`, `InvoiceBuilder.tsx`, CSS manual. Typecheck/lint/601 Vitest/72 file/frontend build lulus. Browser8kombinasi memeriksa info pada kedua picker, Escape tanpa menambah item, pemilihan layanan tetap berjalan, pilihan Kertas yang tidak menerima prop tetap tanpa info, dan tidak ada overflow halaman. Bukti16screenshot serta results.json: `src-tauri/target/service-picker-help-2027-01-01/`. Revisi belum dikemas native; tetap B/UI siap tinjauan, berikutnya QA native setelah persetujuan. Tidak build EXE/APK/push.
