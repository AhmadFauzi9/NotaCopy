# Audit tahap 1 — stabilitas NotaCopy QA 0.1.6

> **Kelanjutan setelah packaging:** [laporan perkembangan terbaru](LAPORAN_PERKEMBANGAN_QA_0_1_6.md) memuat laporan Android QA 0.1.5 dan revisi web lanjutan. Temuan, jumlah tes, serta pernyataan belum ada laporan pengguna pada audit di bawah adalah catatan saat audit awal, bukan status paling baru.

Tanggal: **30 Desember 2026**. Baseline produk: **QA 0.1.5 / Android code1006**. Acuan source awal: commit `329aa42`. Working tree awal bersih. Acuan penerimaan: laporan perkembangan, U01–U21 dan CSV QA0.1.5. Tidak ada hasil baru perangkat pengguna yang diterima selama audit ini.

## 1. Kesimpulan audit source dan pengujian

Ditemukan **dua bug aplikasi yang dapat dibuktikan**: ruang gulir tidak cukup di bawah bilah navigasi/aksi, serta pesan kegagalan simpan yang diberi tampilan sukses. Keduanya diperbaiki tanpa membuat alur pembayaran, database, atau fitur backup baru.

Ditemukan pula masalah pada **harness regresi browser**: urutan data uji bergantung pada jam komputer. Ini dipisahkan dari bug aplikasi; tidak mengubah aturan pemulihan untuk membuat tes lulus.

Pada kasus yang diperiksa, tidak ditemukan kegagalan baru kehilangan/duplikasi transaksi atau korupsi database. Ini **bukan jaminan audit keamanan menyeluruh atau seluruh kemungkinan data**. Bukti otomatis, source review, dan pengujian perangkat di bawah sengaja dipisahkan.

**Tahap 2 belum dimulai.** Lulus tes host/browser dan menghasilkan paket bukan persetujuan pengguna atas stabilitas native.

## 2. Temuan dan perbaikan

### A01 — Ubah Harga tertutup bilah bawah

**Status:** terkonfirmasi pada browser baseline; diperbaiki dan diuji ulang. Prioritas tinggi untuk penggunaan ponsel. Terkait U04 dan U20.

- Source baseline `src/styles/settings-refinement.css` memaksa `.main-area .invoice-page` memakai `padding-bottom:12px`, setelah aturan ruang gulir dinamis.
- `AppShell.tsx` sebenarnya sudah mengukur bilah melalui ResizeObserver dan menyediakan `--fixed-bottom-space`. Aturan12px membuat hasil pengukuran tersebut tidak terpakai di halaman nota.
- Pada viewport360/399/768 ×800, klik biasa **Ubah Harga** timeout karena titik klik mengenai `.invoice-mobile-actions`. Contoh399: tombol berada pada y624–668, bilah mulai y641, halaman sudah sampai batas gulir dan padding hanya12px.
- Halaman `/backup` dan `/layanan` juga memakai padding bawah16px pada lebar399, sementara navigasi bawah sekitar64px. Ini terbukti dari computed style; kemampuan menyentuh semua kombinasi kontrol native belum diperiksa.
- Perbaikan menggunakan tinggi bilah yang diukur pada selector konten utama yang lebih spesifik. Revisi padding invoice/Smart Input yang ada pada source terkini tetap dipertahankan; tidak mengubah letak kartu, ukuran kontrol, tarif atau workflow.
- Regresi `scripts/qa016-bottom-actions-smoke.mjs`: tap/click normal, tanpa force, keyboard, atau menyembunyikan navigasi; Ubah Harga terbuka, tarif manual dapat diisi, Reset ke otomatis bekerja. Lima ukuran layar ×dua tema ×tiga halaman =30 pemeriksaan ruang gulir. Bukti `artifacts/qa016-audit/bottom-actions/`.
- **Batas:** ini sentuhan yang disimulasikan browser. Android terpasang, keyboard asli dan gestur sistem tetap NOT VERIFIED.

### A02 — Pesan gagal simpan tampil sebagai sukses

**Status:** terkonfirmasi source dan reproduksi browser; diperbaiki dan diuji ulang. Prioritas sedang. Terkait U05/U06/U10.

