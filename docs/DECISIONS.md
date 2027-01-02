# Keputusan aktif — 1 Januari 2027

## Navigasi Pengaturan — 2 Januari 2027

Gerigi dari detailpengaturan selalu menuju daftarPengaturan. KembaliHP dari detail harus kedaftar dahulu, lalu kemenuasal; dialogaktif ditutup lebihdahulu oleh backlayerexisting. Konfirmasi draftbelumtersimpan tetap. Kategori menjadi bagianrute/riwayat; bukan pilihantersimpan yang menghalangi gerigi. Tidak mendesain ulang pengaturan.

## Aktivasi Tahap A — 2 Januari 2027

Pemilik mengaktifkan QA native source terbaru dan menyetujui Android code1015, versi tetapQA0.1.9, identitas/signing QA existing. Instalasi hanya pada Windows Drive QA yang sebelumnya dinyatakan khusus percobaan dan HP QA yang kini dihubungkan pengguna; backup/data awal wajib diamankan. Artefak r7 dipertahankan, r8 dibekukan dan dicatat terpisah. Tidak mengaktifkan D–L atau push. Hasil dibedakan host/browser/native Windows/perangkat Android/scheduler alami; perubahan CSS pengguna sesudahfreeze tetap dipertahankan dan tidak diklaim ikut r8.

Acuan keputusan terbaru: [MASTER_CONTEXT.md](MASTER_CONTEXT.md) dan Bagian0 master roadmap revisi. Catatan lama di bawah dipertahankan sebagai riwayat; keputusan yang bertentangan berstatus **SUPERSEDED** pada aspek yang disebut di tabel ini. Jangan menerapkan keputusan historis untuk mengembalikan desain atau mengulang milestone selesai.

| Topik | Keputusan / status sekarang | Yang belum ditetapkan |
|---|---|---|
| Pelaksanaan prompt | Konsolidasi66/69 selesai; pemilik lalu mengaktifkan perbaikan terarah TahapC angka salah/klarifikasi SmartChat | SisaC dan milestone lain belum diaktifkan otomatis; setiap laporan selesai menampilkan roadmap berikutnya |
| UI/UX | Desain actual final; tidak mengganti warna/layout/state/spacing existing. UI baru lokal Custom/ATK/VN/ModelManager diizinkan saat milestone aktif | Perubahan di luar penambahan lokal perlu contoh dan keputusan baru |
| K01 rilis | AI Offline dan VN wajib nyata dan diterima sebelum penjualan pertama | Bukan opsi menyusul setelah jual |
| K02 harga/fitur | BasicRp69.000, ProRp99.000 sekali bayar; AI/VNPro; pemilik mengatur pembagian fitur; pelanggan lama tetap mendapat fitur yang termasuk saat membeli | Daftar final fitur lain, bentuk alat pengelolaan; fitur baru yang belum dijanjikan ditentukan terpisah |
| K03 perangkat/dukungan | Maksimal3 perangkat gabungan Windows/Android. Perbaikan bug/keamanan yang tersedia gratis selama versi didukung; tanpa janji update berkelanjutan. Dukungan berhenti tidak otomatis mencabut lisensi | Aktivasi/reinstall/lepas/pindah, durasi dukungan, pemberitahuan, distribusi update dan peningkatan besar; pembahasan implementasi lisensi ditunda pemilik |
| K04 production | QA dan production dipisahkan; jangan mengubah ID/signing/data QA | Rancangan identitas/signing/distribusi dan perpindahan data sebelum implementasi |
| K05/K06 AI | Model/runtime production dan target latensi/RAM/perangkat belum final; kandidat bukan keputusan kelayakan | Benchmark terisolasi saat milestone aktif |
| K07 model besar | ModelLLM>0.6B atau STT di luar batas kandidat butuh persetujuan tambahan | Bukti kebutuhan dan biaya resource dahulu |
| Custom Item/ATK | TahapB diaktifkan pemilik untuk dikerjakan dahulu; source/web tersedia. Reuse unit/customService/engine; itemType opsional melalui JSON existing tanpa migrasiSQL. Tanpa stok/barcode/harga modal/supplier | Penerimaan web dan pengujian paket native; tidak ada izin build otomatis |
| Pembayaran/Pesanan/Piutang | Empat akses satu dialog pembayaran; koreksi terpusat Piutang. Lima tab Pesanan dan pemetaan Menunggu legacy; Piutang pelanggan saja | Pembatalan pengerjaan terpisah tetap ditunda; pembatalan nota tetap validasi existing |
| Backup | SQLite, restore merge, native Task Scheduler/WorkManager dipertahankan. Satu backup lokal logis per jadwal, histori sesuai retensi; lokal saat app aktif | Bukti native revisi source setelah r7 dan matriks runtime belum lengkap |
| AI/VN kontrak | Parser/context/engine existing, output terstruktur tervalidasi, preview/konfirmasi; model unduh terpisah, audio lokal sementara; tanpa training/cloudinferensi | Tidak ada model/transkripsi aktif saat konsolidasi |
| PWA iOS | Preferensi masa depan, bukan implementasi/platform didukung sekarang | Scope/hosting/data/offline/fitur/lisensi dibahas kemudian; macOS belum ditetapkan |

Harga49rb, aturan pembayaran tambahan hanya satu halaman, status Android/Drive/scheduler belum dibuat, palet V3 yang dibatalkan, serta AI/VN tanpa keputusan paket dalam catatan lama **SUPERSEDED** oleh keputusan dan bukti yang lebih baru. UI lisensi masih simulasi49rb; ketidaksesuaian itu dicatat, tidak diubah pada tahap dokumentasi.

Gemma270M Indonesia/llama.cpp, Qwen0.5B/0.6B serta WhisperTiny multilingual/whisper.cpp dicatat sebagai **kandidat eksperimen**, bukan runtime terpasang, lisensi komersial terverifikasi atau hasil benchmark. Detail [AI_OFFLINE_AND_VOICE_ROADMAP.md](AI_OFFLINE_AND_VOICE_ROADMAP.md). Inferensi tidak menghitung harga/mengakses SQL/commit otomatis. Tidak menambah server berbayar atau mengubah Google Cloud berdasarkan konsolidasi.

---

## Riwayat keputusan

> **Keputusan warna terbaru (30 Desember 2026):** atas permintaan pemilik produk, pewarnaan ulang V3 dibatalkan. Warna kembali mengikuti tema Antigravity sebelum V3. Pilihan tindakan, ikon, layout, target sentuh dan dialog pembayaran bersama tetap dipertahankan. Ketentuan palet `--act-*`, larangan transparan global dan hasil audit palet V3 di bawah merupakan riwayat, bukan syarat warna aktif. Lihat [pengembalian warna](PENGEMBALIAN_WARNA_QA_0_1_9.md).

## Keputusan aktif ? Action System & UX Consistency V3, QA0.1.9 web

Arahan pengguna menggantikan aturan satu akses pembayaran: empat akses memakai PaymentDialog dan operasi repository yang sama. Detail Nota hanya informasi/riwayat baca saja serta Bayar eligible; cetak/PDF/bagikan/edit/duplikat/arsip melalui Daftar Transaksi. Koreksi historis tetap Pembayaran & Piutang. Target48px, permukaan opaque terpisah, peran warna/ikon dan satu primary per kelompok. Scheduler native serta hotfix1010 dipertahankan; tidak ada reset/migrasi/native package/push. Definisi rinci dan alasan: ACTION_SYSTEM_V3_QA_0_1_9.md. Catatan keputusan terdahulu yang bertentangan adalah riwayat.

# Keputusan dan asumsi NotaCopy

## Pembatasan tahap1 dan paket QA0.1.6 - 30 Desember 2026

Instruksi terbaru pengguna mengizinkan audit U01–U21, perbaikan bug terbukti dengan regresi dan paketQA0.1.6. Hanya2bug aplikasi diperbaiki: ruang konten yang ditutup bilah tetap dan tone gagal simpan pengaturan. Tidak mengubah business rules, schema, identitas, akun atau restore. Fixture jam dan diagnostik smoke diperbaiki terpisah dari produk. QAAndroid code1007 melanjutkan1006, production tetap0.1.0. Jangan menyalin PASS mock/host menjadi PASS native.

Tahap2 tidak otomatis dimulai setelah build. Setelah tahap1 diterima pengguna dan disetujui, sajikan rancangan Task Scheduler/WorkManager dengan entrypoint tanpa UI, file terdampak, migrasi, akun/credential, lock lintas proses dan pengujian untuk persetujuan sebelum implementasi. Tidak membuat layanan/server/retensi/cloud sync atau fitur lain yang dilarang.

## Delivery QA 0.1.5 - 29 Desember 2026

Atas permintaan build/push pengguna, revisi terbaru dipaketkan sebagai QA0.1.5, Android code1006 (sebelumnya1005), tanpa mengganti package/sertifikat atau versi production. Kedua platform memakai aset frontend beku yang sama dan daftar SHA256 input source. EXE/APK/log/screenshot tetap lokal di target/qa-delivery, bukan binary Git. Source/dokumentasi/checklist/CSV/manifest diterbitkan melalui GitHub. Build dan tes host tidak mengesahkan update native, cetak fisik atau Google nyata. Tidak membuka fase baru atau mengubah aturan bisnis saat menyiapkan delivery.

## QA 0.1.4 - satu pintu pembayaran, keputusan terbaru 29 Desember 2026

