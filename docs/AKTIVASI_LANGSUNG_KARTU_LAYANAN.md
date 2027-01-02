# Aktivasi langsung pada kartu layanan

**Riwayat, sudah digantikan:** pemilik kemudian menghapus kebutuhan Aktif/Nonaktif. Lihat [perilaku terbaru](LAYANAN_TANPA_AKTIVASI_MANUAL.md). Bukti di bawah adalah hasil pengujian revisi sebelumnya.

Tanggal: 1 Januari 2027. Tahap B / penyempurnaan UI katalog.

## Perubahan

Sakelar Aktif dipindahkan dari modal Edit ke setiap kartu, bersama Edit dan Hapus. Mengaktifkan atau menonaktifkan langsung disimpan melalui proses katalog existing, tanpa membuka Detail atau Edit. Modal tetap menangani identitas, harga, favorit dan grosir. Tidak ada perubahan CSS, warna, database, harga snapshot nota, pembayaran atau scheduler dalam perubahan ini.

Aktivasi memeriksa penanda harga belum diisi dan validasi tarif/grosir existing. Jika harga belum diisi, tampil pesan **Isi harga layanan terlebih dahulu melalui Edit sebelum mengaktifkan.** Status tetap nonaktif dan tidak ada penulisan katalog. Harga Rp0 yang sengaja diisi dan disimpan tetap sah. Penonaktifan tidak diblokir oleh harga yang belum diisi. Penyimpanan diserialkan untuk mencegah klik bertumpuk; kegagalan repository mengembalikan status melalui mekanisme rollback existing.

## Hasil aktual

- PASS_AUTO: typecheck, lint, 602 Vitest pada 72 file, frontend build. Peringatan ukuran chunk existing tetap ada.
- PASS_BROWSER: Edge terisolasi, 320/399/768/1440 piksel, terang dan gelap. Harga kosong ditolak tanpa write/modal; Edit harga tidak otomatis mengaktifkan; aktivasi bertahan setelah reload; penonaktifan berhasil; kontrol berada di dalam kartu dan tidak tumpang tindih; tidak ada overflow horizontal halaman.
- PASS_BROWSER tambahan 399 terang: 10 aktivasi berurutan tanpa modal dan tanpa kehilangan perubahan; kegagalan storage mengembalikan status dan mempertahankan data tersimpan.
- Regresi ATK bawaan delapan kombinasi juga lulus: harga masuk ke nota, katalog lama tetap dipertahankan, registrasi tidak berulang dan barang yang dihapus tidak muncul kembali. Skrip diperbarui karena klik tengah kartu kini dapat mengenai sakelar dan kontrol Aktif tidak lagi berada di modal; dua kegagalan awal assertion/selector diperbaiki pada skrip tanpa perubahan desain produk. Bukti terbaru `src-tauri/target/default-goods-2027-01-01/results.json`.
- Bukti: `src-tauri/target/service-activation-2027-01-01/results.json` dan delapan screenshot; log otomatis `src-tauri/target/catalog-groups-2027-01-01/`.
- Browser memakai konteks baru/data QA terisolasi. Pengujian paket Windows/Android untuk revisi ini belum dilakukan. Tidak membuat EXE/APK dan tidak push.

## File terkait

`src/features/services/ServicesPage.tsx`, `serviceActivation.ts`, `serviceActivation.test.ts`; `scripts/service-activation-smoke.mjs`; penyesuaian selector skrip `default-goods-smoke.mjs` dan `service-modal-smoke.mjs`; dokumentasi laporan, konteks, keputusan, UI/UX, dan progress.

## Panduan tinjauan web

1. Buka http://127.0.0.1:5174/pengaturan?bagian=services lalu pilih Barang ATK/Jasa.
2. Tekan sakelar pada barang bertuliskan Harga belum diisi. Pesan meminta pengisian harga; barang tetap Nonaktif.
3. Tekan Edit, isi harga, lalu Simpan perubahan. Barang tetap Nonaktif.
4. Tekan sakelar di kartu. Status menjadi Aktif tanpa membuka modal.
5. Aktifkan barang lain yang sudah diberi harga, lalu muat ulang halaman. Status tersimpan.
6. Matikan sakelar; status menjadi Nonaktif. Edit dan Hapus tetap menggunakan alur sebelumnya.

Posisi: B/UI menunggu tinjauan pemilik. Rekomendasi berikutnya adalah QA native source terbaru setelah persetujuan paket; sisa C dan milestone AI/VN/lisensi tidak diaktifkan otomatis.

## Penyamaan ukuran Edit/Hapus

Permintaan lanjutan pemilik: tombol Edit dan Hapus pada kartu layanan 36 × 36 px di seluruh perangkat. Override 40 px pada ponsel/coarse pointer di `service-catalog-lists.css` diganti menjadi 36 px; warna, radius dan fungsi tetap. Typecheck, lint, 602 Vitest/72 file dan frontend build dijalankan ulang dan lulus. Bukti computed geometry dan screenshot delapan kombinasi layar/tema disimpan di `src-tauri/target/service-button-size-2027-01-01/`. Tidak membuat paket native.
