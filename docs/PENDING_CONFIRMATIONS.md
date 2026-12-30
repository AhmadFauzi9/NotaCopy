# Konfirmasi dan pengujian yang masih terbuka

## Penerimaan 0.1.1 dan revisi berikutnya — 29 Desember 2026

Tujuh kelompok uji 0.1.1 dilaporkan pengguna PASS, termasuk update kedua platform dan restore merge Windows; jangan tetap mencatat Windows merge 0.1.1 sebagai belum diuji. Hapus backup, nama hanya NotaCopy_Datetime, status/nomor draft, urutan kartu dan Kembali modal merupakan revisi sesudah laporan itu: web/tes/compile-only sudah diperiksa, tetapi installer/APK revisi belum dibuild dan uji perangkat berikutnya belum dilakukan. Rincian: [HASIL_QA_0_1_1_DAN_REVISI_2026_12_29.md](HASIL_QA_0_1_1_DAN_REVISI_2026_12_29.md). Status pending versi lama di bawah merupakan riwayat.

## Hasil Android Drive nyata terbaru - 28 Desember 2026

G01-G09 dan uji restore baru pada data QA **PASS menurut pengguna**. Konfigurasi package Cloud telah diperbaiki dan login/transfer nyata berhasil dalam cakupan panduan. Pernyataan Android belum diuji/package belum cocok di bagian lama merupakan riwayat. Tidak menutup semua AD01-AD11 atau uji Windows merge terbaru. Perubahan feedback/nama backup terbaru menunggu tinjauan web; belum build native. Laporan: [HASIL_UJI_ANDROID_DRIVE_2026_12_28.md](HASIL_UJI_ANDROID_DRIVE_2026_12_28.md).

## Pembaruan pengguna 28 Desember 2026 — Windows baru dan Android Drive

T08 instalasi Windows bersih **PASS** pada installer QA yang dilaporkan pengguna, demikian pula OAuth Desktop/login, backup Drive, download/batal restore, restart/data/koneksi dan network retry. Putus/hubung akun, PDF/printer belum diuji. Restore merge source terbaru belum masuk installer; hasil restore lama yang menghilangkan nota baru tidak membuktikan aturan merge. Pratinjau Android Drive lima langkah **PASS**, tetapi login Android nyata belum diuji. Konfigurasi Cloud Android perlu client package QA `id.notacopy.app.goal04qa` karena yang dibuat pengguna memakai `id.notacopy.app`. APK belum dibuild pada batch ini. Rincian: [HASIL_PENERIMAAN_WINDOWS_DAN_ANDROID_DRIVE_2026_12_28.md](HASIL_PENERIMAAN_WINDOWS_DAN_ANDROID_DRIVE_2026_12_28.md). Status T08 pending di bagian lama merupakan riwayat yang digantikan laporan ini.

Status terbaru 26 Desember 2026 sesudah implementasi K01-K05 dan menu kebab. Ringkasan terkini ada di bagian paling atas; langkah lama di bawah dipertahankan sebagai acuan pengujian.

Sumber: GOAL04_ACCEPTANCE.md, PROGRESS.md, TESTING.md, ANDROID.md, PRINTING.md, INSTALLATION_INTERNAL.md, SECURITY.md dan TRANSACTION_DELETE.md.


## Ringkasan terkini

- K01-K05: DISETUJUI dan diimplementasikan. Tidak ada persetujuan bisnis yang masih memblokir fitur hapus.
- T01-T07 dan T09: PASS berdasarkan laporan pengguna, dengan cakupan perangkat yang diuji. Tidak mengklaim semua printer/driver.
- T08: BELUM DIUJI pada komputer bersih. Installer QA terbaru sudah dibangun dan dipasang pada komputer pengembangan; itu tidak menggantikan T08.
- D01: PASS untuk kegagalan simpan UI Windows QA melalui trigger SQLite nyata; pesan error muncul dan data tetap sama.
- D02: PASS TERBATAS untuk SQLITE_FULL pada file QA, proses child dihentikan sebelum/sesudah commit, integritas dan deteksi korupsi. Power-loss perangkat nyata, disk OS penuh dan uji jangka panjang tetap NOT VERIFIED.
- D03: PASS untuk typecheck/lint/build; terbaru workflow v2 147 unit test/15file,16 Rust test, Cargo fmt/check, browser E2E terkait, PDF tujuh ukuran, Windows/Android native QA, migrasi dan restart. Bukti pada TESTING.md dan testing/transaction-lifecycle.
- D04: PASS untuk cakupan lifecycle browser/native, registry, restore3/4, rollback dan snapshot yang tercatat. Tidak memakai database pengguna. Dialog backup/restore OS tidak diulang otomatis pada pekerjaan ini.
- Arsipkan/Keluarkan dari arsip: DITUNDA sesuai keputusan pengguna; tidak menambahkan tombol palsu.

