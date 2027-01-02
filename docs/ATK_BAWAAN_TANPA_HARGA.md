# ATK bawaan tanpa harga — 1 Januari 2027

Atas permintaan pemilik ditambahkan delapan barang bawaan: Pulpen (ATK-PLP), Pensil (ATK-PNS), Penghapus (ATK-PGH), Penggaris 30 cm (ATK-PGG), Spidol permanen (ATK-SPD), Map plastik (ATK-MPL), Map kertas (ATK-MKR), Amplop (ATK-AMP). Satuan awal pcs; kedua map memakai buah. Nama/kode/satuan tetap dapat diedit melalui modal existing.

Harga menggunakan penanda `initialPriceFields:['price']`, bukan harga gratis yang otomatis disahkan. Nilai penyimpanan integer0 mengikuti kontrak katalog existing, sementara UI menampilkan **Harga belum diisi** dan kolom harga kosong. Harga Rp0 yang sengaja diisi tetap berbeda. Barang bawaan awalnya nonaktif, sehingga ATK opsional tidak memaksa pengguna mengatur seluruh harganya sebelum memakai layanan fotokopi.

## Pemasangan awal dan katalog lama

- Katalog usaha baru mempunyai 9 layanan existing ditambah 8 ATK. Sembilan layanan/harga kosong dan aturan setup existing tetap; ATK opsional nonaktif.
- Seed browser demo baru juga memiliki ATK bawaan nonaktif tanpa mengambil harga demo sebagai harga usaha.
- Katalog lama langsung memperoleh ATK yang belum ada saat dimuat, tanpa tombol atau langkah penambahan manual. Barang, kode, nama dan harga existing dipertahankan.
- Registrasi memperkaya katalog dalam memori tanpa menulis database/storage ketika dibaca. Penyimpanan katalog berikutnya membawa metadata JSON `defaultGoodsVersion:1`; tidak ada perubahan schema atau perintah native baru.
- Pencegahan duplikasi memeriksa ID, kode dan nama persis yang dinormalisasi huruf/spasi. Nama atau kode yang sudah dipakai tetap dipertahankan bersama harga milik pengguna. Tidak mencocokkan nama barang secara fuzzy.
- Metadata registrasi dipertahankan saat menyimpan perubahan. Barang yang sengaja dihapus/disimpan tidak muncul kembali ketika aplikasi dibuka. Penambahan berulang tidak menggandakan daftar.

## Cara menggunakan

1. Buka kelompok Barang ATK/Jasa. ATK langsung tersedia, termasuk pada katalog lama yang belum pernah mendapatkannya.
2. Pilih Edit pada barang, misalnya Pulpen. Kode/satuan terisi, harga masih kosong.
3. Isi harga jual, misalnya2500, lalu Simpan perubahan. Tidak ada langkah aktivasi lagi.
4. Buka Buat Nota. Pilih Pulpen untuk menggunakan harga tersebut. Smart Input memakai katalog pemakaian bersama dan adapter existing.
5. Barang lain boleh tetap belum diberi harga. Jangan mengisi Rp0 jika maksudnya harga belum ditentukan. [Keputusan terbaru](LAYANAN_TANPA_AKTIVASI_MANUAL.md) menggantikan alur Aktif/Nonaktif historis di dokumen ini.

## Pengujian aktual

594 Vitest/71 file lulus, termasuk identitas unik, marker harga, aktivasi tanpa harga, Rp0 eksplisit, pelestarian barang lama, registrasi berulang, factory terisolasi dan metadata penghapusan. Tes adapter memastikan tidak ada write saat membaca serta katalog yang sudah diregistrasi tidak diisi ulang setelah penghapusan. Typecheck, lint dan frontend build lulus; warning chunk existing.

Browser Edge konteks terisolasi pada320/399/768/1440 dalam dua tema memeriksa seed8barang, detail Belum diisi, input harga kosong/kode default, penolakan aktivasi tanpa harga, isi2500 dan pemakaian di nota, katalog lama berisi1barang langsung menampilkan8 tanpa tombol, harga9000 tidak ditimpa, read tanpa write, metadata tersimpan saat edit, serta Penghapus yang dihapus tetap hilang setelah reload. Bukti: src-tauri/target/default-goods-2027-01-01/. Log otomatis: src-tauri/target/catalog-groups-2027-01-01/. Pengujian terakhir memakai preview build http://127.0.0.1:5174/ karena devserver5173 tidak merespons dan memegang lockPID33888; proses pengguna tidak dihentikan.

File produk: domain/defaultGoods.ts, domain/initialCatalog.ts, repositories/CatalogRepository.ts, repositories/mock/MockCatalogRepository.ts, repositories/sqlite/SqliteRepositories.ts, state/DemoProvider.tsx dan features/services/ServicesPage.tsx. Metadata baru hanya properti opsional JSON katalog existing. Tidak mengubah schema, transaksi, stok, engine hitung, keamanan, source backup/scheduler atau versi. Tidak membuat EXE/APK atau push. Paket native baru dan restore metadata ini belum diuji; tes adapter native di atas menggunakan mock invoke host, bukan PASS perangkat.

Posisi B/UI menunggu tinjauan. Berikutnya A QA native sesuai izin, sisa C Smart Input, D/E AI, F/G VN/model, H stabilisasi, I lisensi ditunda, J beta, K peluncuran, L pemeliharaan; tidak otomatis diaktifkan.
