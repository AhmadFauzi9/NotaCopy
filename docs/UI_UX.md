# Pedoman induk UI/UX dan perilaku NotaCopy

**Keputusan terbaru2Januari2027:** Mode demo hanya berupa badgekecil pada profilusaha sidebar/menu samping, bukan diheader pada ukuranlayarapa pun. Logo/namaNotaCopy satubaris tanpa labelbawah. Tema/pengaturan/avatar dan noticeBeranda tetap. Menggantikan catatanbadgeheader di bawah. Bukti16kombinasibrowser: `src-tauri/target/demo-sidebar-badge/`.

Pembaruan lokal2Januari2027: labelMode demo pada header≤480px berada di bawah namaNotaCopy, sejajar teks setelahlogo; badgekanan disembunyikan hanya pada ukuranitu. Pada desktop/tablet letakexisting dipertahankan. Tidak mengubah tomboltema/pengaturan/avatar atau paletwarna. Bukti16kombinasibrowser: `src-tauri/target/demo-label-layout/`.

**Audit 31 Desember 2026 — QA 0.1.9 — source 2ee107288686022e52b7a1f7f803915bb362cd3a.**

Dokumen ini menyatukan desain, keadaan kontrol, perilaku, validasi dan perbedaan platform berdasarkan source serta tampilan aplikasi aktual. Menggantikan isi pedoman UI/UX lama yang masih bercampur keputusan historis. **Bukan izin redesign atau perubahan aturan bisnis.** Kekurangan yang ditemukan dicatat terpisah; tidak diperbaiki diam-diam dalam audit.

## Isi dokumen

