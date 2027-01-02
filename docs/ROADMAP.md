# Acuan aktif — laporan roadmap, 2 Januari 2027

**Hasil perangkat susulan:** Android code1015 kini lulus pembayaran/Pesanan/katalog/Piutang/backup-lokal/restore dan satu WorkManager alami tertutup terverifikasiDrive. Windowsr8 juga lulus satu jadwal alami. [Bukti dan batas](TINDAK_LANJUT_ANDROID_CODE1015_TAHAP_A.md). A belumditutup: SmartInputquickreply/checkoutAndroid, dialogOS/hardware dan matriks schedulerlanjut masih terbuka. Tidak mengaktifkanD atauIlisensi.

**Bukti terbaru A:** [r8 Windows dan Android](LAPORAN_TAHAP_A_QA_0_1_9_R8_2027_01_02.md). Windows update/native/restore/ketahanan dan satu jadwal alami tertutup lulus. Android code1015 terpasang; data32nota/27pembayaran dan schema awal tetap, tetapi UI/scheduler belum lengkap karena layar0×0 lalu ADBputus. A tetap AKTIF/BELUM DITUTUP. Dua CSS Kalkulator sesudahfreeze belum masuk r8 dan tidak dirollback. D dan tahap lain menunggu instruksi; I lisensi ditunda. Status “belum ada installer/APK B/C” di bawah adalah riwayat sebelum r8.

**Pembaruan instruksi: A kini AKTIF**, atas perintah “lanjutkan tahap A”. Android code1015 disetujui; versi tetap0.1.9. Lanjutkan snapshot, regresi dan paket/native QA terbaru dengan artefak terpisah. B/C tetap hasil source/web yang perlu dibuktikan pada paket ini; D dan seterusnya tidak otomatis aktif. Paragraf berikut adalah status sebelum aktivasi A.

[Laporan roadmap terbaru](LAPORAN_ROADMAP_TERBARU_2027_01_02.md) menjadi ringkasan status saat ini: **B dan C tersedia di source/web untuk tinjauan; A/native source terbaru belum ditutup; D/E AI, F/G VN/model belum dimulai; I lisensi tetap ditunda.** Bukti terakhir 1 Januari: 687 Vitest, Rust host91 lulus/1 ignored, browser8kombinasi Tahap C. Belum ada installer/APK baru untuk perubahan B/C.

Rekomendasi: tinjauan B/C → QA native setelah izin paket → eksperimen D setelah instruksi. Tahap lain tidak otomatis aktif. Paragraf bertanggal lama berikut dipertahankan sebagai riwayat; angka584/578/536 bukan hasil terbaru.

## Acuan konsolidasi 1 Januari 2027 — riwayat pelaksanaan

**Instruksi terbaru:** pemilik mengaktifkan kelanjutan **C — Penyempurnaan Smart Input** sesudah tinjauan UI. Cakupan: corpus typo/ambigu/multi-item/ATK dan koreksi konteks, tanpa redesign, model AI/VN atau build distribusi. A/native dan milestone D–L tidak otomatis aktif. Status B/web sebelumnya dipertahankan; penerimaan native tidak diasumsikan.

**Hasil kelanjutan C:** [laporan dan panduan](PENYEMPURNAAN_SMART_INPUT_TAHAP_C_2027_01_01.md). Source/web siap ditinjau; 687 Vitest (86 baru), Rust host91/1 ignored, browser8kombinasi, UI/CSS tetap. Rekomendasi berikutnya tinjauan C dan QA native source terbaru setelah persetujuan paket; eksperimen D belum dimulai. Batas bahasa/parser tetap dicatat, bukan klaim memahami semua kalimat.

**Pembaruan Tahap B:** katalog Barang ATK/Jasa tersimpan selesai source/web; [laporan](KATALOG_BARANG_JASA_QA_0_1_9.md), 584 tes. Menunggu tinjauan pemilik. A QA native source terbaru tetap menunggu izin paket; sisa C, D/E AI, F/G VN/model, H stabilisasi, I lisensi ditunda, J beta, K peluncuran, L pemeliharaan tidak otomatis diaktifkan.

**Tahap aktif terbaru — B Custom Item/ATK:** pemilik mengonfirmasi dikerjakan lebih dahulu. [Source dan web siap ditinjau](TAHAP_B_CUSTOM_ITEM_DAN_ATK_QA_0_1_9.md):578Vitest/69file, Rust91PASS/1ignored, browser utama8kombinasi dan rekapSmart8kombinasi. Belum diterima pemilik atau diuji sebagai paket native. A tetap tertunda sampai instruksi build/native; berikutnya dapat meninjau hasilB dan mengaktifkan sisaC sesuai keputusan pemilik. Tidak ada aktivasi otomatis AI/VN/lisensi.

**Kelanjutan aktual:** sesudah konsolidasi, pemilik mengaktifkan perbaikan terarah TahapC untuk angka salah/klarifikasi Smart Chat. [Perbaikan web selesai](PERBAIKAN_ANGKA_DAN_KLARIFIKASI_SMART_CHAT_2027_01_01.md),536Vitest/68filePASS dan8kombinasi browserPASS; bukan penutupan seluruh enhancementC/QA native. TahapA dan sisaB–L tetap backlog sesuai urutan di bawah; perubahan prioritas khusus ini tidak mengaktifkan build/downloadmodel/lisensi. Laporan selesai berikutnya wajib mencantumkan posisi dan roadmap lanjut.

