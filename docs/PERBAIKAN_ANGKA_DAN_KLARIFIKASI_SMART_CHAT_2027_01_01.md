# Perbaikan angka dan klarifikasi Smart Chat

Tanggal1Januari2027, QA0.1.9 source terbaru. GoalSI, perbaikan terarah TahapC setelah konsolidasi atas instruksi pemilik. Bukan aktivasi seluruh enhancementAI/VN atau build paket native. [Audit sebelumnya](AUDIT_VARIASI_PESAN_SMART_CHAT_2027_01_01.md) tetap riwayat sebelum perbaikan.

## Perubahan yang diterapkan

1. Angka diperiksa sebelum normalisasi mengekstrak sebagian karakter. `1O`, `25O`, `2S`, `1e3`, minus/plus, pecahan, pemisah rusak dan integer terlalu besar menghasilkan klarifikasi; tidak menjadi1/25/5atauangka lain. Kode/nama master dan ukuran kertas yang mengandung angka/tanda hubung tetap dikenali sebagai identitas, bukan nominal negatif.
2. Pemeriksaan dipakai pada pesan awal, konteks/koreksi, jawaban lanjutan dan pembentukan customservice. Tidak membuat parser keuangan kedua. Nama pelanggan/catatan dan nama item bebas tetap diperlakukan sebagai metadata, bukan jumlah.
3. Usulan lama yang mengandung angka salah tidak dapat diloloskan dengan jawaban umum `Isian sudah benar`; membuka form edit mereset parameter angka dan sisi agar wajib diisi ulang. Mencentang peringatan saja tetap tidak menghasilkan item valid. Usulan baru yang angkanya salah tidak dibuat. Pesan kesalahan angka saat ada pertanyaan lanjutan ditampilkan melalui percakapan existing.
4. `a4 50 lembar` pada nota kosong menjadi usulan belum lengkap yang mempertahankan A4/50, lalu meminta layanan. Setelah layanan dipilih, jumlah tidak ditanyakan ulang; sisi yang belum diketahui tetap ditanyakan. Tidak memilih fotokopi/print/harga diam-diam. Konteks item sebelumnya tetap memerlukan review atau pilihan acuan bila beberapa item.
5. Alias `fotocpy` dikenali sebagai fotokopi; tidak menebak sisi atau memperbaiki angka dengan fuzzy. Typo lain tetap sesuai alias/mekanisme existing dan tidak dijamin semuanya dipahami.
6. Pembayaran meminta satu nominal/satu metode yang jelas. Instruksi campur/sisa kata seperti `bayar 20000 tunai transfer` tidak mengutamakan salah satunya diam-diam. Rupiah20.000/20rb/dua puluh ribu yang valid tetap berjalan.
7. Koreksi item tidak membuang `issue` parser. Koreksi tarif yang berulang atau masih mempunyai sisa instruksi ditolak; tarif satu dan dua sisi yang disebut jelas tetap dapat dikoreksi bersama. Tidak mengubah aturan bayar/DP/nomor nota/schema/engine.

## File produk dan pengujian

| File | Perubahan |
|---|---|
| src/features/smart-input/domain/numericInput.ts | Validasi bentuk angka sebelum normalisasi, identitas master dikecualikan |
| domain/aliases.ts | Aliasfotocpy |
| domain/parser.ts | Guardangka, pelestarian ukuran/jumlah belum lengkap, koreksi/payment yang jelas |
| domain/conversation.ts | Guard sebelum regexkoreksi/konteks |
| domain/followUp.ts | Guard jawaban/customservice dan konfirmasi usulan lama |
| components/SmartInputPanel.tsx | Pesan klarifikasi angka pada percakapan pending; strukturJSX/CSS tetap |
| components/DynamicForm.tsx | Reset angka usulan lama yang sumbernya salah saat masuk edit; pola/layout form tetap |
| domain/ambiguousInput.test.ts | 35regresi baru, termasuk originalfixture nonmutasi |
| scripts/smart-ambiguous-input-smoke.mjs | Browser terisolasi, geometri/style, alur klarifikasi dan invalidinput |

Pathdomain/components di tabel mengacu `src/features/smart-input/`. Dokumentasi konteks/roadmap/progress/testing dan ketentuan laporan pada AGENTS/masterprompt ikut diperbarui. Perubahan pengguna sebelumnya dipertahankan.

## Hasil pengujian aktual

| Pemeriksaan | Hasil dan batas |
|---|---|
| Seluruh Vitest | PASS_AUTO536tes/68file; baseline501+35regresi baru |
| Typecheck | PASS_AUTO exit0 |
| Lint | PASS_AUTO exit0 |
| Frontend build | PASS_AUTO exit0; warning chunk>500kB existing |
| Browser | PASS_BROWSER8kombinasi:320/399/768/1440×Terang/Gelap |
| Angka salah sebelum ada item | 5pesan×8kombinasi tidak membuat item/usulanpending/konfirmasiangka parsial |
| Koreksi salah pada item existing | 5pesan×8kombinasi mempertahankan isi item, tanpa usulan koreksi salah |
| Alur `a4 50 lembar` | Layanan diminta, nama item opsional dapat dilewati, angka salah ditolak, Dua sisi menghasilkan50lembar |
| Typofotocpy |20lembar dikenali, sisi tetap dipilih; tidak membuat layanan baru |
| Nominal valid |20rbTransfer masuk workspace sementara; tidak simpan nota/pembayaran keSQLite |
| Desain |8screenshot sebelum/sesudah kosong; computedstyle panel (warna/padding/radius/font/dimensi) identik; tanpaCSS diubah, tanpa overflow/rootpageerror pada matriks |
| Rust/Kotlin/native/Drive | SKIPPED/NOT VERIFIED revisi baru; tidak ada perubahanRust/Kotlin/schema/scheduler. Hasil lama tidak disalin sebagaiPASSbaru |

