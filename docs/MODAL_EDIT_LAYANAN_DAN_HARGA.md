# Tambah/Edit layanan dan harga melalui satu modal

Tanggal: 1 Januari 2027. Persetujuan pemilik: semua perubahan layanan, termasuk harga, melalui Edit; kode tetap memakai nilai awal otomatis seperti sebelumnya.

Pembaruan terakhir: [Aktif/Nonaktif dihapus](LAYANAN_TANPA_AKTIVASI_MANUAL.md); tidak ada sakelar di kartu maupun modal. Catatan pemindahan sakelar berikut merupakan riwayat persetujuan sebelumnya.

## Alur

- Pembaruan navigasi atas permintaan pemilik: Layanan dan Barang ATK/Jasa dipilih melalui dua tab kelompok, menggantikan Semua/Aktif/Nonaktif. Kelompok terpilih ditampilkan penuh; pencarian tetap tersedia dan data nonaktif tetap bisa ditemukan. Tombol Edit membuka modal bersama. Pembaruan berikutnya memindahkan sakelar Aktif ke kartu agar dapat diakses langsung; rincian pada laporan aktivasi.
- Tambah pada kelompok terkait membuka modal yang sama dengan draft baru, kode default unik existing dan fokus nama.
- Modal memuat nama, kode, jenis, satuan, Favorit, harga dan grosir. Pembaruan persetujuan: sakelar Aktif dipindahkan ke kartu bersama Edit/Hapus; lihat [laporan aktivasi](AKTIVASI_LANGSUNG_KARTU_LAYANAN.md). Tidak ada kontrol Ubah informasi layanan. Simulasi tetap bisa dilipat.
- Posisi modal tepat di tengah viewport; header berpadding6px vertikal dan tidak ikut scroll. Hanya isi yang digulir; tombol bawah tetap tersedia. Edit Rentang tetap menjadi lapisan teratas.
- Fotokopi/print menggunakan satuan lembar; barang baru pcs, jasa baru jasa. Mengganti Barang ke Jasa mengikuti satuan bawaan pcs/jasa; satuan khusus yang telah diisi dipertahankan. Layanan lama tidak ditulis ulang otomatis.
- Simpan hanya memasukkan perubahan layanan terpilih ke katalog existing, kemudian menutup modal. Pelestarian metadata dan harga snapshot nota tetap menggunakan mekanisme existing.
- Batal, X, Escape, klik luar atau Back menggunakan jalur tutup yang sama. Draft berubah meminta Buang perubahan; pembatalan konfirmasi mempertahankan draft. Tidak menyimpan saat menutup. Saat menyimpan, kontrol edit/tutup dinonaktifkan.
- Tidak ada Simpan global pada daftar. Hapus menjadi tindakan tersendiri setelah konfirmasi, tetap memakai serviceDeletionBlock untuk layanan yang digunakan transaksi/workspace. Gagal menghapus tidak dianggap sukses.

Checkpoint sebelum edit: [petunjuk](../checkpoints/services-modal-editor-2027-01-01/README.md). Pemulihan tidak membutuhkan reset data atau seluruh repository.

## Pengujian

584 Vitest/70 file, typecheck, lint dan frontend build lulus. Warning ukuran chunk existing tetap ada. Browser Edge terisolasi menguji 320/399/768/1440 dalam dua tema: buka Edit, batal klik luar tanpa write, edit nama/harga/Aktif, Simpan, Tambah barang/kode default, reload harga, Batal tanpa perubahan, Tambah jasa/kode JASA/satuan jasa, Escape dengan konfirmasi, Hapus terkonfirmasi dan tidak ada Simpan global. Kasus399 terang juga menyuntikkan kegagalan storage pada konteks QA: data tersimpan tetap, draft bisa dicoba ulang, klik Simpan dua kali tidak menggandakan master, layanan lain identik dengan sebelum perubahan.

Screenshot dan JSON: src-tauri/target/service-modal-2027-01-01/. Log otomatis terbaru: src-tauri/target/catalog-groups-2027-01-01/. Skrip aktif untuk editor baru: scripts/service-modal-smoke.mjs; skenario service-lists-smoke merupakan bukti layout accordion sebelumnya dan bukan acuan navigasi modal.

Tidak mengubah schema, engine hitung, pembayaran, Smart Input, backup/scheduler, identitas atau versi aplikasi. Tidak membuat EXE/APK/push. Native/Back Android dan backup metadata dari revisi modal ini belum diuji pada paket terpasang. Tidak mengklaim PASS perangkat dari browser.

## Panduan singkat

1. Buka http://localhost:5173/pengaturan?bagian=services.
2. Tekan Edit pada layanan. Nama/kode/harga existing harus terisi.
3. Ubah harga atau nama, lalu Simpan perubahan. Modal menutup dan data tersimpan.
4. Coba Edit lagi dan Batal atau klik area luar. Jika berubah, pilih Buang perubahan untuk membatalkan.
5. Tekan Tambah pada Barang ATK/Jasa. Isi nama dan harga; kode sudah terisi. Pilih Jasa bila diperlukan, periksa satuan lalu simpan.

Posisi: penyempurnaan B/UI untuk tinjauan. Berikutnya A QA native sesuai izin, sisa C Smart Input, D/E AI, F/G VN/model, H stabilisasi, I lisensi ditunda, J beta, K peluncuran, L pemeliharaan. Tidak mengaktifkan tahap berikut otomatis.

Perbaikan lanjutan: simulasi tidak disembunyikan saat grosir nonaktif. Dalam kondisi tersebut perhitungannya memakai harga dasar. Pengujian8kombinasi tinggi700px membuktikan tombol simulasi terjangkau lewat scrollbody dan header tetap; bukti service-simulation-2027-01-01.