Spesifikasi terbaru pengguna menggantikan keputusan lama yang bertentangan: desktop arsip tetap tabel; pembayaran tambahan/koreksi hanya Pembayaran & Piutang; Edit final tidak menambah pembayaran; lunas terkunci, DP minimal pembayaran aktif; batal wajib alasan/tanpa pembayaran aktif; purge hanya draft eligible. Model status existing dan calculation engine dipertahankan. Tombstone draft memakai app_settings existing, tanpa migrasi/schema baru. Restore current-wins hanya menambah record belum ada, tombstone mencegah resurrect draft purge baru. OAuth cancellation existing dipertahankan, tombol Batal. Laporan rasio kelompok nota dan ekspor CSV membedakan tanggal nota/pembayaran. Rincian: [PERBAIKAN_QA_0_1_4.md](PERBAIKAN_QA_0_1_4.md).

Hasil pengguna: Uji08 Windows PASS; Uji12 Android/Windows diterima; hambatan403 teratasi melalui Test Users. Uji11 penuh belum diterima. Otomatis393 Vitest/53 file,67 Rust/1ignored, empat konkurensi host Windows PASS, typecheck/lint/build frontend PASS. Browser bisnis320/399/768/1440 dan OAuth adapter399/768/1440 PASS. Build Windows x64 dan APK ARM64 revisi PASS; folder src-tauri/target/qa-delivery/qa-0.1.4-single-door-2026-12-29, manifest/SHA256SUMS tersedia. Package/sertifikat Android lama, alignment16KB dan aset frontend sama PASS. Native runtime, Google nyata dan update perangkat NOT VERIFIED. Android versionName0.1.4/code1005 karena code1004 sudah dipakai paket lama. Checklist15 skenario x2platform: UJI_NOTACOPY_QA_0_1_4.md dan HASIL_NOTACOPY_QA_0_1_4.csv. Tidak menandai penerimaan native atau milestone selesai.

## Kategori dan reset nomor berkala - 29 Desember 2026

- Setelah pengguna meminta rekomendasi, Berlanjut terus dipilih sebagai default yang aman. Reset harian/bulanan/tahunan bersifat pilihan, hanya memengaruhi penerbitan nota baru dan memakai tanggal penerbitan lokal, bukan tanggal edit/backdate.
- Format native lama prefix-8digit/counter global dipertahankan untuk continuous. Metode berkala memakai prefix-periode-8digit dan app_settings key invoice_sequence:metode:prefix:periode. Kembali ke scope lama tidak mengulang nomor yang pernah terbit. Issued registry existing tetap pagar unik termasuk setelah restore/purge; draft tetap DRF.
- Kategori usaha berada pada BusinessProfile di domain dan app_settings business_category di SQLite, agar tidak memerlukan schema baru. Penyimpanan metadata atomik dengan pengaturan lain. Kategori/counter periode ditambahkan ke fingerprint bisnis; backup/restore engine tidak diganti.
- Browser memakai allocator mock dengan clock/preferensi terisolasi, alias request dan counter dalam sesi demo. Native tetap allocator otoritatif; kode UI tidak mengakses storage. Request UUID internal mencegah benturan timestamp dan bukan nomor nota pelanggan.

## Pemilik pengaturan profil dan desain nota - 29 Desember 2026

Profil Usaha menyimpan businessProfile (identitas/logo). Desain Nota menyimpan receiptTemplate dan preferences.invoicePrefix dengan menggabungkan preferensi terbaru. Kunci storage dan aturan penomoran tidak berubah; preview contoh dapat mengikuti prefix tanpa mengalokasikan nomor atau menyentuh nota nyata.

## Pengaturan dan printer Windows - 29 Desember 2026

- Versi tampilan tidak ditulis manual: getVersion native, konfigurasi QA untuk web. Paket QA0.1.4 historis tidak diperbarui tanpa build baru.
- Nama printer opsional dalam app_preferences JSON existing; kosong berarti default Windows. EnumPrintersW + WebView2 PrintSettings2 tidak mengubah default OS dan selalu meminta konfirmasi UI. PDF/printer gagal tidak dialihkan otomatis agar tidak mencetak dua kali. Windows bindings memakai versi yang sudah ada pada lockfile.
- Tema mengubah warna panel/kontrol saja; ukuran/layout terang yang disetujui dan kertas nota putih dipertahankan. Tidak menambah aturan transaksi.
- Inset bawah dihitung dari bilah fixed yang terlihat, bukan menjumlah padding tetap di setiap menu. Observer dibersihkan saat route berganti.
- Installer memakai template upstream yang dipin CLI2.13.1, patch hanya maintenance-page wrapper. Review ulang template saat upgrade CLI; same-version reinstall/upgrade NSIS tidak memanggil uninstall; downgrade diblokir, MSI legacy tetap jalur upstream. Belum membangun installer baru.


## Kode default layanan — 29 Desember 2026

Komponen kode standar: FC untuk Fotocopy/Fotokopi, PR untuk Print, BW untuk hitam putih, C untuk warna. Contoh FC-A4, PR-BW-A4, PR-C-A4; ukuran menjadi suffix bila ada pada nama. Saran otomatis hanya untuk layanan yang baru dibuat pada sesi editor tersebut, berhenti bila kode diedit manual. Kode tersimpan/custom dan snapshot nota tidak diganti otomatis; tidak melakukan migrasi massal katalog pengguna. Hindari duplikasi kode dengan suffix angka bila diperlukan. Smart Input menggunakan kode katalog aktual, sehingga kode lama tetap valid bagi layanan lama.

## QA 0.1.4 — cancellation dan riwayat, 29 Desember 2026

Terima laporan terbaru 0.1.3 untuk 08 Windows, 12 kedua platform, Drive manual/restore merge/no loss/no duplication. Keberhasilan akun kedua setelah ditambahkan sebagai Test user menutup hambatan konfigurasi 403, bukan otomatis meluluskan seluruh Uji11. Konkurensi runtime terpasang tetap NOT VERIFIED. Google OAuth Production tetap di roadmap; tidak mengubah client ID, project, scope atau publishing status.

Cancellation bukan disconnect. Satu lease/ID interaktif lintas frontend/Rust/Android, pending/kandidat dipisah dari akun valid. Windows baru menyimpan refresh setelah validasi; Android baru bind selector setelah ID/email kandidat cocok. Cancel menghentikan percobaan native dan menunggu cleanup; callback lama tidak berlaku, akun/credential lama tetap tersedia. Seluruh percobaan 180 detik; Windows browser tertutup tanpa callback memakai cancel/timeout. OS/Google UI tidak ditutup paksa/global signOut. Commit vs cancel dilinearisasi: cancel menang → tidak persist; commit sudah menang → cancel melaporkan sedang diselesaikan, tanpa sukses pembatalan palsu. Akun berbeda yang berhasil dikonfirmasi menonaktifkan consent jadwal tanpa memindahkan jurnal per-akun; cancel tidak mengubah consent lama.

Riwayat menggunakan kalkulasi/status/action/renderer existing. Tombol Bayar memanggil dialog Catat pembayaran existing `PaymentsPage` untuk satu nota, melalui parameter mode awal; tidak mengubah penyimpanan/DP/cicilan/perhitungan. Detail dan Cetak langsung, menu lain tetap. Perubahan pembayaran final (dialog baru, lock edit/cancel lunas, edit DP, refund, riwayat cicilan, filter/ringkasan/modul piutang/schema) hanya **usulan menunggu persetujuan**, tidak dibuat pada batch ini. [Rincian](QA_0_1_4.md).

Izinkan hanya build QA0.1.4 Windows x64/Android ARM64 code1004 dengan identitas/signing lama; tidak instal/reset atau lanjut scheduler OS/WorkManager/licensing/AI/Voice/sync. Source/test konkurensi dan nama unduhan setelah build0.1.3 ikut penyerahan. Native Google/update tetap menunggu checklist pengguna, bukan hasil compile.

## Perbaikan akun dan offline Scheduler QA 0.1.3 — 29 Desember 2026

Pertahankan 19 PASS laporan 0.1.2; tiga kegagalan dan dua pengujian12 yang belum dilakukan tidak dijadikan PASS dari build/test otomatis. Nomor08/11/12 mengikuti judul laporan terbaru. Scope hanya bug backup/auth/status, tanpa pemicu OS/retensi/licensing/AI/Voice/sync.

Android memakai Google AccountPicker yang selalu tampil pada connect interaktif, kemudian AuthorizationRequest untuk akun pilihan dan validasi email hasil Drive. Windows tetap OAuth system-browser/PKCE/state; select_account **sudah ada**, sehingga tidak mengklaim parameter itu penyebab hilangnya chooser. Helper URL/fresh local-session/cancel diperkuat dan Google UI nyata tetap perlu uji ulang. Disconnect hanya credential/cache aplikasi, tidak signOut/revoke global atau menghapus akun Google.

Email/permissionId terakhir disimpan sebagai metadata nonsecret di konfigurasi QA, bukan token/database/backup. Status Windows membaca cache dan keberadaan credential tanpa menunggu mutex jaringan. `execution.lock` tetap mengunci aksi dan `upload.lock` khusus indikator upload; history/connect tidak dianggap backup berjalan. Hasil tick/memberikan feedback memperbarui panel dan membersihkan error terkait; hasil akun lama tidak menimpa akun baru. Token akses401 diperbarui dengan mekanisme existing; revoke/invalid_grant meminta hubung ulang, jaringan sementara tetap retry. Awal+3 retry tetap dibatasi dan persisten, tanpa mengandalkan Muat Ulang; kasus pra-snapshot dan slot tertangani ikut diperiksa. Keberhasilan terverifikasi membersihkan retry akun terkait; pergantian akun mencabut consent tanpa menghapus jurnal/verifikasi per akun. Versi QA0.1.3/code1003, identitas/signing produksi/QA existing dipertahankan. Rincian dan batas bukti: [PERBAIKAN_SCHEDULER_QA_0_1_3.md](PERBAIKAN_SCHEDULER_QA_0_1_3.md).

