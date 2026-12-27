# Workflow Simplification & Smart Chat Enhancement v2

Pembaruan 26 Desember 2026. **Workflow v2 selesai untuk cakupan pengujian di bawah.** Scope: navigasi, checkout, konteks Smart Chat, riwayat Dynamic Form, rincian Kalkulator, audit data bersama dan QA. Smart Voice/model, sinkronisasi, Arsip dan Goal05 tidak dikerjakan.

## Perubahan workflow

| Sebelumnya | Sekarang |
| --- | --- |
| Buat Nota diakses melalui tindakan halaman/sidebar; Pengaturan di bottom navigation | Buat Nota menjadi tindakan tengah; Pengaturan di header, akses sekunder tetap |
| Nominal pembayaran selalu ditampilkan | Pilih Lunas, DP / Sebagian atau Belum Bayar; nominal DP hanya ketika dipilih |
| Status awal Menunggu untuk nota baru | Biasa Selesai, tertunda Menunggu; pengambilan harus dikonfirmasi |
| Form chat hilang setelah diterapkan | Kartu riwayat ringkas, dapat dibuka dan Edit Item dengan ID yang sama |
| Koreksi terutama menyebut nomor item | Konteks terbatas nota aktif; referensi ambigu meminta pilihan |
| Ringkasan Kalkulator kurang menjelaskan tarif satuan | Setiap sisi nonnol menampilkan lembar × tarif aktual = subtotal |
| Handoff draft dapat mengandalkan rekonstruksi snapshot lembar | Metadata editor mempertahankan halaman/rangkap, metode, override dan diskon item |

Alur utama: Buat Nota → masukkan layanan → Bayar / Simpan → pilih pembayaran → Simpan & Cetak Nota. Simpan tanpa Cetak dan Simpan Draft tetap tersedia. Nama pembeli tidak wajib disimpan sebagai pelanggan. Pembayaran/piutang, K01–K05, nomor nota atomik dan snapshot historis tidak berubah.

## Audit satu sumber data

| Data / proses | Sumber yang dipakai bersama | Batas |
| --- | --- | --- |
| Layanan aktif, kode, favorit, ukuran/default dan tarif/grosir | Provider katalog → CatalogRepository native SQLite atau mock browser | Smart tidak mempunyai master alternatif |
| Tarif otomatis per ukuran | Resolver katalog/layanan yang sudah ada | Perubahan master berlaku pada hitungan baru, bukan menulis ulang transaksi lama |
| Perhitungan manual/cepat/Smart/Dynamic Form | InvoiceDraftItem → itemCalculation → calculationEngine | Parser hanya menyusun parameter, tidak menentukan rumus/harga |
| Kalkulator | Engine yang sama dengan parameter layanan/ukuran/override/diskon | Pengaturan grosir hanya melalui tautan ke Pengaturan |
| Draft/final/pembayaran | InvoiceBuilder → repository transaksi yang sama | Konfirmasi penyimpanan final tetap eksplisit |
| Preview/cetak/PDF/cetak ulang | ReceiptDocument/renderer dan snapshot transaksi lama | Tidak mencetak metadata percakapan atau detail internal |

Uji perubahan master melalui UI membandingkan hasil manual dan Smart: tarif normal, harga grosir, override dua sisi independen dan halaman/rangkap. Transaksi historis dibandingkan persis sebelum/sesudah; katalog QA dipulihkan pada akhir pengujian. Bukti: `docs/testing/smart-ux/shared-*-result.json`.

## Grammar dan perlindungan konteks

- `Potocopy A4 satu sisi 50 lembar`: data lengkap masuk rekap menggunakan katalog aktif.
- `Potocopy F4 35 lembar`: meminta sisi, kemudian kartu tetap ada setelah konfirmasi.
- `F4 25 lembar`: usulan baru mengikuti layanan/sisi yang dipilih dari konteks; tetap meminta pemeriksaan. Jika ada beberapa kemungkinan, pilih item rujukan.
- `Tambah 10 lembar`: pilih menambah kuantitas item atau membuat item baru. Tidak diam-diam menambah item.
- `Yang tadi jadi 50`, `Ganti F4`, `Bukan A4 tapi F4`: koreksi lewat form; beberapa kandidat harus dipilih. Gabungan sisi/halaman-rangkap memerlukan koreksi rinci jika jumlah tidak jelas.
- `Sama seperti tadi`: usulan baru yang masih dikonfirmasi.
- `Yang dua sisi hapus`: hanya langsung jika tepat satu item cocok; jika lebih dari satu, klarifikasi.
- `Harga satu sisinya 250`: override satu sisi pada item; dua sisi tetap mengikuti nilai sebelumnya/otomatis.
- `Diskon lima ribu`, `DP dua puluh ribu`: memakai parser angka dan validasi lama; metode pembayaran diminta jika belum diberikan. Belum ada pembayaran sah sebelum Simpan.
- `Jadi berapa semuanya?`: menampilkan total sementara, tanpa menyimpan transaksi.
- `Lanjutkan nota tadi`: hanya konteks nota aktif; bila kosong, pengguna diminta membuka draft dari Transaksi. Tidak mencari nota pelanggan lain.