Bagian ini mengungguli status aktif bertanggal lama di bawah. **Bagian setelah pemisah riwayat dipertahankan sebagai sejarah, bukan instruksi/gate terkini.** Jangan mengulang pekerjaan selesai karena membaca catatan bahwa Android/Drive/scheduler belum ada.

Pemilik memerintahkan menjalankan master prompt revisi. Sesuai Bagian0/66/69, yang diaktifkan sekarang hanya konsolidasi dokumentasi dan laporan. Setelah selesai, tunggu arahan milestone. Goal/Phase existing tidak dinomori ulang; A–L di bawah adalah urutan tahap pada master prompt, bukan Goal baru. Lihat [konteks](MASTER_CONTEXT.md), [laporan aktual](LAPORAN_KONSOLIDASI_MASTER_ROADMAP_2027_01_01.md), [rancangan AI/VN](AI_OFFLINE_AND_VOICE_ROADMAP.md).

## Fondasi yang dipertahankan

| Goal/Phase existing | Kondisi terbaru | Batas penerimaan |
|---|---|---|
| Phase00–02 | Fondasi/prototype/workflow tersedia | Tidak mulai ulang; keputusan desain terbaru menggantikan prototipe lama |
| Phase03; Goal03 Phase04/05 | SQLite, Windows native, dokumen/PDF/print tersedia | Bukti per printer/paket; jangan menyamakan browser dengan cetak fisik |
| Goal04 Phase06/07 | Backup/restore merge dan Android tersedia | Ikon dan guard satu backup lokal/jadwal terbaru belum dikemas dalam r7 |
| Goal05 Phase08 | Drive/OAuth dan scheduler native Windows/Android terimplementasi | Tertutup alami PASS historis Windowsr4/r6 dan Android1013; matriks S04–S08 belum penuh |
| GoalSI SI.01–SI.06 | Smart Input/Chat/Dynamic Form/domain terimplementasi | Corpus grammar terbatas; bukan LLM |
| GoalSI SI.07/SI.08 | Recorder parsial / STT belum implementasi | Tidak dipanggil UI aktif; belum benchmark suara |
| GoalSI SI.09/SI.10 | Chat mempunyai bukti tes/native historis | AI/VN belum diterima |
| Phase09–11 | Licensing/distribusi final, beta dan launch belum selesai | UI lisensi masih simulasi; ProAI/VN wajib sebelum jual |

## Milestone lanjutan, dependency dan hasil yang harus dibuktikan

Selain perbaikan terarahC serta source/webB yang disebut di atas, tahap implementasi berikut **PLANNED, belum diaktifkan**. Persetujuan arah fitur tidak sama dengan instruksi mulai coding. Tujuan dan scope berada di kolom pekerjaan; hasil/gate berada di kolom acceptance. Risiko, blocker dan keputusan tercatat terpisah setelah tabel.

| ID tahap / pemetaan existing | Prioritas dan dependency | Pekerjaan / deliverable | Acceptance / bukti penutupan |
|---|---|---|---|
| A — QA0.1.9; Goal04/05 | Pertama; instruksi milestone QA/build | Paket source terbaru, ikon terpasang, update/backup lokal/retensi/restore, regresi Drive/scheduler, PDF/keyboard/Back/font/rotasi | Hash/snapshot paket, tes host/browser/native terpisah, data QA aman, tanpa P0/P1 terbuka dalam cakupan rilis; PASS lama tidak disalin |
| B — Custom Item & ATK; perluasan workflow existing | Setelah A sesuai urutan master; milestone B aktif | Reuse `unit`/`customService`; kebutuhan Barang/Jasa, nama/jumlah/satuan/harga/simpan master; draft/edit/duplikat/PDF/laporan/backup | Nominal/snapshot konsisten, master tidak mengubah histori, pembayaran/merge tetap; schema bila perlu diajukan dahulu |
| C — Smart Input; SI.01–SI.06 | Setelah B; milestone C aktif | Perluas corpus, typo/angka/multi-item/ATK dan konteks; pertahankan parser/form/engine | Corpus regresi terukur, ambigu diklarifikasi, tidak ada transaksi tersimpan tanpa konfirmasi; tanpa model |
| D — eksperimen AI; mendukung SI.09/SI.10 | C dan instruksi eksperimen | Model/runtime terisolasi, verifikasi lisensi/revision/format, dataset dan benchmark | Laporan kelayakan Windows/ARM64, ukuran aktual/checksum, intent/field/JSON/konteks/koreksi, peakRAM/latensi; model ditolak jika tak layak |
| E — integrasi Smart Chat AI; SI.09/SI.10 | D layak, K05/K06 relevan ditetapkan, milestone E | Adapter hybrid, structured output, validasi semantik dan fallback | Satu domain/engine/repository, cancel/offline, tidak mengarang harga/commit, Manual/Standar tetap bekerja |
| F — Voice Note; SI.07/SI.08/SI.09/SI.10 | Instruksi eksperimen/integrasi F; reuse konteks C/E sesuai mode | whisper.cpp kandidat, recorder/izin/lifecycle, koreksi teks, transkripsi lokal | Windows/Android fisik sesuai cakupan, akurasi angka/ukuran, audio bersih/bising, offline/cancel, audio tidak masuk backup |
| G — Smart AI Model Manager | D/F layak dan instruksi G | Kategori Smart AI memakai pola settings; model chat/VN independen, download/cancel/retry/checksum/delete | Rusak/kurang ruang/putus koneksi aman, model terpisah SQLite/backup; UI tambahan lokal sesuai baseline |
| H — finalisasi stabilitas/UX | E/F/G dan cakupan fitur diterima | Regresi domain/native/offline/resource/backup/restore/visual | Tidak ada regresi data atau redesign, empat lebar dua tema dan state area baru; daftar risiko tertutup/diterima |
| I — Phase09 lisensi/distribusi | Pembahasan ditunda pemilik; instruksi baru dan K02–K04 teknis | Hak fitur versioned, aktivasi3perangkat, recovery, paket production/identity/signing/update | Hak pembelian lama aman, offline sesuai rancangan, perpindahan data QA aman; tidak mengubah akun/signing sebelum keputusan |
| J — Phase10 beta | H/I dan paket beta disetujui | Target awal5–10 usaha, variasi perangkat/printer/workflow, feedback terkelompok | Bukti per paket/perangkat, bug ditangani; feedback bukan izin semua fitur |
| K — Phase11 product launch | J; AI/VNPro diterima; dokumentasi/harga/OAuth/dukungan siap | Installer/APK production, panduan/privasi/FAQ/distribusi; keputusan launch | Persetujuan pemilik, tidak ada P0/P1 diketahui dalam scope, AI/VN bukan placeholder; branding tidak diklaim selesai tanpa bukti |
| L — maintenance | Setelah launch; evaluasi pemilik | Bug/keamanan/kompatibilitas/data dan dukungan untuk versi yang dirawat | Perbaikan tersedia gratis selama didukung; tidak janji update terus-menerus, tidak mematikan lisensi otomatis ketika dukungan berakhir |