APK QA terpasang:13293997byte, SHA-2567665159E3E9ED77DD5E313076C6BEE447937331791C3645E55FA5EEF49B5DB2F.
Installer untuk T08: src-tauri/target/release/bundle/nsis/NotaCopy Lifecycle QA_0.1.0_x64-setup.exe. Identifier id.notacopy.lifecycleqa memisahkan database dari produksi. File unsigned untuk pengujian internal.

### Langkah T08 yang masih diperlukan

1. Gunakan komputer Windows uji bersih atau profil pengguna baru; jangan gunakan database usaha.
2. Jalankan installer NotaCopy Lifecycle QA terbaru. Catat hasil/peringatan Windows unsigned. Jangan menonaktifkan perlindungan sistem hanya untuk melewati peringatan.
3. Buka melalui Start Menu. Pastikan aplikasi terbuka tanpa Vite, Node, XAMPP atau backend tambahan.
4. Pada database QA baru, tambahkan layanan, buat satu draft dan satu nota tanpa pembayaran. Tutup dan buka kembali; data harus tetap ada.
5. Buka tiga titik pada kartu/tabel. Pastikan detail/edit/cetak/pin/duplikat dan tindakan yang sesuai dapat dijangkau. Coba hapus nota QA ke Tempat Sampah, pulihkan, lalu periksa nomor/total tetap sama.
6. Laporkan T08: PASS/FAIL, versi Windows, hasil startup dan pesan error bila ada. Jangan menghapus atau merestore data produksi untuk tes ini.

Goal04 belum ditutup penuh sampai T08 dinilai atau keterbatasannya diterima eksplisit. Tidak meminta ulang hasil manual yang sudah PASS dan tidak memulai goal berikutnya.
## A. Riwayat keputusan yang sudah disetujui

| ID | Keputusan | Status dan dampak |
| --- | --- | --- |
| K01 | Perubahan SQLite untuk soft delete: deleted_at/deletion_reason, payload JSON yang konsisten, registry nomor terbit | DISETUJUI; migration4 dan mutasi khusus sudah diterapkan. |
| K02 | Kelayakan hapus final tanpa pembayaran aktif, termasuk nota Dibatalkan; pembatalan pembayaran tetap eksplisit | Rincian disetujui pengguna. Aturan dasar pembayaran aktif memblokir hapus sudah diminta pengguna; yang diminta disetujui adalah rincian workflow/kelayakan dalam rancangan, bukan mengulang izin prinsipnya. |
| K03 | Pemulihan menggunakan ID, status dan tanggal asli, sehingga rekap periode lama kembali berubah | DISETUJUI atas rincian. Tidak membuat nomor/pembayaran baru; nota Dibatalkan tetap Dibatalkan. |
| K04 | Hapus permanen: hanya dari Tempat Sampah, mengetik nomor nota, rincian transaksi/histori hilang, reservasi nomor minimum tetap disimpan | DISETUJUI; implementasi dan pengujian purge hanya memakai QA. Cadangan lama masih dapat memuat data yang dihapus. |
| K05 | Restore cadangan lama mempertahankan gabungan reservasi nomor dan sequence tertinggi agar nomor tidak digunakan ulang | DISETUJUI. Mengubah perilaku restore dan memerlukan pengujian kompatibilitas/migration/rollback. |

