# Layout daftar layanan dua container — 1 Januari 2027

Percobaan layout yang diminta pemilik pada Tahap B. Desktop mulai lebar 768 px: daftar Layanan fotokopi/print di kiri, Barang ATK/Jasa di kanan. HP: kedua container bertumpuk. Slider, panah dan pilihan kelompok digantikan daftar vertikal. Pencarian/filter status bersama, editor terpilih di bawah, dan Simpan/Batal dipertahankan. Layanan satuan lama tidak dipindahkan otomatis.

Checkpoint dibuat **sebelum edit**: [petunjuk pemulihan](../checkpoints/services-layout-before-list-2027-01-01/README.md). Berisi salinan ServicesPage.tsx lengkap dan SHA256; tidak bergantung pada git reset, tidak menghapus perubahan pengguna atau data katalog. Rollback hanya atas instruksi pemilik.

File produk yang berubah pada percobaan ini: ServicesPage.tsx dan stylesheet lokal baru service-catalog-lists.css. Warna memakai token nc existing; CSS global, Smart Input, domain, database dan scheduler tidak diubah. Skrip pengujian: scripts/service-lists-smoke.mjs.

Hasil aktual: 584 Vitest/70 file, typecheck, lint dan frontend build lulus. Warning ukuran chunk existing. Browser Edge terisolasi lulus pada 320/399/768/1440 px dalam dua tema: posisi dua container, daftar tanpa slider, tambah/simpan/reload barang, pindah editor layanan dan tidak ada overflow horizontal halaman. Screenshot dan results.json: src-tauri/target/service-lists-2027-01-01/. Log pemeriksaan otomatis terbaru: src-tauri/target/catalog-groups-2027-01-01/. Bukan pengujian perangkat nyata; Rust/native tidak diulang karena perubahan hanya UI.

Tinjau http://localhost:5173/layanan atau Pengaturan → Layanan & harga. Periksa dua container; tekan Tambah pada kelompok yang diinginkan, isi nama/harga, lalu Simpan perubahan. Klik baris layanan untuk mengeditnya. Batal tetap mengikuti konfirmasi existing. Hasil web menunggu penilaian pemilik; tidak build EXE/APK atau push.

Posisi: penyempurnaan Tahap B. Berikutnya tinjauan layout; A QA native menunggu izin paket, sisa C Smart Input, D/E AI Offline, F/G VN/model, H stabilisasi, I lisensi ditunda, J beta, K peluncuran, L pemeliharaan. Tidak mengaktifkan tahap berikutnya otomatis.

Penyempurnaan berikutnya: panel editor beserta Informasi layanan, Tarif, Harga grosir dan Simulasi disembunyikan pada pembukaan halaman biasa; tekan baris layanan untuk menampilkannya. Tambah serta shortcut layanan tetap langsung membuka editor. Simpan/Batal mengikuti editor/draft. Pengujian browser mencakup kondisi awal tersembunyi dan pembukaan melalui baris.

Koreksi atas arahan pemilik: editor bukan lagi di bawah semua daftar. Editor tampil sebagai accordion tepat setelah baris layanan yang ditekan di container terkait. Tekan baris yang sama untuk menutup, tekan baris lain untuk berpindah. Pengujian menambahkan assertion posisi panel sebagai sibling langsung dan perilaku buka/tutup.