- `ProfileSettingsPage`, `PreferenceSettingsPage`, dan `ReceiptTemplatePage` pada `PersistentPreferences.tsx` mengisi teks gagal ketika `updateSettings` mengembalikan false, tetapi selalu merender `<FieldFeedback tone="success">`.
- Reproduksi sebelum perbaikan memakai komponen asli dan adapter simpan terisolasi yang mengembalikan false. Regresi gagal menemukan alert error. Source membuktikan tiga tempat memakai tone sukses tanpa melihat hasil.
- Perbaikan menyimpan hasil boolean simpan dan memilih tone error/success yang sesuai. Gagal menjadi role alert; berhasil menjadi status. Isian belum tersimpan tidak ditandai selesai ketika gagal. Teks, tombol dan alur simpan tetap.
- Regresi `scripts/qa016-settings-feedback-smoke.mjs` mencakup tiga halaman ×dua ukuran ×dua tema =12 varian. Setiap varian menguji gagal, tidak ada pesan sukses palsu, dirty state tetap, lalu retry berhasil dan dirty state baru dibersihkan.
- **Batas:** gagal simpan dikontrol adapter pengujian, bukan merusak/memenuhi disk perangkat atau mengubah izin database pengguna. Jangan memaksa kegagalan disk pada data usaha.

### T01 — Regresi browser berubah menurut jam data contoh

**Status:** harness diperbaiki; bukan temuan perubahan aturan bisnis.

- Tes bisnis lama memakai waktu saat tes untuk nota QA, sementara data contoh memiliki jam pagi pada tanggal lokal yang sama. Ketika berjalan sebelum10.15, nota QA dapat berpindah ke baris keempat di Sampah.
- Diagnosis menunjukkan menu pemulihan sudah tertutup ketika skrip mencoba memilihnya setelah perubahan posisi/gulir. Dua percobaan awal gagal di titik yang sama. Source menu memang menutup ketika halaman digulir agar tidak menempel pada nota yang salah.
- Data fixture kini memakai jam23.00 pada hari lokal yang sama, sehingga urutannya tetap terhadap data contoh pagi. Ditambahkan screenshot/kondisi DOM saat kegagalan untuk investigasi berikutnya.
- Pengujian bisnis kembali PASS; menu kartu keempat dan keenam pada halaman aktual juga dapat dibuka setelah menggulir lalu diketuk untuk Detail. Tidak mengubah `ActionMenu`, aturan pembayaran, atau restore untuk memaksakan PASS.

### T02 — Perbandingan warna ikut membandingkan gulir yang belum selesai

**Status:** harness diperbaiki; bukan perubahan tampilan produk.

Regresi warna editor tarif lama sempat gagal karena semua koordinat viewport berpindah3px saat fokus/gulir, sedangkan ukuran, font dan warna yang dibandingkan tidak berubah. Skrip kini menunggu font, memakai koordinat dokumen dan menonaktifkan animasi gulir khusus harness. Pembukaan/Reset juga memakai klik normal, menggantikan workaround keyboard lama. Empat varian terang/gelap lulus; pemeriksaan ukuran/font/warna tetap dipertahankan.

### D01 — Header roadmap masih menunjuk keputusan yang sudah digantikan

**Status:** ketidaksesuaian dokumentasi diperbaiki.

Bagian teratas ROADMAP masih berjudul prioritas aktifQA0.1.4/code1004 dan menjelaskan tombol Bayar sementara, meskipun keputusan satu pintu sudah menggantikannya dan QA0.1.5/code1006 telah diserahkan. Ditambahkan prioritas aktif tahap1QA0.1.6/code1007 beserta gate tahap2, sedangkan catatan lama ditandai riwayat. LaporanQA015 diberi tautan ke audit baru, tanpa menghapus hasil historis atau mengarang PASS perangkat.

Pemeriksaan folder delivery juga menemukan tautan bernama manifest/checksum dari docs tidak cocok dengan nama generik di folder portabel. Helper delivery kini menyertakan kedua nama sebagai salinan identik agar tautan tetap berfungsi di kedua lokasi.

## 3. Tinjauan U01–U21

Kolom otomatis hanya berlaku pada jenis pengujian yang disebutkan. **Seluruh hasil native baru tetap BELUM DIUJI / NOT VERIFIED.** Data PASS versi lama tidak dihapus dan tidak disalin sebagai PASS0.1.6.

