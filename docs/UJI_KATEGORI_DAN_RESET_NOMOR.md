# Kategori usaha dan metode reset nomor

Rekomendasi untuk pemakaian Anda: **Berlanjut terus**. Nomor urut terus naik sehingga mudah dicari dan dirujuk pelanggan. Tidak perlu memilih reset berkala bila tidak memerlukannya.

## Yang tersedia

- Profil Usaha: Kategori usaha, di bawah Alamat. Ringkasan kecil SK/nama/Profil usaha pada kartu foto telah dihapus.
- Desain Nota: Metode reset nomor. Berlanjut terus adalah bawaan; opsi Harian, Bulanan dan Tahunan menambahkan periode pada nomor.
- Contoh bulanan: NC-202612-00000001 lalu NC-202612-00000002. Pada Januari: NC-202701-00000001.
- Nomor lama tidak diganti. Memilih metode tidak menghapus nota atau pembayaran. Draft tetap DRF. Jika kembali ke bulan/metode yang sudah pernah dipakai, urutan dilanjutkan, bukan memakai ulang nomor lama.

## Coba di web

1. Buka http://localhost:5173/pengaturan?bagian=profile. Pilih Kategori usaha dan Simpan perubahan. Kategori di bawah nama usaha pada sidebar ikut menyesuaikan.
2. Buka Desain nota. Coba Metode reset nomor satu per satu dan periksa Contoh nomor serta preview. Untuk penggunaan normal, pilih kembali Berlanjut terus lalu Simpan desain nota.
3. Buat nota pengujian, isi pelanggan, simpan tanpa cetak dan periksa nomor di Daftar Transaksi. Nota lama tetap bernomor semula.
4. Buka profil, simpan perubahan, lalu kembali ke Desain nota. Metode yang sudah disimpan harus tetap. Sebaliknya, menyimpan desain tidak mengganti kategori/logo/identitas.

Data browser adalah demo dalam sesi; setelah reload transaksi/profil demo kembali sesuai batas repository existing. Persistensi native memakai SQLite existing. Belum membuat installer/APK baru.

## Hasil otomatis

- PASS377 Vitest/52 file; typecheck, lint, build frontend. Warning chunk besar existing.
- PASS64 Rust,1 Credential Manager ignored pada host Windows. Menguji format/periode, SQLite rollback, reservasi nomor lama, counter per periode serta metadata kategori/fingerprint. Bukan pengujian Android runtime.
- PASS browser320/399/768/1440: kategori, ringkasan dihapus, opsi/reset/example, kategori dan metode tidak saling tertimpa, transaksi Desember lalu Januari dengan clock terkontrol dan nota lama tetap. Regresi logo/profil dan pilihan kartu layanan PASS.
- Preview: artifacts/business-category-reset/profile-1440.png dan numbering-320.png.
- Runtime Windows/Android terpasang: NOT VERIFIED setelah revisi ini. Tidak menguji akun Google atau data usaha asli. Setelah build berikutnya disetujui, periksa simpan/tutup-buka kategori/metode dan penerbitan nomor di QA sebelum memakai data usaha.
