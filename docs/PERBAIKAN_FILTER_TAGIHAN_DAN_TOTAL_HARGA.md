# Perbaikan Lihat tagihan dan Total harga

Tanggal: 30 Desember 2026. Status: source/web diperbaiki dan diuji; **belum masuk APK code1010 atau EXE QA0.1.8 yang sudah diserahkan**.

## Temuan aktual

Laporan pengguna: nota lunas dan tagihan semua pelanggan ikut terlihat. Pemeriksaan read-only pada HP code1010 mencakup tiga pelanggan. Sampel pertama membuka enam nota milik grup yang dipilih, empat di antaranya lunas. Dua sampel lain masing-masing membuka satu nota; tidak ditemukan nota dari grup lain pada tiga sampel ini. Temuan itu tidak membuktikan seluruh kemungkinan pencampuran pelanggan sudah direproduksi.

Source mengonfirmasi penyebab nota lunas ikut muncul: filter Belum lunas hanya menyaring rekap pelanggan, sedangkan mode bills pada PaymentGroupDialog menampilkan seluruh transaksi grup tanpa memperhatikan filter halaman.

## Perubahan

- Modal Lihat tagihan menerima cakupan filter halaman. Pada Belum lunas, hanya nota final aktif dengan sisa >0 dari pelanggan/grup yang diklik ditampilkan. Draft, Sampah, nota batal dan nota lunas tidak menjadi tagihan aktif.
- Pilihan Semua nota dan riwayat tetap membuka anggota grup yang dipilih, termasuk nota lunas/batal sebagai riwayat sesuai aturan existing. Riwayat pembayaran dan koreksi nota lunas tidak dihilangkan.
- Tambah kolom **Total harga** di tabel desktop dan nilai yang sama di kartu ponsel. Nilainya adalah jumlah total seluruh nota aktif pelanggan setelah diskon, termasuk yang sudah lunas. Nilai pembayaran tidak mengurangi harga nota; pembayaran mengurangi **Sisa tagihan**. Draft, Sampah dan nota batal tidak dihitung pada Total harga.
- Kartu tetap ringkas: Total harga dan Sisa tagihan di kiri, tombol di kanan; warna/komponen Antigravity dipertahankan. CSS tambahan dibatasi pada kartu rekap dan susunan nilai baru.
- Tidak ada perubahan database, snapshot harga, nominal pembayaran, nomor nota, aturan edit/pembatalan atau backup. Pembayaran tambahan tetap melalui Pembayaran & Piutang.

## Pengujian

PASS otomatis: **407 Vitest / 55 file**, typecheck, lint (satu warning unused variable existing), frontend build (warning chunk existing). Tiga regresi unit baru menguji isolasi pelanggan/status, harga setelah diskon tanpa mencampur pembayaran/batal/draft/Sampah, serta nota lunas kembali menjadi tagihan setelah pembayaran dibatalkan.

PASS browser Edge: 10 kombinasi lebar320/399/768/914/1440 ? terang/gelap. Fixture enam nota MTsA: empat lunas, dua belum lunas. Pada Belum lunas hanya QA-A/QA-B terbuka; pada Semua nota dan riwayat enam nota kembali tersedia. Pelanggan tanpa master hanya membuka notanya sendiri. Total harga Rp1.141.200 dan Sisa Rp741.200 dibedakan; pencarian/menu/riwayat dan geometri tanpa overflow dipertahankan. Tidak ada mutasi data fixture. Bukti: artifacts/receivable-cards/ dan artifacts/payments-bills-fix/.

Native sebelum perbaikan: reproduksi sampel pada HP code1010 seperti temuan di atas. **Native setelah perbaikan NOT VERIFIED**, karena belum build/pasang APK baru. Tidak mengisi PASS perangkat dari browser. Tidak membuat pembayaran nyata atau mengubah data HP.

## Panduan uji langkah demi langkah