1. [Cakupan dan bukti](#1-cakupan-dan-bukti)
2. [Peta halaman](#2-peta-halaman)
3. [Identitas, tema dan CSS](#3-identitas-tema-dan-css)
4. [Ukuran dan responsivitas](#4-ukuran-dan-responsivitas)
5. [Kamus keadaan interaktif](#5-kamus-keadaan-interaktif)
6. [Komponen bersama](#6-komponen-bersama)
7. [Navigasi dan viewport](#7-navigasi-dan-viewport)
8. [Beranda](#8-beranda)
9. [Kalkulator](#9-kalkulator)
10. [Buat Nota dan Edit Nota](#10-buat-nota-dan-edit-nota)
11. [Smart Input](#11-smart-input)
12. [Transaksi](#12-transaksi)
13. [Detail, cetak dan PDF](#13-detail-cetak-dan-pdf)
14. [Pembayaran dan koreksi](#14-pembayaran-dan-koreksi)
15. [Piutang](#15-piutang)
16. [Pesanan](#16-pesanan)
17. [Laporan](#17-laporan)
18. [Pengaturan](#18-pengaturan)
19. [Layanan, harga dan kertas](#19-layanan-harga-dan-kertas)
20. [Cadangan dan scheduler](#20-cadangan-dan-scheduler)
21. [Lisensi dan halaman lain](#21-lisensi-dan-halaman-lain)
22. [Matriks dialog](#22-matriks-dialog)
23. [Penyimpanan dan perlindungan](#23-penyimpanan-dan-perlindungan)
24. [Analisis keadaan visual dan aksesibilitas](#24-analisis-keadaan-visual-dan-aksesibilitas)
25. [Temuan audit](#25-temuan-audit)
26. [Pemeliharaan dan pengujian](#26-pemeliharaan-dan-pengujian)
27. Lampiran pemeriksaan halaman dan computed style di akhir dokumen.

## 1. Cakupan dan bukti

### Yang diperiksa

Seluruh route `src/App.tsx`, sembilan bagian Pengaturan, lima tab Transaksi, lima tab Pesanan, komponen UI, state, validasi/domain serta adapter yang memengaruhi alur. Inventaris mencakup **281 berkas source: 74 TSX, 45 CSS dan berkas TS lainnya**. Daftar kontrol/keadaan dan hash masing-masing berkas disimpan sebagai bukti, sehingga cakupan tidak hanya daftar menu utama.

| Jenis bukti | Pengertian |
|---|---|
| SOURCE | Kontrak/handler/CSS ditemukan pada source aktif; belum tentu dieksekusi pada perangkat saat audit |
| BROWSER | Diamati langsung pada Edge headless, frontend hasil build dan data demo terisolasi |
| HISTORIS NATIVE | Bukti Windows/Android terdahulu; hanya berlaku pada paket/lingkungan yang disebut laporan itu |
| BELUM DIVERIFIKASI | Belum ada bukti eksekusi yang cukup; tidak diklaim lulus |

**248 kombinasi browser:** 31 alamat/variasi × 320/399/768/1440 CSS px × terang/gelap, tinggi 900 px. Tidak ada exception JavaScript atau overflow horizontal root dokumen pada kombinasi tersebut. Ini belum membuktikan semua isi panjang, keyboard native, font besar atau dialog sistem bebas masalah.

**56 pemeriksaan interaksi:** 14 skenario × 399/1440 × terang/gelap. Mencakup kartu/detail/Escape, menu/keyboard, nominal pembayaran Rp0 dan pembatalan, tiga tagihan Budi, pilihan layanan, tambah layanan/fokus/batal, rentang Laporan, pencarian kosong, keyboard tab Transaksi, fokus checkout kosong/terisi dan Preview, form Smart Input, status manual tanpa perubahan, koreksi pembayaran tanpa alasan lalu batal, serta kategori usaha kosong ditolak. Tidak submit pembayaran, login, upload, cetak atau restore native.

**42 sampel kontrol / 162 keadaan** normal/hover/pressed/fokus yang relevan, termasuk indikator disabled. Ini sampling, bukan klaim semua kombinasi data/loading seluruh tombol sudah dieksekusi.

### Bukti dan versi

- [Inventaris source dan hash](testing/uiux-current-2026-12-31/source-inventory.json).
- [Seluruh halaman dan kontrol aktual](testing/uiux-current-2026-12-31/browser-results.json).
- [Interaksi dan computed style mentah](testing/uiux-current-2026-12-31/interactions.json).
- [Komposit warna dan kontras sampel](testing/uiux-current-2026-12-31/computed-summary.json).
- Screenshot: `docs/testing/uiux-current-2026-12-31/`, tautan per halaman pada lampiran.

Berkas screenshot/JSON dalam `docs/testing` adalah bukti lokal dan memang diabaikan Git oleh aturan proyek yang sudah ada. Pedoman ini menyimpan ringkasan tertulis agar tetap terbaca tanpa folder tersebut; tautan gambar memerlukan salinan bukti lokal. Tidak mengubah aturan publikasi QA atau memasukkan data perangkat ke Git.

Source terbaru berbeda dari paket r7/code1014 yang dibuat sebelumnya. Ikon native dan perlindungan backup lokal terbaru belum diklaim terpasang di paket tersebut. Audit ini tidak build/install EXE/APK, push GitHub, mengubah data pengguna, CSS atau aturan produk. Checkpoint isi pedoman lama juga disalin lokal ke `src-tauri/target/uiux-document-before-2026-12-31.md`; versi Git lama tetap tersedia.

## 2. Peta halaman

Sumber: `App.tsx`, `features/navigation/navigation.ts`, `SettingsHub.tsx`, `transactionNavigation.ts`.

| Alamat | Tujuan / keadaan awal |
|---|---|
| `/` | Beranda, periode Hari ini; sesi editor sebelumnya dapat mengalihkan ke Buat Nota |
| `/kalkulator` | Perhitungan layanan aktif; jenis mengikuti layanan awal |
| `/buat-nota` | Buat Nota / Lanjutkan draft / Ubah nota menurut state dan sesi; melewati kesiapan harga |
| `/transaksi` | Daftar Transaksi, tab Semua |
| `?tab=piutang` | Tagihan aktif berdasarkan pelanggan |
| `?tab=paid` | Nota lunas |
| `?tab=draft` | Draft |
| `?tab=trash` | Sampah |
| `/pesanan` | Proses sebagai awal; tab Semua/Proses/Selesai/Diambil/Batal |
| `/laporan` | Bulan ini; Ringkasan pada ponsel |
| `/pengaturan` | ≥901 px awal Profil; di bawahnya daftar kategori |
| `/pengaturan?bagian=...` | `profile`, `services`, `paper`, `customers`, `receipt`, `printer`, `backup`, `license`, `about` |
| `/layanan` | Komponen layanan/kertas mandiri |
| `/template` | Desain nota persisten aktif |
| `/pengaturan/profil` | Profil mandiri |
| `/backup` | Cadangan mandiri; isi menurut adapter/platform |
| `/lisensi` | Simulasi lisensi, bukan aktivasi produksi |
| `/pembayaran` | Redirect replace ke Transaksi/Piutang, meneruskan state |
| Alamat lainnya | 404 dan Kembali ke Dashboard |

Tautan lama Belum lunas/unpaid diarahkan ke Piutang **berdasarkan pelanggan**; preferensi Nota tidak mengaktifkan tampilan Nota lagi. Aktif/Tunggu/Menunggu pada navigasi lama Pesanan dipetakan ke Proses.

Komponen di berkas tidak otomatis merupakan UI aktif. `PrototypePages.tsx` masih memuat export historis, tetapi route memakai ReportsPage dan PersistentPreferences yang aktif. `VoiceInput.tsx` tidak ditemukan dipanggil dari pohon UI aktif.

## 3. Identitas, tema dan CSS

### Prinsip visual

Identitas NotaCopy dan desain yang disetujui pemilik produk dipertahankan. Kanvas, panel, blok dalam dan input mempunyai lapisan berbeda. Desktop sidebar/tabel, mobile navigasi bawah/kartu. Dashboard tetap mempunyai tabel ringkas; tabel laporan boleh bergulir di panelnya. Kertas nota/PDF tetap putih pada tema gelap.

Ikon aplikasi memakai gambar pengguna. Ikon UI utama Lucide; `AppIcon` memakai font ikon lokal pada beberapa tempat. Logo usaha terpisah dari ikon NotaCopy. Jangan mengubah ukuran header hanya karena mengganti file ikon.

### Token dan warna

Sumber warna `styles/theme/tokens.css`; Tailwind dijembatani `theme/tailwind.css`. CSS kontrol, overlays, status, focus, inset-surfaces dan fitur dapat mengubah hasil akhir.

| Peran | Terang | Gelap |
|---|---|---|
| Kanvas | `#f6f8fb` | `#11151d` |
| Panel | `#ffffff` | `#1b222e` |
| Permukaan lembut | `#f8fafc` | `#161c26` |
| Permukaan naik/popover | `#ffffff` | `#252e3d` |
| Input | `#ffffff` | `#141b26` |
| Blok dalam | Menurut utility/selector | `#0c1119` |
| Blok dalam tingkat dua | Menurut selector | `#141c28` |
| Teks kuat | `#17243b` | `#f1f5fb` |
| Teks biasa | Token slate-700 | `#d9e2f0` |
| Teks pendukung | `#64748b` | `#afbbce` |
| Teks ringan | `#8591a4` | `#96a6bd` |
| Aksi utama | Token blue-600 | `#2563eb` |
| Teks aksi | Putih | Putih |
| Link | `#2563eb` | `#60a5fa` |
| Fokus | `#60a5fa` | `#60a5fa` |
| Halo form | `#d8e7ff` | `rgba(59,130,246,.18)` |
| Overlay | `#14223c66` | `#030710bd` |

Nilai token bukan jaminan seluruh kontrol memakai warna itu: alpha, gradient, opacity, selector lokal dan state memengaruhi komposit akhir.

| Konteks tindakan aktual | Warna/perilaku |
|---|---|
| Bayar kartu Transaksi/Pesanan | Biru, dompet, teks putih |
| Lunas pada slot kartu mobile | Hijau, disabled, indikator |
| Draft pada slot kartu mobile | Amber, disabled |
| Batal/Dihapus pada slot kartu mobile | Merah, disabled |
| Tagihan beberapa nota di Piutang | Ungu, teks/ikon putih, tidak memakai outline kartu lama |
| Titik tiga kartu | Netral abu kebiruan di panel nominal |
| Button default | Biru, hover lebih gelap |
| Button outline | Permukaan/border tema existing; `intent=payment` tidak otomatis hijau |
| Item menu | Dapat transparan; hover/fokus memberi latar |

Pewarnaan global V3 pernah dibatalkan, kemudian beberapa area mendapat revisi khusus. **Larangan transparan global dan seluruh palet V3 lama bukan deskripsi aplikasi aktif.** `data-action` adalah metadata fungsi, bukan jaminan warna. `action-surfaces.css` bersifat opt-in, tidak boleh dipasang global untuk membuat audit tampak konsisten.

### Urutan CSS

`main.tsx` memuat dasar, modul fitur, tema, actions, invoice-actions dan orders-layout; action-surfaces serta CSS tab juga aktif. Ada layer `nc-actions`, `nc-form-focus`, banyak `!important` dan override lokal. Prioritas important berlayer tidak sama dengan urutan deklarasi normal. **Computed style adalah bukti hasil**, bukan aturan pertama yang ditemukan. Ukuran dasar pada satu file dapat dikalahkan selector berikutnya.

## 4. Ukuran dan responsivitas

| Area | Aturan sumber / hasil |
|---|---|
| Konten | Maksimum 1440 px, padding dasar 18×22 px |
| Konten ≤1023 | Dasar 12×12×84 px; ruang bawah dapat disesuaikan pengukuran viewport |
| Sidebar | Tetap desktop; drawer 260 px pada ≤1023 |
| Header | Sticky; dasar 58 px desktop, 54 px ≤1023 |
| Bottom navigation | Tampil ≤1023; tinggi/safe-area diperhitungkan |
| Kategori Pengaturan | Peralihan daftar/detail pada 901 px |
| ChoiceSelect | Dialog ≤640 px; popover di atasnya |
| Detail Nota | Dua kolom; satu kolom ≤767 |
| Tab Transaksi/Pesanan | Lima kolom satu baris mobile; desktop maksimum 440 px |
| Dialog pembayaran | Maksimum 440 px, tinggi 90dvh, isi scroll |
| Detail | Maksimum 900 px; kertas/ringkasan dapat scroll |

Breakpoint 640/767/768/901/1023/1024/1280 memiliki tanggung jawab berbeda; jangan diseragamkan tanpa memeriksa dampak.

Font UI **Segoe UI, Arial, sans-serif**. Dasar body 14 px/1.5; h1 28 px atau 24 px ≤1023; h2 16 px; h3/h4 14 px; tabel 13 px; badge 11 px; bantuan umum 12 px. Ada override lokal 10,5–12 px. Nominal sering memakai angka tabular. Renderer nota mempertahankan font cetaknya sendiri.

### Area sentuh aktual

Baseline actions min 40 px, banyak kontrol mobile/coarse menjadi 48 px, tetapi ada pengecualian eksplisit. Sampel 399 px: Bayar/Lunas/menu kartu 40 px; tab layanan 32 px; tab Transaksi/Pesanan 48 px; combobox Kalkulator 48 px; input dalam search Pesanan 36 px; Tagihan Piutang 48 px. **CSS px browser bukan bukti native dp.** Beberapa hit-area diperluas pseudo-element, terutama Piutang; ketukan bersebelahan tetap perlu uji perangkat.

Radius juga berbeda sesuai peran: Button rounded-lg, slot kartu sekitar 9 px, dialog utama 16 px, switch/thumb membulat penuh. Tidak ada satu radius universal yang boleh mengganti seluruh desain.

## 5. Kamus keadaan interaktif

| Keadaan | Pemicu / arti |
|---|---|
| Normal | Tersedia, belum disentuh; belum berarti terpilih |
| Hover | Pointer berada di atas; perubahan warna/border/filter bila didefinisikan |
| Pressed `:active` | Sedang ditahan; sementara; beberapa kontrol sama dengan hover |
| Active/selected | Route/pilihan berlaku, `.active`, `.selected`, aria-selected/pressed/current |
| Expanded/open | Menu/dialog/disclosure terbuka; aria-expanded atau open |
| Focus | Fokus dari klik/keyboard/program; form dapat memakai border/halo |
| Focus-visible | Petunjuk fokus keyboard; umumnya outline; tidak semua kontrol sudah memadai |
| Focus-within | Wadah input berikon menerima halo saat anak fokus |
| Checked | Radio/checkbox/switch dipilih, bukan operasi sedang berjalan |
| Loading/checking | Memuat/Menyimpan/Menghubungkan; lock/disabled/spinner sesuai handler |
| Disabled | Syarat belum terpenuhi, busy, atau indikator final; tidak bisa ditindak |
| Invalid | Validasi gagal, pesan/aria-invalid/border sesuai implementasi |
| Success | Feedback/status selesai; bukan pengganti verifikasi file/perangkat |
| Error | Alert; data tidak boleh diasumsikan tersimpan |
| Empty | Data tidak ada/filter tidak cocok; dibedakan dari memuat/gagal |
| Cancelled | Pembatalan isian/lapisan, berbeda dari Batalkan nota/pembayaran |

Jika tidak ada style pressed/loading khusus, tulis **tidak dibedakan secara visual**, jangan mengarang efek. Hover bukan satu-satunya cara mengungkap tindakan pada ponsel. Selected tidak boleh disamakan dengan fokus keyboard permanen.

## 6. Komponen bersama

Sumber `src/components/ui/`; masing-masing dipengaruhi CSS fitur.

| Komponen | Kontrak visual dan perilaku |
|---|---|
| Button | Default/outline, compact/prominent; ikon dapat diinferensi dari label; data-action/emphasis; disabled opacity/pointer-events; aria-busy dapat diinferensi dari label proses ketika disabled |
| Ikon saja | Accessible label/title bila diteruskan; raw button masih perlu pemeriksaan pemakaian |
| AppSelect | Select native tersembunyi mempertahankan event; tampilan selalu ChoiceSelect |
| ChoiceSelect trigger | Combobox, label, controls, expanded, required/invalid bila diberikan; klik atau panah atas/bawah membuka |
| Pilihan mobile | AlertDialog, judul, silang, check pada terpilih; fokus opsi terpilih/pertama |
| Pilihan desktop | Portal fixed, menyesuaikan ruang atas/bawah/tepi; scroll halaman menutup, scroll isi tetap |
| Keyboard pilihan | ArrowUp/Down, Home/End, karakter awal; pilih mengubah nilai dan menutup; Escape menutup |
| NumberInput | Numeric; normalisasi; string dapat kosong sementara; emptyAsZero menjadi 0 saat blur; model angka kembali nilai sah saat blur |
| Nominal checkout | Pengecualian text/inputMode numeric dengan pemisah ribuan; hanya digit dipakai |
| SidednessChoice | Radio Satu sisi/Bolak-balik; label bisa diklik; selected/checked mengikuti nilai |
| Checkbox | Boolean; sebagian autosave, sebagian draft; bentuk tidak menentukan cara menyimpan |
| Switch layanan | Track/thumb on/off; pseudo-element memperluas area; bukan tombol bulat besar |
| Disclosure | Native details/summary, Enter/Space/klik membuka; chevron open; history memakai ikon history |
| ActionMenu | Titik tiga, menu portal, fokus item pertama; Arrow/Home/End; Escape kembali trigger; Tab menutup |
| Item menu | Klik menutup lalu handler; danger merah, hover/fokus merah; separator jika diminta |
| ServiceCarousel | Panah ke kartu tetangga; tidak memilih/menambah; ujung disabled; muncul bila overflow |
| FilterCarousel | Masih komponen source; bukan pengganti lima tab status aktif |
| Pagination | 15 item default; hilang jika satu halaman; ujung disabled; halaman aktif aria-current |
| InfoHint | Membuka pesan judul/informasi, tombol Mengerti; bukan hanya tooltip |
| MetricCard | Informasi ringkasan; tidak otomatis clickable |
| StatusBadge | Noninteraktif, ikon+teks+warna; pembayaran dan pengerjaan terpisah |
| FieldFeedback | Pesan dekat field dengan tone; tidak menggantikan validasi domain |
| ModalBackdrop | Fokus awal, trap Tab, pulihkan fokus lama jika masih ada; Escape/outside melalui callback |
| DialogBackdrop | Overlay Radix, outside melalui jalur pembatalan lapisan teratas |

Menu mengikuti pemicu yang masih terlihat ketika scroll; pemicu keluar viewport menutup menu. Resize menutup; ruang bottom navigation diperhitungkan. Klik tombol/menu tidak ikut membuka kartu.

### Feedback

Maksimum tiga notice, deduplikasi key. Success sekitar 4 detik, info 5, warning 6; error/pending tanpa kedaluwarsa otomatis. Hover/fokus menunda timer; sisa minimum 1,2 detik saat timer diatur ulang. Keluar 220 ms; reduced motion menonaktifkan animasi. Error/warning role alert, lainnya status. Latar solid/komposit menutup tulisan belakang. Penanda feedback restore berlaku sekali, maksimal dua menit, tanpa menyimpan data usaha.

## 7. Navigasi dan viewport

Sidebar: Beranda, Kalkulator, Transaksi, Pesanan, Laporan, Pengaturan; Buat Nota terpisah. Bottom navigation: Beranda, Kalkulator, Buat Nota, Transaksi, Pesanan. Drawer/header menyediakan akses menu lainnya. Route aktif memakai warna/ikon/indikator; hamburger, silang, latar dan Kembali mengelola drawer.

Header memuat logo, Mode demo pada browser, tema, Pengaturan, avatar usaha. Tema disimpan lewat provider; trigger disabled saat loading/saving; title menjelaskan aksi berikutnya. Avatar bukan tombol login Google.

`useViewportLayout` mengukur bilah dan visual viewport; action editor berada di atas navigasi bawah, form/dialog punya scroll padding/margin. Viewport berkurang oleh keyboard ditangani melalui variabel layout. **Browser responsif bukan bukti keyboard MIUI, font sistem besar, rotasi, zoom atau safe-area semua perangkat.**

Pull-to-refresh hanya satu jari dari area atas, bukan input/link/tombol, modal atau nested scroll chat. Jarak ditahan/teredam, ambang internal 65; dirty invoice atau `[data-unsaved=true]` meminta simpan/batal dahulu. Refresh bukan reset data.

`backLayers` menutup lapisan terakhir satu per tindakan. Editor nota dan layanan memiliki guard; Pengaturan menjaga perpindahan kategori. Guard tidak otomatis identik untuk URL langsung, reload dan seluruh form.

## 8. Beranda

Sumber `features/dashboard/Dashboard.tsx`, `TransactionDetail.tsx`, `domain/calculations.ts`.

| Bagian | Perilaku |
|---|---|
| Periode | Hari ini/Minggu ini/Bulan ini/Semua waktu; awal Hari ini |
| Ringkasan | Transaksi final, nilai sesudah diskon, pembayaran menurut tanggal pembayaran, sisa nota periode |
| Pesanan aktif | Menunggu/Dalam proses; menuju Pesanan |
| Belum diambil | Menghitung Selesai; saat ini link juga menuju Pesanan tanpa tab Selesai |
| Terbaru | Maksimal lima; nomor/ikon membuka Detail bersama |
| Perlu perhatian | Maksimal empat; klik detail; Selesai ditulis Siap diambil |
| Empty | Tidak ada nota periode / Semua beres pada antrean |
| Reset demo | Hanya browser dengan konfirmasi; bukan reset usaha native |

Draft/batal/sampah dikecualikan sesuai helper finansial. Piutang terkini bukan laba. Teks “menunggu & dalam proses” masih ada di ringkasan, bukan dua tab Pesanan baru. Dashboard mobile tetap tabel ringkas; tidak mengikuti seluruh desain kartu arsip.

## 9. Kalkulator

Sumber `CalculatorPage.tsx`, `calculationEngine.ts`.

1. Fotokopi/Print/Jilid-Satuan memilih jenis dan layanan awal yang cocok.
2. Pilih layanan aktif; field kertas mengikuti layanan.
3. Tanpa halaman/dokumen, jumlah berarti lembar; halaman diisi mengubah jumlah menjadi rangkap dan memakai halaman×rangkap.
4. Satu sisi/Bolak-balik untuk kertas; satuan memakai unit layanan.
5. Hasil/rincian mengikuti engine bersama, bukan hitungan UI terpisah.
6. Disclosure Diskon & harga grosir: status, Atur harga grosir, nominal/persen dan nilai.
7. Atur harga grosir membuka Pengaturan dengan layanan/kertas/anchor dan Kembali ke kalkulator.
8. Buat Nota dari hasil ini membawa item ke editor, belum menerbitkan nota final.

Tidak ada layanan siap: empty state dan Buka Daftar Layanan. Jumlah tidak sah menunggu isian/error; tindakan hasil mengikuti kalkulasi valid. Tarif nol memerlukan konfirmasi gratis sesuai readiness. Editor grosir tidak disalin ke Kalkulator. Form diskon/tombol mobile mempertahankan revisi ringkas existing.

### Makna perhitungan yang terlihat pengguna

Untuk halaman bolak-balik, pasangan dihitung **per rangkap**: `floor(halaman/2) × rangkap` lembar dua sisi dan `(halaman mod 2) × rangkap` lembar satu sisi. Contoh 3 halaman ×2rangkap menjadi2lembar dua sisi dan2lembar satu sisi, bukan menggabungkan halaman ganjil antar-rangkap. Tarif grosir dipilih dari jumlah lembar fisik total, lalu diterapkan All-Units. Jumlah langsung satu/dua sisi dijumlahkan sebagai lembar fisik. Jasa satuan memakai quantity×tarif. Diskon persen dibulatkan dengan Math.round ke Rupiah; diskon item sebelum diskon nota. Harga manual satu sisi dan dua sisi independen. Kuantitas minimal1; negatif/desimal/tarif belum sah ditolak. Nilai di luar safe integer menampilkan kesalahan, bukan dipotong diam-diam.

## 10. Buat Nota dan Edit Nota

Sumber `InvoiceBuilder.tsx`, `CatalogPriceGate.tsx`, `InvoiceSessionGate.tsx`, `InvoiceSessionRepository.ts`.

### Instalasi awal

Sembilan default: FC-A4, FC-F4, PR-BW-A4, PR-BW-F4, PR-C-A4, PR-C-F4, JLD-SP, LM-A4, SC-DOC. Penanda `initialPriceFields` membedakan harga belum diisi dari 0 yang disengaja. Selama layanan aktif belum lengkap, Buat Nota menampilkan Isi harga layanan terlebih dahulu dan tautan. Isi harga atau nonaktifkan layanan yang belum dipakai. Tarif demo bukan seed usaha nyata.

### Editor

Judul Buat Nota/Lanjutkan draft/Ubah nota sesuai konteks. Manual/Smart Input untuk baru/draft. Search nama/kode, kartu/carousel layanan, item nama opsional/layanan/kertas/jumlah/sisi/halaman/rangkap, override dan diskon. Ubah item membuka editor; hapus item menghapus draft kerja, bukan transaksi tersimpan. Reset harga mengembalikan otomatis, tidak mengubah master. Item tidak lengkap membatasi simpan.

Simpan Draft hanya baru/draft; final tidak kembali draft. Bayar/Simpan membuka checkout; edit final Tinjau perubahan. Mobile mempunyai bar total/tindakan; Smart Input memiliki rekap buka/tutup.

### Checkout

| Kontrol | Perilaku |
|---|---|
| Kembali/outside | Tutup jika tidak busy; item tetap |
| Nama pelanggan | Wajib simpan/preview; sekali pakai atau master |
| Saran | Saat fokus/ketik; maksimal lima; Enter/Escape menutup |
| Fokus otomatis | Nama kosong difokuskan; sudah terisi tidak membuka saran otomatis, fokus ke dialog |
| Simpan sebagai pelanggan | Membuka form, bukan auto-save melalui mini-switch |
| Diskon/Catatan/Tenggat | Chip expanded, satu bagian opsional terbuka |
| Pembayaran baru | Lunas, DP/Sebagian, Belum Bayar |
| Metode | Tunai/Transfer; Uang Pas tersedia Tunai |
| Uang diterima | Digit berformat Indonesia; nilai dapat menyesuaikan pilihan penuh/sebagian |
| Dikerjakan nanti | Dalam proses; transaksi langsung tetap Selesai |
| Diserahkan | Jika bukan tertunda, dapat memilih Sudah diambil |
| Preview Nota | Tetap ada, termasuk edit; berbeda dari Detail arsip |
| Simpan & Cetak | Baru/draft: commit lalu preview/permintaan cetak |
| Simpan tanpa Cetak / perubahan | Commit lalu Transaksi |

Nama spasi ditolak. Diskon integer 0–subtotal, persen 0–100; DP >0 dan <total; draft tidak mencatat pembayaran. Uang diterima dapat melebihi total sebagai kembalian, tetapi pembayaran aktif tidak boleh melebihi total. Nomor final diterbitkan lewat proses simpan, bukan sekadar preview.

### Edit dan sesi

Lunas/batal/sampah tidak editable. Total DP tidak boleh di bawah pembayaran aktif. Edit final mempertahankan nomor/tanggal/pembayaran, tidak menambah payment. Checkout final menjelaskan gunakan pembayaran tambahan lewat dialog bersama.

Sesi antrean menyimpan workspace terpisah dari transaksi; native melalui command, browser memori mock. Startup dapat memulihkan editor; nota sesi hilang memberi pesan dan membersihkan sesi. Navigasi dirty meminta keputusan. Lock/request ID/repository melindungi commit ganda. Tidak semua tombol checkout diberi label busy eksplisit, walaupun handler memiliki lock; dicatat sebagai batas konsistensi, bukan alasan mengubah desain sekarang.

## 11. Smart Input

Sumber `SmartInputPanel`, `DynamicForm`, `SmartFormRecord`, parser/conversation/followUp.

Percakapan teks diproses lokal; bukan model AI online. Usulan pending harus dikonfirmasi; layanan/kertas/jumlah/sisi yang belum jelas ditanyakan. Form memakai kalkulasi bersama. Konfirmasi memeriksa pending/identitas dan mencegah apply ganda. Edit menjaga ID item; Batal membuang proposal, bukan membatalkan nota final.

Tombol plus membuka form layanan; disabled jika ada usulan/metode pembayaran pending atau tidak ada layanan aktif. Kirim disabled pada teks kosong, batas pesan4000karakter. Form dinamis menampilkan field sesuai kebutuhan, pilihan lembar/halaman×rangkap, sisi tunggal/dua sisi/gabungan bila relevan, override dan reset otomatis. Tindakan Batalkan usulan/Gunakan item tidak identik dengan Simpan nota. Clear percakapan menghapus riwayat percakapan/undo/pilihan pending, bukan otomatis menghapus seluruh item nota. Label percakapan memakai role log/aria-live polite.

Undo sekitar sepuluh perubahan, hanya jika fingerprint workspace masih cocok. Total/nama/catatan/pembayaran/diskon memperbarui draft; record finansial dibuat saat simpan. Batas 15 layanan per pesan, 500 item; chat memangkas sekitar 40 entri sambil menjaga form pending. Auto-follow mengikuti posisi membaca, bukan selalu memaksa ke bawah. Rekap mobile dapat ditutup.

Source mempunyai pilihan layanan tidak dikenal sekali-pakai/master yang sudah ada; dokumentasi ini tidak mengizinkan pengembangan fitur baru. Entitlement belum licensing produksi.

`VoiceInput.tsx` berisi izin/rekam/stop/batal/audio sementara/batas60detik dan pesan transkripsi belum tersedia, **tetapi tidak ditemukan pemanggil UI aktif**. Jangan menyebut voice/Whisper berfungsi atau menambah tombol rekam berdasarkan keberadaan berkas itu.

## 12. Transaksi

Sumber `TransactionWorkspace`, `InvoiceList`, `InvoiceActionMenu`, `invoiceActions`, `transactionLifecycle`.

### Tab, filter dan daftar

**Semua, Piutang, Lunas, Draft, Sampah**; aria-selected dan keyboard kiri/kanan/Home/End. Piutang merender PaymentsPage, lainnya InvoiceList. Disclosure Cari dan filter nota mempunyai search nomor/nama/teks item, status bayar/pesanan, tanggal, terbaru/terlama/nilai/nama. Filter pesanan Transaksi masih menawarkan Menunggu dan Dalam proses terpisah; jangan dianggap sama dengan tab operasional Pesanan.

Sematan didahulukan. Duplikat menghasilkan draft baru, membersihkan filter yang menyembunyikan, membuka Draft, menandai Baru disalin dan scroll ke hasil bila ada.

Desktop mempertahankan identitas/tanggal/total/dibayar/sisa/status/aksi sebagai tabel. Mobile kartu: informasi kiri, nominal kanan, Bayar/status dan titik tiga di kanan atas panel. Detail langsung disembunyikan; klik badan kartu atau Enter/Space baris membuka detail. Klik button/menu dikecualikan dari handler kartu. Tanggal nota dirapikan satu baris; tidak menambah tanggal duplikat.

| Status | Slot mobile | Tindakan yang dipertimbangkan |
|---|---|---|
| Final aktif sisa >0 | Bayar biru | Edit valid, dokumen, sematan/duplikat; batal/sampah jika sah |
| Lunas | Lunas hijau disabled | Isi terkunci; cetak/direct print sesuai konteks, dokumen/duplikat |
| Draft | Draft amber disabled | Lanjutkan, cetak draft/PDF, duplikat, sematan, Sampah |
| Dibatalkan | Batal merah disabled | Baca arsip/dokumen yang sah, tanpa bayar/edit |
| Sampah | Dihapus merah disabled | Pulihkan; permanen terbatas aturan |

Badge berulang Lunas/Draft/Batal/Dihapus dapat disembunyikan CSS kartu, tidak menghapus nilai data. Desktop tetap mempunyai kolom status.

### Menu dan administrasi

Edit/Lanjutkan draft, Cetak ulang/draft, PDF, Bagikan PDF Android, Sematkan/Lepas, Duplikat, Batalkan nota, Buang ke Sampah. DirectPrint dan menuPrint diatur agar cetak tidak digandakan pada status yang sama.

Pembayaran aktif memblokir batal/sampah. Batalkan nota wajib alasan, mempertahankan arsip/audit dan tidak dapat diaktifkan kembali. Sampah mengeluarkan dari laporan/piutang dan dapat dipulihkan. Hapus permanen hanya draft tanpa riwayat pembayaran, dua tahap dan ketik ID tepat; tombstone menjaga restore lama tidak menghidupkannya lagi. Tutup form bukan Batalkan nota.

## 13. Detail, cetak dan PDF

`InvoiceDetailDialog` dipakai lintas halaman: identitas, nomor/nama/tanggal, kertas nota, status, total/dibayar/sisa, harga internal bila relevan, riwayat bayar/perubahan. Disclosure riwayat baca saja, pembayaran dibatalkan tetap memiliki alasan/catatan/waktu. Blok riwayat memiliki radius dan latar lembut, bukan sudut siku berbeda dari hover.

Detail **tidak** menyediakan Edit/Cetak/PDF/Bagikan/Duplikat/Hapus/Batalkan/titik tiga. Satu pengecualian bisnis: PaymentShortcut eligible dekat sisa. Label default dapat Lunasi bila sebagian; kartu secara eksplisit memakai Bayar. Tutup/outside/Escape/Kembali menutup lapisan teratas.

`InvoicePrintDialog` dari Transaksi meminta cetak sekali sesudah render; tetap Cetak/Tutup untuk ulang. Preview checkout tetap memuat Cetak/PDF/Bagikan Android/Tutup. Keduanya berbeda dari detail informasi. Renderer `createReceiptDocument`/`ReceiptView` bersama; kertas putih, scroll lokal bila lebih lebar dari kanvas.

| Platform | Jalur |
|---|---|
| Browser | window.print; PDF download Blob |
| Windows | Dialog cetak atau driver pilihan setelah konfirmasi; PDF save dialog dan tawaran buka |
| Android | Bridge cetak/share sheet jika tersedia; jika tidak, pesan simpan PDF; bukan driver Windows |

PDF existing memerlukan keputusan timpa; batal bukan sukses simpan. Permintaan cetak dikirim bukan bukti cetak fisik. Download dimulai bukan bukti folder tertentu tersimpan. Tidak mengirim WhatsApp otomatis. Ukuran thermal bukan integrasi printer thermal langsung.

## 14. Pembayaran dan koreksi

Empat akses Transaksi/Detail/Pesanan/Piutang memakai **PaymentDialog → addPayment yang sama**. Sumber `PaymentDialog`, `PaymentShortcut`, `transactionPolicy` dan repository.

1. Identitas nota tetap; read ulang ketika dialog dibuka, checking menonaktifkan field.
2. Total/dibayar/sisa ditampilkan; awal Lunasi, nominal otomatis disabled.
3. Sebagian mengosongkan nominal; tanggal lokal dan metode Tunai/Transfer.
4. Simpan valid bila integer positif ≤sisa, tanggal/metode sah, final aktif bukan lunas/draft/batal/sampah.
5. Read ulang sebelum commit. Sisa berubah meminta tinjau; lunas/nonaktif ditolak.
6. Request ID per sesi dan lock mencegah dobel; repository memvalidasi lagi.
7. Berhasil memperbarui halaman asal. Cancel/outside/Escape tidak addPayment; saat busy close ditahan.
8. Bayar tidak mengubah pengerjaan; pengerjaan tidak membuat pembayaran.

Koreksi terpusat di Piutang; Detail dan panel readOnly tidak mengoreksi. Batalkan pembayaran memilih record, menunjukkan dampak sisa/status, alasan wajib (salah nominal/metode, duplikat, belum diterima, lainnya). Lainnya wajib penjelasan; catatan maksimal2000. Histori ditandai dibatalkan dengan audit, tidak dihapus dan tidak mengembalikan uang nyata.

## 15. Piutang

Sumber `PaymentsPage`, `paymentGroups`, `receivableView`, `domain/receivables`, `receivable-cards.css`.

### Kondisi aktual

Piutang → deskripsi → tab Transaksi → ringkasan → search/jumlah hasil → daftar pelanggan. **UI sekarang tidak merender Pelanggan/Nota, Belum lunas/Semua nota, Filter lainnya, rentang tanggal atau sort dropdown.** Helper filter masih ada; UI memakai default unpaid dan search. Ini pencatatan source, bukan instruksi menghapus/menambah fitur.

Ringkasan: total piutang, nota belum lunas, pembayaran diterima, nota lunas. Search daftar tidak otomatis mengubah ringkasan global. Total/dibayar kartu memakai cakupan nota yang lolos daftar; riwayat memakai kelompok sumber lebih luas.

### Identitas dan tindakan

CustomerId yang dikenali mengelompokkan pelanggan; nama sama dengan ID berbeda tidak digabung. Tanpa master yang dikenali, kunci `nota:<id>` menjaga nota terpisah. Search nama/nomor dapat menyaring satu dari tiga nota Budi, sehingga nominal kartu mengikuti hasil tersebut, bukan selalu seluruh pelanggan. Urutan kelompok sisa terbesar lalu nama.

Kartu mempertahankan informasi kiri dan panel kanan. Satu tagihan: Bayar langsung nota yang benar. Beberapa: **Tagihan** ungu membuka daftar, bukan alokasi pembayaran otomatis. Menu menyediakan detail, catat pembayaran bila relevan, riwayat, pembatalan record bila sah. Setiap nota di dialog mempunyai Detail dan Bayar eligible. Dialog gelap: wadah naik, kartu/angka mengikuti panel, Detail netral seperti Tutup.

Pembayaran mengubah sisa/jumlah/agregat. Dari beberapa ke satu, Tagihan menjadi Bayar. Nol tagihan keluar dari daftar aktif; histori tetap data tersimpan. Riwayat dari sumber dan menu terkait tidak digantikan daftar unpaid.

Budi demo: tiga ID unik, total200.000, dibayar50.000, sisa150.000; komposisi 50.000/0/50.000, 100.000/25.000/75.000, 50.000/25.000/25.000. Audit membuka daftar tanpa melunasi fixture. Data demo tidak ditambahkan ke usaha nyata.

## 16. Pesanan

Sumber `OrdersPage`, `OrderStatusDialog`, `domain/orderWorkflow`, `orderStatus`, `orders-layout.css`.

Lima tab **Semua/Proses/Selesai/Diambil/Batal**, awal Proses. Source/accessible label dapat berbunyi Dalam proses/Sudah diambil/Dibatalkan. Group aria-pressed, bukan keyboard tablist khusus seperti Transaksi.

| Nilai lama/data | Operasional |
|---|---|
| Menunggu | Dalam proses |
| Dalam proses | Dalam proses |
| Selesai | Selesai |
| Sudah diambil | Diambil |
| Dibatalkan | Batal |

Pemetaan tidak menulis ulang histori. Baru yang ditunda memakai Dalam proses; langsung tetap Selesai. Halaman lain/detail dapat menampilkan nilai lama historis.

Hanya search nama/nomor. Draft/sampah dikecualikan. Sematan didahulukan; unfinished memakai deadline paling awal, lalu tanpa deadline antrean tanggal terlama dan ID. Pada Semua, unfinished mendahului riwayat setelah sematan; riwayat tanggal menurun lalu ID. Data tanggal tidak diubah untuk sort.

Deadline lewat memberi Terlambat kecuali diambil/batal; Selesai >24jam memberi pengingat belum diambil. `now` diambil ketika halaman dibuat, bukan timer terus-menerus; indikator usia dapat perlu masuk ulang.

Mobile mempertahankan informasi kartu, Bayar biru/Lunas/Batal nonaktif di panel nominal samping titik tiga; badan kartu membuka detail. Desktop lebar Detail/Bayar/menu; 1024–1279 memadatkan tindakan ke menu. Desktop tidak memakai click seluruh baris seperti mobile; Detail/keyboard baris tetap ada.

Menu: Tandai selesai pada Proses, Tandai diambil pada Selesai, tidak ada kemajuan normal pada Diambil/Batal. Ubah status manual membuka tiga status Dalam proses/Selesai/Diambil; tidak ada dropdown status permanen di bawah kartu. Sematan hanya menu, bukan pin ganda. Batalkan nota memakai dialog existing bila sah. Tidak mengelola PDF/cetak/duplikat di sini.

Status dibaca ulang dan memeriksa expected state sebelum save, histori ditambah melalui validasi. Status operasional sama tidak menulis histori palsu. **Pembatalan pengerjaan terpisah tetap ditunda**, Batal masih nota transaksi dibatalkan.

## 17. Laporan

Sumber `ReportsPage`, `domain/financialReport`, `reportExport`.

Hari ini/7 hari/Bulan ini/Rentang tanggal; awal Bulan ini. Rentang menampilkan Dari/Sampai dan akhir eksklusif hari berikut. Ringkasan jumlah/nilai transaksi, pembayaran menurut tanggal, sisa kelompok nota. Piutang bukan laba. Ponsel <640 memakai Ringkasan/Layanan/Tabel; layar lebih besar visual+tabel bersama. Top lima layanan dari nilai item, pagination rincian. Ekspor CSV melalui adapter, feedback jujur hasil.

**Temuan source:** label 7 hari memakai nilai Minggu ini dengan awal Senin, bukan rolling7hari. Chart desktop menerima `receipts`, chart Ringkasan mobile `cohortPaid`; caption menyebut kelompok nota. Perbedaan makna dapat menghasilkan angka berbeda lintas layar pada data lintas periode. Belum diubah; perlu keputusan dan reproduksi nominal terisolasi.

Selected periode memakai kelas warna tanpa aria-pressed di setiap tombol. Seluruh variasi tanggal kosong/akhir sebelum awal belum diuji dalam audit ini; tidak diklaim tervalidasi lengkap.

## 18. Pengaturan

Sumber `SettingsHub`, `PersistentPreferences`.

Kategori Usaha: Profil/Layanan/Kertas/Pelanggan. Preferensi: Desain/Printer. Sistem: Cadangan/Lisensi/Tentang. Tema header, bukan kategori Tampilan aktif. Selected aria-current page, isi aria-live polite; mobile Kembali, desktop daftar+detail. Dirty lintas kategori meminta keputusan; tidak otomatis guard semua reload/URL eksternal.

### Profil

Foto/logo maksimal2MiB, nama, WhatsApp, alamat, kategori, Lainnya dengan teks wajib; kosong/spasi ditolak. Pilih file browser/native sesuai adapter. Hapus logo mengubah draft. Loading/failure ditampilkan. Simpan menerapkan profil; preview identitas tidak harus berubah dari setiap ketikan belum disimpan. Kategori custom dipangkas dan dipertahankan saat pindah sementara. Logo usaha bukan ikon aplikasi.

### Pelanggan

Nama, jenis Perorangan/Sekolah/Kantor/Instansi; Simpan disabled jika nama kosong. Ubah mengisi form, Batal ubah mereset. Nonaktifkan konfirmasi, histori tetap. Daftar aktif/pagination/ikon jenis. Empty state masih menyebut nama opsional saat membuat nota, bertentangan checkout wajib; dicatat temuan, tidak mengubah validasi.

### Desain nota

Prefix maksimal10 dan contoh berdampingan; reset berkelanjutan/berperiode tanpa mengganti nomor terbit. Ukuran standar/thermal/custom; custom membuka dimensi. Header/footer, checkbox nama/catatan; margin lanjutan integer0–100mm, error membuka/fokus field salah. Preview draft template memakai transaksi contoh; Simpan desain menerapkan. Cetak preview memakai jalur preference existing; kertas putih. Pilihan thermal tidak berarti printer thermal langsung.

### Printer

Metode, Simpan; native Windows daftar driver/default/Muat ulang, busy/error. Nama tersimpan tak ditemukan ditandai belum tersedia. Browser/Android memilih melalui dialog perangkat. Label Dialog cetak Windows masih bisa terlihat karena option bersama; tidak berarti driver Windows berjalan di Android.

## 19. Layanan, harga dan kertas

Sumber `ServicesPage`, `serviceDraft`, `serviceEditor`, `useServiceDraftNavigation`, `WholesaleRangeControl`.

Search nama/kode; Semua/Aktif/Nonaktif; carousel satu kartu; selected klik/Enter/Space. **Tambah membuat draft baru, terpilih, search/filter disesuaikan dan fokus Nama layanan.** Ini terbukti pada empat interaksi browser. Nama/kode/jenis/unit/favorit/aktif masuk draft. Tarif satu/dua sisi untuk copy/print; satuan tarif dasar; tarif per kertas dan pilihan editor per layanan.

Simpan perubahan commit katalog tervalidasi; Batal konfirmasi membuang draft. Pindah kartu dalam editor mempertahankan draft halaman. Guard keluar menghindari kehilangan tanpa keputusan. Hapus layanan konfirmasi, bisa diblokir penggunaan transaksi/sesi, baru diterapkan ketika Simpan.

Harga belum diisi berbeda Rp0. Integer nonnegatif; salah menghalangi simpan dan memberi pesan. Template grosir awal **dua rentang:1–100,101–tanpa batas**. Dasar/tingkat pertama terhubung; berikutnya mandiri; ubah akhir menggeser awal berikutnya. Rentang invalid/overlap ditolak. Simulasi jumlah/sisi tidak membuat nota. All-Units: tarif tingkat berlaku ke seluruh kuantitas item, bukan progresif. Tidak menambah warning penurunan total batas jika aturan existing mengizinkan.

Kertas: Tambah dialog nama; aktif/favorit/utama **langsung menyimpan** lewat handler existing. Mm/cm langsung menyimpan preference tampilan, tidak mengubah dimensi nyata/harga. Ini berbeda dari draft layanan. Jangan menyamaratakan semua Pengaturan menunggu satu tombol Simpan. Pilihan Format ukuran memakai permukaan existing yang telah diperbaiki.

## 20. Cadangan dan scheduler

Sumber `BackupPage`, `LocalBackupHistory`, `NativeDriveBackupPanel`, `DriveBackupFileList`, `DriveSchedulePanel`, adapter/native.

| Lingkungan | Isi |
|---|---|
| Browser | Peringatan demo; SQLite lokal/restore disabled; Drive browser hanya jika konfigurasi aktif |
| DEV preview | Query drivePreview android/scheduler; adapter contoh berlabel, bukan akun Google nyata |
| Windows NativeDrive tersedia | Panel Drive mengganti panel lokal biasa; ekspor/pulihkan .notacopy |
| Android NativeDrive tersedia | Panel Drive di atas panel lokal pada halaman sama |
| Native tanpa Drive | Panel lokal biasa |

### Lokal

Terakhir: waktu/path atau gagal. Windows memilih folder jika panel lokal berlaku; Android internal, Cadangkan sekarang ekspor melalui dialog sistem. Nonaktif/24jam/7hari, retensi3/5/7/10/14/30; perubahan pilihan saveConfig. **Satu jadwal satu cadangan baru**, histori mengikuti retensi; manual/pengaman tidak dipangkas. Snapshot+manifest tetap, jurnal/kunci kontrol internal bukan entri cadangan tambahan.

Pemeriksaan lokal saat aktif, awal/30menit. Windows Drive QA `id.notacopy.driveqa` tetap lokal-manual-only. Ini berbeda dari scheduler Drive headless; tidak menjanjikan lokal berjalan saat GUI tertutup.

Riwayat Semua/Otomatis/Manual/Pengaman jika relevan, hitungan/nama/tanggal/ukuran/verifikasi/Muat ulang. Invalid manifest memblokir Pulihkan; Hapus konfirmasi tidak menghapus nota. Restore memeriksa, membuat pengaman dan merge; konflik membatalkan, reload sukses memberi feedback sekali. Backup manual bukan bukti scheduler otomatis.

### Drive

Status configured/connected/authState dari adapter. Windows impor JSON Desktop bila diperlukan, Android tidak mengimpor Desktop. Hubungkan menunggu browser/pemilih; Batal membatalkan attempt; timeout/gagal bukan sukses. Putuskan/Backup Sekarang/Muat riwayat dengan lock/disabled. Account epoch membersihkan file/tiket lama dan menolak refresh akun lama.

Riwayat file: verifikasi, tanggal/ukuran, Unduh&periksa/Pulihkan/Hapus. Hapus ke Sampah Drive dengan konfirmasi. Restore Drive mengunduh/memeriksa lagi dan memakai tiket valid; verifikasi file bukan persetujuan restore otomatis. Gagal/batal ditampilkan sesuai hasil, bukan toast sukses generik.

### Cabang browser dan preview

GoogleDriveBackupPanel browser hanya aktif bila flag/konfigurasi client/origin mengizinkan. Status menunggu persiapan SDK, connecting/connected/expired/error memengaruhi kontrol. Snapshot browser berupa **JSON data demo**, bukan snapshot SQLite usaha. Upload diikuti unduh ulang untuk pemeriksaan ukuran/checksum; daftar file terikat akun, dan pesan download hanya menyatakan unduhan diserahkan ke browser. Ini cabang SOURCE, tidak login/upload ke Google dalam audit ini.

RestoreMergePreview hanya DEV, memakai contoh QA-001/002/003 dan draft: Coba contoh pemulihan mengubah penyajian salinan fixture, bukan database. Preview Android/scheduler memakai adapter contoh terisolasi dengan label preview; tidak memberi hak mengklaim scheduler OS lulus.

### Jadwal Drive

Aktifkan, background saat ditutup normal, Harian/Mingguan/hari/jam lokal, Simpan. Aktivasi memerlukan persetujuan akun/waktu/batas background. UI polling sekitar5detik/event, status disabled/waiting/running/verified/upToDate/deferred/failed/reconnect. Tampilkan terakhir verified, berikutnya, akun, pesan/retry; Periksa&coba lagi bila blocked. Registered berasal dari OS, bukan checkbox.

Windows perlu pemilik kredensial login. Android WorkManager boleh terlambat/batasi vendor; tidak dijanjikan setelah force stop. Reconnect izin dicabut, background tidak membuka login sendiri; account binding mencegah lintas akun. Ini backup, bukan sinkronisasi. Hasil runtime historis tetap paket-spesifik, tidak menjadi PASS audit browser baru.

## 21. Lisensi dan halaman lain

Lisensi Basic/Pro/harga/perbandingan/kode hanyalah simulasi. Uji kode mengubah pesan, bukan entitlement produksi. Teks Drive direncanakan tertinggal dari native aktif; temuan konten. Tentang memakai versi adapter dan badge perangkat/demo. 404 menjelaskan alamat tak tersedia dan kembali. Export halaman prototype yang tidak diroute bukan dokumentasi fitur aktif.

## 22. Matriks dialog

| Lapisan | Tindakan / penutupan |
|---|---|
| Informasi/InfoHint | Judul/pesan/Mengerti, outside/Escape/Kembali |
| Konfirmasi umum | Batal/tindakan; outside/Escape membatalkan, tidak menyetujui |
| Nama ukuran | Autofocus, trim, kosong tidak submit |
| Pilihan mobile | Judul/silang/check opsi; outside/Escape |
| Menu | Item relevan, close sebelum handler; outside/Escape/Tab/resize |
| Checkout | Kembali/outside jika tidak busy; draft item tetap |
| Form pelanggan | Simpan/Batal; batal tidak menulis pelanggan |
| Preview checkout | Cetak/PDF/share/tutup; bukan Detail arsip |
| Detail Nota | Informasi/riwayat/Bayar; tutup tanpa administrasi dokumen |
| Pembayaran | Read latest/Lunasi/Sebagian; close ditahan busy; cancel tidak commit |
| Daftar tagihan | Anggota grup benar, Detail/Bayar tiap nota, Tutup |
| Riwayat | Record aktif/batal, readOnly bila konteksnya baca saja |
| Batalkan pembayaran | Dampak sisa/alasan; busy lock; histori tetap |
| Batalkan nota | Alasan, pembayaran aktif memblokir; bukan cancel pengerjaan terpisah |
| Sampah/pulihkan/permanen | Dampak/konfirmasi; purge dua tahap ketik ID |
| Status manual | Tiga status; Simpan disabled sama/busy, tidak mencatat pembayaran |
| Buang draft layanan | Konfirmasi, Batal menjaga draft |
| Dialog OS | File/cetak/OAuth/share: perilaku sistem, bukan radius/hover/outside React |

Outside hanya jika pointer mulai/akhir pada latar lapisan teratas; drag dari isi keluar tidak otomatis dismiss. Callback dapat menahan close saat simpan. Tab trap/fokus bersama bukan bukti screen reader semua dialog. Satu Kembali menutup satu lapisan, tidak menembus form di belakang.

## 23. Penyimpanan dan perlindungan

| Area | Penerapan |
|---|---|
| Editor nota | Draft sampai Simpan; sesi terpisah |
| Bayar | Submit valid addPayment |
| Koreksi | Konfirmasi record/alasan, audit |
| Status/sematan | Save tindakan existing |
| Layanan | Simpan perubahan; Batal buang draft |
| Kertas/mm-cm | Tindakan langsung menyimpan |
| Profil/Desain/Printer | Simpan masing-masing |
| Tema | Langsung updateSettings |
| Jadwal lokal | Save pilihan config |
| Jadwal Drive | Simpan dan persetujuan |
| Demo browser | Memori; full reload dapat kembali fixture, bukan persistensi SQLite |

Rupiah safe integer; payment ID unik dan amount positif≤sisa. Status bayar dihitung dari record aktif. Bayar tidak mengubah item/status; edit tidak mencatat payment. Lunas terkunci; DP melindungi total; pembatalan aktif diblokir tanpa refund. Draft/batal/sampah tidak piutang aktif; sisa nonnegatif. Harga item snapshot, master tidak menulis ulang sejarah. Nomor final tak dipakai ulang; audit lama dipertahankan. Restore/checksum bukan sekadar pesan sukses.

Disabled UI bukan satu-satunya keamanan, repository tetap validasi. Audit tidak memasukkan data usaha/akun/token ke bukti; memakai fixture terisolasi. Belum ada pembuktian ulang keutuhan native database melalui dokumentasi ini.

## 24. Analisis keadaan visual dan aksesibilitas

Raw state mencatat background/teks/border/radius/ukuran/outline/shadow/filter/transform/opacity dan lapisan parent. Kontras dihitung setelah konversi warna browser/canvas dan komposit alpha permukaan solid. Gradient/opacity kompleks ditandai tidak lengkap, bukan dibuat angka pasti.

**42 sampel normal dapat dihitung setelah transisi terbatas diselesaikan pada sesi pengukuran**; tidak ada rasio warna teks normal di bawah4,5:1 pada sampel ini. Itu bukan sertifikasi seluruh aplikasi: ikon tanpa teks, placeholder, border/fokus, seluruh kondisi disabled dan gradient di luar sampel belum lengkap. Sampel 399 gelap: tab Semua5,17; Proses5,02; menu8,87; input13,25; Tagihan7,10. Angka bukan palet baru. Penghitungan warna foreground pada tombol ikon tidak membuktikan seluruh geometri ikon memenuhi target kontras.

### Hover/pressed/fokus aktual

- Default hover lebih gelap; sebagian pressed identik hover.
- Bayar Transaksi sampel tetap biru saat hover/pressed; Pesanan mempunyai brightness .92/.85 pada selector terkait.
- Tab selected mempertahankan warna; nonselected memakai surface-hover.
- Menu menyorot item, bukan kartu belakang.
- Form gelap border/halo biru; search halo pada parent, input bagian dalam dapat outline none.
- Outline tombol umum bisa currentColor; tab/menu mempunyai aturan lain. Tidak semua fokus biru atau tebal sama.
- Switch tema `focus-visible=true` tetapi outline/shadow none pada sampel: temuan, bukan dianggap ada ring fokus.
- `Lunas/Draft/Batal/Dihapus` disabled sengaja status; hover tidak menjadikannya bisa bayar.

Pembagian halaman/dialog bersama, identitas nota dan pengamanan klik sudah jelas pada cakupan audit. Menu/combobox mempunyai keyboard eksplisit. Namun ukuran32/40px, aria selected tidak seragam, sebagian transparan dan warna sama parent tetap kondisi nyata. Jangan melakukan recolor global untuk “memperbaiki” laporan. Reduced motion ada pada feedback/sebagian navigasi/carousel; belum semua animasi dinyatakan tercakup. Tooltip bukan pengganti label.

## 25. Temuan audit

Tidak ada perubahan produk dalam audit ini.

| ID | Tingkat | Temuan | Tindak lanjut terbatas |
|---|---|---|---|
| UX01 | P2 | Laporan “7 hari” dihitung dari Senin | Putuskan label/rentang, jangan ubah rumus diam-diam |
| UX02 | P2 | Chart desktop receipts, mobile cohortPaid | Reproduksi data lintas periode dan selaraskan makna |
| UX03 | P2 aksesibilitas | Switch tema fokus tanpa outline/shadow | Tambah indikator melalui pekerjaan terpisah |
| UX04 | P3 | Lisensi masih menyebut Drive direncanakan | Perbarui konten, bukan bangun licensing |
| UX05 | P3 | Empty Pelanggan menyebut nama opsional, checkout wajib | Samakan penjelasan dengan aturan aktif |
| UX06 | P3 | Beranda Belum diambil tidak memilih tab Selesai | Tinjau shortcut kontekstual |
| UX07 | P3 | Menunggu masih di beberapa label/filter halaman lain | Bedakan data lama dan pilihan operasional; jangan migrasi histori |
| UX08 | Tinjau | Pengecualian target32/40px dan pseudo hit-area | Uji ketukan perangkat tanpa merombak layout |
| UX09 | Batas | Semua input panjang/font besar/disabled/error/loading belum dieksekusi | Kontrak source bukan PASS seluruh kombinasi |
| UX10 | P3 teknis | CSS berlapis/important/local override | Baseline screenshot/computed sebelum perubahan sistem |
| UX11 | P3 semantik | Sebagian pilihan memakai class tanpa aria-selected/pressed | Audit alat bantu/control per konteks |
| UX12 | Batas | Native OS/OAuth/scheduler/cetak tidak dijalankan di audit ini | Hasil native tetap terpisah |

UX02 adalah ketidakkonsistenan argumen source, belum klaim nominal pengguna salah. Tidak menyimpulkan bug data dari screenshot. Tidak ada P0/P1 baru yang ditemukan pada interaksi yang diuji; bukan pernyataan seluruh produk bebas P0/P1. Tidak ada jaminan seluruh dialog bebas overlap dari pengukuran root halaman saja.

Masih perlu uji terpisah: keyboard/Back native, font besar/rotasi/safe-area, screen reader, nama ekstrem, error I/O/OAuth/jaringan, printer/file/share OS, update/install, database/restore, jadwal alami/retensi beberapa hari, fault proses, ganti akun dan state loading/reconnect. Tidak menambah fitur voice/AI/licensing/stock/sinkronisasi/pembatalan pengerjaan terpisah.

## 26. Pemeliharaan dan pengujian

Urutan acuan: keputusan pemilik terbaru → source/bukti yang cocok snapshot → pedoman ini → dokumen historis. Action System, pengembalian warna, WORKFLOW, DECISIONS dan rancangan scheduler tetap riwayat penting; ketidaksesuaian tidak menjadi alasan rollback desain final.

Sebelum perubahan: catat commit/paket/platform/route/tema/data/ukuran, screenshot sebelum, pisahkan masalah layout/style/data/proses, pertahankan scope, periksa semua keadaan relevan, computed parent, regresi serta update bagian dokumen. Jangan mengubah CSS agar cocok assertion historis yang tidak berlaku.

Jalankan dengan frontend build terbaru dan fixture terisolasi:

```powershell
pnpm.cmd run typecheck
pnpm.cmd run lint
pnpm.cmd test
pnpm.cmd run build
node scripts/audit-uiux-current.mjs
node scripts/audit-uiux-interactions.mjs
node scripts/summarize-uiux-audit.mjs
```

Skrip memakai Edge/Playwright existing dan server statis sementara. Screenshot viewport, bukan seluruh halaman panjang. Pressed ditahan lalu dilepas di luar supaya tidak commit. Tambah layanan dibatalkan, payment0 ditolak lalu ditutup; Budi tidak dilunasi. Raw inventory menghitung JSX occurrences, bukan bukti setiap cabang runtime tampil. Pengukuran state menunggu perubahan tema selesai dan menyelesaikan animasi CSS yang terbatas pada sesi pengukuran, agar opacity transisi tidak keliru dianggap opacity akhir; source/CSS produk tidak diubah. Opsi `--styles-only` mengulang pengukuran state sambil mempertahankan hasil interaksi sebelumnya, bukan menjalankan ulang interaksinya.

Typecheck, lint, **501 Vitest/67file**, frontend build dijalankan ulang dan lulus saat audit. Rust tidak diulang karena tidak mengubah source native; bukti terakhir **91 lulus/1ignored** berlaku pada source native yang sama, bukan pengujian perangkat baru. Log: `src-tauri/target/qa019-independent/uiux-document-audit/final-source-checks.json`.

Lampiran berikut merangkum hasil halaman dan sampel aktual; JSON menyimpan rincian kontrol/state yang terlalu panjang untuk tabel utama. Seluruh berkas source pada inventaris diperiksa ulang hash-nya setelah audit untuk membuktikan tidak berubah. Tidak ada perubahan src/public/src-tauri pada diff pekerjaan ini.

## 27. Lampiran halaman, keadaan dan sumber

Lampiran dihasilkan dari JSON audit, bukan daftar PASS perangkat. Total 248 kombinasi, 0 exception/error tercatat, 0 root overflow. Screenshot pasangan ponsel399gelap dan desktop1440terang; screenshot dapat memperlihatkan ring fokus dari sampling keyboard dan notice tema, bukan perubahan desain.

### 27.1 Seluruh alamat yang diperiksa

| Halaman | Alamat awal | Kombinasi | Root overflow | Ponsel399gelap | Desktop1440terang |
|---|---|---:|---|---|---|
| dashboard | `/` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/dashboard-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/dashboard-1440-light.png) |
| calculator | `/kalkulator` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/calculator-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/calculator-1440-light.png) |
| invoice | `/buat-nota` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/invoice-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/invoice-1440-light.png) |
| transactions | `/transaksi` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/transactions-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/transactions-1440-light.png) |
| receivables | `/transaksi?tab=piutang` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/receivables-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/receivables-1440-light.png) |
| paid | `/transaksi?tab=paid` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/paid-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/paid-1440-light.png) |
| draft | `/transaksi?tab=draft` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/draft-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/draft-1440-light.png) |
| trash | `/transaksi?tab=trash` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/trash-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/trash-1440-light.png) |
| orders | `/pesanan` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/orders-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/orders-1440-light.png) |
| orders-all | `/pesanan?tab=Semua` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/orders-all-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/orders-all-1440-light.png) |
| orders-ready | `/pesanan?tab=Selesai` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/orders-ready-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/orders-ready-1440-light.png) |
| orders-collected | `/pesanan?tab=Diambil` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/orders-collected-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/orders-collected-1440-light.png) |
| orders-cancelled | `/pesanan?tab=Batal` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/orders-cancelled-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/orders-cancelled-1440-light.png) |
| reports | `/laporan` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/reports-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/reports-1440-light.png) |
| settings | `/pengaturan` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/settings-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/settings-1440-light.png) |
| settings-profile | `/pengaturan?bagian=profile` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/settings-profile-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/settings-profile-1440-light.png) |
| settings-services | `/pengaturan?bagian=services` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/settings-services-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/settings-services-1440-light.png) |
| settings-paper | `/pengaturan?bagian=paper` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/settings-paper-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/settings-paper-1440-light.png) |
| settings-customers | `/pengaturan?bagian=customers` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/settings-customers-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/settings-customers-1440-light.png) |
| settings-receipt | `/pengaturan?bagian=receipt` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/settings-receipt-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/settings-receipt-1440-light.png) |
| settings-printer | `/pengaturan?bagian=printer` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/settings-printer-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/settings-printer-1440-light.png) |
| settings-backup | `/pengaturan?bagian=backup` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/settings-backup-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/settings-backup-1440-light.png) |
| settings-license | `/pengaturan?bagian=license` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/settings-license-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/settings-license-1440-light.png) |
| settings-about | `/pengaturan?bagian=about` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/settings-about-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/settings-about-1440-light.png) |
| services-direct | `/layanan` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/services-direct-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/services-direct-1440-light.png) |
| template-direct | `/template` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/template-direct-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/template-direct-1440-light.png) |
| profile-direct | `/pengaturan/profil` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/profile-direct-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/profile-direct-1440-light.png) |
| backup-direct | `/backup` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/backup-direct-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/backup-direct-1440-light.png) |
| license-direct | `/lisensi` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/license-direct-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/license-direct-1440-light.png) |
| legacy-payments | `/pembayaran` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/legacy-payments-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/legacy-payments-1440-light.png) |
| missing | `/halaman-tidak-ada` | 8/8 | Tidak | [Screenshot](testing/uiux-current-2026-12-31/missing-399-dark.png) | [Screenshot](testing/uiux-current-2026-12-31/missing-1440-light.png) |

