# Ukuran tombol ikon panah dan silang

Tanggal: 1 Januari 2027. Permintaan pemilik: selaraskan dengan tombol Kembali, kecuali menu titik tiga dan aksi seperti Bayar/Lunas.

Ukuran tampak 36×36px, ikon16px, berlaku pada tombol buka/tutup dan hapus item nota, panah carousel/filter, penutup menu/modal/pilihan, penutup rekap dan notifikasi berbentuk ikon. Panah pagination yang hanya menampilkan ikon pada ponsel mengikuti36px. Tombol berlabel, dropdown32px, pemicu disclosure berlabel, Bayar/Lunas, titik tiga, favorit, pin, cetak dan tombol aksi lainnya tetap memakai ukuran existing.

Aturan terpusat di `src/styles/icon-control-size.css`, diimpor melalui main.tsx. Warna, radius, hover, disabled, label aksesibel dan callback tidak diganti. Penempatan absolut panah carousel dan penutup sidebar tetap dipertahankan. Area sentuh48px pada mobile/pointercoarse memakai pseudo-element transparan; jarak dua kontrol item nota menjadi12px untuk menghindari area sentuh saling tumpang tindih.

## Bukti

Baseline ukuran ikon dan pengecualian dikumpulkan sebelum CSS diubah, dalam konteks browser terisolasi. Setelah perubahan,8kombinasi320/399/768/1440×terang/gelap lulus: kedua ikon item36, carousel yang terlihat36, fungsi buka/tutup item, hapus item, kembali dari checkout tanpa kehilangan item. Ukuran seluruh tombol titik tiga dan shortcut pembayaran yang terlihat dibandingkan dengan baseline dan identik.

Empat pemeriksaan tambahan399/1440×dua tema lulus untuk silang modal36/ikon16, penutup pilihan di ponsel36 dan menutup hanya pilihan, serta penutup editor yang berfungsi. Bukti: src-tauri/target/icon-controls-2027-01-01/{before.json,results.json,close-results.json} dan screenshot. Skrip: icon-controls-smoke.mjs, close-icon-size-smoke.mjs. Tidak mengklaim seluruh state/icon di seluruh route diperiksa satu per satu; cakupan selector ditentukan dari source aktual.

590 Vitest/71 file, typecheck, lint dan frontend build lulus; warning chunk existing. Tidak mengubah engine, data, schema, keuangan atau scheduler. Tidak build EXE/APK/push; bukan pengujian native.

Posisi B/UI menunggu tinjauan. Berikutnya A QA native sesuai izin, sisa C Smart Input, D/E AI, F/G VN/model, H stabilisasi, I lisensi ditunda, J beta, K peluncuran, L pemeliharaan. Tidak otomatis melanjutkan milestone.
