# Goal SI - implementasi dan batas pengujian

Pembaruan Tahap C, 1 Januari 2027: [penyempurnaan source/web](PENYEMPURNAAN_SMART_INPUT_TAHAP_C_2027_01_01.md), 687 tes keseluruhan/86 corpus baru. Pemeriksaan itemSyntax dipakai parser, adapter, jawaban lanjutan dan reset form usulan lama; satuan mengikuti katalog, nama berisi dan tidak dipecah, baris baru mendukung multi-item, typo berkandidat tidak menjadi custom otomatis. Koreksi memakai identitas/satuan item tujuan. UI/CSS tidak diubah. Rust host dan browser bukan penerimaan native atau AI/VN.

> Pembaruan konteks 1 Januari2027: penomoran SI.01–SI.10 pada dokumen ini dipertahankan. Parser/Chat existing direuse; SI.07 recorder parsial tidak ditemukan dipanggil UI aktif, SI.08 adapter STT masih unavailable. Keputusan terbaru mewajibkan AIOffline/VNPro sebelum penjualan pertama, menggantikan keputusan paket belum ditentukan/jeda permanen dalam sejarah. Ini belum mengaktifkan eksperimen/download/integrasi. Roadmap kelanjutan: [AI_OFFLINE_AND_VOICE_ROADMAP.md](AI_OFFLINE_AND_VOICE_ROADMAP.md); konteks aktif [MASTER_CONTEXT.md](MASTER_CONTEXT.md). Hasil tes/native di bawah berlaku untuk versi dan grammar yang diuji, bukan klaim AI/VN selesai.

## Penyempurnaan kode layanan dan respons — 27 Desember 2026
Pengujian final native Windows dan Android QA telah dilakukan lewat CDP dengan katalog aktual: FC-A4 50lembar, perubahan3halaman2sisi, konfirmasi50rangkap menghasilkan satu item100lembar. Sesi percobaan dibuang tanpa membuat transaksi/pembayaran; data sebelum/sesudah identik. Bukti chat native dan screenshot docs/testing/service-smart-polish/. Bukan klaim sentuh/IME fisik baru.

Parser existing mengutamakan kecocokan kode master aktif (kode terpanjang yang cocok persis), lalu nama lengkap, baru alias umum. Angka/kode tidak dikoreksi fuzzy; kandidat ganda tetap meminta pilihan. Jawaban lanjutan seperti “Sudah saya bilang fc-a4” dapat memperjelas layanan tanpa kehilangan jumlah sebelumnya. Konfirmasi perpindahan lembar→halaman/rangkap dipersingkat dan tetap wajib. Mode halaman tidak lagi menawarkan tombol Halaman dan rangkap yang berulang. servicePaperLabel mencegah balasan Fotocopy A4 A4. Dynamic Form memakai ChoiceSelect shared untuk layanan/ukuran, tanpa sumber master atau engine baru. Unit dan browser399/1024/1440 mencakup dua layanan A4/F4, kode, perubahan metode/sisi sekaligus, rangkap dan jumlah fisik dari engine aktual. Native terbaru dicatat di TESTING/PROGRESS; Voice/Sync/Goal05 tetap ditunda.

Persetujuan: Goal SI dimulai pada 26 Desember 2026. Pengguna memilih **Smart Chat dahulu dan menunda pengunduhan model/source suara**. Goal 04 tetap membawa T08 instalasi Windows bersih sebagai release gate; power-loss perangkat nyata dan penggunaan jangka panjang belum diverifikasi. Tidak memulai Goal 05.

## Arsitektur aktual

| Komponen | Lokasi | Peran |
| --- | --- | --- |
| Input Normalizer | features/smart-input/domain/normalizer.ts | Normalisasi teks transaksi; teks asli nama/catatan dipertahankan. |
| Intent Parser | domain/parser.ts dan types.ts dalam fitur | Fungsi murni berbasis aturan; katalog disuntikkan, bukan tarif hardcode. |
| Business Rules Adapter | domain/adapter.ts | Memvalidasi proposal, memilih layanan/ukuran aktif, menghasilkan InvoiceDraftItem. |
| Kalkulasi item bersama | src/domain/invoiceCalculation.ts | Helper yang dipindahkan dari InvoiceBuilder, memanggil calculationEngine yang sama untuk manual/chat/form. |
| Dynamic Form | components/DynamicForm.tsx | Melengkapi slot yang kurang/ambigu, sisi radio, angka, ukuran dan override independen. |
| Chat UI/integrasi | components/SmartInputPanel.tsx dan InvoiceBuilder | Memperbarui state workspace editor; tidak mengakses storage. |
| Entitlement | domain/entitlements.ts | Kontrak modular dengan akses terbuka; belum ada pembatasan Basic/Pro/aktivasi nyata. |
| Voice Note | components/VoiceInput.tsx | Rekam sementara, stop/batal/durasi/izin/playback; belum transkripsi. |
| STT Adapter | platform/speechToText.ts | Kontrak availability/transcribe/cancel. Saat ini secara eksplisit unavailable, tidak memakai cloud sebagai fallback. |