### 27.2 Semua skenario interaksi yang dijalankan

| ID | Cakupan | Hasil |
|---|---|---|
| I01-card-detail | 399/1440 × terang/gelap | 4/4 PASS_BROWSER |
| I02-menu-keyboard | 399/1440 × terang/gelap | 4/4 PASS_BROWSER |
| I03-payment-validation-cancel | 399/1440 × terang/gelap | 4/4 PASS_BROWSER |
| I04-customer-bills | 399/1440 × terang/gelap | 4/4 PASS_BROWSER |
| I05-combobox | 399/1440 × terang/gelap | 4/4 PASS_BROWSER |
| I06-services-create-discard | 399/1440 × terang/gelap | 4/4 PASS_BROWSER |
| I07-report-range | 399/1440 × terang/gelap | 4/4 PASS_BROWSER |
| I08-empty-search | 399/1440 × terang/gelap | 4/4 PASS_BROWSER |
| I09-transaction-tab-keyboard | 399/1440 × terang/gelap | 4/4 PASS_BROWSER |
| I10-checkout-focus-preview | 399/1440 × terang/gelap | 4/4 PASS_BROWSER |
| I11-smart-form | 399/1440 × terang/gelap | 4/4 PASS_BROWSER |
| I12-manual-order-status | 399/1440 × terang/gelap | 4/4 PASS_BROWSER |
| I13-payment-history-correction-cancel | 399/1440 × terang/gelap | 4/4 PASS_BROWSER |
| I14-profile-custom-validation | 399/1440 × terang/gelap | 4/4 PASS_BROWSER |