Paket perbaikan selesai dibangun dan diperiksa pada folder QA delivery `scheduler-fix-0.1.3-2026-12-29`. Kecocokan versi/identifier/sertifikat/permission/payload merupakan verifikasi file, bukan bukti update dan pemilih Google nyata sudah lulus. Source final tetap mencakup guard QA saat membersihkan kandidat credential yang gagal. Tidak memasang aplikasi atau mengganti key untuk membuat update lulus. Seluruh hasil uji ulang08/11/12 versi0.1.3 tetap menunggu pengguna; tidak melanjutkan fitur lain.

## Paket Native QA Scheduler 0.1.2 — 29 Desember 2026

Pengguna mengizinkan build installer Windows x64 dan APK ARM64 untuk Native QA In-App Scheduler. Versi QA 0.1.1 → **0.1.2** (Android versionCode 1001 → 1002); versi production tetap 0.1.0. Pertahankan nama/identifier Windows `NotaCopy Drive QA`/`id.notacopy.driveqa`, installMode currentUser, package Android `id.notacopy.app.goal04qa`, sertifikat QA, direktori database/config dan namespace Credential Manager/Google Play Services. Tidak memasang, uninstall/reset atau membuka database pengguna. Pengujian update nyata serta scheduler akun nyata **NOT VERIFIED** sampai pengguna melaporkan hasil.

Kedua paket selesai dibangun dan diverifikasi di `src-tauri/target/qa-delivery/scheduler-0.1.2-2026-12-29/`. Metadata paket, hash, kesamaan sertifikat/permission, scheduler dan aset dibedakan dari penerimaan runtime. Windows NotSigned dan signing QA Android existing dipertahankan, bukan mengganti key agar build lulus. Build tidak memberikan izin otomatis untuk instalasi atau memulai Task Scheduler/WorkManager/fitur baru. N01–N12 tetap BELUM DIUJI di CSV penyerahan.

Regresi sebelum build menemukan label kartu draft masih memakai Draft+datetime, sehingga tes referensi tetap DRF gagal. Koreksi hanya cabang label draft agar memakai `transactionLabel(t)`/DRF; tanggal nota final, desain kartu lain, perhitungan, penyimpanan dan fitur PASS lainnya dipertahankan. Tes web terkait lulus setelah koreksi. Checklist khusus scheduler/update: [UJI_NATIVE_SCHEDULER_0_1_2.md](UJI_NATIVE_SCHEDULER_0_1_2.md). Tidak melanjutkan pemicu OS/fitur baru sebelum Native QA Scheduler selesai.

## In-app Drive Scheduler — 29 Desember 2026

Pengguna menyetujui fondasi Hybrid Automatic Backup hanya pemicu dalam aplikasi. Default harian 21.00 lokal **OFF**, aktivasi memerlukan persetujuan akun; jadwal sebelum persetujuan tidak dikejar. Policy/jurnal persisten Rust di konfigurasi Drive QA di luar SQLite/backup, tanpa credential. Trigger UI terpisah (buka/resume/online/60 detik); platform/transfer port dan BackupEngine existing menjadi jalur bersama manual/otomatis. Kunci file OS dan mutex mencegah pekerjaan bersamaan; ID remote persisten direkonsiliasi sebelum upload ulang. Fingerprint konten bisnis dari snapshot konsisten mengecualikan metadata backup/scheduler/timestamp teknis, bukan memakai hash file SQLite hidup. Retry maksimal 4 percobaan termasuk awal, backoff 1/5/30 menit; auth/revoke berhenti untuk tindakan pengguna. Slot lokal/deduplikasi dan penyesuaian retry menangani perubahan jam/offset. Akun berubah menghentikan jadwal dan pending tetap milik akun semula; permintaan HTTP yang sudah terkirim dapat selesai, tetapi tahap berikutnya dibatalkan dan jurnal dipertahankan. Tidak menambah scheduler OS, backend atau retensi Drive. Batas dan hasil aktual: [GOAL05_PHASE08_IN_APP_SCHEDULER.md](GOAL05_PHASE08_IN_APP_SCHEDULER.md).

## Hapus backup, referensi draft dan navigasi Kembali — 29 Desember 2026

Permintaan pengguna mengizinkan fitur hapus backup dengan konfirmasi, bukan penghapusan otomatis saat pengujian. Drive memakai `trashed=true` untuk backup aplikasi pada folder akun/perangkat terkait, bukan DELETE permanen/folder/file asing. Lokal hanya file backup valid dalam folder terpilih beserta manifest; data transaksi tidak dihapus. Nama file baru hanya `NotaCopy_` dan datetime lokal termasuk milidetik, tanpa kata/ID acak; format dan backup lama tetap didukung. Duplikat mempertahankan Menunggu/Dalam proses/Selesai sumber, sedangkan sumber Sudah diambil/Dibatalkan dimulai Menunggu; pembayaran dan ID item lama tidak dibawa. Draft diberi referensi tetap DRF dengan sequence terpisah pada metadata existing, tanpa mengambil nomor nota final lebih awal. Referensi kini dapat dicari; urutan # pada kartu adalah posisi daftar, bukan nomor nota tetap. Back native menutup satu lapisan UI dahulu dan hanya menavigasi bila tidak ada lapisan; refresh memakai ikon/spinner dan status aksesibel. Tinjauan web dahulu; tidak build otomatis. Keputusan ini menggantikan nama backup dengan ID pada catatan sebelumnya.

## Feedback tindakan dan nama cadangan - 28 Desember 2026

Permintaan validasi sukses/gagal diartikan sebagai feedback hasil tindakan, tanpa mengganti business rules. Sukses simpan muncul setelah repository selesai; sukses backup setelah engine/readback/integritas selesai. Kegagalan memuat riwayat sesudah upload tidak mengubah backup berhasil menjadi gagal. Unduhan browser/cetak/berbagi memakai pesan informasi sesuai hasil yang benar-benar diketahui. Gunakan tanggal dan jam lokal dengan zona waktu serta ID pada nama backup baru, pertahankan format dan kompatibilitas nama lama. Flash restore sekali setelah reload memakai marker sementara nonsecret, tanpa menyimpan data pengguna/token pada notifikasi.

## Google Drive Android QA manual — 28 Desember 2026

Pengguna mengizinkan kelanjutan Android Drive. Gunakan Google Play Services AuthorizationClient/drive.file, identitas package dan SHA-1 Android QA, tanpa Client Secret/JSON Desktop, backend atau server auth code. Google mengelola persistensi izin/token cache; token hanya melewati kanal native Kotlin/Rust dan memori, tidak disimpan aplikasi atau dikirim ke React. Penanda/email akun nonsecret terpisah dari backup. Gunakan engine backup/REST yang sama dengan Windows, folder Android per perangkat dan akun, serta restore yang mempertahankan versi sekarang. Production, scheduler/WorkManager, sync, Phase 09 dan model AI tetap tidak diaktifkan. Pratinjau web harus ditinjau sebelum build APK; hasil login/transfer Android tidak diklaim dari mock/compile. Rincian: [GOAL05_PHASE08_ANDROID_QA.md](GOAL05_PHASE08_ANDROID_QA.md).

## Goal 03 - receipt, PDF dan printer Windows

- `ReceiptDocument` dari transaksi tersimpan dan snapshot item menjadi sumber preview, PDF, print dan cetak ulang. Cetak ulang tidak membuat transaksi/payment baru.
- PDF dibuat offline dengan pdfmake/font bundled. Native command menyimpan PDF di path yang dipilih; nama file memakai nomor nota yang disanitasi.
- Cetak memakai `window.print()` WebView2 dan driver Windows. Aplikasi tidak mengklaim print job terkirim atau kertas keluar tanpa bukti.
- Ukuran nota mm terpisah dari ukuran layanan. A4/A5/A6/F4/Thermal58/Thermal80/Custom diuji untuk render/PDF; driver menentukan hasil thermal.
- Native QA memakai `id.notacopy.goal03qa`; executable production `id.notacopy.app` tidak digunakan untuk tes simpan/restart.

## Keputusan produk yang disetujui

- Frontend-first, React/Vite/TypeScript strict/Tailwind/shadcn pattern/Lucide/React Router/Vitest. Package manager pnpm 12.23.0.
- Offline-first; uang integer Rupiah; order status terpisah dari payment status; harga historis memakai snapshot.
- Paket Basic sekali bayar dan Pro tanpa langganan wajib; fitur Drive/backup nyata tetap sesuai fase roadmap.
- Tidak ada ERP, stok, payroll, akuntansi penuh, backend online, MySQL/XAMPP sebagai backend, atau layanan berbayar baru.

## Harga grosir Phase 01.2

Pengguna menyetujui Volume Pricing all-units per item, kuantitas lembar fisik untuk copy/print, kuantitas satuan untuk jasa lain, batas tier minimum, tier mulai dari 1, validasi minimum unik/integer, tarif nonnegatif, diskon setelah harga, dan snapshot. Tarif satu/dua sisi independen. Keputusan lanjutan: peringatan bahwa total bisa turun pada batas grosir dihapus dari UI; pengguna memahami perilaku harga all-units dan tidak memerlukan peringatan tersebut.

## Override tarif - keputusan Goal 02

