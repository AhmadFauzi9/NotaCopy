# Workflow v2.1: rancangan perubahan

## Rentang grosir eksplisit - DISETUJUI PENGGUNA, 27 DESEMBER 2026

Saat ini PriceTier hanya menyimpan minimumQuantity. Batas atas diturunkan dari minimum berikutnya dan rentang terakhir selalu tanpa batas. Permintaan 1-99 saja tidak dapat diwakili oleh model itu.

Usulan:
- Tambah maximumQuantity pada PriceTier: angka bulat >= minimumQuantity, atau null untuk tanpa batas. Field tidak ada menandakan konfigurasi lama.
- Migration tambahan menambah maximum_quantity nullable pada price_tiers dan penanda rentang eksplisit. Jangan drop/recreate tabel/data pengguna.
- Konfigurasi lama tetap memakai batas turunan hingga pengguna menyimpan rentang eksplisit; konversi menyalin batas lama, termasuk rentang terakhir tanpa batas, tanpa mengubah tarif.
- Rentang eksplisit dapat memiliki celah; wajib mulai dari 1 untuk rentang pertama. Tolak rentang bertumpuk/terbalik, batas pecahan/negatif, dan rentang tanpa batas sebelum rentang lain.
- Menambah/mengubah/menghapus baris tidak mengubah batas baris lain. Di luar rentang gunakan tarif dasar; bila tarif yang dipakai Rp0, minta tarif atau konfirmasi gratis.
- All-units tetap berdasarkan total lembar fisik per item. Snapshot lama tidak dihitung ulang. Snapshot baru mencatat batas terpilih.
- Repository katalog, backup/restore dan validasi native diperbarui bersamaan; pengujian migration menggunakan database QA berisi konfigurasi lama.

Pengujian wajib: batas 99/100/499/500, rentang tunggal, celah, overlap, tanpa batas, legacy, snapshot, rollback dan backup/restore lintas migration.

## Percakapan dan kesiapan tarif

Percakapan menanyakan slot belum lengkap satu per satu. Jawaban teks dan quick reply memakai pengisi slot yang sama. Proposal/riwayat tetap berada dalam JSON sesi yang tersedia; tidak menambah tabel chat. Form tetap tersedia melalui Edit isian untuk kebutuhan kompleks.

Tarif Rp0 yang terpakai perlu konfirmasi gratis eksplisit per item/sisi, termasuk manual dan kalkulator. Diskon penuh dengan tarif positif tidak dianggap tarif gratis. Calculation engine tetap dapat menghitung nol; validasi kesiapan berada di lapisan input, tidak mengubah transaksi historis.

## Layanan sekali saja

Model editor saat ini hanya menunjuk serviceId dari master, belum menyimpan layanan sekali-pakai. Diperlukan metadata layanan pada item JSON (nama/jenis/satuan/tarif) untuk draft/restart dan snapshot. Metadata ini hanya untuk item tersebut, bukan master/katalog alternatif; tetap dihitung oleh itemCalculation dan engine yang sama. Penyimpanan sebagai master harus melalui updateCatalog dengan konfirmasi, tanpa mengubah snapshot lama. Metadata kini divalidasi sebagai layanan unit aktif dengan Rupiah integer nonnegatif dan diteruskan melalui sesi/draft existing. Pengujian native memeriksa pemulihan data setelah restart.