Screenshot dialog: [Detail](testing/uiux-current-2026-12-31/interaction-detail-399-dark.png), [menu Pesanan](testing/uiux-current-2026-12-31/interaction-orders-menu-399-dark.png), [pembayaran invalid](testing/uiux-current-2026-12-31/interaction-payment-invalid-399-dark.png), [tiga tagihan Budi](testing/uiux-current-2026-12-31/interaction-budi-bills-399-dark.png), [pilihan mobile](testing/uiux-current-2026-12-31/interaction-choice-399-dark.png), [rentang Laporan](testing/uiux-current-2026-12-31/interaction-report-range-399-dark.png).

### 27.3 Sampel computed style per keadaan

Hover/pressed pada tabel ini membandingkan komposit warna background dan filter; bukan pemeriksaan setiap piksel ikon/border. Fokus menampilkan outline/shadow elemen; search dapat mempunyai halo pada parent. “Tidak lengkap” berarti gradient/opacity/komposit tidak dihitung penuh. Bukan FAIL otomatis dan bukan PASS kontras. Angka tinggi adalah CSS px, bukan dp perangkat.

| Route / selector | Lebar/tema | Tinggi | Rasio normal | Hover vs normal | Pressed vs hover | Fokus outline / shadow |
|---|---|---:|---:|---|---|---|
| / / .navbar-theme-toggle | 399/terang | 48 | 15.53 | Sama pada sampel | Sama pada sampel | 3px none rgb(23, 36, 59); none |
| / / .nc-button | 399/terang | 48 | 5.25 | Berubah | Sama pada sampel | 3px solid rgb(250, 252, 255); none |
| /transaksi / .transaction-reference-tabs button[aria-selected=true] | 399/terang | 48 | 5.17 | Sama pada sampel | Sama pada sampel | 3px solid rgb(96, 165, 250); rgba(37, 99, 235, 0.19) 0px 2px 8px 0px |
| /transaksi / .payment-shortcut | 399/terang | 40 | 5.25 | Sama pada sampel | Sama pada sampel | 3px solid rgb(255, 255, 255); none |
| /transaksi / .payment-settled | 399/terang | 40 | 5.02 | — | — | Disabled/tidak diambil |
| /transaksi / .transaction-menu-trigger | 399/terang | 40 | 6.92 | Sama pada sampel | Sama pada sampel | 2px solid oklch(0.623 0.214 259.815); none |
| /pesanan / .orders-reference-tabs button[aria-pressed=true] | 399/terang | 48 | 5.02 | Sama pada sampel | Sama pada sampel | 3px solid rgb(96, 165, 250); rgba(180, 83, 9, 0.19) 0px 2px 8px 0px |
| /pesanan / input | 399/terang | 36 | 9.41 | Sama pada sampel | Sama pada sampel | 3px none rgb(52, 67, 90); none |
| /kalkulator / .choice-select-trigger | 399/terang | 48 | 10.02 | Sama pada sampel | Sama pada sampel | 3px none rgb(52, 67, 90); rgb(216, 231, 255) 0px 0px 0px 3px |
| /pengaturan?bagian=services / .service-filter-tabs button[aria-pressed=true] | 399/terang | 32 | 6.17 | Sama pada sampel | Sama pada sampel | 3px solid rgb(96, 165, 250); rgba(20, 34, 60, 0.08) 0px 1px 3px 0px |
| /transaksi?tab=piutang / .receivable-actions .nc-button | 399/terang | 48 | 7.1 | Berubah | Sama pada sampel | 3px solid rgb(255, 255, 255); none |
| / / .navbar-theme-toggle | 399/gelap | 48 | 12.23 | Sama pada sampel | Sama pada sampel | 3px none rgb(217, 226, 240); none |
| / / .nc-button | 399/gelap | 48 | 5.17 | Berubah | Sama pada sampel | 3px solid rgb(255, 255, 255); none |
| /transaksi / .transaction-reference-tabs button[aria-selected=true] | 399/gelap | 48 | 5.17 | Sama pada sampel | Sama pada sampel | 3px solid rgb(96, 165, 250); rgba(37, 99, 235, 0.19) 0px 2px 8px 0px |
| /transaksi / .payment-shortcut | 399/gelap | 40 | 5.17 | Sama pada sampel | Sama pada sampel | 3px solid rgb(255, 255, 255); none |
| /transaksi / .payment-settled | 399/gelap | 40 | 5.02 | — | — | Disabled/tidak diambil |
| /transaksi / .transaction-menu-trigger | 399/gelap | 40 | 8.87 | Sama pada sampel | Sama pada sampel | 2px solid oklch(0.623 0.214 259.815); none |
| /pesanan / .orders-reference-tabs button[aria-pressed=true] | 399/gelap | 48 | 5.02 | Sama pada sampel | Sama pada sampel | 3px solid rgb(96, 165, 250); rgba(180, 83, 9, 0.19) 0px 2px 8px 0px |
| /pesanan / input | 399/gelap | 36 | 13.25 | Sama pada sampel | Sama pada sampel | 3px none rgb(217, 226, 240); none |
| /kalkulator / .choice-select-trigger | 399/gelap | 48 | 13.25 | Sama pada sampel | Sama pada sampel | 3px none rgb(217, 226, 240); rgba(59, 130, 246, 0.18) 0px 0px 0px 3px |
| /pengaturan?bagian=services / .service-filter-tabs button[aria-pressed=true] | 399/gelap | 32 | 6.28 | Berubah | Sama pada sampel | 3px solid rgb(96, 165, 250); rgba(0, 0, 0, 0.267) 0px 1px 3px 0px |
| /transaksi?tab=piutang / .receivable-actions .nc-button | 399/gelap | 48 | 7.1 | Berubah | Sama pada sampel | 3px solid rgb(255, 255, 255); none |
| / / .navbar-theme-toggle | 1440/terang | 44 | 15.53 | Sama pada sampel | Sama pada sampel | 3px none rgb(23, 36, 59); none |
| / / .nc-button | 1440/terang | 44 | 5.25 | Berubah | Sama pada sampel | 3px solid rgb(255, 255, 255); none |
| /transaksi / .transaction-reference-tabs button[aria-selected=true] | 1440/terang | 42 | 5.17 | Sama pada sampel | Sama pada sampel | 3px solid rgb(96, 165, 250); rgba(37, 99, 235, 0.19) 0px 2px 8px 0px |
| /transaksi / .payment-shortcut | 1440/terang | 36 | 10.36 | Berubah | Sama pada sampel | 3px solid rgb(49, 65, 88); none |
| /transaksi / .transaction-menu-trigger | 1440/terang | 36 | 4.76 | Berubah | Sama pada sampel | 2px solid oklch(0.623 0.214 259.815); none |
| /pesanan / .orders-reference-tabs button[aria-pressed=true] | 1440/terang | 42 | 5.02 | Sama pada sampel | Sama pada sampel | 3px solid rgb(96, 165, 250); rgba(180, 83, 9, 0.19) 0px 2px 8px 0px |
| /pesanan / input | 1440/terang | 36 | 10.02 | Sama pada sampel | Sama pada sampel | 3px none rgb(52, 67, 90); none |
| /kalkulator / .choice-select-trigger | 1440/terang | 42 | 10.02 | Sama pada sampel | Sama pada sampel | 3px none rgb(52, 67, 90); rgb(216, 231, 255) 0px 0px 0px 3px |
| /pengaturan?bagian=services / .service-filter-tabs button[aria-pressed=true] | 1440/terang | 32 | 6.17 | Sama pada sampel | Sama pada sampel | 3px solid rgb(96, 165, 250); rgba(20, 34, 60, 0.08) 0px 1px 3px 0px |
| /transaksi?tab=piutang / .receivable-actions .nc-button | 1440/terang | 36 | 7.1 | Berubah | Sama pada sampel | 3px solid rgb(255, 255, 255); none |
| / / .navbar-theme-toggle | 1440/gelap | 44 | 12.23 | Sama pada sampel | Sama pada sampel | 3px none rgb(217, 226, 240); none |
| / / .nc-button | 1440/gelap | 44 | 5.17 | Berubah | Sama pada sampel | 3px solid rgb(250, 252, 255); none |
| /transaksi / .transaction-reference-tabs button[aria-selected=true] | 1440/gelap | 42 | 5.17 | Sama pada sampel | Sama pada sampel | 3px solid rgb(96, 165, 250); rgba(37, 99, 235, 0.19) 0px 2px 8px 0px |
| /transaksi / .payment-shortcut | 1440/gelap | 36 | 12.23 | Berubah | Sama pada sampel | 3px solid rgb(230, 236, 246); none |
| /transaksi / .transaction-menu-trigger | 1440/gelap | 36 | 8.23 | Berubah | Sama pada sampel | 2px solid oklch(0.623 0.214 259.815); none |
| /pesanan / .orders-reference-tabs button[aria-pressed=true] | 1440/gelap | 42 | 5.02 | Sama pada sampel | Sama pada sampel | 3px solid rgb(96, 165, 250); rgba(180, 83, 9, 0.19) 0px 2px 8px 0px |
| /pesanan / input | 1440/gelap | 36 | 13.25 | Sama pada sampel | Sama pada sampel | 3px none rgb(217, 226, 240); none |
| /kalkulator / .choice-select-trigger | 1440/gelap | 42 | 13.25 | Sama pada sampel | Sama pada sampel | 3px none rgb(217, 226, 240); rgba(59, 130, 246, 0.18) 0px 0px 0px 3px |
| /pengaturan?bagian=services / .service-filter-tabs button[aria-pressed=true] | 1440/gelap | 32 | 6.28 | Berubah | Sama pada sampel | 3px solid rgb(96, 165, 250); rgba(0, 0, 0, 0.267) 0px 1px 3px 0px |
| /transaksi?tab=piutang / .receivable-actions .nc-button | 1440/gelap | 36 | 7.1 | Berubah | Sama pada sampel | 3px solid rgb(255, 255, 255); none |