Rancangan lengkap dan acceptance: [TRANSACTION_DELETE.md](TRANSACTION_DELETE.md). K01-K05 sudah disetujui sebagai satu rancangan. Tidak memblokir pekerjaan Goal04 yang sudah diizinkan.

Keputusan untuk nanti, **bukan blocker Goal04**: penempatan Smart Input dalam Basic/Pro dan pemilihan teknologi/model STT setelah benchmark masih belum diputuskan (SMART_INPUT.md). Goal berikutnya baru dimulai setelah Goal04 diterima dan pengguna mengizinkan. Toolchain Android, bootstrap Tauri minimum dan pengujian QA sudah diizinkan; tidak perlu meminta izin ulang.

## B. Pengujian Android yang sudah dilaporkan pengguna

Gunakan aplikasi **NotaCopy QA** yang terakhir diperbarui, bukan database usaha. Jangan uninstall/reset. APK ARM64 terbaru:13293997byte; checksum pada testing/android/apk-size-current.json; sumber artifact: `src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk`.

| ID | Pemeriksaan | Status terkini | Hasil yang diharapkan |
| --- | --- | --- | --- |
| T01 | Margin A4 10mm PrintSpooler Android | PASS pengguna | Dikonfirmasi setelah perbaikan; bukan klaim semua driver. |
| T02 | Editor setelah Instagram/Reels | PASS pengguna | Skenario pengguna sudah dikonfirmasi. |
| T03 | Guard meninggalkan input native | PASS pengguna | Konfirmasi meninggalkan input sudah dikonfirmasi. |
| T04 | Header/status bar dan rotasi | PASS pengguna | Tidak bertabrakan menurut hasil pengguna. |
| T05 | Kenyamanan sentuh formulir/dialog | PASS pengguna | Berlaku pada UI yang diuji pengguna; revisi kebab berikutnya diuji terpisah. |

### T01 — margin A4 (langkah acuan; hasil pengguna PASS)

1. Pengaturan > Desain nota: pilih A4, buka margin lanjutan, isi10mm untuk atas/kanan/bawah/kiri, lalu simpan.
2. Buka satu nota QA di Transaksi > Detail > Cetak ulang nota.
3. Pada dialog cetak Android, pastikan ukuran kertas A4 dipilih dan periksa preview semua sisi. Jangan hanya menilai preview dalam aplikasi.
4. Ambil screenshot preview. Batalkan dialog sesudah memeriksa; nota/pembayaran tidak boleh berubah.
5. Catat pilihan driver/layanan cetak, ukuran, skala/fit-to-page bila ada. Cetak fisik diukur terpisah pada T06; margin minimum driver dapat memengaruhi hasil.

### T02 — kembali dari aplikasi lain

1. Buka draft QA atau buat ruang kerja baru; isi jumlah, catatan unik `UJI REELS`, dan pembayaran sementara. Jangan menyimpan nota final.
2. Catat/screenshot jumlah, catatan, total dan pembayaran sementara.
3. Tekan Home, buka Instagram, lihat Reels sekitar30–60detik, lalu kembali ke NotaCopy melalui daftar aplikasi atau ikon.
4. Pastikan editor, item, catatan, total dan pembayaran sementara kembali sama. Tidak boleh ada nota/DP baru yang tercatat hanya karena pemulihan sesi.
5. Setelah mencatat hasil, tinggalkan sesi uji dengan konfirmasi buang perubahan, atau simpan sebagai draft QA jika memang diperlukan. Jangan membuat transaksi usaha nyata.

### T03 — konfirmasi input belum disimpan

1. Buka draft QA yang sudah tersimpan, catat nilai awal, lalu ubah jumlah/catatan tanpa menyimpan.
2. Ketuk Beranda atau menu lain. Harus ada konfirmasi; pilih Batal dan pastikan perubahan masih ada.
3. Ulangi dengan tombol Kembali Android. Pilih Batal dan periksa kembali.
4. Ulangi navigasi lalu setujui membuang perubahan. Buka draft lagi; yang muncul harus nilai terakhir yang benar-benar disimpan, bukan perubahan uji.
5. Tidak perlu konfirmasi jika tidak ada perubahan. Simpan hasil link/menu dan Kembali Android secara terpisah.