Dua override terpisah untuk copy/print. Masing-masing sisi dapat kosong atau diedit independen. Sisi kosong memakai harga otomatis tier yang terpilih. Tidak ada perhitungan tarif dua sisi dari tarif satu sisi. Override hanya berlaku pada item transaksi dan tidak menulis master. UI menampilkan harga otomatis dan reset. Layanan unit memakai satu override. Snapshot menyimpan harga otomatis, aktual, serta nilai override setiap sisi. Keputusan ini mengganti implementasi lama satu angka untuk kedua sisi.

## Workflow prototype

- Quick dan detailed transaction menggunakan Calculation Engine, model LineItem/PriceSnapshot, dan repository bersama.
- Pesanan/payment terpisah, pembatalan arsip mempertahankan data historis, draft dapat diedit/finalisasi, pembayaran nota final lewat workflow Pembayaran.
- Customer ID eksplisit mengelompokkan piutang; nota anonim per transaksi tidak digabung.
- Reminder selesai belum diambil memakai ambang demo 24 jam; belum ada notifikasi background.
- Preview/cetak browser, backup/restore/Drive, export dan aktivasi lisensi adalah simulasi.

## Persetujuan Goal 02 untuk Phase 03

Pengguna mengizinkan penyelesaian Phase 02 serta lanjut Phase 03 jika acceptance terpenuhi. Bootstrap Tauri minimum hanya untuk SQLite diizinkan: src-tauri, konfigurasi, plugin, capability minimum, migration, adapter dan tes integrasi/persistensi. Installer, distribusi, printer, APK, Drive, backup filesystem produksi, aktivasi lisensi nyata dan fitur native lain tetap di luar izin. Toolchain sistem tidak boleh dipasang tanpa izin pengguna.

## Pilihan dependency dan blocker

- @tauri-apps/api 2.13.0; Tauri CLI 2.13.1; @tauri-apps/plugin-sql 2.7.0 dengan SQLite. Audit awal Tauri CLI sempat gagal menemukan Rust karena `%USERPROFILE%\\.cargo\\bin` tidak ada di PATH proses. Audit ulang dengan PATH sementara menemukan Rust/Cargo 1.101.0, VS Community 2026 dan SDK 10.0.28000.0. Android Studio/SDK/NDK/JAVA_HOME belum diaudit untuk Phase 07.
- Plugin SQL versi dipilih mensyaratkan Rust 1.94+. Tauri Windows perlu Rust MSVC dan Microsoft C++ Build Tools; Android perlu Android Studio, Java/JAVA_HOME, SDK, NDK dan Rust Android targets.
- Migration v1 memakai plugin migrations. Uji lokal melalui node:sqlite hanya membuktikan schema/SQLite lokal, bukan native runtime.
- Plugin guest API tidak menawarkan transaction handle eksplisit. Atomic write multi-entitas perlu ditangani dengan Rust command/sqlx atau cara lain yang terbukti; jangan memecah penyimpanan invoice menjadi statement terpisah tanpa rollback.

Rujukan: https://v2.tauri.app/plugin/sql/ dan https://v2.tauri.app/start/prerequisites/.

## Implementasi Phase 03 — keputusan teknis yang sudah dijalankan

- Repository dipilih saat bootstrap aplikasi: browser tetap memakai mock, Tauri memakai SQLite. UI tetap memakai DemoProvider, dan tidak mengimpor database/storage.
- Plugin SQL Tauri menjalankan migration; custom invoke Rust + SQLx menjalankan operasi atomik multi-tabel karena guest SQL API tidak menyediakan transaksi workflow yang eksplisit.
- Payload domain JSON di `app_settings` menjadi bacaan lengkap transaksi dan katalog. Baris relasional menyimpan proyeksi/index dan item menyalin snapshot tarif; harga master tidak diperlukan untuk membaca nota lama.
- DB berada di AppConfig, bukan workspace atau localStorage. Sumber Tauri plugin dan SQLx mengarah ke `notacopy.db` yang sama.
- Capability hanya memberi `core:default`; tidak memberi frontend izin execute SQL langsung. CSP production membatasi request ke self/IPC; devCsp memberi koneksi hanya ke Vite port 5175.
- Runtime Windows baru dimulai dengan catalog tanpa service/tarif contoh. Ukuran kertas dasar terdaftar. Ini menghindari tarif mock berubah menjadi harga produksi.
- Toolchain awalnya tak muncul di PATH, namun ditemukan di `%USERPROFILE%\.cargo\bin`. Pemeriksaan memakai PATH sementara dalam proses; konfigurasi sistem tidak diubah.

### Penutupan Goal 02 untuk Windows

- `SqliteTransactionRepository` mengelola customer bersama workflow transaksi menggunakan ID UUID. Nama master terpisah dari nama snapshot; transaksi historis tidak ditulis ulang saat customer diubah. Customer dengan riwayat dinonaktifkan, bukan dihapus.
- `SqliteSettingsRepository` menyimpan profil/logo, preferensi, prefix nota, dan Receipt Designer. Migration v2 hanya menambah kolom logo melalui `ALTER TABLE`.
- Nomor nota draft tetap ID draft internal. Saat transaksi final pertama kali dibuat atau draft difinalisasi, Rust mengalokasikan `{prefix}-{sequence:08}` di SQL transaction yang sama. Sequence tidak di-reset saat prefix berubah; nomor cancelled tetap digunakan. Perubahan ini mempertahankan format prefix/8 digit yang tercatat sebelumnya. Mutasi invoice dalam satu runtime diserialkan dengan mutex; test dua save berdekatan memastikan sequence berbeda.
- Save katalog diserialkan pada provider untuk mencegah input yang berdekatan saling menimpa. Ketika commit terakhir gagal, UI kembali ke snapshot commit sebelumnya dan error tampil.
- Native UI diuji lewat Playwright CDP pada WebView2 Tauri yang berjalan, menggunakan application identifier/database test terpisah dari aplikasi pengguna. Uji tidak menyentuh data pada identifier produksi.

## Batas dan pekerjaan lanjutan

- Phase 03 DoD Windows selesai. Android tetap Phase 07; Phase 04 packaging/printer, PDF produksi, backup filesystem, Drive dan aktivasi lisensi belum dimulai.
- Data katalog relasional menyimpan nama/kategori/kode snapshot pada JSON item lengkap; beberapa kolom metadata item relasional masih kosong karena `LineItem` belum membawa seluruh properti master. Nilai dan tampilan historis tetap berasal dari payload/snapshot.
- Belum diuji dua proses aplikasi bersamaan, power-loss ketika filesystem menulis, file database rusak/disk penuh, migration upgrade dari rilis produksi, atau Android. Unique constraint melindungi nomor duplikat; aplikasi menserialkan save dalam satu runtime.

## Keputusan teknis Goal 03

- Identifier production tetap `id.notacopy.app`; installer validasi memakai `id.notacopy.internaltest` untuk mengisolasi SQLite. Lokasi database pengguna tidak berubah.
- ReceiptDocument dari transaksi/snapshot tersimpan menjadi sumber preview, print dan PDF. Harga tidak diambil ulang dari katalog.
- Tauri Dialog plugin dengan permission allow-open/allow-save/allow-message dipakai untuk memilih logo dan lokasi PDF. File dibaca/ditulis lewat command Rust terarah; tidak menambah filesystem permission generik.
- PDF dibuat offline dengan pdfmake dan font Roboto bundel. Cetak memakai Windows/WebView2 Print UI dan driver pengguna; kompatibilitas universal dan hasil fisik tidak diklaim.
- Ukuran Custom merupakan bagian Receipt Designer yang sudah ada dalam scope Goal 03: lebar 30–500 mm, tinggi 50–2000 mm. Migration 003 menambah kolom; default menjaga ukuran F4 210×330 mm dan tidak mengubah nota historis.
- Installer uji unsigned memakai NSIS. Code signing, distribusi komersial, auto-update dan Android tetap di fase roadmap masing-masing.

## UX Simplification V1.2 — 25 Desember 2026

- Workflow Buat Nota menyatukan mode transaksi dasar dan detail pada satu composer. Composer dasar memakai input lembar fisik (atau satuan layanan); halaman × rangkap memakai calculation engine yang sudah ada. Aturan tier All-Units, tarif kertas, dan override tidak berubah.
- Harga override tersembunyi secara default, tetapi input independen satu sisi/dua sisi tetap berada pada item terkait dan menampilkan tarif otomatis sebagai acuan.
- Detail item, diskon item, master customer edit/nonaktif dan detail perhitungan dibuka hanya saat diperlukan. Diskon nota/catatan/tenggat berada dalam bagian Opsional. Tidak ada data model atau migration baru.
- Untuk Simpan & Cetak, repository menyediakan hasil transaksi tersimpan agar preview memakai nomor nota final yang dikembalikan SQLite. Aksi cetak memanggil print UI setelah commit; cancel tidak membatalkan transaksi dan tidak melaporkan hasil cetak fisik.
- Indikator demo hanya ditentukan runtime (`native`): browser menampilkan Mode demo, Tauri menampilkan SQLite lokal. Label fase di Buat Nota dan Kalkulator dihapus dari UI.
- Desktop memakai dua kolom; mobile memakai satu kolom dan bar total/aksi simpan di atas navigasi bawah. Business rules, snapshot, repository, database schema dan migration dipertahankan.

## Keputusan UX V1.3

Route lama dipertahankan sebagai deep link. UI memakai repository yang sama. Hasil kalkulator ditransfer lewat route state sebagai draft berisi snapshot, bukan menghitung ulang nominal dari input pengguna. Input lembar print memakai fungsi engine lembar yang sama dengan fotokopi dengan identitas layanan pada snapshot tetap. Tampilan pembayaran memakai dialog dan baru menyimpan saat pengguna memilih tindakan akhir. Profil/pengaturan tetap memakai adapter settings terdahulu. Tidak ada pengembangan lanjutan Goal 03 pada pekerjaan UX ini.