## Risiko, blocker dan keputusan per tahap

- A: perangkat/profilQA/akun/driver harus tersedia dan terisolasi; izin build native baru diperlukan pada tahapnya. Matriks scheduler S04–S08 dan source setelah r7 belum terbukti native. Jangan meminta ulang tes persis yang sudah lulus pada paket/lingkungan sama.
- B: sudah ada jalur unit/once/master, tetapi belum ada pembeda Barang/Jasa dalam `ServiceKind`. Audit delta sebelum perubahan; schema/backup jika diperlukan butuh rancangan non-destruktif, bukan migrasi otomatis sekarang. Stok/barcode/modal/supplier/ERP di luar scope.
- C: perlu corpus aktual; jangan memperluas grammar dengan menebak angka/harga atau mengubah transaksi keuangan.
- D/E: Gemma270M Indonesia dan llama.cpp adalah kandidat, belum terbukti. K05 model final, K06 latensi/RAM/perangkat final dan K07 model>0.6B adalah dependency saat relevan; tanpa training/cloudAI. Gagal model tidak menghapus kewajiban AIPro saat launch.
- F: source recorder bukan bukti mic/STT; WhisperTiny multilingualQ5_1 kandidat, alternatif sesuai master. Izin mic hanya atas tindakan pengguna; VN dapat bekerja tanpa LLM bila rancangan layak.
- G/H: ruang penyimpanan/RAM/CPU/thermal, lifecycle, download corrupt dan perubahan komponen global. Tidak menambah server/dependency besar tanpa alasan/persetujuan sesuai batas prompt.
- I: Basic69rb/Pro99rb sekali bayar, AI/VNPro, tiga perangkat gabungan dan hak pembelian lama sudah disetujui; aktivasi/reinstall/pindah, alat pemilik, durasi dukungan/distribusi update dan productionidentity belum final. Implementasi lisensi ditunda, bukan keputusan bisnisnya dibatalkan.
- J/K/L: risiko perangkat/printer di luar cakupan, branding belum selesai menurut laporan, harga/fitur pemasaran tidak boleh mendahului bukti. Tidak menjamin layanan eksternal tersedia selamanya.

Setiap milestone mengumpulkan commit/working tree, file diff, hasil tes, bukti package/platform dan screenshot sebelum/sesudah bila UI terdampak. Tidak mengganti warna/layout existing; hanya penambahan fitur lokal yang disetujui. PWA iOS masa depan, sinkronisasi, printer thermal langsung, pembatalan pengerjaan terpisah dan sistem stok tetap di luar tahap aktif. Tidak build/install native, unduh model atau push dalam konsolidasi ini.

---

## Riwayat roadmap — status bertanggal lama, SUPERSEDED bila bertentangan dengan acuan aktif

> **Keputusan warna terbaru (30 Desember 2026):** atas permintaan pemilik produk, pewarnaan ulang V3 dibatalkan. Warna kembali mengikuti tema Antigravity sebelum V3. Pilihan tindakan, ikon, layout, target sentuh dan dialog pembayaran bersama tetap dipertahankan. Ketentuan palet `--act-*`, larangan transparan global dan hasil audit palet V3 di bawah merupakan riwayat, bukan syarat warna aktif. Lihat [pengembalian warna](PENGEMBALIAN_WARNA_QA_0_1_9.md).

# Status aktif ? QA 0.1.9 Action System V3, tahap web