Tidak menambah dependency package, tabel, migration atau sistem transaksi. Calculation engine, grosir, snapshot, customer ID, nomor final atomik, piutang dan repository native/mock tetap. Parser/normalizer independen React/Tauri dan menerima katalog, sehingga berpotensi dipakai ulang tanpa membangun aplikasi lain atau framework baru.

## Cara memakai Smart Chat

1. Buat Nota > Smart Input. Input manual tetap dapat dipilih tanpa menghapus item.
2. Tulis contoh `Fotokopi A4 7 halaman 3 rangkap bolak-balik` atau `Fotokopi F4 satu sisi 50 lembar, dua sisi 100 lembar, tambah jilid dua`.
3. Jika data jelas, item ditambahkan; bila kurang/ambigu, form menampilkan isian yang diketahui dan meminta pelengkap. Ukuran/sisi/rangkap tidak ditebak. Pilih Gunakan item sesudah memeriksa.
4. Periksa rekap. Contoh perintah: `ubah item 1 20 lembar satu sisi`, `ubah item 1 tarif dua sisi 888`, `ubah item 1 tarif satu sisi otomatis`, `hapus item 2`, `undo`.
5. Nama pelanggan: `atas nama Bu Rina`; nama hanya pada nota dan tidak memilih customer ID dari kesamaan nama. Pelanggan tersimpan tetap dipilih lewat workflow lama.
6. `catatan Diambil sore`, `diskon 10 persen`, `DP dua puluh ribu tunai` atau `bayar 5000 transfer`. Bila metode belum jelas, muncul form metode. Untuk menghindari bagian yang terlewat, kirim layanan dan metadata diskon/pembayaran/catatan sebagai pesan terpisah ketika parser meminta klarifikasi.
7. `simpan` membuka checkout, tidak langsung commit. `simpan draft` mengarahkan ke tombol Simpan Draft; tindakan penyimpanan tetap eksplisit. Preview/cetak/PDF dan pelunasan menggunakan alur yang sudah ada.

Percakapan maksimal40pesan dan undo10perubahan hanya dalam memori sesi. Percakapan, proposal belum diterapkan dan rekaman tidak dipersistensikan. UI menjelaskannya. Item yang sudah diterapkan masuk sesi editor SQLite yang ada; restart memulihkan workspace, bukan log percakapan. Undo menolak menimpa perubahan manual berbeda dan tidak mengubah transaksi/pembayaran historis. Smart Input saat ini tersedia pada nota baru/draft; edit final tetap memakai workflow manual yang telah disetujui.

## Validasi dan batas parser

Kosakata deterministik mencakup fotokopi/fotocopy/potocopy/FC, lbr/hal/rkp, bolak-balik, layanan/kode/kategori katalog, angka kata/ribuan/Rp serta nominal/persen. Korpus fiktif berada pada parser.test.ts. Bukan model bahasa yang memahami semua kalimat Indonesia. Kode/nama layanan tidak dikenal, kandidat ganda, angka pecahan/urutan kata ambigu, parameter berulang, campuran halaman/lembar, bagian tersisa atau metadata bercampur yang belum didukung menghasilkan klarifikasi. Tidak menebak atau mengabaikan bagian pesan secara diam-diam.

Bilangan bulat, batas aman integer, tarif nonnegatif, diskon tidak melebihi tagihan, grosir per item dan aturan ganjil per rangkap mengikuti engine aktual. Override satu/dua sisi independen dan kosong mengikuti otomatis. Tidak mengubah master tarif dari chat. Form pelengkap menampilkan informasi yang sudah diketahui sebagai nilai terisi, bukan meminta pengguna mengetik ulang.

## Voice Note dan keputusan STT