### T04 — header dan area layar

1. Buka Beranda pada HP tegak, lihat batas header terhadap jam/baterai/sinyal.
2. Scroll: header tetap terjangkau dan tidak menimpa status bar.
3. Putar mendatar lalu tegak; buka satu dialog/panel input. Periksa bagian atas dan tindakan bawah tetap terjangkau tanpa area kosong ganda.
4. Ambil screenshot tegak/mendatar jika ada masalah. Ini retest khusus sesudah perubahan inset; hasil rotasi/keyboard sebelumnya tidak dibatalkan.

### T05 — sentuh formulir/dialog terbaru

Periksa seperlunya pada data QA, lalu batalkan perubahan yang tidak ingin disimpan:

- Kalkulator: buka pengaturan lanjutan, aktifkan Ubah tarif manual, isi satu sisi777 dan dua sisi888, kosongkan kembali salah satu input; tarif sisi lain tidak berubah. Uji angka0 dihapus lalu ketik5 (hasil5, bukan05).
- Buat Nota: masukkan satu item, pastikan Simpan Draft dapat dijangkau sebelum checkout; buka Bayar/Simpan, lalu tutup panel tanpa menyimpan final. Keyboard pembayaran sebelumnya sudah PASS; tidak meminta mengulang konfirmasi yang sama sebagai belum selesai.
- Pengaturan: buka Layanan & harga/Desain nota/Profil usaha; fokus input bawah, tampilkan keyboard dan scroll hingga tindakan tersedia. Batalkan perubahan uji atau kembalikan nilai awal.
- Transaksi/Pesanan: ketuk detail/filter/pin, cek nilai dan status pembayaran terpisah, status pesanan dan tindakan terpisah. Jika menguji pin, kembalikan state semula; histori QA yang tercatat tidak dihapus.
- Lisensi: kartu/pembanding/kode tidak berhimpitan, Uji kode memberi respons simulasi. Cadangan data native tetap aktif; demo browser menampilkan panel yang sama tetapi disabled. Tidak perlu menjalankan restore hanya untuk memeriksa tampilan.

## C. Pengujian perangkat/Windows dan gate penyerahan

| ID | Pemeriksaan | Status | Cara dan batas |
| --- | --- | --- | --- |
| T06 | Cetak fisik pada perangkat pengguna | PASS pengguna | Model/driver/ukuran belum dirinci; tidak menyimpulkan kompatibilitas universal. |
| T07 | Dialog PDF/logo/cetak Windows | PASS pengguna | Hasil pengujian pengguna; tidak mengulang sebagai belum diuji. |
| T08 | Installer pada komputer bersih/profil Windows uji baru | NOT VERIFIED | Gunakan installer internal QA yang identifier-nya terpisah, buka lewat Start Menu, buat data QA dan restart. Jangan memakai executable identifier produksi untuk uji. Installer internal pernah terpasang PASS; komputer bersih adalah cakupan berbeda, bukan klaim installer gagal. |
| T09 | Windows tanpa koneksi jaringan | PASS pengguna | Penggunaan tanpa jaringan dikonfirmasi. |

T06–T09 dipertahankan sebagai batas kompatibilitas/gate penyerahan yang terdokumentasi; bukan permintaan persetujuan untuk fitur baru dan bukan janji menguji semua printer. Laporkan keterbatasan perangkat secara terpisah dari kegagalan aplikasi.

## D. Pekerjaan pengujian teknis pengembang