Implementasi source V3 dan verifikasi otomatis/web selesai; hasil siap ditinjau pemilik produk, belum dinyatakan diterima. Native Background Scheduler QA0.1.8/hotfix Android1010 dipertahankan; jangan mengikuti larangan scheduler historis di bawah sebagai status terbaru. EXE/APK dan push GitHub belum diizinkan pada tahap ini. Penerimaan perangkat QA0.1.9 NOT VERIFIED. Lihat ACTION_SYSTEM_V3_QA_0_1_9.md dan UJI_NOTACOPY_QA_0_1_9.md.

# Prioritas aktif — tahap1 stabilitas QA0.1.6, 30 Desember 2026

BaselineQA0.1.5; audit U01–U21 dan perbaikan bug terbukti menghasilkan paketQA0.1.6 Windows x64/Android ARM64code1007. [Audit aktual](AUDIT_STABILITAS_QA_0_1_6.md), [panduan](UJI_NOTACOPY_QA_0_1_6.md), [hasil tertunda](HASIL_NOTACOPY_QA_0_1_6.csv), [PROGRESS](PROGRESS.md). Build dan tes host/browser bukan penerimaan native. Pembayaran tambahan/koreksi tetap hanya Transaksi → Pembayaran & piutang; keputusan tombol Bayar sementara pada catatan lama telah digantikan.

Fokus berikutnya hanya background backup setelah tahap1 diterima dan pengguna menyetujui rancangan arsitektur/file/risiko/migrasi/uji. Windows Task Scheduler dan Android WorkManager belum diimplementasikan. Tidak membuka licensing, AI, Voice, retensi, stok, layanan custom, printer thermal langsung atau cloud sync. Hasil historis tetap mengikuti bukti pada PROGRESS/TESTING; bagian lama berikut adalah riwayat, bukan aturan atau gate aktif baru.

# Riwayat prioritas — Native QA 0.1.4, 29 Desember 2026

Scope aktif: pembatalan OAuth native dan penyempurnaan riwayat transaksi, kemudian penyerahan EXE/APK QA0.1.4 (Android code1004). Hasil 0.1.3: 08 Windows PASS, 12 kedua platform diterima, manual backup/restore merge/no loss/no duplication PASS. Hambatan akun kedua terselesaikan melalui Test users External/Testing; Uji11 consent/jurnal A/B tetap menunggu konfirmasi lengkap. Konkurensi shared engine host Windows PASS otomatis, runtime native langsung tetap NOT VERIFIED.

Tombol Bayar sementara memakai alur Catat pembayaran existing, tanpa aturan pembayaran/schema baru. Konsep pembayaran lanjutan masih usulan. Jangan memulai Task Scheduler, WorkManager, retention, licensing, AI/Voice/sync. OAuth Production tetap mengikuti tahapan roadmap existing, tanpa mengganti konfigurasi untuk mengatasi 403. [Laporan QA0.1.4](QA_0_1_4.md), [checklist native](UJI_NATIVE_QA_0_1_4.md), [PROGRESS](PROGRESS.md). Catatan lebih lama di bawah merupakan riwayat.

# Pembaruan aktif — Google Drive Android QA manual, 28 Desember 2026

## Penerimaan Android Drive dan feedback - 28 Desember 2026

G01-G09 dan restore baru QA dilaporkan PASS pengguna pada Android nyata. Scope berikutnya tetap menunggu perintah; tidak memulai scheduler, sync atau Phase 09. Feedback tindakan dan nama backup bertanggal/jam diperbaiki melalui web dahulu, belum membangun installer baru. Status/pengujian paling baru ada di PROGRESS.md dan TESTING.md; catatan lama belum diuji di bawah adalah riwayat.

Pengguna menyetujui kelanjutan Android Drive setelah manual browser/Windows QA. Implementasi source dan pratinjau web Android manual tersedia; Kotlin dan Rust ARM64 compile-check lulus. Login/transfer/restore pada HP belum diverifikasi dan APK belum dibuild pada batch ini. Backup Engine/REST bersama Windows dipertahankan; tidak mengaktifkan WorkManager, scheduler background, sync, production atau Phase 09. Goal SI/Gemma/Qwen/Whisper tetap dijeda. Detail/status aktual: [GOAL05_PHASE08_ANDROID_QA.md](GOAL05_PHASE08_ANDROID_QA.md), [PROGRESS.md](PROGRESS.md), [TESTING.md](TESTING.md). Catatan lama di bawah mengenai Android Drive belum dimulai merupakan riwayat sebelum persetujuan ini.

# Roadmap NotaCopy

## Prioritas terbaru — 28 Desember 2026

Atas persetujuan pengguna, **Goal 05 Phase 08 Native Windows QA manual** dilanjutkan setelah bukti Gmail nyata Browser QA diterima. Browser QA tetap dipertahankan. Windows memakai SQLite QA/.notacopy, OAuth Desktop, Credential Manager, upload/readback/checksum dan restore lokal existing; detail [Windows QA](GOAL05_PHASE08_WINDOWS_QA.md). File OAuth Desktop yang benar telah diberikan; login dan pengujian akun native tetap mengikuti hasil aktual. Goal SI, Gemma, Qwen, Whisper, scheduler background, cloud sync, APK dan Phase09 dijeda. T08 Windows bersih tetap gate lama. Bagian bertanggal lebih lama di bawah merupakan riwayat, bukan prioritas terbaru.

## Acuan progres terkini — 26 Desember 2026