| Skenario | Source/bukti yang ditinjau | Hasil audit dan otomatis | Yang masih perlu perangkat |
| --- | --- | --- | --- |
| U01 Update | Config Tauri QA, Gradle QA suffix/signing, NSIS maintenance, lokasi app_config_dir/notacopy.db | Identitas/path/sertifikat dipertahankan; versi QA naik, production tetap. Tidak ada migrasi baru. Packaging diperiksa terpisah. | Pasang di atas QA lama, cek nota/config/koneksi dan restart. |
| U02 Tema/fokus/sidebar | `styles/theme/`, ThemeToggle, hasil QA015, kontrol dan padding setelah revisi | Tidak mengganti tema atau layout global. Regresi baru terang/gelap; tes tema existing dijalankan sesuai cakupannya. | Warna/fokus pada WebView terpasang, keyboard dan rotasi. |
| U03 Smart Input | SmartInputPanel/DynamicForm, harga snapshot dan percakapan existing | Workflow dipertahankan; tidak mengubah parser. Regresi warna existing tetap terpisah dari pemahaman bahasa. | Keyboard asli, kirim sekali ketuk, pesan pengguna sebenarnya. |
| U04 Ubah Harga | InvoiceBuilder, CSS padding dan AppShell | A01 diperbaiki; tap/click normal dan reset PASS pada browser. | Ketuk Android dan keyboard sistem. |
| U05 Profil/logo | PersistentPreferences, adapter logo, merge profil existing | A02 diperbaiki; gagal/retry PASS pada komponen asli. Validasi ukuran/MIME existing dipertahankan. | Dialog pemilih gambar OS, simpan/restart native. |
| U06 Desain/nomor | ReceiptTemplatePage, invoice_numbering/draft_reference, guard settings | A02 diperbaiki; nomor final/DRF dan reservasi memakai jalur existing. Tidak mengubah nomor lama. | Simpan preferensi dan preview pada native. |
| U07 Layanan/grosir | serviceEditor, InvoiceItemService, katalog SQL dan snapshot item | Sinkron tarif tier pertama dan ukuran layanan tetap. Regresi kartu/ganti/batal/jumlah/nama existing. | Persistensi katalog dan form layanan native. |
| U08 Sampah | TransactionLifecycleButton, transaction_policy/trash, restore_merge | Final tidak purge; pembayaran aktif diblokir; alasan wajib. Regresi repository/Rust/browser. | Dialog dan pemulihan pada aplikasi terpasang. |
| U09 Backup lokal | LocalBackupHistory, backup_filename, backup/engine dan adapter file | A01 ruang gulir diperbaiki; manifest/hash/integritas diuji engine; nama unduhan tidak dibuat dari jam unduh. | Pemilih berkas Android/Windows dan akses file perangkat. |
| U10 Printer Windows | windows_printer, windowsPrinter, receiptPrint, preferensi | Enum Win32 dalam suite host membaca driver tanpa mencetak. A02 gagal simpan diperbaiki; tidak mengklaim job fisik sukses. | Tujuan, margin, ukuran, pembatalan dan antrean offline. |
| U11 Cetak/PDF | ReceiptView/document/PDF, receiptPrint dan bridge Android | Jalur existing dipertahankan; uang memakai snapshot. Tidak menambah thermal langsung. | Printer/Print Service, hasil kertas, berbagi file OS. |
| U12 Nota/DP/Sisa | calculations, native transaction_total, InvoiceList/receipt | Lunas151.200 menghasilkan Sisa0; DP129.600−110.000=19.600 pada regresi bisnis. | Simpan/buka kembali pada database QA native. |
| U13 Pembayaran tambahan | PaymentsPage, repository add/cancel, native payment_operation | Hanya halaman Pembayaran & piutang memanggil commit tambahan/koreksi. Positif/integer/sisa terbaru, ID idempotent, busy guard dan commit atomik diuji. | Interaksi dan retry IPC pada perangkat. |
| U14 Edit DP/lunas | transactionPolicy TS/Rust, route guard InvoiceBuilder | Edit final tidak menulis pembayaran; DP di bawah uang aktif ditolak; lunas terkunci. Regresi repository/browser. | Verifikasi layar dan histori tersimpan. |
| U15 Koreksi/batal/duplikat | REASONS, transactionEditing, OrdersPage dan native policy | Alasan wajib, riwayat dipertahankan, pembatalan via Pesanan memakai guard sama. Duplikat ID item baru/draft tanpa pembayaran. | Dialog, status dan persistensi native. |
| U16 Drive/merge | BackupEngine, backup.rs/restore_merge.sql, native_drive, drive_transfer | Verifikasi hash/ukuran sebelum sukses; safety backup; transaksi merge dan rollback; existing aggregate menang; retry idempotent pada tes terisolasi. | Upload/download/restore Google nyata pada build baru. |
| U17 Cancel OAuth | oauth_attempt, native_drive_oauth, Android plugin dan UI adapter | PKCE/state/timeout dan sesi batal/baru diuji sesuai suite host/mock. Token tidak dimasukkan ke log/backup. | System browser, account picker dan pembatalan nyata. |
| U18 Akun A/B | drive_identity, schedule per-account journal dan generation | Persetujuan akun baru dan jurnal terpisah diuji host/mock. Disconnect membersihkan sesi/ticket runtime. | Pergantian Gmail nyata dan persetujuan ulang jadwal. |
| U19 Offline/retry | driveSchedule trigger, drive_schedule dan scheduler native | Retry bounded, deadline persisten, identitas offline dan generation diperiksa. Backup manual/otomatis berbagi jalur serta file lock. | Resume/restart/jaringan OS asli; tidak menjanjikan berjalan saat app ditutup. |
| U20 Back/refresh/ruang | MainActivity back dispatcher, useBackLayer, PullToRefresh/AppShell | A01 dan back/draft/refresh mock/browser; dirty guard tetap. Tidak memintas validasi meninggalkan nota. | Gestur/tombol Kembali, refresh/rotasi/IME Android nyata. |
| U21 Laporan/purge | financialReport, transactionPolicy tests, tombstone/merge dan tes konkurensi | Periode nota vs pembayaran dipisah; ratio cohort; restore idempotent/tombstone dan empat konkurensi engine host. | Contoh tanggal lintas bulan dan restore perangkat bila tersedia. |