### 27.4 Inventaris pemakaian kontrol pada source

Hitungan adalah kemunculan JSX, termasuk kondisi, komponen reusable dan export tidak aktif. Bukan jumlah tombol unik yang tampil sekaligus, dan bukan bukti semua branch sudah dieksekusi. CSS bersama/state hasil computed tetap harus dibaca bersama source komponen. Inventaris lengkap281file dan hash ada di source-inventory.json.

| Source | Pemakaian kontrol JSX | Penanda keadaan eksplisit di file |
|---|---|---|
| [src/components/layout/AppShell.tsx](../src/components/layout/AppShell.tsx) | button:3, NavLink:6 | Tidak eksplisit pada file ini |
| [src/components/layout/ThemeToggle.tsx](../src/components/layout/ThemeToggle.tsx) | button:1 | aria-checked, aria-busy |
| [src/components/ui/action-menu.tsx](../src/components/ui/action-menu.tsx) | button:2 | aria-expanded |
| [src/components/ui/app-select.tsx](../src/components/ui/app-select.tsx) | select:1, ChoiceSelect:1 | aria-invalid |
| [src/components/ui/AppDialogHost.tsx](../src/components/ui/AppDialogHost.tsx) | DialogBackdrop:1, input:1, Button:2 | Tidak eksplisit pada file ini |
| [src/components/ui/choice-select.tsx](../src/components/ui/choice-select.tsx) | button:3, DialogBackdrop:1 | :disabled, aria-invalid, aria-selected, aria-expanded |
| [src/components/ui/ConfirmReset.tsx](../src/components/ui/ConfirmReset.tsx) | Button:3, DialogBackdrop:1 | Tidak eksplisit pada file ini |
| [src/components/ui/disclosure.tsx](../src/components/ui/disclosure.tsx) | summary:1 | Tidak eksplisit pada file ini |
| [src/components/ui/FeedbackHost.tsx](../src/components/ui/FeedbackHost.tsx) | button:1 | Tidak eksplisit pada file ini |
| [src/components/ui/FilterCarousel.tsx](../src/components/ui/FilterCarousel.tsx) | button:2 | aria-selected, aria-pressed |
| [src/components/ui/info-hint.tsx](../src/components/ui/info-hint.tsx) | button:1 | Tidak eksplisit pada file ini |
| [src/components/ui/number-input.tsx](../src/components/ui/number-input.tsx) | input:1 | Tidak eksplisit pada file ini |
| [src/components/ui/pagination.tsx](../src/components/ui/pagination.tsx) | button:3 | Tidak eksplisit pada file ini |
| [src/components/ui/service-carousel.tsx](../src/components/ui/service-carousel.tsx) | button:2 | prefers-reduced-motion |
| [src/components/ui/SidednessChoice.tsx](../src/components/ui/SidednessChoice.tsx) | input:2 | Tidak eksplisit pada file ini |
| [src/features/calculator/CalculatorPage.tsx](../src/features/calculator/CalculatorPage.tsx) | button:5, AppSelect:2, NumberInput:4, Disclosure:1 | Tidak eksplisit pada file ini |
| [src/features/dashboard/Dashboard.tsx](../src/features/dashboard/Dashboard.tsx) | Button:1, Link:5, AppSelect:1, button:3 | Tidak eksplisit pada file ini |
| [src/features/invoice/CancelTransactionDialog.tsx](../src/features/invoice/CancelTransactionDialog.tsx) | ModalBackdrop:1, textarea:1, Button:2 | Tidak eksplisit pada file ini |
| [src/features/invoice/InvoiceActionMenu.tsx](../src/features/invoice/InvoiceActionMenu.tsx) | ActionMenu:1 | Tidak eksplisit pada file ini |
| [src/features/invoice/InvoiceBuilder.tsx](../src/features/invoice/InvoiceBuilder.tsx) | Button:29, Link:4, button:14, input:10, NumberInput:14, AppSelect:5, summary:2, ModalBackdrop:3, textarea:1 | aria-pressed, aria-expanded, aria-invalid |
| [src/features/invoice/InvoiceDetailDialog.tsx](../src/features/invoice/InvoiceDetailDialog.tsx) | ModalBackdrop:1, Button:1, Disclosure:2 | Tidak eksplisit pada file ini |
| [src/features/invoice/InvoiceItemService.tsx](../src/features/invoice/InvoiceItemService.tsx) | AppSelect:1, button:2 | aria-expanded |
| [src/features/invoice/InvoiceList.tsx](../src/features/invoice/InvoiceList.tsx) | Button:3, Link:1, Disclosure:1, input:3, AppSelect:3, button:1 | Tidak eksplisit pada file ini |
| [src/features/invoice/InvoicePrintDialog.tsx](../src/features/invoice/InvoicePrintDialog.tsx) | ModalBackdrop:1, Button:2 | Tidak eksplisit pada file ini |
| [src/features/invoice/ReceiptInternalPricing.tsx](../src/features/invoice/ReceiptInternalPricing.tsx) | Disclosure:1 | Tidak eksplisit pada file ini |
| [src/features/invoice/TransactionLifecycleButton.tsx](../src/features/invoice/TransactionLifecycleButton.tsx) | button:1, ModalBackdrop:1, input:2, Button:3 | Tidak eksplisit pada file ini |
| [src/features/invoice/TransactionWorkspace.tsx](../src/features/invoice/TransactionWorkspace.tsx) | button:1 | aria-selected |
| [src/features/navigation/ModulePlaceholder.tsx](../src/features/navigation/ModulePlaceholder.tsx) | Button:1, Link:1 | Tidak eksplisit pada file ini |
| [src/features/orders/OrdersPage.tsx](../src/features/orders/OrdersPage.tsx) | button:2, input:1, Button:1, ActionMenu:1 | aria-pressed, aria-busy |
| [src/features/orders/OrderStatusDialog.tsx](../src/features/orders/OrderStatusDialog.tsx) | ModalBackdrop:1, AppSelect:1, Button:2 | Tidak eksplisit pada file ini |
| [src/features/payments/PaymentDialog.tsx](../src/features/payments/PaymentDialog.tsx) | ModalBackdrop:1, Button:3, input:3, NumberInput:1, AppSelect:1 | aria-busy |
| [src/features/payments/PaymentGroupDialog.tsx](../src/features/payments/PaymentGroupDialog.tsx) | ModalBackdrop:1, button:2, Button:5 | Tidak eksplisit pada file ini |
| [src/features/payments/PaymentShortcut.tsx](../src/features/payments/PaymentShortcut.tsx) | Button:5 | Tidak eksplisit pada file ini |
| [src/features/payments/PaymentsPage.tsx](../src/features/payments/PaymentsPage.tsx) | input:1, Button:4, ActionMenu:1, ModalBackdrop:1, AppSelect:1, textarea:1 | Tidak eksplisit pada file ini |
| [src/features/reports/ReportsPage.tsx](../src/features/reports/ReportsPage.tsx) | Button:1, button:2, input:2 | aria-selected, aria-pressed |
| [src/features/services/CatalogPriceGate.tsx](../src/features/services/CatalogPriceGate.tsx) | Button:1, Link:1 | Tidak eksplisit pada file ini |
| [src/features/services/ServicesPage.tsx](../src/features/services/ServicesPage.tsx) | Button:5, input:8, button:8, ChoiceSelect:4, NumberInput:7 | :disabled, aria-pressed, aria-checked, aria-invalid, aria-busy |
| [src/features/services/WholesaleRangeControl.tsx](../src/features/services/WholesaleRangeControl.tsx) | button:1, DialogBackdrop:1, NumberInput:2, input:1, Button:2 | Tidak eksplisit pada file ini |
| [src/features/settings/BackupPage.tsx](../src/features/settings/BackupPage.tsx) | Button:4, AppSelect:2 | Tidak eksplisit pada file ini |
| [src/features/settings/DriveBackupFileList.tsx](../src/features/settings/DriveBackupFileList.tsx) | Button:1, button:2 | Tidak eksplisit pada file ini |
| [src/features/settings/DriveSchedulePanel.tsx](../src/features/settings/DriveSchedulePanel.tsx) | input:3, AppSelect:2, Button:2 | Tidak eksplisit pada file ini |
| [src/features/settings/GoogleDriveBackupPanel.tsx](../src/features/settings/GoogleDriveBackupPanel.tsx) | Button:5 | Tidak eksplisit pada file ini |
| [src/features/settings/LicensePage.tsx](../src/features/settings/LicensePage.tsx) | input:1, Button:1 | Tidak eksplisit pada file ini |
| [src/features/settings/LocalBackupHistory.tsx](../src/features/settings/LocalBackupHistory.tsx) | button:3, Button:1 | aria-pressed |
| [src/features/settings/NativeDriveBackupPanel.tsx](../src/features/settings/NativeDriveBackupPanel.tsx) | Button:9 | Tidak eksplisit pada file ini |
| [src/features/settings/PersistentPreferences.tsx](../src/features/settings/PersistentPreferences.tsx) | button:3, input:7, textarea:3, AppSelect:5, Button:5, NumberInput:3, summary:1 | aria-invalid |
| [src/features/settings/PrototypePages.tsx](../src/features/settings/PrototypePages.tsx) | Button:4, input:7, AppSelect:4, textarea:2 | Tidak eksplisit pada file ini |
| [src/features/settings/RestoreMergePreview.tsx](../src/features/settings/RestoreMergePreview.tsx) | Button:1 | Tidak eksplisit pada file ini |
| [src/features/settings/SettingsHub.tsx](../src/features/settings/SettingsHub.tsx) | input:1, AppSelect:1, Button:4, button:3 | Tidak eksplisit pada file ini |
| [src/features/smart-input/components/DynamicForm.tsx](../src/features/smart-input/components/DynamicForm.tsx) | NumberInput:1, input:5, button:2, ChoiceSelect:2, summary:1, Button:2 | Tidak eksplisit pada file ini |
| [src/features/smart-input/components/PricingSetupNotice.tsx](../src/features/smart-input/components/PricingSetupNotice.tsx) | Link:1 | Tidak eksplisit pada file ini |
| [src/features/smart-input/components/SmartFormRecord.tsx](../src/features/smart-input/components/SmartFormRecord.tsx) | button:1 | Tidak eksplisit pada file ini |
| [src/features/smart-input/components/SmartInputPanel.tsx](../src/features/smart-input/components/SmartInputPanel.tsx) | button:5, Button:6, AppSelect:1, textarea:1 | Tidak eksplisit pada file ini |
| [src/features/smart-input/components/VoiceInput.tsx](../src/features/smart-input/components/VoiceInput.tsx) | summary:1, Button:3 | Tidak eksplisit pada file ini |