- **D01 — error penyimpanan UI**: fault injection terdahulu untuk pin melalui penggantian invoke Windows tidak konklusif. Gunakan metode QA yang benar-benar memicu kegagalan repository/database; pastikan tidak ada sukses palsu, pin/status/input tidak hilang dan rollback benar. Test repository/SQL rollback yang sudah PASS tetap berlaku.
- **D02 — ketahanan khusus**: disk penuh, power-loss/crash saat write, kerusakan database/disk, upgrade/restore lintas versi yang belum tercakup, dan penggunaan jangka panjang belum terbukti menyeluruh. Uji di lingkungan terisolasi dengan data salinan; **bukan instruksi mematikan paksa komputer atau memenuhi disk pengguna**. Scope dan tahapan mengikuti roadmap keamanan/pengujian; tidak mengganti bukti integrity/rollback/checksum yang sudah lulus.
- **D03 — quality gates terakhir**: setelah perbaikan berdasarkan hasil pengguna, jalankan suite yang terdampak dan gate penyerahan Windows/Android yang relevan pada kode final. Bukti sebelumnya tidak dianggap bukti untuk perubahan kode yang belum dibuat. Tidak perlu mengulang semua build hanya untuk penambahan dokumen ini.
- **D04 — fitur hapus**: baru setelah K01–K05 disetujui dan fitur diimplementasikan, jalankan matriks soft delete/restore/purge/migration/registry/backup pada TRANSACTION_DELETE.md. Sekarang berstatus **BELUM DIIMPLEMENTASIKAN**, bukan bug dan bukan tes yang boleh dinyatakan PASS.

## E. Sudah dikonfirmasi — tidak diminta ulang

- Keyboard angka pembayaran muncul; kolom dan tombol Simpan terjangkau dengan scroll.
- Draft tersimpan bertahan ketika berpindah halaman, Home ringan, rotasi dan aplikasi dihentikan.
- Preview cetak Android: logo/teks/nominal terbaca, kolom tidak berhimpitan, tanpa area abu-abu/tombol aplikasi/metadata, isi tidak terpotong (margin A4 dibedakan sebagai T01).
- Pembatalan dialog cetak dan share sheet, tombol Kembali dari Profil ke kategori Pengaturan.
- Simpan PDF, cadangan dan restore Android; dialog cadangan/restore Windows beserta restart sudah diverifikasi sesuai bukti masing-masing.
- Pengujian teknis terbaru:70unit, typecheck/lint/build, browser terkait dan native CDP untuk cakupan tercatat lulus. CDP bukan pengganti sentuh fisik atau semua driver/printer.

## F. Format hasil pengguna

```text
ID tes: T01 / T02 / ...
Perangkat dan aplikasi: Redmi Note9 / Windows QA
Hasil: PASS / FAIL / BELUM DIUJI
Yang terjadi:
Screenshot bila ada:
Printer/driver/ukuran kertas (jika relevan):

Persetujuan rancangan: K01–K05 disetujui / koreksi per ID
```

**Goal04 belum dinyatakan selesai.** Persetujuan hapus final adalah pekerjaan tambahan terpisah; penutupan Goal04 memerlukan penilaian acceptance terhadap hasil yang masih terbuka, tanpa mengubah NOT VERIFIED menjadi PASS atau membuka kembali hasil PASS yang cakupannya sudah terbukti.


K01-K05 disetujui. Hasil manual pengguna terbaru: T01-T07 dan T09 PASS; T08 BELUM DIUJI; D01-D04 BELUM DIUJI pada saat laporan pengguna (hasil teknis berikutnya dicatat di TESTING/PROGRESS). Arsip ditunda. Bukti T06 tidak menyebut merek/driver/ukuran, sehingga PASS berlaku untuk pengujian pengguna yang dilaporkan, bukan seluruh printer.

## Goal SI - konfirmasi dan pengujian suara
Pengguna mengizinkan Goal SI dengan T08 Windows bersih tetap release gate; tidak perlu mengulang persetujuan implementasi Smart Chat. Saat ditanya tentang benchmark model, pengguna memilih Smart Chat dahulu dan menunda pengunduhan source/model suara. Karena itu SI.08 (STT/benchmark Tiny/Base/kuantisasi) berstatus DITUNDA/NOT VERIFIED, bukan PASS dan bukan pemilihan teknologi final. Harga/pembagian final Pro tetap belum ditetapkan; tidak menerapkan pembatasan produksi.

Yang perlu dilanjutkan ketika pengguna siap: izinkan benchmark lokal model opsional, sediakan korpus ucapan Indonesia tenang/bising dengan teks rujukan, lalu nilai akurasi angka/ukuran/sisi, waktu/RAM/CPU/ukuran/panas pada Windows dan HP kelas target sebelum keputusan teknologi. Tidak memasang software sistem, mengunduh model, atau merekam audio latar tanpa tindakan/izin yang sesuai. Recorder sementara yang bisa direkam/playback belum membuktikan Smart Voice transkripsi bekerja.

