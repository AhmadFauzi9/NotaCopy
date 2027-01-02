# Penyempurnaan Smart Input — Tahap C

Tanggal: 1 Januari 2027. Baseline: source QA 0.1.9 terbaru beserta semua penyempurnaan UI/ATK yang telah disetujui. Pemilik mengaktifkan kelanjutan Tahap C; pekerjaan ini tidak mengaktifkan AI, VN, lisensi atau build distribusi.

## Audit dan masalah yang dibuktikan

Baseline pengujian keseluruhan: 601 Vitest. Corpus baru mula-mula berisi 26 kasus: 18 gagal dan 8 lulus sebelum perbaikan. Corpus kemudian diperluas menjadi 86 kasus. Temuan pada parser/usulan sebelum penyimpanan:

| Temuan | Contoh | Perbaikan |
|---|---|---|
| Sebagian jumlah dapat terlewat | `fc a4 10 lembar 20 lembar satu sisi`, `pulpen 2 pcs 3000` | Meminta klarifikasi; tidak membuat usulan angka parsial |
| Satuan kemasan tertukar dengan satuan katalog | `pulpen 2 pak`, padahal unit pcs | Meminta jumlah dalam satuan katalog; tanpa konversi otomatis |
| Beberapa layanan tanpa pemisah | `pulpen 2 pcs pensil 3 pcs` | Meminta pemisah yang jelas, tidak memilih salah satu diam-diam |
| Nama katalog mengandung kata pemisah | `Cetak dan jilid 2 paket` | Nama master tetap utuh; bisa digabung dengan item lain setelah pemisah |
| Daftar item per baris | `pulpen 2 pcs` lalu baris baru `pensil 3 pcs` | Baris baru diproses sebagai pemisah, lalu validasi setiap item tetap berjalan |
| Koreksi belum memeriksa satuan item tujuan | `ubah item 2 3 pak` untuk Pulpen/pcs | Memakai identitas dan satuan item tujuan; salah satuan ditolak |
| Koreksi jumlah mengandung layanan berbeda | Mengoreksi Fotokopi tetapi menyebut Pulpen | Meminta Edit item untuk perubahan layanan, tidak hanya mengambil jumlahnya |
| Typo katalog dapat dialihkan ke barang baru | `pulpeen 2 pcs` | Kandidat Pulpen tetap melalui konfirmasi katalog; tidak dibuat menjadi master baru |
| Usulan lama ambigu | Source usulan menyebut dua jumlah | Adapter tetap menolak walaupun issue dihapus; membuka form mereset parameter yang perlu diisi ulang |

Temuan merupakan bug P2 pada interpretasi/usulan Smart Input; pengujian tidak membuat transaksi atau pembayaran nyata untuk mereproduksinya. Tidak ada klaim bahwa database usaha sebelumnya telah terkena dampak.

## Perilaku yang dipertahankan

- Sisi gabungan yang jelas tetap satu item: `fc a4 1 sisi 10 lembar dan 2 sisi 20 lembar`.
- Sinonim fotokopi dan angka yang sudah didukung tetap digunakan; angka typo tidak ditebak menjadi nilai lain.
- Satuan berasal dari katalog. Label hitungan umum `buah`/`satuan` tetap diterima sesuai kompatibilitas existing; `pak`, `dus`, `rim` dan kemasan lain tidak dikonversi otomatis menjadi pcs.
- Nama/kode yang sama tetap meminta pilihan identitas, bukan digabung atau dipilih otomatis.
- `Kertas HVS 2 rim` dan jawaban lanjutan `2 rim` bekerja jika unit layanan di katalog memang rim.
- `yang tadi jadi 3 pcs` dapat memperbaiki jumlah ATK; beberapa item tetap mengikuti pilihan acuan/konteks existing.
- Item dari percakapan tetap masuk workspace sementara. Penyimpanan nota/pembayaran harus melalui alur konfirmasi existing. Tidak membuat repository/engine pembayaran baru.
- Layanan yang belum dikenal masih boleh melalui alur Custom/ATK existing dengan pengisian harga dan persetujuan pengguna; kecocokan katalog tidak dialihkan ke custom diam-diam.