## 28. Penambahan Custom Item dan ATK — 1 Januari 2027

Tambahan ini menjelaskan fitur Tahap B setelah audit31Desember; tidak mengganti hasil audit baseline, palet atau layout yang sudah final. Lihat [laporan dan bukti](TAHAP_B_CUSTOM_ITEM_DAN_ATK_QA_0_1_9.md).

Akses baru hanya tombol Custom / ATK pada heading Item nota, termasuk rekap Smart Input. Header/sidebar/bottom navigation, komposer layanan, kartu dan checkout existing tetap. Dialog menggunakan ModalBackdrop, preview-paper, Button, AppSelect dan NumberInput existing; tidak menambah CSS/token/palet atau halaman baru.

| Kontrol / keadaan | Perilaku |
|---|---|
| Normal / hover / pressed / focus-visible | Mengikuti komponen dan tema existing; tidak membuat override global |
| Jenis dan satuan | Pilihan Barang/Jasa serta8satuan melalui AppSelect; nilai terpilih disimpan pada input form, bukan menebak dari nama |
| Nama | Fokus awal pada nama; wajib, maksimum160karakter |
| Jumlah / harga | Bilangan bulat tervalidasi domain; harga kosong berbeda dari0; subtotal memakai engine satuan existing |
| Simpan ke daftar layanan | Default tidak dicentang. Dicentang lalu Tambah ke nota berarti simpan master secara eksplisit; tanpa centang hanya inline snapshot pada nota |
| Loading / disabled | Lock submit, fieldset disabled dan aria-busy; tutup/Back/area luar ditahan selama proses berjalan |
| Invalid / error | Pesan form-error role alert; tidak menambah item atau master melalui input invalid |
| Gagal simpan master | Item belum ditambahkan, form tetap terbuka; retry melalui tombol yang sama |
| Batal / Escape / area luar | Tutup tanpa menulis sebelum submit; pola layer/focus trap existing dipakai ulang |
| Harga0 | Konfirmasi layanan gratis existing diperlukan, bukan asumsi gratis karena harga kosong |
| Edit item baru | Nama/jumlah/harga dapat diperbaiki; tidak memaksakan kertas/sisi cetak pada Barang/Jasa; snapshot tidak mengubah master |
| Smart Input | Master baru bisa dipakai lewat chat; koreksi inline existing tidak meminta simpan master lagi; hanya satu draft/engine/workflow pembayaran |