Untuk mencoba Chat: Buat Nota > Smart Input, tulis layanan; lengkapi form bila kurang; periksa item/total dan gunakan tombol Simpan Draft atau Bayar/Simpan. Percakapan/proposal/audio sementara tidak dipersistensikan; item yang sudah diterapkan ikut sesi editor dan draft. Status aktual/bukti native di SMART_INPUT_IMPLEMENTATION.md, TESTING.md dan PROGRESS.md. Goal SI penuh belum selesai selama STT dan pengujian suara yang disyaratkan belum dilakukan. Goal05 tidak dimulai.
### Pemeriksaan ulang Smart UX Android
Pengguna mengonfirmasi keyboard muncul setelah ketukan langsung pada kolom chat. Otomasi fokus/click CDP saja tidak memunculkan IME, dan ADB input keyevent ditolak izin INJECT_EVENTS; tidak mengubah keamanan HP. Konfirmasi keyboard terbuka berbeda dari bukti live posisi kolom/tombol. Observer sementara menunggu IME untuk screenshot/pengukuran; hasil final di docs/testing/smart-ux/android-keyboard-result.json dan TESTING.md. Bila tidak tertangkap, jangan menandai layout IME fisik PASS dari simulasi viewport. Langkah manual: Buat Nota > Smart Input > ketuk kolom chat > periksa kolom/Kirim/Rekap/Simpan Draft/Bayar-Simpan terlihat saat keyboard terbuka; putar mendatar dan tegak, periksa input/rekap tetap dapat diakses tanpa kehilangan item.
### Keyboard Android fisik — PASS terverifikasi
Pengguna mengonfirmasi keyboard muncul setelah ketukan langsung dan kolom/Kirim/Bayar-Simpan tetap terlihat. Observer menangkap mInputShown=true dari sistem, screenshot perangkat serta ukuran WebView: viewport594px/visual593,81px, kolom chat y363,54–407,53px, composer sampai415,53px, tindakan sampai522,26px, navigasi mulai533,08px. Tidak ada overflow horizontal399px. Bukti android-keyboard-result.json dan android-keyboard-device.png. Ini keyboard perangkat nyata, bukan hasil focus() atau viewport simulasi. Rotasi fisik sensor belum diklaim; portrait/landscape native viewport sudah PASS. Pengunduhan model/Smart Voice tetap ditunda.
## Pembaruan v2 - keputusan dan batas yang tetap berlaku
Persetujuan status telah diterima: biasa Selesai, tertunda Menunggu, pengambilan eksplisit. Tidak perlu meminta persetujuan ulang untuk keputusan ini. T08 komputer bersih tetap release gate NOT VERIFIED; power-loss nyata, penggunaan jangka panjang dan variasi perangkat/printer di luar cakupan belum dianggap PASS.

Riwayat Chat/form kini dipulihkan bersama sesi/draft yang didukung, menggantikan batas lama sebelum v2. Konteks hanya nota aktif; "lanjutkan nota tadi" tidak memilih nota lain otomatis. Tidak ada arsip baru, Cloud Sync atau Smart Voice. Pengunduhan model dan keputusan STT tetap ditunda. Pengujian v2 dibedakan antara browser, native DOM/SQLite, emulasi viewport dan sentuh/IME fisik; bukti keyboard versi sebelumnya tidak dinyatakan sebagai pengukuran baru pada build v2.

## Penutupan verifikasi workflow v2
Cakupan v2 selesai dan tidak memerlukan persetujuan teknis kecil tambahan. Build final Windows/Android, native SQLite, restart draft/chat/checkout, master bersama dan Simpan & Cetak tanpa duplikat PASS.147unit/16Rust dan regression terkait PASS. Pengguna mengonfirmasi keyboard APK final: kolom chat/Kirim/Draft/Bayar-Simpan terlihat; bukti IME/DOM/screenshot tersimpan di testing/workflow-v2. Ini run fisik baru, bukan menyalin status versi sebelumnya.