Alias dan pencocokan satu edit/transposisi hanya untuk kata nama layanan minimal lima huruf dari katalog aktif. Pencocokan samar meminta pemeriksaan; beberapa nama mirip tidak dipilih diam-diam. Angka seperti `25O`, `1O` atau `2S` tidak diubah menjadi nominal/kuantitas tebakan.

Pilihan klarifikasi menyimpan fingerprint item; perubahan rekap sebelum memilih membatalkan penerapan pilihan lama. Form memakai entryId/itemId, guard sinkron mencegah konfirmasi ganda. Membuka kartu tidak menambah item. Item terhapus/diurungkan ditandai; Edit Item hanya tersedia selama item ada. Undo 10 perubahan sesi, tombol nonaktif bila tidak cocok dengan ruang kerja terbaru.

## Persistensi tanpa migration baru

InvoiceSession versi1 menerima `smartInput` dan `orderStatus` opsional. Draft menerima `editorContext` versi1 yang memuat item editor dan riwayat Smart. Native repository sudah menyimpan payload JSON ini; tabel/migration/schema4 tetap. Konteks pulih dari sesi/draft yang didukung. Transaksi final hanya menyimpan data bisnis/snapshot dan tidak menyimpan editorContext percakapan.

Riwayat dibatasi 40 entri terbaru termasuk pesan/kartu. Satu pesan maksimal 15 layanan; pending form tidak dibuang oleh pemangkasan. Batas item nota tetap 500. Riwayat bukan audit finansial permanen. Metadata chat yang tidak valid diabaikan; validasi data transaksi tetap memakai jalur lama. Audio/model tidak disimpan atau diunduh.

## Pengujian dan bukti

Skrip baru: `scripts/workflow-v2-smoke.mjs` dan `scripts/calculator-v2-handoff-smoke.mjs`. Pengujian native memeriksa identifier QA dan kecocokan asset executable/APK dengan `dist`; bukan browser demo. DB pengguna tidak digunakan. Fixture final dibatalkan pembayarannya bila perlu, masuk Tempat Sampah lalu dipurge melalui UI; nomor tetap dicadangkan.

Uji Simpan & Cetak menggunakan interceptor permintaan cetak untuk menghitung satu permintaan/satu transaksi/satu pembayaran. Ini menguji dispatch serta penutupan preview tanpa nota ganda, bukan bukti print job/hasil kertas fisik baru. PDF export dan Chromium print diuji terpisah pada A4/A5/A6/F4/Thermal58/Thermal80/Custom, termasuk A6 panjang tujuh halaman.

Temuan yang diperbaiki: layout shell harus memakai pathname dari React Router. Membaca pathname global tanpa berlangganan perubahan rute dapat meremount editor ketika data provider berubah setelah native save, sehingga preview hilang. Uji kini memulai dari Transaksi sebelum Buat Nota. Pemulihan checkout juga menentukan pilihan Lunas/DP dari uang diterima dan total aktual; tidak mengembalikan pembayaran penuh sebagai DP.

Screenshot browser/native dan JSON hasil tersimpan di `docs/testing/workflow-v2/`. Screenshot perangkat menggunakan ADB screencap; emulasi viewport dicatat terpisah dari sentuh/rotasi/IME fisik. Bukti sebelum Android pertama layar gelap ditolak dan diambil ulang setelah pengguna membuka HP. Screenshot chat sebelum v2 juga tersedia sebagai referensi historis di `docs/testing/smart-ux/`, bukan diklaim hasil build v2.

## Batas yang tetap terbuka

T08 instalasi Windows bersih tetap NOT VERIFIED/release gate. Power-loss nyata, penggunaan jangka panjang, seluruh printer/keyboard/perangkat tidak disimpulkan PASS. Keyboard fisik versi sebelumnya memiliki bukti tersendiri; build v2 tidak otomatis mewarisi status pengukuran fisik baru. Smart Voice/STT/model ditunda. Drive Backup tetap rencana Pro; sinkronisasi PC–HP hanya FUTURE RESEARCH ONLY dan tidak diimplementasikan.

