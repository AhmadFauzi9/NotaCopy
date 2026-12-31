# Status Task Scheduler Windows tidak sesuai keadaan aktual

Tanggal: 31 Desember 2026. Tingkat: **P2**.

## Reproduksi pada paket Windows r4

1. Jalankan NotaCopy Drive QA pada profil Windows yang sudah terhubung ke akun Google QA.
2. Aktifkan jadwal harian dan persetujuan background.
3. Penyimpanan berhasil, tetapi status aplikasi melaporkan background tidak terdaftar.
4. Pemeriksaan Windows menunjukkan task sebenarnya terdaftar dan aktif, menggunakan InteractiveToken milik pengguna, executable QA yang benar dan argumen headless.
5. Tutup NotaCopy normal. Task benar-benar berjalan alami dan menghasilkan satu backup Google baru dengan checksum serta SQLite yang valid. Jadi masalah ini terdapat pada pemeriksaan status, bukan kegagalan registrasi atau upload pada skenario tersebut.

## Penyebab

Ekspor XML `schtasks /Query /XML` menghilangkan elemen `Enabled=true` karena nilai tersebut adalah default Windows. Kode lama mewajibkan teks itu ada. Akibatnya status menjadi false dan pemeriksaan registrasi idempotent dapat mendaftarkan ulang task yang sebenarnya sudah sesuai.

Encoding juga diperiksa dari byte keluaran aktual; bukti yang diperoleh berupa teks ASCII/UTF-8 meskipun deklarasi XML menyebut UTF-16. Encoding bukan penyebab kasus ini.

## Perbaikan terbatas

`src-tauri/src/windows_background_scheduler.rs` mengenali hasil ekspor valid yang tidak memuat Enabled sebagai kondisi default aktif, serta tetap menolak Enabled=false/0. Pemeriksaan status dan kecocokan task menggunakan mekanisme yang sama. Tidak mengubah trigger, interval, akun, kredensial, runner, backup engine atau desain aplikasi.

Tiga tes regresi ditambahkan: ekspor default aktif, task/trigger yang dinonaktifkan, dan bentuk ekspor Windows aktual. Suite Rust: **81 lulus / 1 diabaikan**. Tes Credential Manager yang diabaikan sudah pernah dijalankan secara terpisah pada siklus sebelumnya.

## Bukti

Direktori `src-tauri/target/qa019-independent/scheduler-second`:

- `windows-task-output.bin`: XML hasil ekspor Windows.
- `windows-task-encoding.json`: prefix byte dan hasil query.
- `windows-runtime-verified.json`: jadwal alami r4, UI tertutup, satu file baru, checksum/manifest/SQLite valid, data 5 nota dan 4 pembayaran utuh.
- `rust-regression.log`: hasil Rust setelah perbaikan.
- `windows-r6-build-result.json`: hasil build koreksi, apabila sudah selesai.

Paket r4 asli tidak ditimpa. Build r6 tetap memakai versi 0.1.9, identitas QA dan frontend r3 beku.

## Retest paket r6 selesai

Installer r6 berhasil memperbarui aplikasi QA tanpa uninstall. Sebelum menambah data skenario baru, kelima nota awal dan konfigurasi tetap identik. Status registered menjadi true dan UI menampilkan "Terdaftar pada sistem". Perubahan mingguan ke harian serta penyimpanan ulang tidak menulis ulang definisi task; hanya satu task OS aktif.

Jadwal alami 11.44 WIB menghasilkan satu file Google baru ketika GUI tertutup. Unduhan, checksum arsip, manifest, checksum SQLite dan integrity_check lulus; 6 nota/4 pembayaran sesuai data sebelum jadwal. Satu nota tambahan adalah data QA baru untuk membuktikan snapshot perubahan, bukan perubahan nota existing. Siklus berikutnya tidak menduplikasi file. Jadwal awal nonaktif dipulihkan dan task uji tersisa nol.

Status: **PASS_NATIVE_WINDOWS** untuk perbaikan status dan **PASS_SCHEDULER_RUNTIME** untuk eksekusi alami normal r6. Bukti terpisah: `windows-r6-setup.json`, `windows-r6-scheduler-ui.json`, `windows-r6-runtime-verified.json` dan `windows-r6-cleanup-os.json`.