Tetap terbuka: T08 komputer Windows bersih (release gate), power-loss perangkat nyata/penggunaan jangka panjang, variasi printer/driver/keyboard/perangkat serta rotasi sensor fisik pada v2 yang belum diuji. Tidak meminta ulang T01-T07/T09 yang telah dikonfirmasi dalam cakupannya. Tidak menyatakan hasil cetak fisik baru dari interceptor request atau Chromium print. Smart Voice/STT/model dan keputusan final Pro tetap ditunda/belum ditetapkan. Tidak ada Cloud Sync/Arsip/Goal05 yang dibuka.


## Workflow v2.1
Rentang grosir eksplisit beserta migration telah disetujui. Tidak perlu persetujuan ulang teknis untuk implementasinya. T08 dan pengujian perangkat jangka panjang tetap sesuai status sebelumnya; SmartVoice/model/sinkronisasi/Goal05 tetap ditunda. Hasil QA baru dicatat di TESTING/PROGRESS.

## UI rentang awal dan laporan — 27 Desember 2026
Penyempurnaan pengisian grosir/feedback/pilihan/chat sudah selesai build dan dipasang pada Windows/HP QA. Pengguna mengonfirmasi sesi HP siap; sesi yang sudah dikosongkan diverifikasi sebelum install. Native UI serta chat FC-A4/halaman-rangkap lulus, sesi uji dibuang tanpa transaksi baru. Tidak ada konfirmasi rutin tambahan untuk patch ini. Gate T08/power-loss/soak dan scope yang ditunda tetap seperti sebelumnya.

Build Windows/APK QA terbaru sudah dipasang. Browser320–1440 dan native Windows lulus; data QA sebelum/sesudah pemasangan identik. Android asset dan persistensi terverifikasi, tetapi screenshot/pengukuran layout native baru menunggu layar HP dibuka: viewport0 saat layar mati. Permintaan membuka kunci sudah dikirim; ini tidak menghalangi penyelesaian kode/build/pemasangan. Ekspor file laporan masih belum tersedia, tombol baru berikon membuka modal informasi. Tidak membutuhkan persetujuan bisnis baru untuk perubahan UI ini.

Pembaruan referensi tabel ponsel: build/instalasi Windows dan Android terbaru selesai; layar HP aktif dan pengujian layout/modal native serta screencap perangkat PASS. Pending layar mati di atas ditutup untuk build ini. Pengguna telah mengonfirmasi draft grosir Windows dibatalkan dan aplikasi ditutup; pemasangan dilanjutkan sesudah snapshot QA, seluruh14tabel tetap identik. Tidak memerlukan konfirmasi rutin tambahan. T08/pengujian jangka panjang dan scope Voice/Sync/Goal05 tetap seperti sebelumnya.

## Hasil uji penerimaan 27 Desember 2026
Pengujian mandiri selesai sesuai matriks HASIL_UJI_DAN_SISA_MANUAL.md: browser/nativeWindowsAndroid231unit, draftcoldrestart,SmartEditUndo/session,DP/pelunasan dan perbaikangrosirPASS. T08Windowsbersih tetapgate; keyboard/sentuh/rotasi/printerfisikbuildbaru dan pengamatanharian dicatatM01-M06 untuk pengguna. HasilPASSmanualhistoris tidak dibukaulang. AndroidawalQA kosongdan fixtureUI ditambahkan; satunotaQAlunas4000 ada pada masing-masingDBsebagai bukti. Rancangan satuform Kalkulator menunggu persetujuan; signingproduksi belumdiputuskan/dibeli. Peringatan reputasi/sumbertakdikenal tidak dihapus dengan menonaktifkan proteksi.

Preview preferensi mm/cm 27Desember2026 sudah berfungsi di web dan persistensibrowser teruji. Belum buildnative; saat webdisetujui dan nativebuilddiminta, tambahkan fieldpaperDimensionUnit pada serialisasi app_preferencesJSON existing tanpa migration, lalu ujinativepersistensi. Ukuran/nama/tarif/snapshot tidakdiubah.