## Penyerahan

Windows QA: `src-tauri/target/lifecycle-qa/notacopy-workflow-v2-qa.exe`, 11.739.648 byte. Identifier `id.notacopy.lifecycleqa`. Jalankan executable langsung; tidak memerlukan Vite/XAMPP. SHA-256 `11162159B927B40F46DCF8DBC83787A9AB75F55AFA33146C72E0EAE440795992`.

Android ARM64 QA: `src-tauri/target/lifecycle-qa/notacopy-workflow-v2-arm64-qa.apk`; keluaran build identik di `src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk`. Identifier `id.notacopy.app.goal04qa`. Release dioptimalkan, ditandatangani untuk QA internal; bukan paket distribusi komersial. Terpasang melalui install-r pada Redmi Note9 Android12. Ukuran awal 13.303.041 → final **13.307.009 byte**, bertambah 3.968 byte / sekitar 0,030%. Hanya ABI arm64-v8a, tanpa model suara. SHA-256 `4D6E467795F49341E0425A92C0F7416D45DEA28E9FF7202627D7C0C3AE277CFB`.

Payload APK: native library 10.668.952 byte; DEX terkompresi 1.455.055; resource terkompresi 1.025.063; assets 1.381; lainnya 27.942; overhead archive 128.616. Frontend/font/PDF dibundel di native library. Rincian: `testing/workflow-v2/apk-size-final.json`.

| Acceptance / quality gate | Status | Bukti dan batas |
| --- | --- | --- |
| Navigasi lima menu, Buat Nota utama, Pengaturan header, tanpa breadcrumb/Mode offline | PASS | workflow-v2 browser/Windows/Android; mode demo browser tetap ada |
| Pilihan Lunas/DP/Belum Bayar, nama opsional, Simpan tanpa Cetak/Draft | PASS | workflow-v2, Smart draft/final dan pembayaran; uang tidak dicatat sebelum final |
| Biasa Selesai, tertunda Menunggu, penyerahan eksplisit | PASS | Tiga fixture status pada browser/SQLite Windows/Android, tanpa pembayaran anonim |
| Riwayat form, edit ID stabil, batal/hapus/undo, tidak ganda | PASS | workflow-v2; konfirmasi dua kali tetap satu item, membuka kartu tidak menambah item |
| Konteks, alias/typo, ambiguitas aman dan tidak bocor antar-nota | PASS untuk korpus tercatat | 26 unit konteks baru serta UI workflow-v2; tidak mengklaim semua bahasa dipahami |
| Katalog/tarif/ukuran/grosir/override/engine/repository bersama | PASS | shared-data browser/Windows/Android dan unit paritas; master QA dipulihkan, historis identik |
| Tarif satuan Kalkulator dan handoff lengkap | PASS | calculator-*-result: 7 halaman × 3 rangkap, 3 satu/9 dua; 777/888; diskon100; total10.223 |
| Draft dan checkout pulih setelah restart | PASS | smart-session Windows executable restart / Android force-stop-reopen; item/chat sama, Lunas pulih sebagai Lunas, tidak ada nota/payment baru |
| Simpan & Cetak tidak membuat nota/payment ganda | PASS | save-print-*-result; satu request dicegat untuk penghitungan, satu nota dan satu pembayaran; preview tetap tampil |
| Lifecycle/pembayaran/piutang/laporan/K01–K05, error/rollback UI | PASS untuk skenario tercatat | lifecycle browser/native; trigger gagal simpan Windows nyata, tidak sukses palsu; data lama utuh |
| Backup/restore/integritas | PASS untuk integration regression | 16 Rust test, termasuk rollback, checksum, registry dan restore; tidak mengklaim dialog backup/restore fisik baru pada v2 |
| PDF dan pipeline Chromium print tujuh ukuran | PASS | PDF.js memeriksa teks/nominal/logo/dimensi/item; A6 panjang tujuh halaman; bukan hasil cetak fisik baru |
| Responsif dan chat panjang/rekap/fokus | PASS | Native empat viewport workflow-v2 dan enam kondisi Smart UX; tidak menyamakan emulasi dengan rotasi sensor |
| Keyboard HP fisik pada APK final | PASS | Konfirmasi pengguna + mInputShown=true + DOM visible/fokus TEXTAREA + screenshot; tidak memakai injeksi tombol ADB |
| Typecheck/lint/frontend build | PASS | quality-gates.json dan log, lint tanpa warning; peringatan chunk frontend/PDF >500KB tetap dicatat |
| Unit test | PASS | 147 test / 15 file; unit.log |
| Cargo fmt/check dan Rust test | PASS | Log/quality-gates.json; 16 Rust test lulus |
| Build Windows QA / ARM64 QA serta data sesudah update | PASS | Asset kedua runtime cocok `index-4pRBePc9.js`; before/after transaksi/katalog/settings/sesi identik |
| T08 Windows bersih, power-loss nyata, penggunaan jangka panjang | NOT VERIFIED | Release gate/batas lama tetap, bukan bug v2 yang ditutupi |
| Rotasi sensor fisik dan printer/driver lain pada build v2 | NOT VERIFIED | Viewport landscape serta bukti cetak fisik terdahulu tidak membuktikan semua perangkat |