Bukti: `src-tauri/target/smart-chat-fix-2027-01-01/` (lokal, diabaikanGit): before.json, before/after-*-*.png, messages-*-*.png, browser-results.json, logtypecheck/lint/vitest/frontend-build/browser, source-change-verification.json. Screenshot399gelap/terang diperiksa secara visual. Geometri/style panel identik, tetapi hashPNG seluruh screenshot tidak semuanya identik; tidak diklaim pixel-perfect global atau sertifikasi semua tampilan/kontras. SourceCSS/aset/native dicocokkan dengan hash baseline terpisah.

Temuan saat pengembangan: tes kodeCT-80 awalnya gagal karena normalisasi mengubah bentuk identitas sebelum pemeriksaan ulang; helper kini mengecualikan bentuk asli serta bentuk normalisasinya, regresi lulus. Assertionbrowser awal mengasumsikan `Rp20.000` tanpa spasi; diformatIntl sebagai `Rp 20.000`, assertion diperbaiki tanpa mengubah produk. Hasil akhir di atas berasal dari pengulangan setelah perbaikan.

## Panduan tinjauan web

Gunakan mode demo pada `http://localhost:5173/buat-nota`; data usaha tidak perlu dipakai. Tes teknis di atas tidak perlu diulang seluruhnya oleh pemilik; langkah ini untuk menilai kenyamanan percakapan.

1. Buka **Buat Nota → Smart Input** pada nota baru.
2. Kirim **a4 50 lembar**. Aplikasi meminta layanan; pilih FotokopiA4 yang tersedia. Bila menanyakan nama item, pilih **Lewati** jika tidak diperlukan.
3. Ketika ditanya sisi, kirim **1O** dengan hurufO. Pesan harus menjelaskan angka belum jelas; tidak ada item baru.
4. Pilih **Dua sisi**. Rekap harus menunjukkan50lembar, bukan1atauangka lain. Tarif mengikuti katalog demo yang sedang dipakai.
5. Kirim **yang tadi jadi -5**, lalu **ubah item 1 tarif dua sisi 25O**. Item sebelumnya tetap dan munculklarifikasi.
6. Kirim **fotocpy a4 20 lembar**. Layanan dikenali, sisi masih diminta bila belum jelas. Pilih sisi, lalu periksa20lembar.
7. Kirim **bayar 20000 tunai transfer**. Aplikasi meminta nominal/metode yang jelas. Kirim **bayar 20rb transfer** untuk menyiapkan nominal valid; belum menjadi pembayaran tersimpan sampai workflow konfirmasi penyimpanan.
8. Batalkan/buang sesi percobaan melalui alur existing setelah selesai. Tidak perlu menyimpan nota hanya untuk meninjau perilaku.

Tidak ada build/installEXE/APK, kenaikanversi, perubahanidentity/signing, reset/uninstall, perubahanakunGoogle atau push. Paket r7/code1014 tetap tidak memuat perbaikan source ini.

## Batas dan roadmap berikutnya

SmartChat masih berbasis aturan. Perbaikan ini tidak membuktikan seluruh bahasa/typo, katalog pengguna, percakapan panjang atau semua perangkat. Input yang maksudnya tidak jelas tetap meminta klarifikasi; tidak ada janji selalu memahami tanpa koreksi. Tidak ada AI/model/STT yang diunduh atau diaktifkan.

Posisi: **subset perbaikan TahapC selesai pada source/web; seluruh TahapC belum ditutup.** Urutan master tetap:

1. **A — QA0.1.9 terbaru:** kemas/uji native setelah instruksi tahap build, termasuk ikon, backup satu/jadwal dan regresi perbaikanChat; tutup gapS04–S08 sesuai lingkungan.
2. **B — Custom Item & ATK:** auditdelta/reuse once/master/unit; bukan stok.
3. **C — sisaSmartInput/ChatStandar:** perluas corpus representatif, katalog/alias mirip, pesan bertentangan, konteksmulti-turn; perbaikanangka ini tidak menutup semuanya.
4. **D/E — eksperimen lalu integrasiAIOffline:** model/runtime/lisensi/benchmark dahulu; kandidat bukan final.
5. **F/G — VNOffline dan ModelManager:** bukti suara/native/resource sebelum integrasi/penerimaan.
6. **H — stabilisasi**, **I — lisensi/distribusi** (pembahasan ditunda), **J — beta**, **K — launch**, **L — maintenance**.

Rekomendasi tetap TahapA penutupanQA source terbaru. Daftar ini bukan instruksi menjalankan seluruh milestone otomatis. AI/VNPro wajib nyata sebelum dijual; PWAiOS hanya rencana masa depan. Setiap laporan pengembangan/perbaikan berikutnya wajib menyertakan posisi dan roadmap ini sesuai arahan pemilik.