Normal-state computedstyle/dimensi komponen utama dibandingkan8baseline, dialog dan rekap diuji pada320/399/768/1440×2tema. Formerror, freeconfirmation, gagal/retry, double-submit dan dismissal diuji browser. Ini bukan audit lengkap semua state kontras atau bukti keyboard/Back/IME native. Item baru terpasang dan backup/restore native masih NOT VERIFIED; desain baseline lain tetap dilindungi.

## 29. Katalog Barang ATK/Jasa tersimpan — 1 Januari 2027

Tambahan lokal Tahap B: kelompok Layanan dan Barang ATK/Jasa pada editor pengaturan memakai service-filter-tabs existing (aria-pressed aktif, disabled saat menyimpan). Kartu, pemilihan, hover, fokus keyboard, radius, warna dan carousel existing digunakan kembali. Tambah mengikuti kelompok dan memfokuskan nama. Barang/Jasa memakai ChoiceSelect existing; label harga satuan tanpa ukuran kertas. Simpan/Batal dan konfirmasi pembuangan draft tetap existing. Buat Nota menampilkan dua kelompok kartu ServiceCarousel; penekanan kartu menambahkan item dengan harga tersimpan. Pencarian tetap satu, tidak mengubah sidebar/header/bottom navigation/CSS. Tidak ada status visual global baru. Bukti dan batas perbandingan screenshot ada pada KATALOG_BARANG_JASA_QA_0_1_9.md.

## 30. Percobaan daftar layanan dua container
Atas instruksi pemilik, kelompok katalog tampil berdampingan desktop dan bertumpuk HP, memakai daftar vertikal; editor bersama di bawah. Warna token existing, state selected aria-pressed, hover, focus-visible existing dan disabled saat saving. Checkpoint tersedia; lihat LAYOUT_DAFTAR_LAYANAN_DUA_CONTAINER.md. Menggantikan tampilan slider/kelompok pada bagian 29 untuk menu pengaturan saja.