## 4. Keamanan data dan konkurensi yang diperiksa

- UI memakai repository/adapter. Capability Tauri default tidak memberikan SQL execute ke frontend; tidak ditemukan panggilan plugin SQL langsung dari UI yang diperiksa.
- Penyimpanan nota, pembayaran, katalog, settings dan restore native memakai mutex database dalam proses; penulisan aggregate dan tabel terkait memakai transaksi SQLite. UI bukan satu-satunya lapisan validasi pembayaran.
- Dua pembayaran bersamaan divalidasi ulang terhadap saldo terbaru; duplicate request ID tidak mencatat ulang. Histori dan pembayaran sebelumnya tidak boleh dihilangkan lewat Edit final.
- Snapshot konsisten memakai jalur backup existing. Empat skenario barrier memeriksa tumpang tindih snapshot/upload, perubahan berikutnya, dan kegagalan/retry. Integrity check lokal/snapshot dan tidak ada duplikasi diuji pada database sementara.
- Restore menggunakan staging, pemeriksaan format/hash/versi/struktur, safety backup dan transaksi merge. Konflik atau kegagalan tidak dianggap berhasil. Tidak mengganti semantik current-wins atau schema.
- OAuth Windows menyimpan credential melalui Credential Manager; tes yang menulis entry OS tetap ignored. Android mendelegasikan otorisasi ke Google Play Services; access token plugin berada di memori, preferensi lokal menyimpan identitas non-secret. Tidak menambahkan penyimpanan token frontend/log/backup.
- Nama unduhan diperlakukan sebagai metadata tak tepercaya; path traversal, karakter path Windows dan device names ditolak. Pemilihan file native memerlukan path hasil dialog. Paket diperiksa kembali untuk nama file privat.
- Tidak menjalankan akun Google nyata, restore data pengguna, reset atau uninstall untuk audit ini.

## 5. Risiko dan batas yang tetap terbuka