## Receipt Design Simplification V1.3

- Renderer pelanggan tidak mengubah model transaksi atau snapshot. Baris nota mengambil harga aktual dari snapshot dan menampilkan satu sisi serta dua sisi terpisah.
- Detail internal yang diperlukan untuk audit tetap ada pada snapshot/repository dan ditampilkan terpisah dalam detail arsip; tidak dirender pada preview/PDF pelanggan.
- PDF dan HTML memakai ReceiptDocument yang sama sebagai sumber data. HTML mengatur layout thermal vertikal atau tabel kertas lebar; PDF memilih layout padanan berdasarkan lebar nota.
- Perubahan hanya UI dan projection receipt; tidak ada schema atau migration database baru.

## UX visual pengaturan dan status

Kategori Pengaturan memakai accordion tunggal: klik membuka isi di bawah kategori, klik kategori lain menutup isi sebelumnya, dan klik kategori terbuka menutupnya. Status transaksi dan pesanan memakai badge berwarna; warna tidak mengubah business rules. Pilihan sisi cetak memakai kontrol radio. Perubahan hanya presentasi UI.


## UI/UX Optimization ? struktur Pengaturan dan preview nota

Keputusan terbaru mengganti accordion kategori dua kolom dengan Settings Navigation + Content Panel. Desktop menampilkan navigasi kiri dan isi kanan; lebar <= 900 px memakai daftar/detail dengan tombol kembali. Ini menggantikan keputusan sebelumnya tentang accordion satu panel dan tetap mempertahankan route lama.

Identitas usaha tetap berasal dari satu `businessProfile` persisten yang dibaca sidebar dan ReceiptDocument. Profil mengedit identitas serta awalan nomor nota; Desain Nota tidak mengulang nama/alamat/WhatsApp. Logo tetap disimpan pada businessProfile dan dikelola dari Desain Nota. Preview Desain Nota memakai `createReceiptDocument` dan `ReceiptView` dengan transaksi contoh yang jelas. Perubahan hanya struktur UI/proyeksi, tidak menyentuh business rules atau schema.

Form profil, tema/printer, dan desain nota yang memiliki perubahan lokal meminta konfirmasi ketika ditinggalkan sebelum disimpan. Peringatan dampak total yang turun pada batas harga grosir dihapus dari UI atas keputusan pengguna. Validasi batas kuantitas dan tarif tetap berjalan; tarif All-Units yang diatur pengguna tetap digunakan tanpa perubahan otomatis.

## Goal 04 � keputusan teknis backup lokal

- Backup disimpan sebagai SQLite `.sqlite` disertai manifest `.notacopy.json` yang mencatat format, versi schema/aplikasi, waktu, jenis backup, nama berkas, dan SHA-256. Keduanya harus tetap berdampingan.
- Snapshot menggunakan `VACUUM INTO`; restore memvalidasi file terlebih dahulu, membuat backup pengaman, lalu mengganti data aplikasi dalam transaksi SQLite. Tabel migration tidak ikut ditimpa agar versi schema aktif tetap dikelola migrator.
- Jadwal harian/mingguan hanya diproses saat aplikasi aktif; pemeriksaan dilakukan saat startup dan tiap 30 menit. Retensi hanya menghapus backup dengan manifest bertipe automatic; manual dan safety tidak masuk retensi.
- Pengujian backup menggunakan database temporary, bukan database pengguna. UI Tauri belum terverifikasi pada sesi ini karena WebView2 QA tidak dapat startup. Android tidak dibangun karena toolchain tidak tersedia. Tidak ada keputusan bisnis atau database cloud baru.

Revalidasi setelah backup UI ditambahkan: typecheck, lint, build, 47 unit tests, `test:e2e`, dan `test:e2e:uiux-settings` PASS; Cargo fmt/check dan 10 Rust tests PASS. Dua skrip E2E memakai landmark `<main>` sesuai struktur aktual. UI native Tauri backup/restore tetap NOT VERIFIED (`0x800700AA` pada WebView2 startup). Android build/runtime tetap BLOCKED karena toolchain tidak ada.

Tauri `run` memakai anotasi mobile entry point agar shared library dapat dijadikan Android entry. Ini hanya prasyarat kode: tanpa JDK/SDK/NDK dan build APK, tidak menjadi bukti kompatibilitas Android. Desktop file commands memakai path filesystem dan belum memproses SAF content URI. Android file/backup/PDF adapters harus ditambahkan serta diuji sebelum fitur dianggap tersedia.

### Pemeriksaan runtime scope file

Tauri fs plugin dipakai untuk scope runtime internal, tanpa mengaktifkan permission filesystem guest di capability. Custom command untuk logo/PDF/backup/restore memvalidasi path terhadap path yang diberi dialog; folder baru backup juga harus dipilih. Jadwal memakai folder tersimpan. Perubahan tidak mengubah schema atau business rules. Native dialog/scope end-to-end belum terbukti pada QA WebView2.

Revalidasi scope native: format, Cargo check, dan 10 Rust test lulus. Itu belum membuktikan dialog memberikan grant runtime saat UI dipakai; status manual Tauri tetap NOT VERIFIED.

## Goal 04 — keputusan adapter SAF Android

Akses dokumen Android menggunakan URI `content://` dari pemilih dokumen dan `tauri-plugin-fs`, tanpa akses penyimpanan luas. Backup manual memakai satu arsip portabel berisi manifest/checksum dan snapshot SQLite; backup terjadwal tetap privat aplikasi. Pemilihan folder tidak disediakan pada Android. Keputusan ini mempertahankan penyimpanan SQLite produksi dan tidak mengubah skema transaksi. Adapter source dibuat, tetapi build dan perilaku runtime Android belum terverifikasi karena toolchain Android tidak tersedia.

## Harga grosir — keputusan tampilan

Pengguna tidak memerlukan peringatan saat total tagihan turun pada batas harga grosir. Peringatan dampak tersebut dihilangkan dari antarmuka. Validasi tarif nonnegatif dan batas jumlah yang sah tetap berjalan; perilaku harga All-Units tidak berubah.
## Smart Input Roadmap Update — 26 Desember 2026

Disetujui untuk tahap rancangan: Smart Chat, Dynamic Form, Voice Note/STT offline, normalisasi, multi-layanan, rekap, koreksi/undo/batal dan konfirmasi final. Goal tersendiri SI.01–SI.10 didokumentasikan di SMART_INPUT.md. Manual/cepat tetap tersedia; engine dan business rules NotaCopy dipakai bersama, tanpa refactor besar lintas produk. Parser berbasis aturan offline diprioritaskan; whisper.cpp multilingual hanya kandidat benchmark Tiny/Base dan kuantisasi, model sebagai paket opsional. Final wajib konfirmasi; ambiguitas dan transkripsi bisa dikoreksi. Basic/Pro, kandidat final serta jadwal implementasi belum diputuskan. Tidak ada implementasi, perubahan schema atau pemasangan dependency dalam pembaruan ini. Roadmap utama dan seluruh pending verification tetap berlaku.
### Optimasi ukuran APK — baseline dan konfigurasi

Permintaan pengguna: release ARM64 maksimal 50 MB, sasaran 15–25 MB jika stabil, tanpa menghapus fitur. Audit ZIP debug menunjukkan 352.114.473 byte (335,80 MiB), satu ABI arm64-v8a, native libnotacopy_lib.so 172.057.968 byte, DEX terkompresi 6.105.338 byte, resource terkompresi 1.677.589 byte. Selisih file APK dengan jumlah payload ZIP aktif 172.244.262 byte dicatat sebagai area archive non-payload (header/alignment/signature/data yang tidak dirujuk central directory); tidak seluruhnya diasumsikan symbol. DWARF native terukur 136.509.671 byte. Frontend/PDF/font tertanam dalam binary Tauri; bundle JS PDF 1.322.040 byte dan font 830.014 byte diperlukan untuk PDF offline dan tetap dipertahankan. Tidak ada model STT/AI dibundel.

Konfigurasi release Rust: opt-level=s, lto=thin, codegen-units=1, strip=symbols, debug=0; tidak mengubah panic strategy atau engine. AGP 9.5 memakai optimization.enable=true untuk code/resource optimization. Keep rule JavascriptInterface menjaga adapter print. Build release --target aarch64 --split-per-abi sedang berjalan, ukuran hasil belum diklaim. NOTACOPY_ANDROID_QA=1 hanya untuk build internal: ID .goal04qa, debug signing dan debuggable untuk pengujian; produksi tidak memperoleh flag QA otomatis. Baseline SQLite sebelum update disimpan di docs/testing/android/before-release-update.json. Typecheck/lint dan 52 unit test PASS.

Pengguna mengonfirmasi preview print Android terlihat dan dialog berhasil dibatalkan. Bukti pembatalan ini berasal dari pengujian manual pengguna pada APK debug sebelumnya, bukan bukti APK release teroptimasi atau printer fisik.
### APK size optimization — hasil release ARM64

Laporan lengkap dan rincian archive: [APK_SIZE_OPTIMIZATION.md](APK_SIZE_OPTIMIZATION.md). Baseline debug 352.114.473 byte (335,80 MiB) menjadi release ARM64 QA 13.006.781 byte (12,40 MiB), turun 96,31%. Sasaran <=50 MB tercapai tanpa menghapus fitur/model; model STT/AI memang tidak dibundel. Native 172.057.968 → 10.368.792 byte; DEX compressed 6.105.338 → 1.452.660; resource compressed 1.677.589 → 1.025.100. Laporan JSON before/after dan script apk-size-report.ps1 dapat diulang. Area archive non-payload dibedakan dari debug symbols; tidak mengklaim semua selisih berasal dari symbols.