## File produk yang berubah

| File di `src/features/smart-input/domain/` | Peran perubahan |
|---|---|
| `itemSyntax.ts` (baru) | Pemeriksaan jumlah/satuan, identitas beberapa layanan, dan pemisah yang menghormati nama katalog |
| `parser.ts` | Klarifikasi kasus ambigu, daftar per baris, konteks koreksi, unit katalog |
| `conversation.ts` | Identitas item tujuan serta koreksi jumlah bersatuan |
| `followUp.ts` | Jawaban satuan katalog dan pencegahan pengalihan typo/ambigu ke custom |
| `adapter.ts` | Pertahanan ulang pada source usulan sebelum menjadi item |
| `numericInput.ts` | Reset parameter usulan lama yang ambigu ketika masuk form |
| `corpusC.test.ts` (baru) | 86 regresi corpus; fixture katalog/data terisolasi |

Skrip browser: `scripts/smart-corpus-c-smoke.mjs`. Dokumentasi konteks, roadmap, keputusan, progress, implementasi Smart Input dan testing diperbarui. Perubahan pengguna pada file lain dipertahankan.

Tidak ada perubahan pada komponen UI, CSS, database/schema, perhitungan Rupiah, snapshot nota, pembayaran, laporan, backup/scheduler, identitas, signing, versi atau dependency.

## Hasil aktual dan bukti

| Pemeriksaan | Hasil |
|---|---|
| Typecheck | PASS_AUTO |
| Lint | PASS_AUTO |
| Seluruh Vitest | PASS_AUTO, 687 tes pada 73 file (601 baseline + 86 regresi) |
| Frontend build | PASS_AUTO; warning ukuran chunk existing masih ada |
| Rust host | PASS_AUTO, 91 lulus/0 gagal; 1 diabaikan karena tes membutuhkan entri Windows Credential Manager terisolasi. `cargo test --offline --locked --manifest-path src-tauri/Cargo.toml --lib` |
| Browser | PASS_BROWSER, 320/399/768/1440 × terang/gelap |
| Pesan invalid | 6 pesan × 8 kombinasi tidak membuat item atau usulan custom |
| Pesan campuran | Fotokopi gabungan sisi + Pulpen + Pensil dalam satu pesan tiga baris, jumlah/identitas tetap |
| Koreksi dan Undo | Jumlah ATK diperbarui; salah satuan mempertahankan item; Undo memulihkan perubahan |
| Typo | `pulpeen` membutuhkan review sebelum ditambahkan, bukan barang baru |
| Visual | Computed style panel, input chat dan tab cocok dengan baseline; hash 57 file UI/CSS identik |

Artefak lokal di `src-tauri/target/smart-corpus-c-2027-01-01/`: `before.json`, `results.json`, `corpus-results.json`, screenshot `before-*`, `after-*`, `conversation-*`, `ui-before-sha256.json`, `ui-hashes-identical.json`. Log seluruh pemeriksaan frontend ada di `src-tauri/target/catalog-groups-2027-01-01/`; salinan disimpan bersama bukti Tahap C.

[Daftar 86 kasus corpus dan delapan pengujian browser](HASIL_UJI_SMART_INPUT_TAHAP_C_2027_01_01.csv) mencatat hasil per skenario. Jumlah corpus tidak dijumlahkan lagi dengan 687 Vitest karena sudah termasuk di dalamnya. Log `rust-host.log` merupakan tes host, bukan bukti scheduler berjalan alami pada Windows/Android, login Google Drive nyata, atau penerimaan aplikasi terpasang. Tes host memakai fixture/temp database sesuai harness existing; tidak menguji nota usaha pengguna.