Goal 04 terimplementasi dan pengguna telah menyetujui Goal SI. Smart Chat/Dynamic Form Windows dan Android tersedia; peningkatan workflow v2 selesai dan telah diverifikasi browser/Windows/Android QA. Smart Voice/model tetap ditunda. T08 komputer Windows bersih tetap NOT VERIFIED sebagai release gate; power-loss nyata/penggunaan jangka panjang sesuai bukti aktual. Google Drive Backup tetap rencana Pro, sinkronisasi Drive hanya FUTURE RESEARCH ONLY. Tidak memulai Goal05. Status dan artifact terbaru: WORKFLOW_V2.md, TESTING.md dan PROGRESS.md.

Bagian berikut menyimpan riwayat fase; klaim lama bahwa toolchain belum terpasang atau instalasi USB terblokir telah teratasi dan bukan status terkini.

## Goal 03 - Phase 04/05 hasil implementasi

Windows standalone build, bundled frontend, SQLite native, receipt renderer bersama, preview/PDF/print/reprint dan ukuran F4/A4/A5/A6/Thermal58/Thermal80/Custom telah dikerjakan. Typecheck/lint, 44 unit test, browser E2E, build, cargo fmt/check dan 4 Rust test PASS. Native QA SQLite save/restart serta PDF tujuh ukuran lulus. Job printer dari preview, native dialogs, printer fisik/thermal dan pemasangan pada profil bersih masih perlu checklist manual. Phase 06 tidak dimulai.

## Status aktual - 25 Desember 2026

| Fase | Hasil | Status |
| --- | --- | --- |
| 00 Product Planning | Master Prompt, kebutuhan, aturan, keputusan | Baseline dicatat |
| 01 Frontend & Interactive Prototype | Shell, kalkulator, invoice, transaksi, order, pembayaran, katalog, template, laporan, pengaturan, simulasi backup/lisensi | Selesai sebagai prototype frontend |
| 02 Workflow Validation | Audit, browser E2E, responsive check, bug fixes | Acceptance browser lulus setelah fix override; persetujuan Goal 02 untuk lanjut diberikan |
| 03 SQLite & Business Logic | Migration, repository SQLite, provider, transaksi atomik, native Windows | Selesai untuk transaksi, katalog, pelanggan, profil, preferensi, template, nomor nota dan workflow native Windows. Android tetap Phase 07 |
| 04 Native Desktop Application | Tauri Windows offline, dialog native, executable dan installer internal | Selesai implementasi; validasi bersih dan beberapa dialog perlu uji manual |
| 05 Printing & Document Engine | Renderer nota bersama, printer Windows, PDF offline | Implementasi selesai; printer fisik dan dialog OS perlu validasi manual |
| 06 Data Security & Local Backup | Audit, SQLite snapshot, manual/otomatis, riwayat, checksum, restore transaksional, rollback, retensi | Implementasi berjalan; native UI perlu verifikasi |
| 07 Android Application | Reuse Tauri/React/SQLite; toolchain Android tidak tersedia pada host | Belum dapat dibangun atau diverifikasi |
| 08 Pro Features & Google Drive Backup | Drive Pro | Belum dimulai |
| 09 Licensing & Distribution | Lisensi/distribusi | Belum dimulai |
| 10 Testing & Beta Release | QA beta | Belum dimulai |
| 11 Commercial Launch | Peluncuran | Belum dimulai |

## Phase 01

| Subfase | Status |
| --- | --- |
| 01.0 Fondasi, shell, Dashboard, pnpm | Selesai |
| 01.1 Audit Customer Research V1.1 | Selesai |
| 01.2 Calculation Engine dan kalkulator | Selesai; engine independen dan unit test |
| 01.3 Invoice Builder | Selesai; cepat/terperinci, multi-item, snapshot, draft |
| 01.4 Transaksi | Selesai sebagai prototype; edit, detail, pin, duplikasi, pembatalan arsip, histori |
| 01.5 Pesanan, pembayaran, piutang | Selesai sebagai prototype; reminder indikator saat aplikasi terbuka |
| 01.6 Layanan dan ukuran kertas | Selesai sebagai katalog demo |
| 01.7 Template nota | Selesai sebagai preview/print browser |
| 01.8 Laporan dan pengaturan | Selesai sebagai prototype |
| 01.9 Backup/restore dan lisensi | Simulasi selesai; tidak ada operasi nyata |
| 01.10 Release readiness frontend | Selesai |

## Phase 02

- Baseline audit, workflow A-I, dan perbaikan bug selesai.
- Playwright Edge meliputi 12 rute, empat lebar viewport (1440, 1280, 768, 390), invoice cepat/terperinci, payment, order, pelanggan, snapshot, report, simulasi dan reset.
- Override satu sisi/dua sisi diuji independen di engine, kalkulator, quick/detail invoice, edit draft dan detail transaksi. Hasil terbaru ada di TESTING.md dan PROGRESS.md.
- Acceptance perangkat Android/printer fisik tidak diklaim; uji browser bukan pengganti uji perangkat.

## Phase 03 - Windows SQLite

Pengguna menyetujui Phase 03 dan bootstrap Tauri minimum untuk SQLite. Windows toolchain sekarang terdeteksi: Rust/Cargo 1.101.0 stable MSVC, Visual Studio Community 2026, Windows SDK 10.0.28000.0 dan WebView2 159.0.4402.78. Migration v1/v2, SQLx transaction commands, SQLite repositories, dan pemilihan repository dari provider berjalan.