Artifact: src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk. SHA-256 E5EDBC98EC22E3AF868386911A924726661EAAA81D4FAD6654C687196B88F418. Hanya ABI arm64-v8a; ARMv7 belum dibuild/diuji. QA memakai ID .goal04qa, debug signing dan debuggable hanya untuk inspeksi internal; native Rust/Gradle tetap release optimized dengan R8/resource optimizer. Bukan distribusi komersial/signing produksi.

Update adb install -r pada HP fisik PASS tanpa uninstall. Native SQLite data persis sama dengan baseline sebelum update (transactions, settings, catalog, customers); Dashboard 4.107/1.000/3.107 tetap benar. PDF disimpan lewat SAF di HP dan divalidasi dari file aktual: nominal, tarif snapshot dan tidak adanya metadata internal PASS. Backup manual SAF dan restore setelah marker perubahan profil PASS: data keuangan/settings/catalog/customer dipulihkan persis dan valid safety backup ada. Evidence release-restore-result.json, before/after-release-update.json, release-AQA-00000001.pdf. Typecheck/lint/52 Vitest, build frontend, Cargo fmt/check/11 Rust tests, PDF browser tujuh ukuran PASS. Uji logo picker release dan cetak ulang release masih berjalan; jangan dianggap lulus dari hasil debug sebelumnya.

Keputusan teknis: profile Rust s + thin LTO + codegen-units=1 + strip=symbols + debug=0; tidak mengubah panic strategy atau aturan bisnis. AGP >=9.3 optimization.enable mengaktifkan code/resource optimization. Keep JavascriptInterface mempertahankan bridge cetak. PDF/font tetap tersedia offline dan tidak dihapus demi ukuran. Optimasi ukuran tidak menandai seluruh Goal 04 selesai; pending lifecycle/keyboard/printer fisik dan Windows manual tetap release gate. Smart Input tetap rancangan; tidak memasuki goal/fase berikutnya.
### Native grosir terverifikasi; Android share sheet fallback

APK dengan perbaikan sakelar grosir dipasang ulang pada HP QA tanpa uninstall. UI/katalog SQLite membuktikan off/on bertahan setelah reload. Pengujian 7 halaman x 3 rangkap bolak-balik menghasilkan Rp3.900 (tarif QA 250/350), dan batas 99/100/499/500 dengan harga QA 250/225/200 menghasilkan 24.750/22.500/112.275/100.000. Semua transaksi historis dibandingkan sebelum/sesudah perubahan tarif dan identik. Evidence release-wholesale-calculator.png dan release-wholesale-boundaries.json. Kontrol switch native diuji dengan Space; percobaan Enter yang tidak mengaktifkan kontrol tidak dianggap bukti bug penyimpanan.

WebView HP menyediakan CSS :has tetapi navigator.share/canShare tidak ada. Ditambahkan fallback native ACTION_SEND melalui bridge Android yang hanya menerima origin tauri.localhost. PDF disimpan ke cache shared-receipts, FileProvider hanya mengekspos subfolder cache tersebut dan memberi grant baca URI sementara melalui chooser. Tidak ada pengiriman otomatis atau klaim terkirim. Tauri/frontend stack dan business rules tetap sama. Typecheck/lint PASS; build release baru dan test sedang berjalan, runtime chooser belum diklaim. Tidak mengubah schema atau database pengguna.
### Pemulihan ruang kerja editor Android
Kasus pengguna: Home tanpa aplikasi lain mempertahankan editor, tetapi sesudah Instagram/Reels aplikasi membuka Dashboard. Pemulihan ditangani sebagai sesi UI version=1 pada app_settings.invoice_workspace, bukan autosave nota final atau DP. Browser memakai repository sesi in-memory; native memakai command SQLite. Raw input (termasuk kosong/tidak valid sementara), ID item, ukuran, override dua sisi, diskon, identitas pilihan, catatan, tenggat dan pembayaran yang belum dikomit dapat dipulihkan. Startup membuka editor lagi setelah data utama berhasil dimuat. Kesalahan pemulihan tampil jelas; tidak ada fallback produksi ke localStorage/mock.

Penulisan sesi diserialkan. Sebelum save nota, antrean sesi ditunggu; sesi yang sesuai dibersihkan dalam transaksi SQL yang sama dengan nota/draft, termasuk retry final yang idempoten. Rollback mempertahankan sesi. Navigasi eksplisit meminta konfirmasi bila ada perubahan; Batal mempertahankan input, setuju membuang hanya sesi sementara. Hook Back didaftarkan sebelum Router agar komponen tidak dilepas lebih dahulu. Tidak menambah tabel/migration/dependency, tidak mengubah format nomor, engine, histori atau aturan pembayaran.
### Nama tampilan draft dan penyelarasan UI (26 Desember 2026)
ID REQUEST-UUID pada draft adalah kunci internal untuk idempotensi/sesi, bukan nomor nota final. transactionLabel menghasilkan tampilan Draft + tanggal/jam tersimpan untuk daftar, detail, preview/PDF draft; nomor final, ID, relasi dan sequence tidak diubah. Pencarian menerima label tampilan maupun ID lama. Draft dengan waktu sama dapat memiliki label sama; identitas tetap ditentukan ID permanen. Tidak membuat urutan draft baru atau migration.

Atas permintaan pengguna, gunakan pola komponen Tailwind dengan referensi Radister dan Font Awesome lokal untuk bagian yang dirapikan. Tidak menyalin konfigurasi framework Radister atau mengganti stack. Disclosure/MetricCard/AppIcon reusable, satu modul kartu responsive untuk Transaksi/Pesanan. Seluruh operasi bisnis tetap menggunakan handler/repository yang ada; uji lisensi tetap simulasi.
### Audit Hapus Transaksi dan perubahan UI (26 Desember 2026)
Penghapusan final TIDAK diimplementasikan. Rancangan TRANSACTION_DELETE.md menunggu persetujuan pengguna karena membutuhkan schema/aturan purge dan restore. Silang/pembatalan, draft, pembayaran dan nomor atomik tetap. Audit menemukan load_transactions memakai JSON app_settings selain tabel ternormalisasi; metadata soft delete harus atomik di kedua sumber. Pembayaran nota Dibatalkan saat ini tidak tampil pada halaman Pembayaran, sehingga rancangan perlu akses riwayat pembatalan tanpa mengaktifkan nota kembali. Backup memakai versi manifest3 dan daftar tabel eksplisit; perubahan harus mencakup restore/migration serta reservasi nomor.

Perubahan UI yang diizinkan langsung: satu komponen BackupPage pada demo/native; demo tetap readonly-disabled dan setiap handler native memiliki guard. Tidak membuat adapter filesystem browser. Kalkulator menggunakan Disclosure yang sama dengan filter transaksi. Lisensi dibagi paket/perbandingan/aktivasi simulasi, tanpa mengubah paket atau membuat aktivasi nyata.
## Goal SI - persetujuan implementasi dan batas suara
Pengguna mengizinkan SI.01-SI.10 dengan T08 Goal04 tetap release gate. Setelah ditanya tentang evaluasi STT, pengguna memilih Smart Chat dahulu dan menunda pengunduhan model/source. Tidak ada keputusan whisper.cpp final, harga Pro, pembatasan produksi atau benchmark yang dianggap disetujui. SI.08 belum terimplementasi; jangan mengklaim Voice Note sama dengan transkripsi.

Smart Input ditempatkan pada editor nota yang sama. Helper fresh/itemCalculation dipindahkan tanpa menulis ulang rumus ke domain/invoiceCalculation.ts; parser hanya menghasilkan proposal. Item diterapkan ke state/sesi/repository yang sama. Percakapan/undo/rekaman hanya memori sesi dan UI menjelaskan batas ini, tanpa migration baru. Pesan simpan membuka checkout; penyimpanan final/draft tetap lewat tombol eksplisit. Mode Smart hanya pada nota baru/draft; final historis tetap memakai edit manual. Customer name tidak memilih customer ID otomatis.

Korpus aturan memakai katalog aktif dan kode/nama/kategori, bukan tarif tertanam. Kandidat ganda/missing/angka meragukan/teks tersisa membutuhkan klarifikasi. Multilayanan didukung; metadata campuran yang belum jelas diminta terpisah. Entitlement modular akses terbuka pada goal ini; tidak ada aktivasi atau pembatasan Basic/Pro nyata.
### Optimalisasi Smart Input dan audit data bersama
Lihat [SMART_INPUT_UX_AUDIT.md](SMART_INPUT_UX_AUDIT.md). Form hanya meminta parameter yang kurang; informasi dikenali dapat diubah dari ringkasan. Mobile memakai chat/composer/rekap lipat dan satu total; desktop chat dan rekap berdampingan. Semua item memakai katalog/engine/workspace/repository yang sama. Undo kosong dinonaktifkan, respons dipendekkan, kontrol Voice Note disembunyikan sampai transkripsi tersedia. Tidak mengubah aturan harga/schema; tidak mengunduh model. Hasil browser/native/keyboard/artifact dicatat aktual di TESTING.md/PROGRESS.md; Goal 05 tidak dimulai.
### Pengaturan grosir hanya melalui Pengaturan
Kalkulator menampilkan status grosir dan tautan ke layanan/ukuran terkait pada Pengaturan. Tidak menyediakan editor/sakelar yang menulis master di halaman kalkulator. Override lokal satu/dua sisi tetap independen, diskon serta perhitungan grosir aktual tidak berubah. Ini pemusatan akses UI yang disetujui pengguna, bukan katalog/engine/aturan baru. Komponen ServicesPage yang sama dipakai sebagai editor master tunggal.
## 26 Desember 2026 - Workflow v2 disetujui dan batas teknis
Pengguna menyetujui secara eksplisit: "biasa Selesai, tertunda Menunggu; pengambilan dikonfirmasi." Diterapkan untuk nota baru, bukan migrasi status historis. Lunas/DP/Belum Bayar mempersingkat checkout tanpa menyatukan status pembayaran dan pekerjaan.