Keyboard final: tinggi visual 593,81px; input berakhir403,53px; composer411,53px; tindakan518,26px; navigasi mulai529,14px. Tidak overflow horizontal399px. Perangkat tanpa emulasi sebelum keyboard: viewport399×827,34px, navigasi dan tindakan di dalam area. Setelah pengujian, HP ditinggalkan pada Smart Input kosong, tanpa fixture belum tersimpan. Bukti `android-keyboard-result.json`, `android-native-actual.json` dan `android-delivery.json`.

Data transaksi/katalog/settings/sesi sebelum update dibandingkan persis dengan sesudah seluruh suite; sama pada kedua runtime. Nomor fixture final tetap dicadangkan sesuai K01–K05. Tidak menghapus nomor atau mengubah data produksi. Artifact antara dan build yang gagal bukan paket penyerahan.

### Screenshot

- Referensi chat sebelum v2: [Windows build terdahulu](testing/smart-ux/after-windows-1440x1000.png), [Android build terdahulu](testing/smart-ux/after-android-device.png). Ini bukti historis, bukan tangkapan ulang paket v2.
- Sesudah: [Windows chat](testing/workflow-v2/windows-chat-1440.png), [Windows pembayaran](testing/workflow-v2/windows-payment-actions.png), [Kalkulator](testing/workflow-v2/calculator-windows.png).
- [Android percakapan](testing/workflow-v2/android-chat-mobile.png) dan [pembayaran](testing/workflow-v2/android-payment-actions.png) menggunakan emulasi metrik saat suite berjalan.
- [Android viewport perangkat aktual](testing/workflow-v2/android-native-actual.png), [keyboard fisik](testing/workflow-v2/android-keyboard-device.png) tanpa emulasi. Tombol/navigasi terlihat penuh pada ukuran perangkat aktual.
- Browser399/320 dan landscape844 serta JSON masing-masing berada pada folder bukti yang sama.

### File yang diubah

Implementasi: `components/layout/AppShell.tsx`, `features/invoice/InvoiceBuilder.tsx`, `features/calculator/CalculatorPage.tsx`, `domain/models.ts`, `domain/invoiceSession.ts`, `styles/ui-patterns.css`, `styles/smart-input.css`; di fitur smart-input: `domain/aliases.ts`, `normalizer.ts`, `parser.ts`, `conversation.ts`, `session.ts`, `components/SmartInputPanel.tsx`, `SmartFormRecord.tsx`. Test baru `domain/conversation.test.ts`. Tidak ada perubahan Rust/schema/migration/dependency.

Skrip baru workflow-v2 dan calculator-v2-handoff. Skrip Smart draft/final/shared-data/UX/keyboard/session, lifecycle, ux13, printing-pdf dan selector pembayaran disesuaikan dengan workflow baru. Selector label pada skrip legacy android-native/android-financial/workflow lama juga diperbarui; tidak mengklaim seluruh skrip legacy tersebut dijalankan.

Dokumen: ROADMAP, PRODUCT_REQUIREMENTS, WORKFLOW, BUSINESS_RULES, SMART_INPUT, SMART_INPUT_IMPLEMENTATION, UI_UX, TECH_STACK, DECISIONS, TESTING, PROGRESS, PENDING_CONFIRMATIONS, ANDROID serta laporan ini. Workspace tanpa Git; daftar perubahan dicatat manual. Build tidak membuka Goal05. Goal SI penuh tetap menunggu Smart Voice/STT yang ditunda pengguna; penyelesaian workflow v2 tidak mengubah keputusan tersebut.