Tambahan bagian 30: editor informasi/tarif/grosir/simulasi ditampilkan sesuai pilihan baris, bukan langsung saat halaman dibuka. Tambah dan shortcut editor tetap membukanya. Tidak mengganti desain panel.

Klarifikasi bagian 30: editor menggunakan accordion tepat di bawah baris yang dipilih dalam container terkait; tekan ulang baris yang sama menutup panel. Bukan panel di bawah seluruh daftar. aria-expanded mengikuti keadaan aktual.

## 31. Tab kategori Pengaturan desktop
Mulai 901px kategori disajikan satu deret horizontal dengan ikon dan label; kategori aktif memiliki indikator garis bawah dan aria-current page. Navigasi dapat digeser jika ruang kurang. Deskripsi kategori tetap di header isi. Pada lebar maksimal900px seluruh aturan navigasi existing dipertahankan, termasuk kartu kategori dan tombol kembali. Isi form dan guard perubahan belum disimpan tidak berubah. CSS lokal settings-desktop-tabs.css, bukti settings-tabs-2027-01-01. Tab adalah navigasi kategori berbasis tombol existing, tanpa mengganti semantik menjadi ARIA tablist.

## 32. Tinggi kolom global32px — seluruh perangkat
Atas persetujuan eksplisit pemilik, seluruh input isian, dropdown dan textarea memakai tinggi32px pada desktop/tablet/ponsel, termasuk modal portal. Padding vertikal4px; warna/radius/state existing tetap. Checkbox/radio/switch/file/range/color dan tombol bukan kolom tidak diperkecil. Aturan terpusat styles/form-height.css pada layer nc-actions untuk mengatasi minimum48 mobile existing. Ini menggantikan tinggi42/48 historis untuk kolom isian yang dicakup. Area isian multiline kini mulai32px sesuai permintaan. Bukti computedstyle lintas11route di form-height-2027-01-01; bukan bukti seluruh state atau perangkatnative.

Tambahan bagian32: kolom ukuran kertas terkunci (.service-paper-value) serta area label pilihan radio ikut tinggi32px pada seluruh breakpoint. Lingkaran indikator radio tidak diperbesar menjadi32px; state dan proses pilihan tetap existing. Berlaku juga label radio pada pembayaran dan pilihan kertas.

Tambahan bagian32: tombol Tambah(+), Kirim dan kolom pesan Smart Input disejajarkan setinggi32px; ikon16px. Tombolplus32x32; Kirim32px tinggi, lebar mengikuti label desktop dan32px saat ikon saja di ponsel. Aturan hanya smart-message-form, tanpa perubahan tombol halaman lain.

Tambahan bagian32: pembungkus pencarian manager-search ikut32px, bukan hanya input di dalamnya. Input dalam mengisi ruang pembungkus tanpa menambah tinggi border. Ini menyelaraskan pencarian dengan dropdown/tanggal pada filter nota dan pencarian Pesanan.

## 33. Editor harga ringkas (permintaan pemilik)
Harga berada di atas, informasi dan simulasi dilipat. Disclosure informasi otomatis terbuka pada Tambah. Nonaktif grosir hanya judul/sakelar. Judul identitas berulang dihapus, sakelar Aktif satu di baris. Simpan/Batal tepat di bawah editor dengan fallback ketika draft tidak punya editor terlihat. Warna dan32px tetap. Laporan/checkpoint: EDITOR_HARGA_RINGKAS_DAN_CHECKPOINT.md. Menggantikan susunan editor sebelumnya tanpa mengubah dua container/accordion baris.

## 34. Semua pengubahan layanan melalui modal Edit
Menggantikan accordion bagian33 atas persetujuan pemilik. Tambah/Edit membuka satu modal existingpattern, informasi/harga/grosir/Aktif/Favorit satu tempat, simulasi dilipat. Daftar readonly menampilkan ringkasan harga dan status beserta Edit/Hapus. Simpan perlayanan, tidak ada Simpan global; Hapus berkonfirmasi operasi tersendiri. Close/Batal/outside/Escape meminta buangdraft bila berubah. Kode default mengikuti mekanismeexisting.32px dan tema dipertahankan. Checkpoint/bukti/panduan: MODAL_EDIT_LAYANAN_DAN_HARGA.md.

Tambahan bagian34: modal rentang memakai overlay90/content91 di atas editorlayanan80. Focus/klik masuk ke child; Gunakan rentang menerapkan ke draft parent. Escape menutup child saja; parent dan draft tetap. Style/angka/validasi rentang tidak berubah.

Tambahan bagian34: navigasi kelompok Layanan|BarangATK/Jasa menggantikan Semua/Aktif/Nonaktif; pencarian berlaku pada kelompok terpilih. Modal dipusatkan secara flex di viewport, header6px vertikal tetap; body bergulir terpisah, footer tetap. Validasi center/header diuji8kombinasi. Warna dan tinggiisian32 tetap.

Tambahan bagian34: Simulasi tarif grosir selalu tersedia meski sakelar grosir nonaktif. Saat nonaktif memakai harga dasar tanpa template tier, saat aktif memakai tier existing. Disclosure awal tertutup, isi dapat digulir melalui bodymodal; header tetap. Ini menggantikan aturan historis simulasi hanya saataktif.

## 35. Tombol kembali sebagai ikon kanan header
Kembali menjadi ikon panah dalam permukaan neutral existing, di kanan header konteksnya. Teks disediakan lewat aria-label/title. Berlaku Pengaturan, kembali kalkulator, EditNota, checkout, modehitungrinci, dialog pembatalan dan fallback. Callback/disabled tetap. Daftar nota pada pembuatanbaru bukan tombolKembali dan tetaplabel. Tombol gesercarousel/pagination tidak berubah. CSS back-navigation.css; bukti8kombinasi di back-navigation-2027-01-01.

Koreksi bagian35 berdasarkan screenshot pemilik: khusus Pengaturan, tombolKembali berada di kanan judulutama Pengaturan pada page-heading, bukan pada headerkartu Profilusaha/kategori. Label aksesibel dan callbacktetap; ikon saja. Headerkartu kembali ke susunan identitas/deskripsi tanpa tombol.

## 36. Tombol kembali pada seluruh menu
PageBackButton bersama ditempatkan di kanan judulutama pada Beranda/Kalkulator/BuatNota/Transaksi/Piutang/Pesanan/Laporan serta halamanpengaturan mandiri. Pengaturan kategori tetap callbackkhusus yang telah disetujui. Riwayat internal tersedia memakai navigate(-1); tautanlangsung fallbackBeranda atauPengaturan; Beranda tanpa riwayat tomboldisabled. Tidak menambah tombolduplikat pada embeddedsubpage atau EditNota yang sudah punyaKembali. Aksiheaderexisting tetap tersedia; ponsel menaruh aksitambahan di barisberikut agar ikonKembali tetap sejajarjudul. Labelaksesibel/title dipertahankan. Cadanganstandalone mendapatheaderUI tanpa mengubah backupengine.

Penyempurnaan ukuran bagian36: badan tombolKembali36x36px, ikon16px, padding7px. Pada ponsel/pointercoarse area klik transparan48x48 dipertahankan melalui pseudo-element, tanpa memperbesar permukaan yang terlihat. Warna/posisi/labelaksesibel/callbacktetap.

## 37. Detail layanan baca-saja
Modal detail540px maksimal, mengikuti layarponsel; info2kolom, tarif2kolom, daftarukuran vertikal. Tiergrosir menampilkan Jumlah/Satu sisi/Dua sisi secara terpisah. Header dan aksiTutup/Edit tetap, body saja scroll. Warna/status dan fungsi existing dipertahankan. Perapian detail tidak mengubah editor, daftar atau nilai tersimpan. Bukti/panduan: PERBAIKAN_DETAIL_LAYANAN.md.

## 38. ATK bawaan tanpa harga
8 template nonaktif langsung muncul di kelompok ATK pada katalog baru maupun lama, tanpa tombol penambahan manual. Barang/harga existing tidak ditimpa; penghapusan pengguna tidak dibatalkan saat reload. Harga Belum diisi ditampilkan sebagai input kosong, bukan Rp0 yang disahkan; Edit/isi harga/aktifkan/Simpan untuk menjual. Unit/kode prefilled, detail readonly dan alur edit existing dipertahankan. Tanpa stok. Laporan ATK_BAWAAN_TANPA_HARGA.md.

## 39. Ikon kontrol panah/silang36px
Kontrolikonbuka/tutupitem, hapusitemX, panahcarousel/filter dan penutupX memakai36x36/ikon16, area sentuhmobile48. Titiktiga, paymentshortcut, aksiberlabel/dropdown/disclosure favoritpin tidak diubah. Panahpaginationponsel ikononly juga36; labeldesktop tetap. Warna/state existing tetap. Gapitem12 untukhitarea tidakoverlap. Cakupan/bukti: UKURAN_TOMBOL_PANAH_DAN_SILANG.md.
# Pembaruan kontrol Aktivasi layanan — 1 Januari 2027

Sakelar Aktif ada di kartu Layanan & harga, bersama Edit dan Hapus, menggunakan style switch existing. Klik tidak membuka Detail. Selama penyimpanan kontrol dinonaktifkan; hasil sukses/gagal memakai feedback existing. Harga kosong menolak aktivasi dengan pesan untuk Edit harga terlebih dahulu. Modal Edit tidak lagi memuat Aktif. Tidak ada perubahan default komponen/CSS global. [Laporan pengujian](AKTIVASI_LANGSUNG_KARTU_LAYANAN.md).

Kontrol Rentang pada tabel grosir mengikuti tinggi form 32 px seperti Tarif, termasuk saat menampilkan keterangan Tanpa batas. Warna, radius dan dialog pengubahan rentang dipertahankan.

Keputusan terbaru menggantikan kontrol Aktif layanan di atas: tidak ada sakelar atau badge Aktif/Nonaktif pada kartu/detail layanan. Harga tersimpan langsung tersedia untuk pemakaian; kartu mempertahankan Edit/Hapus 36 px dan desain existing. Hapus tetap meminta konfirmasi serta tunduk pada guard layanan terpakai. Harga belum diisi tetap dilindungi. Kontrol status pelanggan/ukuran kertas dan sakelar harga grosir tidak termasuk perubahan ini. [Rincian](LAYANAN_TANPA_AKTIVASI_MANUAL.md).

Input manual nota: Cari layanan tetap di atas dua dropdown Layanan Fotokopi dan ATK/Jasa. Pemilihan menambah satu item; placeholder kembali agar bisa menambah layanan sama. Nama item + panah/X di header item; Kertas/Lembar lalu Sisi 1/2/Halaman dua kolom; ATK hanya jumlah satuan. Nama/radio memakai accessible label lengkap, ikon 36 px, input 32 px, style/token existing. Editor manual terbuka awal, masing-masing bisa dilipat; Ubah Harga, Diskon item dan Rincian tetap. Mengisi halaman mengubah jumlah menjadi Rangkap sesuai mekanisme hitung existing. Smart Input dan default SidednessChoice tetap. [Panduan dan bukti](LAYOUT_INPUT_MANUAL_NOTA.md).

Warna tombol kembali bersama diperbarui menjadi biru sekunder: permukaan accent-hover, ikon accent-ink, border accent-border; hover accent-border, pressed action/on-action. Kedua tema mengikuti token existing. Ukuran 36 px, ikon 16 px, area sentuh dan navigasi tetap. Hanya kontrol kembali yang memakai header-back-icon termasuk perubahan ini.

Header Daftar Transaksi tidak lagi menampilkan tombol Buat Nota di samping tombol kembali, sesuai permintaan pemilik. Akses Buat Nota di navigasi utama tetap; tombol kembali, judul/deskripsi dan tindakan transaksi tidak berubah.

Ringkasan item manual memakai tipografi summary existing sebelum dropdown: nama layanan dan detail melalui invoice-item-copy, total melalui invoice-item-price (16 px/700). Detail menyebut tarif aktual 1 sisi/2 sisi, atau harga per satuan ATK; terlihat saat item dilipat maupun terbuka. Grid header menempatkan panah/X tepat pada pusat baris input nama; label dirapatkan dengan row-gap2 px, tanpa mengubah kontrol global.

Beranda menjadi pengecualian tombol kembali: header Dashboard hanya menampilkan judul/deskripsi dan satu tombol Buat Nota di sebelah kanan, rata tengah vertikal. Tidak ada tombol kembali di Beranda. Kontrol kembali halaman lainnya tetap memakai komponen dan warna existing.

Form Jumlah ATK/Jasa pada input manual mengikuti garis kiri dan lebar input Nama item, dengan jarak label4 px dan tanpa margin tambahan. Ubah Harga serta pembuka Diskon mengikuti garis kiri form. Ringkasan informasi tetap masuk12 px mengikuti awal teks input; harga total kanan tetap.

Modal/dropdown Tambah layanan fotokopi dan Tambah ATK atau jasa memuat petunjuk bahwa penambahan layanan dan pengaturan harga dilakukan di Pengaturan → Layanan & harga. Petunjuk ditampilkan melalui deskripsi opsional; pilihan lain tidak berubah. Tidak ada penambahan tombol navigasi atau perubahan harga ketika modal dibuka/ditutup.