Recorder meminta mikrofon hanya setelah Mulai rekam; perekaman berhenti saat stop/batal, meninggalkan halaman/background, atau batas teknis60detik. Audio berupa Blob sementara dan URL dicabut ketika dibuang/unmount. Tidak dikirim atau disimpan ke SQLite. CSP hanya menambah media-src self/blob untuk playback. Android mendeklarasikan RECORD_AUDIO dan MODIFY_AUDIO_SETTINGS; alur runtime permission mengikuti Tauri/WebView yang tersedia. Tidak mengedit file generated Wry.

Transkripsi offline **belum diimplementasikan dan belum diuji**. UI menyebutkan keterbatasan ini. Tidak memakai Web Speech Recognition, karena tidak boleh mengandalkan provider yang mungkin menggunakan server. Tidak ada model AI dalam APK. Batas60detik adalah batas recorder sementara yang terlihat, bukan keputusan kemampuan STT minimum.

Rujukan evaluasi kandidat: [whisper.cpp resmi](https://github.com/ggml-org/whisper.cpp), contoh Android dan panduan benchmark/quantize pada repository tersebut. Tiny/Base multilingual dan varian kuantisasi tetap kandidat, bukan pilihan final. Ukuran model, RAM, CPU, latensi, word-error-rate, ketepatan angka/ukuran/sisi, kondisi tenang/bising dan panas/baterai seluruhnya **NOT VERIFIED** karena model dan korpus suara belum diunduh/direkam. Jangan mengganti nilai ini dengan perkiraan pemasaran. Perlu persetujuan melanjutkan benchmark, lalu keputusan teknologi berdasarkan hasil; tidak perlu meminta ulang izin Smart Chat.

## Matriks subfase (penomoran prompt Goal SI terbaru)

| Subfase | Status penyerahan 26 Desember 2026 | Bukti / pekerjaan tersisa |
| --- | --- | --- |
| SI.01 Modular Architecture | PASS | Modul UI/domain/adapter/platform dan engine lama dipakai ulang. |
| SI.02 Smart Parser | PASS untuk korpus tercatat | Unit test deterministik, sinonim/angka/sisi/multi-item/ambigu; perlu perluasan korpus berdasarkan pengujian pengguna, tanpa mengklaim semua bahasa dipahami. |
| SI.03 Chat UI | PASS browser, Windows QA, Android QA | Percakapan, item/total, koreksi/undo, draft/checkout melalui UI WebView native. |
| SI.04 Dynamic Form | PASS browser, Windows QA, Android QA | Layanan/ukuran/radio/jumlah/override, input ambigu; browser 1440/399/320 dan native viewport 399. |
| SI.05 Transaction Integration | PASS untuk skenario tercatat | Draft/edit, DP, preview, snapshot aktual, double-submit satu nota/payment; pemulihan sesi setelah restart Windows dan Android. |
| SI.06 Multi-command | PASS untuk grammar tercatat | Beberapa layanan, koreksi/hapus item, metadata terpisah, undo; pesan yang belum didukung diklarifikasi. |
| SI.07 Voice Note | PARTIAL | Recorder browser sintetis lulus; mikrofon fisik Windows/Android belum dinyatakan lulus. |
| SI.08 Offline STT | DEFERRED pengguna / NOT VERIFIED | Tidak mengunduh source/model, tidak ada benchmark/transkripsi; Goal SI penuh belum selesai. |
| SI.09 Testing | PARTIAL: Chat PASS, suara NOT VERIFIED | 108 unit test, 16 Rust test, regresi browser dan native Chat lulus. Akurasi/transkripsi tenang/bising belum diuji. |
| SI.10 Native Integration | PARTIAL: build/Chat PASS | Windows production QA dan ARM64 release QA dibangun dan diuji; Smart Voice native belum diverifikasi. |

Lihat PROGRESS.md/TESTING.md untuk hasil akhir yang lebih baru daripada tabel tahap ini. Goal SI tidak boleh dinyatakan selesai penuh selama STT/benchmark dan pengujian suara yang disyaratkan belum dilakukan.

## Artifact dan bukti akhir Smart Chat

- Windows QA: `src-tauri/target/lifecycle-qa/notacopy-smart-input-qa.exe`. Jalankan langsung tanpa development server. Identifier `id.notacopy.lifecycleqa`, database QA terpisah. Installer lama belum memuat Smart Input; tidak membuat klaim installer baru atau komputer bersih.
- Android ARM64 release QA: `src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk`, sudah diperbarui pada Redmi Note 9 tanpa uninstall. Paket `id.notacopy.app.goal04qa`, berbeda dari produksi.
- APK sebelum 13.294.125 byte; sesudah 13.302.017 byte. Bertambah 7.892 byte (sekitar 0,0594%). Tidak ada model suara di APK maupun unduhan model pada pekerjaan ini. Ukuran kandidat model belum diukur.
- Bukti dalam `docs/testing/smart-input/`: `browser-result.json`, `windows-result.json`, `android-result.json`; `final-*-result.json` menguji double-submit; `windows-session-result.json` dan `android-session-result.json` menguji restart; `android-delivery-result.json` membandingkan seluruh data bisnis terhadap sebelum update.
- Screenshot browser: `chat-1440.png`, `chat-399.png`, `chat-320.png`, `clarification.png`. Native diuji melalui interaksi DOM WebView2/Android WebView di executable/perangkat nyata menggunakan SQLite QA. Ini tidak dianggap pengujian sentuh fisik baru atau rekaman mikrofon nyata.
- Rekaman browser memakai mikrofon sintetis Chromium. Probe API native hanya memeriksa ketersediaan API tanpa meminta mikrofon; belum membuktikan izin dan rekaman fisik bekerja pada semua perangkat.

Quality gates Smart Chat: typecheck, lint, 108 unit test/13 file, frontend production build, Cargo fmt/check, 16 Rust test, Tauri Windows production build dan Android ARM64 release build PASS. Browser Smart Chat, final-save, UX V1.3, lifecycle transaksi, UI catatan, pengaturan, draft responsif serta PDF tujuh ukuran telah dijalankan. Rincian pengujian dan batasnya ada di TESTING.md.

Goal SI keseluruhan **belum selesai**. Yang ditunda: pengunduhan paket model opsional, benchmark kandidat STT, transkripsi offline, uji suara tenang/bising dan mikrofon fisik native. T08 instalasi Windows bersih, power-loss nyata serta penggunaan jangka panjang tetap NOT VERIFIED; status lama tersebut tidak diubah oleh hasil Chat ini. Tidak memulai Goal 05.

### Optimalisasi Smart Input dan audit data bersama
Lihat [SMART_INPUT_UX_AUDIT.md](SMART_INPUT_UX_AUDIT.md). Form hanya meminta parameter yang kurang; informasi dikenali dapat diubah dari ringkasan. Mobile memakai chat/composer/rekap lipat dan satu total; desktop chat dan rekap berdampingan. Semua item memakai katalog/engine/workspace/repository yang sama. Undo kosong dinonaktifkan, respons dipendekkan, kontrol Voice Note disembunyikan sampai transkripsi tersedia. Tidak mengubah aturan harga/schema; tidak mengunduh model. Hasil browser/native/keyboard/artifact dicatat aktual di TESTING.md/PROGRESS.md; Goal 05 tidak dimulai.
## Penyerahan optimalisasi Smart Input

Audit data bersama dan alur form tersedia di [SMART_INPUT_UX_AUDIT.md](SMART_INPUT_UX_AUDIT.md). Browser, Windows QA dan Android QA membuktikan master yang diubah lewat UI dipakai manual/chat dengan hasil sama, termasuk grosir, override independen dan halaman/rangkap. Nota historis tidak berubah. Seluruh 121 unit test lulus; hasil native/draft/restart tercatat pada TESTING.md dan PROGRESS.md.

Kontrol Voice Note sekarang disembunyikan sesuai permintaan. Bagian dokumentasi lama yang menjelaskan recorder di UI adalah riwayat implementasi, bukan kontrol yang masih terlihat pada build terbaru. STT/model tetap ditunda. Satu total dan tindakan editor menggantikan ringkasan Smart yang berulang. Form yang sudah dikenali dipadatkan menjadi ringkasan editable; hanya isian kurang/yang sedang dikoreksi ditampilkan.
## Implementasi lanjutan v2 - sumber status terbaru
Modul tambahan: aliases.ts, conversation.ts, session.ts dan SmartFormRecord.tsx. SmartInputPanel menggunakan InvoiceDraftItem, itemCalculation, katalog provider, engine dan repository lama; tidak ada master tarif atau rumus kedua. Form riwayat menghubungkan itemId; edit mempertahankan ID. Konfirmasi form memakai guard sinkron, pilihan klarifikasi memiliki fingerprint item sehingga perubahan rekap tidak mengarahkan koreksi ke item yang keliru. Riwayat maksimum40 entri, maksimum15 layanan/pesan dan Undo10 perubahan sesi.

InvoiceSession versi1 menerima smartInput/orderStatus opsional. Transaction.editorContext hanya pada draft menyimpan items dengan metode halaman/rangkap serta konteks chat. Native menyimpan payload JSON/app_settings yang sudah tersedia secara atomik bersama snapshot lama; tidak menambah tabel/kolom/migration. Finalisasi menghilangkan editorContext dari transaksi final. readSmartSession memvalidasi metadata; metadata rusak diabaikan tanpa mengubah data finansial.

Hasil/batas pengujian dan artifact terbaru dicatat di WORKFLOW_V2.md dan TESTING.md; bagian lama yang menyebut tidak menyimpan percakapan merupakan riwayat sebelum v2. Voice Note/STT tetap ditunda, kontrol tidak ditampilkan, tidak ada unduhan/model di APK. Goal05 tidak dimulai.

### Penyerahan v2 final
Smart Chat/Dynamic Form konteks/riwayat dan integrasi native v2 PASS sesuai matriks WORKFLOW_V2.md.147unit/15file dan16Rust test PASS; browser/Windows/Android, draft/chat/checkout setelah restart, perubahan master dan snapshot, Simpan & Cetak tanpa duplikat serta keyboard HP fisik terverifikasi. Artifact terbaru notacopy-workflow-v2-qa.exe dan notacopy-workflow-v2-arm64-qa.apk di src-tauri/target/lifecycle-qa. APK13.307.009byte, Windows11.739.648byte. Semua input tetap memakai engine/katalog/repository lama, tanpa schema/dependency baru. Goal SI suara tetap ditunda dan bukan bagian penutupan v2.

### Pembaruan tampilan riwayat pilihan
SmartFormRecord kini article dengan dl/dt/dd yang selalu terlihat, bukan details/summary. Data diambil dari form.proposal dan form.snapshot existing saat konfirmasi; snapshot tidak dihitung ulang dari perubahan master/item terkini. Fallback kalkulasi lama hanya untuk kompatibilitas entri tanpa snapshot yang masih memiliki item. Koreksi membentuk pesan hasil baru dengan itemId stabil; pesan sebelumnya tetap. Data/context JSON, batas40 entri, draft, undo dan engine tidak berubah. Screenshot dan hasil tambahan: docs/testing/smart-form-history/. Pengujian fixture menolak sesi pengguna yang sedang aktif; untuk HP dipakai pemeriksaan native read-only tanpa mengubah input.

Paket pembaruan tersedia di src-tauri/target/lifecycle-qa/notacopy-chat-history-qa.exe dan notacopy-chat-history-arm64-qa.apk (13.307.265byte). Keduanya memuat ikon Kalkulator baru. Android terpasang dan sesi50lembar pengguna pulih identik. Browser/Windows menjalankan regression fixture dan draft/restart; Android memverifikasi tampilan/snapshot secara read-only. Bukti dan hash: testing/smart-form-history/delivery-manifest.json. Ini menggantikan lokasi paket terakhir sebagai rekomendasi mencoba perbaikan UI, tanpa mengubah status penundaan Smart Voice/STT.


## Smart Input ? kirim sekali ketuk dan petunjuk tarif
Tombol Kirim menahan perpindahan fokus pada pointer utama agar penutupan keyboard tidak menggeser tombol sebelum klik. Semua jalur kirim memakai referensi teks terkini dan langsung mengosongkannya, sehingga submit berulang tidak mengirim pesan yang sama lagi. Ctrl+Enter dan submit keyboard tetap tersedia.

Pesan Lengkapi layanan berikut ditempatkan sebelum form. Riwayat lama diperbaiki pada lapisan tampilan saja, tanpa menulis ulang entri/snapshot. Chat memberi petunjuk ketika tidak ada layanan aktif atau seluruh tarif masih Rp0. Form/item dengan tarif otomatis Rp0 juga diberi tautan ke layanan/ukuran terkait. Nilai Rp0 tetap sah; ini petunjuk pengaturan, bukan larangan layanan gratis. Override nol eksplisit dan diskon penuh tidak dianggap tarif belum diatur. Resolusi tarif memakai serviceForPaper/itemCalculation yang sama; tidak ada perubahan schema, aturan harga, dependency atau repository.


## Workflow v2.1 - Conversation-first (27 Desember 2026)
Percakapan menanyakan satu slot yang kurang (layanan, ukuran, jumlah/halaman/rangkap, sisi, tarif). Jawaban teks dan quick reply memakai followUp yang sama. Input lengkap langsung masuk rekap melalui proposalToItem/itemCalculation; koreksi chat mempertahankan ID, Edit Item membuka form opsional. Pertanyaan sebelumnya tetap menjadi pesan riwayat; proposal pending tersimpan dalam JSON sesi/draft existing. Form memakai label pada nilai yang dikenal dan isian satu/dua sisi yang jelas.

Tarif Rp0 yang terpakai memerlukan konfirmasi gratis eksplisit per item/ukuran/sisi. Tarif dua sisi yang belum tersedia ditanyakan, tidak diam-diam memakai tarif satu sisi. Manual, Kalkulator dan Smart Input memakai pricingReadiness/confirmFreePrices. Diskon penuh bertarif positif bukan layanan gratis. Minimal satu layanan aktif dengan konfigurasi dan tarif yang dapat dihitung diperlukan untuk input manual/kalkulator; tidak mewajibkan semua master diisi dan tidak menyuntikkan tarif contoh ke data usaha.

Layanan baru: nama/jumlah/satuan dibaca dari pesan yang jelas, tarif diminta, lalu pilih Simpan sebagai layanan baru atau Gunakan sekali saja. Pilihan master menulis lewat updateCatalog setelah konfirmasi; sekali-pakai menyimpan customService pada item JSON dan snapshot, bukan katalog alternatif. Semua memakai engine lama. Metadata ikut draft/restart, tanpa tabel transaksi baru.

Rentang grosir eksplisit dan migration disetujui pengguna melalui jawaban Setuju rancangan rentang dan migration. PriceTier.maximumQuantity: angka batas akhir, null tanpa batas; field tidak ada mempertahankan aturan legacy. Migration005 menambah maximum_quantity/explicit_range serta trigger overlap, tanpa drop/recreate. Semua rentang eksplisit dimulai1 untuk rentang pertama; celah boleh, overlap/terbalik/pecahan ditolak. Di luar rentang memakai tarif dasar; jika belum siap tanyakan tarif/gratis. Editor menyimpan sekumpulan rentang setelah valid, tidak mengubah batas baris lain. Preview memakai itemCalculation yang sama. Snapshot mencatat batas terpilih dan konfirmasi gratis; snapshot lama tidak dihitung ulang. Backup schema5 dapat memulihkan v3/v4 lewat salinan staging yang dimigrasi; file sumber tidak diubah.

Smart Voice/model, sinkronisasi dan Goal05 tetap ditunda. Detail rancangan docs/WORKFLOW_V2_1_DESIGN.md. Quality gates/artifact final dicatat setelah build dan QA, bukan diasumsikan PASS.


### Penutupan implementasi Workflowv2.1
Windows final dan Android ARM64 final berhasil dibangun; APK13.323.009byte sudah terpasang. Native Windows/Android PASS: skenario percakapan/custom/draft/rentang dan restart custom+proposal pending. Pemeriksaan transaksi/katalog/settings setelah cleanup identik baseline tiap skenario; sesi uji bersih.185unit/21file,18Rust, typecheck/lint/build dan browser terkait PASS. Ringkasan acceptance/file/artifact/bukti: docs/testing/workflow-v21/DELIVERY.md.

Batas aktual: screenshot HP layar aktif menunggu unlock (mWakefulness=Asleep), tidak diklaim PASS. Screenshot desktop Windows dan mobile browser tersedia. Interaksi native diuji melalui CDP/SQLite, bukan sentuh/IME fisik baru. T08/power-loss/soak tetap sesuai status sebelumnya. SmartVoice/model/sinkronisasi/Goal05 tidak dimulai. Kegagalan awal harness direkam dan diperbaiki sebelum run ulang: tabel belum terpasang, navigasi editor ganda, requestAnimationFrame pada layar tidur, dan cleanup header yang tersembunyi pada viewport ringkas. Run ulang native serta pemeriksaan data lulus.
# Flexible Context & Compact UI — 27 Desember 2026

`answerFollowUp` menggabungkan parameter eksplisit dari `parseItem` yang juga dipakai parser utama, lalu memakai slot tunggal sebagai fallback untuk angka/jawaban pendek. Beralih dari lembar ke halaman tanpa rangkap eksplisit menyimpan `unconfirmedCopies` pada proposal JSON sesi (tanpa migration). `nextFollowUp` meminta konfirmasi atau jumlah pengganti; adapter tidak menghasilkan item sebelum konfirmasi. Form menghapus penanda hanya saat rangkap/metode diisi secara eksplisit. Riwayat, pembatalan dan engine aktual tetap digunakan. Uji: `followUp.test.ts` dan `scripts/smart-flexible-context-smoke.mjs`.