Tauri runtime Windows menyimpan pelanggan, profil usaha, preferensi, prefix/sequence nomor nota, template/logo/margin, katalog, draft, snapshot item, pembayaran, dan histori. Native UI diuji dengan database test terpisah sampai menutup dan membuka aplikasi kembali; data customer, katalog, settings, receipt designer, invoice, pelunasan dan laporan tetap tersedia. Test Rust mencakup rollback, snapshot serta nomor final unik yang tidak terpakai ulang. Browser tetap menggunakan mock repository. Pada titik penutupan Phase 03, installer dan printing belum dikerjakan; keduanya diselesaikan di Goal 03 berikut.

Definition of Done Phase 03 untuk Windows telah dipenuhi. Pada saat itu batas terbuka mencakup Android, packaging/installer, printer dan PDF; Goal 03 menyelesaikan installer internal serta implementasi print/PDF dan meninggalkan validasi perangkat/manual yang tercantum di TESTING.md. Backup filesystem produksi, Drive dan lisensi nyata tetap di fase roadmap masing-masing. Database test native memakai application identifier terpisah; tidak ada data demo yang dipindahkan ke database pengguna.

## Goal 03 — Phase 04/05 Windows Native & Printing

- Native app memakai identifier produksi yang tetap (`id.notacopy.app`), nama NotaCopy, icon ICO yang sudah ada, title/window size/minimum size yang telah ditetapkan, resize dan kontrol window bawaan Windows. Frontend production dibundel ke executable; aplikasi tidak memerlukan Vite, Node, XAMPP, backend HTTP, atau internet untuk jalur utama.
- Dialog open/save berasal dari Tauri dialog plugin dengan izin `allow-open`, `allow-save`, dan pesan konfirmasi. Logo dibaca melalui command terbatas pada file gambar ≤2 MiB; PDF ditulis lewat command validasi PDF ke lokasi yang dipilih pengguna. Tidak ada izin filesystem luas di capability.
- NSIS installer internal memakai identifier `id.notacopy.internaltest`, sehingga pengujian installer terpisah dari database pengguna. Installer unsigned tersedia pada `src-tauri/target/release/bundle/nsis/NotaCopy Internal Test_0.1.0_x64-setup.exe`. Installer produksi, signing, auto-update dan distribusi tetap Phase 09.
- Receipt document menjadi sumber data bersama preview, print dan PDF. Isinya selalu berasal dari transaksi dan snapshot tarif yang tersimpan. F4 210×330 mm, A4/A5/A6, Thermal 58/80 mm dan Custom disediakan. Migration v3 menyimpan dimensi custom.
- PDF dibuat offline dengan `pdfmake` dan font Roboto yang dibundel. Pengujian browser memeriksa magic header, EOF dan MediaBox thermal 80 mm. Native preview dan persistensi template setelah restart diuji di Tauri/WebView2 dengan AppData QA khusus.
- Windows print dialog dipanggil melalui `window.print()`/WebView2 dan driver terpasang Windows; belum dibuktikan pada printer fisik maupun Microsoft Print to PDF karena daftar printer OS tidak dapat diakses pada sesi ini. Dialog OS native open/save juga memerlukan checklist manual.
- Quality gate terakhir: typecheck, lint, 44 Vitest, browser E2E, build frontend, Cargo fmt/check/test, dan NSIS build lulus (lihat TESTING.md). Installer berhasil dipasang secara silent ke folder uji; startup klik dari installer pada komputer bersih belum diverifikasi.
- Panduan teknis dan checklist pemakai: `docs/INSTALLATION_INTERNAL.md` serta `docs/PRINTING.md`.

## UX Simplification V1.3

Pekerjaan UX lintas halaman disetujui pengguna secara terpisah. Navigasi, input nota langsung, dialog pembayaran, kalkulator ke nota, tab transaksi/piutang dan pusat pengaturan telah diimplementasikan. Validasi browser dan UI native SQLite QA tercatat di TESTING.md. Pekerjaan ini tidak memberi persetujuan memulai kembali Goal 03 atau fase selanjutnya.

## Goal 04 - Phase 06/07

Goal 04 aktif. Phase 06 sudah memiliki audit kode, backup manual dan otomatis native, manifest/checksum, riwayat, retensi aman, pemulihan tabel dalam transaksi, backup pengaman, serta uji Rust 10/10. Vitest 47/47, browser E2E, typecheck, lint dan build frontend lulus. Tauri QA UI tidak dapat startup pada sesi ini karena WebView2 `0x800700AA`; native dialog/klik UI belum terverifikasi. Rust integration bukan pengganti uji UI.

Untuk Phase 07, audit PowerShell menemukan Android Studio, Android SDK/NDK, JDK, Gradle, adb, environment SDK dan target Rust Android belum ada; target Rust yang ada hanya `x86_64-pc-windows-msvc`. Tidak ada APK atau runtime Android yang diklaim. `ANDROID.md` berisi instruksi setup resmi dan perintah build setelah pengguna memasang toolchain. Phase 08 belum dimulai. Pending verification Goal 03 tetap release gate.

### Status Android dan boundary storage