Perbandingan visual ini mencakup panel kosong dan style yang diukur serta interaksi di atas. Tidak mengklaim pixel-perfect seluruh aplikasi atau pengujian perangkat fisik. Browser memakai konteks/data demo terisolasi; katalog demo awal pemilik dan data usaha tidak diubah.

Selama perbaikan, regresi `Jilid 2 buah` sempat gagal karena pemeriksaan satuan terlalu ketat; sinonim hitungan umum dipertahankan dan tes diulang. Corpus juga membuktikan pengalihan typo ke custom sebelum diperbaiki. Hasil akhir di tabel berasal dari pengulangan sesudah perbaikan, bukan hasil baseline.

## Panduan uji web dengan bahasa umum

Gunakan mode demo di http://127.0.0.1:5174/buat-nota. Ini langkah tinjauan kenyamanan; pengujian otomatis di atas sudah dijalankan.

1. Di **Pengaturan → Layanan & harga → Barang ATK/Jasa**, pastikan Pulpen dan Pensil sudah memiliki harga. Untuk contoh, Pulpen Rp2.000 dan Pensil Rp1.000. Simpan melalui tombol existing.
2. Buka nota baru, pilih **Smart Input**. Kirim pesan ini dengan tiga baris:

   ```text
   fc a4 1 sisi 5 lembar dan 2 sisi 3 lembar
   pulpen 2 pcs
   pensil 3 pcs
   ```

3. Jika nama item ditanyakan, pilih **Lewati** atau isi nama. Setelah semua pertanyaan selesai, periksa tiga item: fotokopi 5 satu sisi + 3 dua sisi, Pulpen 2, Pensil 3.
4. Kirim `ubah item 2 4 pcs`. Jumlah Pulpen menjadi 4. Kirim `ubah item 2 3 pak`; aplikasi meminta satuan yang benar dan jumlah Pulpen tetap 4.
5. Kirim `undo`. Perubahan terakhir pada item dipulihkan, bukan pesan klarifikasinya.
6. Kirim `pulpen 2 pcs 3 pcs` atau `pulpen 2 pcs 3000`. Aplikasi meminta pesan diperjelas; tidak ada item baru.
7. Kirim `pulpeen 2 pcs`. Jika Pulpen satu-satunya kandidat, periksa nama yang dikenali lalu konfirmasikan melalui review. Jika beberapa nama mirip tersedia, pilih identitas yang benar. Jangan berharap semua typo diperbaiki otomatis.
8. Untuk nama layanan seperti **Cetak dan jilid**, daftarkan dan beri harga melalui pengaturan, satuan misalnya paket. Pesan `Cetak dan jilid 2 paket` harus merujuk satu layanan tersebut.

Tidak perlu menyimpan nota percobaan untuk meninjau percakapan. Gunakan alur batal/buang sesi existing setelah selesai; jangan memakai nota pelanggan nyata.

## Batas dan roadmap berikutnya

Smart Input masih parser berbasis aturan, belum AI/LLM atau transkripsi suara. Tidak menjamin semua bahasa, typo, penamaan katalog atau kemasan dimengerti. Pesan yang kurang jelas tetap meminta klarifikasi; konversi satuan tidak ditambahkan.

**Posisi: penyempurnaan Tahap C ini selesai pada source/web dan siap ditinjau; belum penerimaan native atau penutupan semua kemungkinan bahasa.** Berikutnya: tinjauan hasil C, lalu QA native source terbaru (A) setelah izin paket. Eksperimen AI Offline (D), integrasi E, VN/Model Manager F/G memerlukan instruksi tahap berikutnya. H stabilisasi, I lisensi masih ditunda, J beta, K penjualan, L pemeliharaan tetap mengikuti gate master. AI Offline dan VN Pro tetap wajib nyata sebelum dijual.

Tidak membuat installer Windows/APK, menaikkan versi, mengunduh model atau push GitHub.