1. **Penerimaan native QA015 belum lengkap:**41 baris manual belum diisi pengguna. Temuan source/test bukan pengganti hasil update, driver, Google, lifecycle dan sentuh perangkat.
2. **Batas lintas proses:** file lock backup sudah diuji antaraproses, tetapi mutex penyimpanan bisnis saat ini berlaku dalam satu proses. Tahap2 harus meninjau ulang koneksi SQLite, batas transaksi dan urutan lock untuk worker terpisah; tidak cukup menyalin timer frontend.
3. **Eksekusi background belum tersedia:** scheduler saat ini dipicu aplikasi aktif. Task Scheduler/WorkManager belum diimplementasikan dan tidak boleh dianggap sudah berjalan.
4. **Kredensial dan session background:** Android Google Play Services/consent dan Windows user-context Credential Manager perlu rancangan khusus; jangan menggunakan rahasia/token plaintext untuk melewati kebutuhan autentikasi.
5. Windows unsigned dan Android QA signing/debuggable tetap sesuai baseline. Ini paket QA; peringatan reputasi OS belum hilang dan bukan build production.
6. Printer fisik, pemutusan daya, kill/force stop dan konkurensi runtime perangkat belum dibuktikan oleh suite host. Tidak menjanjikan waktu Android yang presisi atau jalan setelah force stop.
7. Draft purge versi lama tanpa tombstone dan beberapa kontras kecil tema terang sekitar4,37 tetap merupakan batas yang telah dicatat, bukan ditutup diam-diam.
8. Format backup memuat data usaha/SQLite dan checksum integritas, bukan enkripsi isi. Perlakukan file sebagai data privat. Tidak menambahkan atau mengklaim enkripsi backup pada revisi ini.

## 6. Paket QA0.1.6 dan kriteria keluar tahap1

Paket **0.1.6**, Android **code1007**, sudah berhasil dibangun. Identitas QA/sertifikat tetap. Windows versi internal0.1.6; Android package/signer, signature, alignment ZIP+ELF16 KB, JNI TLS/nativeDrive dan frontend bersama lulus pemeriksaan. Source Rust tidak berubah dari baseline yang diuji. Manifest mencatat source dasar329aa42 dan perubahan working tree melalui273hash file input. Paket tidak dipasang otomatis ke perangkat pengguna.

- Windows x64:4.801.624byte, SHA256 `F0713A91FD3CB18603F193127DF67CC028BF6E160138052E9C35ABC658104F32`.
- Android ARM64:16.705.270byte, SHA256 `1914F6455D2A6F3FD856516F0C314A8FBE5AD50C5167B95891FC376910160834`.
- Folder: `src-tauri/target/qa-delivery/qa-0.1.6-2026-12-30/`.
- [Manifest paket](QA_0_1_6_MANIFEST.json), [checksum](SHA256SUMS_QA_0_1_6.txt), [panduan](UJI_NOTACOPY_QA_0_1_6.md), [CSV hasil](HASIL_NOTACOPY_QA_0_1_6.csv).

Syarat otomatis: suite frontend/Rust dan regresi yang relevan lulus, dua bug memiliki bukti sebelum/sesudah, serta versi/package/sertifikat/aset paket diperiksa. Syarat penerimaan: pengguna meninjau QA0.1.6, mengirim hasil bagian native yang relevan atau menyetujui keterbatasannya secara eksplisit. Hasil manual tidak diisi otomatis.

**Sebelum implementasi tahap2**, setelah penerimaan tahap1 dan persetujuan pengguna, harus disajikan rancangan arsitektur, daftar file, risiko, migrasi dan skenario uji untuk persetujuan tersendiri. Audit ini tidak mengaktifkan Task Scheduler, WorkManager, retensi, sinkronisasi, licensing, AI, Voice, stok, layanan custom atau printer thermal langsung.

## 7. Bukti dan status pelaksanaan

Baseline dan final frontend:393 Vitest PASS/53file; Rust host Windows67 PASS/1 ignored dengan source Rust tetap. Typecheck/lint/build frontend PASS;2regresi aplikasi baru30+12varian browser, bisnis/OAuth/back/settings/layanan existing dan20keadaan SmartInput/4varian warna tarif PASS. Packaging dan verifikasi file PASS. Bukti browser baru berada di `artifacts/qa016-audit/`; log di `src-tauri/target/qa016-*.log` dan diagnostics delivery. Warning chunk frontend, fungsi Rust tidak dipakai dan Java source/target8 existing tetap dicatat. Bukti QA015 dan file installer lamanya dipertahankan. Seluruh41baris perangkat baru BELUM DIUJI; penerimaan tahap1 belum dinyatakan selesai.