`tauri android init --ci --skip-targets-install` dicoba setelah memberi Cargo ke PATH proses, tetapi berhenti pada pemeriksaan Java/JBR. Tidak mengubah sistem atau membuat scaffold. Rust mobile entry point telah ditambahkan, tetapi belum dibangun untuk Android. Tauri Dialog pada Android mengembalikan URI `content://` dan tidak mendukung folder picker; operasi backup/PDF/logo saat ini memakai `std::fs` pada path desktop. Adaptasi SAF masih harus dibuat dan diverifikasi. SDK/JDK/NDK/target Rust tidak tersedia, sehingga APK dan workflow SQLite/perangkat belum diverifikasi.



### Validasi terbaru Goal 04

Typecheck, lint, 47 unit test, production build, tiga E2E browser terkait, Cargo fmt/check, dan 10 Rust test lulus. Tauri QA berhasil membuat jendela memakai identifier terpisah, tetapi interaksi UI native belum terbukti karena endpoint CDP WebView2 tidak terbuka dan Computer Use pipe tidak tersedia. Android masih terblokir karena toolchain belum terpasang; APK belum ada. Goal 04 tetap aktif dan Phase 08 belum dimulai. Bukti dan batas uji ada di `TESTING.md`.

### Status Goal 04 Android (pembaruan)

Adapter source SAF untuk ekspor/impor backup, simpan PDF, dan baca logo sudah ditambahkan menggunakan URI dokumen `content://` dan `tauri-plugin-fs`. Android tetap belum dapat dibuild atau diuji runtime pada host karena JDK/SDK/NDK/Gradle/adb serta target Rust Android belum tersedia. Langkah berikutnya pada Phase 07 adalah memasang toolchain resmi sesuai panduan `ANDROID.md`, membangun APK internal, lalu memverifikasi SQLite, SAF, lifecycle, dan UX pada emulator/perangkat. Phase 08 belum dimulai.
## Goal terpisah — Smart Input (rancangan)

Sumber rancangan: [SMART_INPUT.md](SMART_INPUT.md). Status seluruh subfase DIRENCANAKAN, belum mulai implementasi. Goal ini tidak mengganti penomoran Phase 00–11, tidak menghapus release gate Goal 03/04, dan tidak membuka Phase 08 otomatis. Prioritas utama tetap Phase 06/07; penempatan waktu implementasi Smart Input memerlukan persetujuan.

| Subfase | Fokus |
| --- | --- |
| SI.01 | Kebutuhan, corpus fiktif dan acceptance |
| SI.02 | Normalisasi angka, satuan dan kosakata |
| SI.03 | Parser aturan, multi-item dan ambiguitas |
| SI.04 | Chat UI dan Dynamic Form |
| SI.05 | Integrasi katalog, engine dan rekap |
| SI.06 | Koreksi, undo, konfirmasi dan SQLite |
| SI.07 | Benchmark STT Tiny/Base multilingual dan kuantisasi |
| SI.08 | Voice Note, adapter STT dan paket model opsional |
| SI.09 | Integrasi native Windows/Android dan lifecycle |
| SI.10 | Regression, usability dan penyerahan |

Whisper.cpp hanya kandidat, bukan perubahan stack yang sudah dipilih. Basic/Pro belum diputuskan. Goal 04 tetap BLOCKED oleh toolchain Android; pekerjaan utama berikutnya adalah setup resmi lalu build/runtime dan penutupan verifikasi UI backup. Catatan PASS terdahulu tidak menutup pending verification.

### Goal 04 — toolchain dan APK Android tersedia
Toolchain Android telah dipasang dengan persetujuan pengguna dan APK ARM64 QA berhasil dibangun. Hambatan toolchain lama teratasi. Pengujian HP fisik masih menunggu izin instalasi USB (INSTALL_FAILED_USER_RESTRICTED); SQLite/lifecycle/SAF/print runtime belum terverifikasi. Goal 04 belum selesai. Bukti APK dan quality gates terbaru ada di TESTING.md dan PROGRESS.md. Smart Input tetap direncanakan dan Phase 08 belum dimulai.

### Rancangan tambahan: Hapus Transaksi dan Tempat Sampah
Dokumen TRANSACTION_DELETE.md memuat audit dan usulan additive migration setelah v3, repository/selector aktif, registry nomor, soft delete/restore/purge dan perubahan kompatibilitas backup. Status MENUNGGU PERSETUJUAN; bukan subfase yang otomatis boleh diimplementasikan dan tidak menggantikan checklist Goal04. Setelah persetujuan, tentukan penjadwalan terpisah serta acceptance Windows/Android/mock sebelum coding. Goal04 yang belum terverifikasi tetap dilanjutkan sesuai daftar aktual PROGRESS; tidak memulai goal berikutnya.
### K01-K05 dan revisi kartu

K01-K05 disetujui. Implementasi lifecycle, migration4, registry, kompatibilitas restore dan menu kebab tersedia; hasil browser/Rust/native QA dicatat di PROGRESS.md dan TESTING.md. Arsip terpisah ditunda.

Goal04 tetap mempertahankan T08 pada komputer bersih dan batas pengujian ketahanan. Tidak memulai goal berikutnya atau menyamakan CDP dengan sentuhan fisik/semua printer.

## Goal SI diizinkan - penomoran prompt terbaru berlaku
SI.01 arsitektur modular, SI.02 parser, SI.03 Chat UI, SI.04 Dynamic Form, SI.05 integrasi transaksi, SI.06 multi-command/koreksi, SI.07 Voice Note, SI.08 offline STT, SI.09 testing, SI.10 native integration. Tabel rancangan lama memakai urutan berbeda dan dipertahankan sebagai riwayat; implementasi mengikuti prompt Goal SI terbaru.