Riwayat Smart dipersistensikan melalui payload editor/draft JSON versi1 yang sudah didukung repository native, bukan schema baru. Snapshot finansial, nomor atomik, tabel SQL dan migration tetap. Context engine deterministik/alias/fuzzy nama ringan memakai katalog aktual; nilai numerik tidak diperbaiki berdasarkan tebakan. Usulan samar tetap dikonfirmasi. Metadata editor tidak ikut transaksi final. Tidak menambah dependency.

Cloud Sync menggunakan server berbayar pengembang **dikeluarkan dari roadmap aktif**. Google Drive Backup tetap rencana Pro menggunakan akun pribadi sepanjang kapasitas/kebijakan API memungkinkan; backup bukan sinkronisasi. Sinkronisasi PC-HP melalui Drive milik pengguna hanya FUTURE RESEARCH ONLY, belum ada keputusan teknologi/biaya atau implementasi. Tetap sekali bayar, offline-first, SQLite lokal, tanpa langganan wajib.


## Modal aplikasi untuk pemberitahuan dan konfirmasi
Alert/confirm/prompt JavaScript serta pesan konfirmasi dialog-plugin diganti modal Radix bersama melalui platform/appDialog dan AppDialogHost. Tetap gunakan dialog sistem untuk memilih berkas/printer. Peringatan penutupan tab beforeunload mengikuti pembatasan browser, tidak dapat diganti modal kustom. Pembatalan tidak menjalankan tindakan; input kosong diblokir. Tidak mengubah aturan transaksi atau database.


## Workflow v2.1 - Conversation-first (27 Desember 2026)
Percakapan menanyakan satu slot yang kurang (layanan, ukuran, jumlah/halaman/rangkap, sisi, tarif). Jawaban teks dan quick reply memakai followUp yang sama. Input lengkap langsung masuk rekap melalui proposalToItem/itemCalculation; koreksi chat mempertahankan ID, Edit Item membuka form opsional. Pertanyaan sebelumnya tetap menjadi pesan riwayat; proposal pending tersimpan dalam JSON sesi/draft existing. Form memakai label pada nilai yang dikenal dan isian satu/dua sisi yang jelas.

Tarif Rp0 yang terpakai memerlukan konfirmasi gratis eksplisit per item/ukuran/sisi. Tarif dua sisi yang belum tersedia ditanyakan, tidak diam-diam memakai tarif satu sisi. Manual, Kalkulator dan Smart Input memakai pricingReadiness/confirmFreePrices. Diskon penuh bertarif positif bukan layanan gratis. Minimal satu layanan aktif dengan konfigurasi dan tarif yang dapat dihitung diperlukan untuk input manual/kalkulator; tidak mewajibkan semua master diisi dan tidak menyuntikkan tarif contoh ke data usaha.

Layanan baru: nama/jumlah/satuan dibaca dari pesan yang jelas, tarif diminta, lalu pilih Simpan sebagai layanan baru atau Gunakan sekali saja. Pilihan master menulis lewat updateCatalog setelah konfirmasi; sekali-pakai menyimpan customService pada item JSON dan snapshot, bukan katalog alternatif. Semua memakai engine lama. Metadata ikut draft/restart, tanpa tabel transaksi baru.

Rentang grosir eksplisit dan migration disetujui pengguna melalui jawaban Setuju rancangan rentang dan migration. PriceTier.maximumQuantity: angka batas akhir, null tanpa batas; field tidak ada mempertahankan aturan legacy. Migration005 menambah maximum_quantity/explicit_range serta trigger overlap, tanpa drop/recreate. Semua rentang eksplisit dimulai1 untuk rentang pertama; celah boleh, overlap/terbalik/pecahan ditolak. Di luar rentang memakai tarif dasar; jika belum siap tanyakan tarif/gratis. Editor menyimpan sekumpulan rentang setelah valid, tidak mengubah batas baris lain. Preview memakai itemCalculation yang sama. Snapshot mencatat batas terpilih dan konfirmasi gratis; snapshot lama tidak dihitung ulang. Backup schema5 dapat memulihkan v3/v4 lewat salinan staging yang dimigrasi; file sumber tidak diubah.

Smart Voice/model, sinkronisasi dan Goal05 tetap ditunda. Detail rancangan docs/WORKFLOW_V2_1_DESIGN.md. Quality gates/artifact final dicatat setelah build dan QA, bukan diasumsikan PASS.


## Editor layanan: tarif dua sisi dan ukuran terpisah
Ukuran editor dipilih per serviceID; pilihan layanan lain tidak mengganti konteks editor ini. Setelah reload gunakan ukuran yang memang dikonfigurasi pada layanan terkait. Default jenis layanan baru adalah Fotokopi agar tarif satu/dua sisi langsung tersedia; master satuan lama tidak diubah otomatis. UI Jenis perhitungan menjelaskan opsi Fotokopi/Print/Satuan. Tarif dan grosir tetap paperPricing[ukuran] masing-masing layanan; tidak ada perubahan schema/engine/snapshot. Tambah layanan menunggu hasil repository sebelum membuka editor baru.
# Smart Chat: gabungan parameter dan konfirmasi rangkap — 27 Desember 2026

Jawaban lanjutan memakai parser item existing sebelum fallback jawaban per-slot. Parameter eksplisit dapat memperbarui metode/jumlah/sisi/ukuran; jumlah lembar lama tidak otomatis menjadi rangkap. Penanda konfirmasi disimpan pada JSON proposal sesi existing dan adapter menolak pemakaian sampai terjawab. Ini penyesuaian interaksi, tanpa perubahan aturan hitung, schema SQLite, katalog atau snapshot historis. Kontrol sekunder Smart Input memakai minimum44px, font14px dan wrapping responsif; tombol utama/navigasi dipertahankan.

# Modal native dan responsivitas pengaturan - 27 Desember 2026

Pengaturan grosir menggunakan breakpoint container, bukan hanya viewport, agar dua sidebar tidak memampatkan tabel. Aturan harga/rentang dan data tidak berubah. CSS tabel dipusatkan untuk menghindari override viewport yang bertentangan.

beforeunload hanya dipasang pada browser. Native Android tetap memakai modal navigasi/back existing dan sesi persisten; dialog native beforeunload tidak diperlukan. Tutup editor Windows memakai modal aplikasi dan menunggu session repository berhasil menyimpan sebelum menutup. API Tauri onCloseRequested memerlukan close serta destroy pada jendela main; capability baru dibatasi platform Windows. Browser sungguhan tetap memakai konfirmasi sistem untuk reload/tutup tab karena modal async tidak diizinkan pada beforeunload. Dialog OS untuk file/cetak tetap dipertahankan. Tidak mengubah schema atau aturan transaksi.

## Template rentang grosir kosong — 27 Desember 2026
Atas permintaan pengguna, konfigurasi yang belum mempunyai rentang menampilkan template editor1–100,101–500,501–tanpa batas. Nominal kosong wajib dilengkapi sebelum simpan; template tidak ditulis ke repository atau dipakai menghitung transaksi. Nilai kosong sementara memakai sentinel numerik UI yang ditolak validasi existing. Tidak melakukan migration, mengganti rentang existing, memasukkan harga contoh, atau mengubah fallback tarif dasar/all-units. Desktop tetap tabel, mobile kartu dua kolom. Ekspor laporan belum tersedia; penghapusan kata simulasi pada tombol tidak mengubah status implementasi fitur.

## Pengisian rentang dan perbaikan percakapan — 27 Desember 2026
Standar semua dropdown: AppSelect adalah adapter tampilan untuk kontrak select lama dan memakai ChoiceSelect/Radix existing, tanpa dependency baru. Native select internal selalu hidden/aria-hidden/tabIndex-1/display:none, tidak membuka popup browser; event change tetap disalurkan ke handler lama. Sumber opsi tetap master/state existing, bukan katalog alternatif. Semua select pada source aplikasi termasuk prototype memakai adapter ini; guard browser menolak native select di luar adapter. Border BusinessAvatar hanya UI navbar/sidebar, tidak menyentuh render nota/berkas logo. Tidak mengubah aturan bisnis/data/schema/goal.

Tambahan koreksi yang diminta pengguna: penghapusan warning total tagihan turun tidak berlaku untuk peringatan tarif satuan naik pada kuantitas lebih besar. Peringatan kenaikan per sisi tersedia kembali sebagai advisory UI yang tidak memblokir simpan, tanpa mengubah all-units, validasi numerik/rentang, snapshot atau database. Desktop inline, ponsel merged-row yang telah disetujui. Nominal tidak dikoreksi otomatis.