## Panduan sisa pengujian manual - 28 Desember 2026
Pengguna memperjelas: bukan memulai Goal5, melainkan daftar sisa pengujian yang membutuhkan pengguna untuk menutup pekerjaan Goal4 dan perbaikan sesudahnya. Panduan rinci: [PANDUAN_UJI_MANUAL_PENUTUPAN.md](PANDUAN_UJI_MANUAL_PENUTUPAN.md), lembar [HASIL_UJI_MANUAL_PENUTUPAN.csv](HASIL_UJI_MANUAL_PENUTUPAN.csv). Belum ada hasil manual baru dari penyusunan ini. T08 tetap BELUM DIUJI; PASS T01-T07/T09 historis tetap sesuai cakupan. Jangan memakai APK/EXE lama untuk menilai fitur web terbaru yang belum dibuildnative.

## Laporan penerimaan web pengguna - 28 Desember 2026
W01, W02paketlayanan/Kalkulator, W03langkah1-7 dan W04 dilaporkan PASS melalui lampiran pengguna. Hasil dan keterbatasan dicatat HASIL_UJI_MANUAL_PENUTUPAN.csv. Tambahan template tersedia di TEMPLATE_PERCAKAPAN_SMART_INPUT.md; belum otomatis PASSmanual. Pengguna menunda tahapWindowsAndroid (N01-N13), maka jangan build/install atau memulai QA native berdasarkan laporan web ini saja. N01/T08 tetapBELUMDIUJI, bukan goalbaru.
# Penyerahan QA 0.1.5 — 29 Desember 2026

Panduan terbaru: [UJI_NOTACOPY_QA_0_1_5.md](UJI_NOTACOPY_QA_0_1_5.md), hasil per perangkat [HASIL_NOTACOPY_QA_0_1_5.csv](HASIL_NOTACOPY_QA_0_1_5.csv). Semua41 baris native baru BELUM DIUJI; hasil PASS historis di bawah tetap berlaku sesuai cakupan asalnya. Prioritas: update tanpa uninstall, tema/fokus/Smart Input/Ubah Harga, installer/printer fisik Windows, padding/sentuh Android, serta penerimaan alur satu pintu dan isolasi akun Google yang belum tuntas. Tidak meminta uji konkurensi melalui gerak cepat UI; empat skenario engine host telah otomatis.
# QA0.1.6 — tahap1 stabilitas, 30 Desember 2026

Lihat [audit aktual](AUDIT_STABILITAS_QA_0_1_6.md), [panduan QA016](UJI_NOTACOPY_QA_0_1_6.md), [CSV hasil](HASIL_NOTACOPY_QA_0_1_6.csv). Dua bug diperbaiki dengan regresi browser. Seluruh41baris manual0.1.6 tetap BELUM DIUJI; prioritaskan update, tap Ubah Harga/Reset dan batas konten pada HP, profil/desain/printer serta native pembayaran/Google yang belum diterima. Status ini tidak menghapus PASS historis. Tahap2 background backup menunggu penerimaan tahap1 dan persetujuan rancangan terpisah.


## 2026-12-30 ? Persetujuan rancangan scheduler native
[Rancangan Native Background Scheduler](RANCANGAN_NATIVE_BACKGROUND_SCHEDULER.md) siap ditinjau. Pengguna meminta scheduler diselesaikan sebelum build EXE/APK; source membuktikan pemicu OS belum tersedia. Persetujuan rancangan tahap2 masih diperlukan sesuai instruksi tahap2 sebelumnya. Tidak memasang task/worker atau mengubah data. Pengujian stabilitas perangkat tetap belum diterima otomatis.


## 30 Desember 2026 - Persetujuan tahap 2 diterima
Pemilik produk memberi persetujuan eksplisit Native Background Scheduler, integrasi, tes otomatis dan build QA0.1.8/code1009; urutan menunggu seluruh uji manual tampilan dicabut. Rancangan tahap2 tidak lagi menunggu persetujuan. Penerimaan perangkat/Google nyata tetap menunggu hasil aktual. Perubahan CSS Antigravity milik pengguna harus dipertahankan.