SI.01-SI.06 sudah diimplementasikan dan diuji browser; native dilaporkan sesudah build. SI.07 recorder sementara teruji browser sintetis, bukan transkripsi. SI.08 ditunda sesuai pilihan pengguna: tanpa unduhan source/model atau benchmark palsu. SI.09-SI.10 dilanjutkan untuk Smart Chat secara mandiri. Goal04 terimplementasi dengan T08 release gate dan batas ketahanan tetap; tidak memulai Goal05. Rincian: SMART_INPUT_IMPLEMENTATION.md, TESTING.md dan PROGRESS.md.
### Penyerahan Smart Chat — 26 Desember 2026
SI.01–SI.06 selesai untuk cakupan terdokumentasi; browser, executable Windows QA dan ARM64 Android QA lulus workflow Smart Chat, Dynamic Form, draft, final-save dan persistensi sesi setelah restart. SI.07 recorder PARTIAL; SI.08 STT ditunda pengguna; SI.09–SI.10 Chat/build PASS tetapi pengujian suara belum selesai. Goal SI penuh belum ditutup dan Goal 05 tidak dimulai. Matriks akhir, lokasi artifact, ukuran APK dan bukti: [SMART_INPUT_IMPLEMENTATION.md](SMART_INPUT_IMPLEMENTATION.md), TESTING.md dan PROGRESS.md. T08 Windows bersih dan pengujian ketahanan nyata tetap NOT VERIFIED.
## Workflow Simplification & Smart Chat Enhancement v2 - scope aktif disetujui
Navigasi, checkout, status pekerjaan baru yang telah disetujui, form riwayat, konteks percakapan, typo layanan, handoff kalkulator serta pengujian Windows/Android QA dilanjutkan dalam Goal SI saat ini. Bukan pembukaan Goal05. Bukti aktual dan batas: WORKFLOW_V2.md, TESTING.md, PROGRESS.md.

Google Drive Backup tetap fitur Pro yang direncanakan; belum dinyatakan selesai dan berbeda dari sinkronisasi. Cloud Sync dengan server berbayar pengembang dikeluarkan dari roadmap aktif. Sinkronisasi PC-HP melalui Drive pengguna berstatus **FUTURE RESEARCH ONLY**: evaluasi OAuth/izin minimal, kuota/harga/ketentuan API dan kapasitas akun gratis, perubahan per-record bukan overwrite database, ID/nomor nota lintas perangkat, konflik, pembayaran ganda, K01-K05/registry, backup terpisah, keamanan/enkripsi, offline/retry, akun terputus dan kapasitas penuh. Tidak membuat schema/backend/dependency/OAuth/API untuk riset ini sekarang; tidak menjanjikan biaya nol.

Smart Voice/STT dan model tetap ditunda pengguna. T08 komputer Windows bersih, power-loss nyata dan penggunaan jangka panjang tetap mengikuti status aktual, bukan otomatis PASS karena build berhasil.


### Workflow v2.1 - perbaikan sebelum kelanjutan roadmap
Conversation-first, form opsional, kesiapan tarif/Rp0 eksplisit, layanan baru/sekali-pakai, rentang grosir eksplisit dan preview, migration005 + kompatibilitas backup, QA Windows/ARM64. Persetujuan rentang diterima27Des2026. Tidak membuka SmartVoice, sinkronisasi atau Goal05.
### 28 Desember 2026 — Phase 08 Windows manual disetujui

Browser QA Drive telah menerima bukti akun nyata. Pengguna mengizinkan Native Backup Engine dan Google Drive manual pada Windows QA terisolasi terlebih dahulu. Hybrid Automatic Backup menjadi arah arsitektur; scheduler background/Task Scheduler/WorkManager, integrasi Android, cloud sync, Phase09 serta GoalSI/Gemma/Qwen/Whisper tetap ditunda. Hasil aktual dan batas verifikasi: GOAL05_PHASE08_WINDOWS_QA.md, TESTING.md, PROGRESS.md.

### QA 0.1.4 - aturan satu pintu pembayaran (29 Desember 2026)

Implementasi terarah disetujui pengguna: pembayaran tambahan/koreksi terpusat di Pembayaran & Piutang, edit DP bersyarat/lunas terkunci, pembatalan beralasan, final tanpa purge, tombstone draft dan rasio pelunasan kelompok nota. Desktop tetap tabel, Android kartu existing. Hasil otomatis dan delivery: PERBAIKAN_QA_0_1_4.md. Milestone belum ditutup; pengujian native dan pergantian akun lengkap masih menunggu. Task Scheduler/WorkManager/refund/sync/AI/licensing tidak dimulai.


### 30 Desember 2026 - Scheduler native memasuki QA0.1.8
Dengan persetujuan eksplisit pengguna, Task Scheduler Windows dan WorkManager Android telah diimplementasikan dan dipaketkan bersama source tampilan terbaru. Implementasi/build otomatis selesai; milestone penerimaan perangkat **belum ditutup**. Pengujian pemilik produk mengikuti UJI_NOTACOPY_QA_0_1_8.md dan CSV64baris. Batas logout Windows/force stop serta penundaan Android tetap berlaku. Tidak melanjutkan fitur di luar scope.