Instruksi terbaru pengguna menggantikan perilaku editor sebelumnya: batas akhir draft yang sah mengisi awal baris berikutnya dengan+1; tidak mengganti tarif, batas akhir lainnya, atau data historis. Template grosir baru mengambil tarif dasar satu/dua sisi yang sudah positif ke rentang pertama saja; rentang selanjutnya kosong. Tarif grosir yang sudah disimpan tidak dihubungkan otomatis ke perubahan tarif dasar. Rp0 tidak dianggap tarif usaha siap pakai tanpa konfirmasi existing. Validasi tetap engine yang sama, hanya kata-kata lebih umum dan penempatan feedback per kolom. Jenis layanan/ukuran kertas/sisi simulasi di pengaturan serta pilihan Dynamic Form memakai ChoiceSelect modular berbasis Radix yang sudah ada, tanpa dependency baru. Parser memprioritaskan kode master dan nama lengkap sebelum alias; kode dengan angka dicocokkan persis, kandidat ganda tetap perlu klarifikasi. Nama ukuran pada balasan tidak diulang bila sudah ada dalam nama layanan. Tidak mengubah schema, all-units pricing, transaksi, entitlement, atau scope Voice/Sync/Goal05.


Ukuran kertas 27 Desember 2026: satu preset domain untuk katalog dan nota; ukuran ISO/JIS dan F4/Folio dibedakan. Pelengkapan katalog bersifat non-destruktif pada read, bukan migration/schema atau seed tarif. Harga tetap master per layanan/ukuran existing; snapshot historis tidak dihitung ulang.
## Goal 05 Phase 08 — keputusan Windows QA, 28 Desember 2026

Persetujuan terbaru pengguna membuka native Windows manual setelah Browser QA lulus; ini menggantikan larangan native pada tahap browser sebelumnya. Hybrid Automatic Backup dipilih sebagai arah arsitektur, tetapi adapter scheduler background belum diimplementasikan. Satu orkestrator `native_backup_engine` menggunakan snapshot/manifest/arsip/restore pada `backup.rs` existing; SQLite tetap sumber data, Drive hanya salinan backup. Tidak ada schema, engine perhitungan, backend, sinkronisasi, Android build atau Phase09 baru.

Windows memakai OAuth Desktop terpisah, system browser + loopback sementara + PKCE, refresh sesuai kebutuhan. Credential Manager menyimpan konfigurasi Desktop dan refresh token; access token hanya memori Rust. Config OAuth diimpor melalui dialog lokal agar secret tidak melewati UI/storage database/backup. JSON kedua ternyata Web dan tidak diimpor; file terbaru berpenanda installed untuk client b24to3a2m8n96c6jg4ae2popl1fi4qoq telah valid sebagai konfigurasi Desktop. Tidak memakai Web Client sebagai fallback atau mengubah wrapper JSON.

Build `drive-windows-qa` dan identifier `id.notacopy.driveqa` wajib bersamaan; aplikasi QA dan database terpisah dari usaha. Drive: root `NotaCopy QA`, subfolder identitas perangkat Windows, metadata folder per akun, ID create dicatat sebelum jaringan. Production ditolak oleh guard, belum diaktifkan. Upload sukses hanya setelah readback/checksum/SQLite valid; restore butuh konfirmasi, validasi ulang, backup pengaman dan rollback lokal existing. Tidak ada penghapusan file Drive. Putuskan Akun menghapus refresh token lokal; izin Google dapat dicabut pengguna secara terpisah. Detail: GOAL05_PHASE08_WINDOWS_QA.md.

### 28 Desember 2026 — izin build APK untuk serah uji
Permintaan terbaru pengguna mengizinkan build ulang EXE dan APK ARM64 untuk pengujian di Windows baru dan HP pribadi. Ini merupakan distribusi QA dari fitur yang sudah ada, bukan izin membuka integrasi Google Drive Android, scheduler background, sinkronisasi atau Phase09. Native Drive tetap Windows QA; Android memakai backup lokal. Panduan dan hasil perangkat baru dicatat terpisah dari verifikasi sebelumnya.

## Keputusan restore — 28 Desember 2026

Pengguna menyetujui **versi sekarang** ketika data yang sama berbeda dengan backup. Restore menambahkan rekaman yang belum ada, mempertahankan nota/draft dan pembayaran terbaru sebagai satu paket, serta menjaga pengaturan/katalog existing. Konflik nomor nota atau ID unik berbeda membatalkan operasi secara atomik; tidak mengganti ID atau nomor secara diam-diam. Format backup dan cadangan pengaman tetap digunakan. Lihat [RESTORE_MEMPERTAHANKAN_DATA.md](RESTORE_MEMPERTAHANKAN_DATA.md). Keputusan ini menggantikan perilaku snapshot replacement yang didokumentasikan pada batch sebelumnya.


## 30 Desember 2026 - Persetujuan eksplisit tahap 2
Pengguna menyetujui RANCANGAN_NATIVE_BACKGROUND_SCHEDULER.md dan mengubah urutan: implementasi Task Scheduler/WorkManager tidak perlu menunggu seluruh uji manual tampilan. Integrasi, tes otomatis dan build gabungan QA0.1.8/code1009 diizinkan; identitas, signing, data dan perlindungan existing tetap. Hasil perangkat tidak otomatis PASS. Tidak memperluas ke layanan/server, retensi baru, sync, licensing, AI/Voice atau printer thermal langsung.

## 30 Desember 2026 - Akses pembayaran dari nota dan pesanan
Arahan terbaru pengguna mengizinkan pembayaran/pelunasan lewat beberapa tombol untuk mengurangi perpindahan menu. Menggantikan larangan tombol Bayar di Daftar Transaksi, Detail Nota dan Pesanan pada keputusan QA 0.1.4. Ketiga halaman memakai PaymentShortcut untuk membuka form Catat pembayaran existing, sasaran satu nota, nominal awal sesuai sisa, tetap perlu Simpan. Tidak ada sistem pembayaran kedua. Pembayaran & Piutang tetap pusat rekap/riwayat/koreksi; riwayat modal Detail Nota tetap baca saja. Tidak mengubah aturan final/draft/lunas/batal/trash, harga, schema atau scheduler. Detail nota membaca state terbaru agar tindakan Edit langsung hilang setelah lunas. Rincian dan panduan: PINTASAN_BAYAR_DAN_LUNASI.md.

## Keputusan terbaru: layanan disimpan secara eksplisit
Pada revisi 30 Desember 2026, perubahan Layanan & harga berada di draft hingga tombol Simpan perubahan ditekan. Tambah/hapus layanan juga menunggu Simpan. Batal dan meninggalkan draft memerlukan konfirmasi; gagal simpan mempertahankan draft. Aturan autosave layanan pada catatan lama digantikan keputusan ini. Lihat PANDUAN_SIMPAN_LAYANAN_DAN_HARGA.md.

## Tambahan 1 Januari 2027 — katalog tersimpan Tahap B

Pemilik menyetujui daftar Barang ATK/Jasa tersendiri di Layanan & harga dan kartu pilihan terpisah dari layanan fotokopi/print. Gunakan metadata itemType existing, satuan dan harga katalog, tanpa schema/stock baru. Simpan/Batal pengaturan tetap eksplisit. Jilid/laminasi lama tidak dipindah berdasarkan tebakan nama. Desain kartu/CSS existing dipertahankan. Lihat KATALOG_BARANG_JASA_QA_0_1_9.md.

## ATK langsung terdaftar — keputusan pemilik 1 Januari 2027

Tidak ada tombol penambahan ATK bawaan. Default langsung tersedia pada katalog lama dan baru, tanpa menimpa harga/barang existing. Metadata registrasi dibawa melalui penyimpanan katalog agar penghapusan pengguna tetap berlaku. Baca katalog tidak menulis storage/database. Kebijakan penambahan manual sebelumnya digantikan.
# Keputusan tambahan 1 Januari 2027 — aktivasi layanan

Atas permintaan pemilik, kontrol Aktif dipindahkan dari modal Edit ke kartu bersama Edit/Hapus. Aktivasi langsung tersimpan, ditolak jika harga belum dikonfigurasi; penonaktifan tetap diizinkan. Harga Rp0 eksplisit tetap valid. Ini menggantikan keputusan lokasi kontrol Aktif di modal, tanpa mengubah pengeditan data lainnya. [Bukti](AKTIVASI_LANGSUNG_KARTU_LAYANAN.md).

Keputusan berikutnya menggantikan aktivasi di atas: **hapus fitur Aktif/Nonaktif layanan**. Harga yang tersimpan langsung dapat dipakai; layanan tidak diperlukan menggunakan Hapus dengan perlindungan existing. Flag lama dipertahankan sebagai kompatibilitas, bukan pilihan pengguna. Harga kosong tetap dilindungi. [Laporan terbaru](LAYANAN_TANPA_AKTIVASI_MANUAL.md).

Pemilik menyetujui susunan input manual berdasarkan sketsa: dropdown dua kelompok, editor per item ringkas, tetap Ubah Harga/Diskon/Rincian. Instruksi susulan mempertahankan form pencarian nama/kode; pencarian menyaring kedua pilihan. Tidak mengubah rumus halaman/rangkap atau Smart Input. [Hasil](LAYOUT_INPUT_MANUAL_NOTA.md).

Pemilik kemudian mengaktifkan kelanjutan Tahap C — Penyempurnaan Smart Input. Perubahan dibatasi pada parser/validasi/konteks dan corpus, tanpa perubahan desain, model, engine keuangan, schema, scheduler atau paket distribusi. Ketidakjelasan jumlah/satuan wajib diklarifikasi, tanpa konversi kemasan atau pembuatan layanan baru dari typo katalog. [Hasil dan batas](PENYEMPURNAAN_SMART_INPUT_TAHAP_C_2027_01_01.md).
