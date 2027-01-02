# Perapian detail layanan — 1 Januari 2027

Permintaan pemilik berdasarkan screenshot modal detail: rapikan informasi dan kartu tarif yang tampak memanjang/bertumpuk. Source detail terbaru milik pengguna dipertahankan; tidak dikembalikan ke editor lama.

Perubahan terbatas pada presentasi detail di ServicesPage.tsx dan service-catalog-lists.css:

- Informasi ringkas memakai dua kolom pada ponsel maupun desktop, dengan pembungkusan nama/kode panjang.
- Tarif satu sisi/dua sisi berdampingan pada kartu ukuran yang sama.
- Tier grosir memiliki label kolom Jumlah/Satu sisi/Dua sisi; harga tidak lagi digabung dengan garis miring. Barang/jasa tetap memakai harga satuan.
- Kartu tarif mengalir vertikal menurut tinggi konten, tidak dipaksa menyusut mengikuti tinggi modal.
- Lebar detail dibatasi 540px di desktop, mengikuti lebar layar pada ponsel; selector lokal mencegah aturan editor760px menimpanya.
- Header dan footer Tutup/Edit tetap; hanya bagian isi yang bergulir. Semua ukuran/tarif tetap tersedia, bukan dipotong atau dideduplikasi.
- Palet/theme/status dan perilaku baca-saja, Tutup, serta Edit existing tetap.

## Bukti aktual

Baseline sebelum perubahan: src-tauri/target/service-detail-2027-01-01/before.json dan before-399-Terang.png. Fixture terisolasi mempunyai lima ukuran A3/A4/A5/F4/Legal beserta tier. Duplikasi A4 pada screenshot pemilik tidak direproduksi sebagai dua entri DOM pada fixture tersebut; tidak mengubah logika identitas kertas atau menghapus data berdasarkan screenshot.

PASS_BROWSER pada 320/399/768/1440 × terang/gelap, tinggi740px: tepat lima kartu, tidak overlap antar kartu, tidak overflow horizontal modal, header/footer tidak bergeser saat scroll, kartu terakhir terjangkau, Detail → Edit benar, serta detail barang/jasa menampilkan Rp2.500 dan Tutup bekerja. Bukti after/scrolled screenshots dan results.json di direktori yang sama. Browser menggunakan konteks/data demo terpisah; database usaha tidak dipakai.

PASS_AUTO: 584 Vitest/70 file, typecheck, lint, frontend build. Warning chunk existing. Log pemeriksaan terbaru di src-tauri/target/catalog-groups-2027-01-01/. Bukan bukti paket native atau perangkat fisik; tidak build EXE/APK atau push. Tidak mengubah perhitungan, tarif tersimpan, schema, transaksi, backup atau scheduler.

Tinjau http://localhost:5173/pengaturan?bagian=services. Tekan baris layanan untuk Detail, gulir daftar harga, lalu coba Edit layanan atau Tutup. Detail membaca data yang sudah tersimpan.

Posisi B/UI menunggu tinjauan. Berikutnya A QA native sesuai izin, sisa C Smart Input, D/E AI, F/G VN/model, H stabilisasi, I lisensi ditunda, J beta, K peluncuran, L pemeliharaan. Tidak mengaktifkan milestone berikut otomatis.