### T01 - Tagihan belum lunas pelanggan terpilih

**Tujuan:** modal hanya berisi tagihan aktif milik pelanggan yang diklik.

**Kondisi awal:** gunakan web source terbaru/data QA; ada pelanggan A dengan nota belum bayar, sebagian dan lunas serta pelanggan B dengan nota sendiri. Untuk aplikasi native tunggu paket yang memuat revisi ini.

1. Buka Transaksi ? Pembayaran & piutang.
2. Pada Tampilkan, pilih Belum lunas.
3. Tekan Lihat tagihan pada pelanggan A.
4. Cocokkan nama pelanggan dan nomor nota di modal; nota lunas A dan semua nota B tidak boleh ikut.
5. Tutup. Tekan Lihat tagihan pada pelanggan B dan pastikan hanya tagihan B yang muncul.

**Hasil yang diharapkan:** hanya nota A/B yang sesuai klik dan masih bersaldo. Bayar tetap per nota.

**Platform:** web desktop/ponsel; Android/Windows setelah paket baru. **PASS/FAIL:** ______ **Catatan:** ______

### T02 - Riwayat nota lunas tetap dapat ditemukan

**Tujuan:** penyaringan tagihan tidak memutus akses riwayat/koreksi.

**Kondisi awal:** ada nota lunas QA dengan pembayaran aktif.

1. Pada halaman yang sama, pilih Semua nota dan riwayat.
2. Tekan Lihat tagihan pada pelanggan A.
3. Pastikan nota lunas milik A dapat dilihat, tetapi tidak mempunyai Bayar tambahan.
4. Buka riwayat melalui mekanisme existing. Tidak perlu membatalkan pembayaran untuk menguji tampilan.
5. Tutup dan pilih pelanggan B; nota A tidak boleh ikut.

**Hasil yang diharapkan:** riwayat tersedia sesuai pelanggan; nota lunas tidak menerima pembayaran tambahan.

**Platform:** web desktop/ponsel; Android/Windows setelah paket baru. **PASS/FAIL:** ______ **Catatan:** ______

### T03 - Total harga dan sisa tagihan

**Tujuan:** dua nilai memiliki arti yang jelas dan hitungan benar.

**Kondisi awal:** contoh QA pelanggan A memiliki total nota aktif Rp200.000, pembayaran aktif Rp75.000, dan satu nota batal di luar nilai tersebut.

1. Baca Total harga pada rekap A: seharusnya Rp200.000.
2. Baca Sisa tagihan: seharusnya Rp125.000.
3. Buka Lihat tagihan untuk mencocokkan nilai nota yang belum lunas.
4. Gunakan Semua nota dan riwayat untuk melihat nota lunas lainnya bila ada. Nota batal tidak menambah Total harga/piutang aktif.

**Hasil yang diharapkan:** harga tidak berkurang oleh pembayaran; sisa memperhitungkan pembayaran aktif saja. Harga menggunakan snapshot/diskon nota existing.

**Platform:** web desktop/ponsel; Android/Windows setelah paket baru. **PASS/FAIL:** ______ **Catatan:** ______

### T04 - Tata letak terang/gelap

**Tujuan:** kolom baru tidak menutup tulisan atau tombol.

**Kondisi awal:** ada nama panjang dan nominal besar pada data QA.

1. Periksa tabel desktop dan kartu ponsel.
2. Ulangi tema terang/gelap dan layar lebih sempit.
3. Periksa Total harga, Sisa tagihan, Lihat tagihan dan menu titik tiga tetap dapat dibaca/ditekan.
4. Buka/tutup modal dan pastikan tidak perlu gulir horizontal halaman.

**Hasil yang diharapkan:** tampilan ringkas dan tidak bertabrakan; gaya Antigravity tetap.

**Platform:** web desktop/ponsel; Android/Windows setelah paket baru. **PASS/FAIL:** ______ **Catatan:** ______
