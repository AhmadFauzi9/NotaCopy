# NOTACOPY — MASTER DEVELOPMENT ROADMAP & SMART AI OFFLINE

Revisi prompt: 31 Desember 2026. Perlindungan desain existing diperketat; penambahan UI fitur baru diizinkan secara terarah.

Pembaruan keputusan pemilik produk: 1 Januari 2027. AI Offline dan VN wajib untuk rilis komersial pertama dan masuk fitur Pro; Basic Rp69.000, Pro Rp99.000 sekali bayar; batas 3 perangkat per lisensi. Pemilik dapat mengatur pembagian fitur paket. Perbaikan bug dan keamanan gratis untuk versi yang masih didukung; peningkatan besar ditentukan kemudian. Tidak ada janji update terus-menerus atau dukungan selamanya; kelanjutan pengembangan dievaluasi sesuai perkembangan penjualan.

Tanggal baseline: 31 Desember 2026.

Pemilik produk: Fauzi.

Repository:

`E:/xampp/htdocs/NotaCopy`

Platform:

- Windows desktop x64.
- Android ARM64.

## 0. STATUS DOKUMEN, PERSETUJUAN DAN PERLINDUNGAN UI/UX

**STATUS: DIAKTIFKAN PEMILIK PRODUK 1 JANUARI 2027. TAHAP PERTAMA HANYA KONSOLIDASI DOKUMENTASI/LAPORAN BAGIAN66/69; IMPLEMENTASI MILESTONE BERIKUTNYA MENUNGGU ARAHAN.**

Catatan pelaksanaan terbaru: konsolidasi selesai; pemilik kemudian mengaktifkan perbaikan terarah Smart Chat atas temuan audit angka salah/pesan ambigu. Ini subset TahapC, bukan instruksi menjalankan seluruh enhancement atau tahap lain. Setiap selesai pengembangan/perbaikan wajib tampilkan roadmap berikutnya sesuai prompt.

Kelanjutan: pemilik mengonfirmasi nomor2 yangB, yaitu Custom Item/ATK, untuk dikerjakan lebih dahulu tanpa mengubah desain utama. TahapB source/web telah dikerjakan sesuai [laporan](TAHAP_B_CUSTOM_ITEM_DAN_ATK_QA_0_1_9.md). Ini bukan persetujuan paket native, penjualan, migrasiSQL, stock, AI/VN atau milestone berikutnya.

Permintaan saat penyusunan dokumen ini hanya memperbaiki prompt dan melaporkan keputusan yang belum dikonfirmasi. Membaca, menyimpan atau menerima berkas ini bukan instruksi menjalankan roadmap, konsolidasi repository, build, unduhan model atau implementasi fitur.

Prompt baru boleh dijalankan setelah pemilik produk memberi instruksi pelaksanaan secara eksplisit. Ketika diaktifkan, tahap pertama hanya konsolidasi dokumentasi dan laporan sesuai Bagian 66/69; setelah itu berhenti menunggu arahan milestone berikutnya.

### 0.1 Persetujuan yang sudah diberikan

- Desain, tampilan dan layout aplikasi saat ini dipertahankan sebagai baseline.
- Arah penambahan fitur seperti Custom Item & ATK diperbolehkan; ini bukan lagi larangan permanen atas fitur tersebut.
- Penambahan elemen/desain untuk fitur baru diperbolehkan, termasuk ikon mikrofon VN, indikator/status rekaman, koreksi transkripsi, kontrol item custom dan pengelolaan model ketika milestone terkait diaktifkan.
- Penyesuaian desain secara lokal diperbolehkan sejauh benar-benar diperlukan untuk mengakomodasi fitur baru yang disetujui. Gunakan komponen, pola dan tema existing.
- Jangan meminta persetujuan ulang hanya untuk menambah elemen yang jelas tercakup di atas. Persetujuan scope bukan instruksi mulai implementasi sekarang.

### 0.2 Baseline visual dan prioritas keputusan

Gunakan source aplikasi aktual dan docs/UI_UX.md sebagai baseline visual/perilaku. Saat revisi prompt ini, commit repository adalah 0be81fda5b72f16ce264638c2ef501e4ec172b68. Commit ini menjadi referensi awal, bukan alasan menimpa perubahan pengguna yang lebih baru.

Checkpoint GitHub membantu membandingkan dan memulihkan perubahan terpilih. Keberadaan backup GitHub TIDAK memberi izin untuk mengubah desain sembarangan, melakukan reset/checkout massal, atau membatalkan pekerjaan pengguna.

Keputusan pemilik produk terbaru mengalahkan prototipe, screenshot historis, aturan V2/V3 lama atau preferensi pribadi pengembang. Jangan mengaktifkan kembali palet warna atau susunan tombol yang sudah dibatalkan.

### 0.3 Larangan tegas pada desain existing

**DILARANG mengganti warna yang sudah ada pada desain sekarang.** Ini meliputi halaman, kartu, container, panel nominal, input, tombol, tab, menu, modal, teks, ikon, border dan status, pada mode terang maupun gelap.

**DILARANG mengubah layout yang sudah rapi dan telah disetujui.** Jangan memindahkan informasi, menata ulang kartu/tabel, menambah baris tombol lama, mengubah proporsi atau menggeser kontrol hanya karena sedang memperbaiki sistem atau menambah fitur.

Pertahankan font, tipografi, ukuran teks/ikon, radius, border, padding, margin, spacing, tinggi/lebar kontrol, header, sidebar, bottom navigation dan struktur responsif existing di luar area penambahan yang memang diperlukan.

Pertahankan keadaan normal, hover, pressed, selected/aktif, focus/focus-visible, loading, disabled, validasi, dialog dan navigasi existing. Jangan mengubahnya secara global untuk mengejar keseragaman atau memenuhi assertion visual historis.

Jangan menambah outline/border baru pada kontrol existing yang desainnya tidak memakai outline. Jangan mengganti warna Bayar, Lunas, Draft, Batal, Dihapus atau Tagihan yang sudah ditetapkan pada konteks sekarang.

Jangan mengubah token tema, komponen global, breakpoint atau CSS bersama dengan cara yang mengubah halaman/keadaan lain. Jika komponen bersama ditambah kemampuan, default harus mempertahankan perilaku dan tampilan lama; fitur baru memakai parameter/varian opt-in jika diperlukan.

### 0.4 Batas penyesuaian untuk fitur baru

Yang diperbolehkan setelah milestone terkait diaktifkan:

- Menambah kontrol/field/ikon/status yang memang dibutuhkan fitur baru.
- Menambah blok, dialog, bagian atau kategori baru ketika komponen/pola existing belum mencukupi.
- Membagi ruang tindakan dalam area terkait atau menggeser seperlunya elemen di area itu agar kontrol baru muat, tanpa mengubah desain umum atau informasi yang tidak terkait.
- Menambah state hover/fokus/loading/disabled/error pada kontrol baru mengikuti keluarga kontrol existing.
- Menyesuaikan responsivitas area baru agar tidak overflow, overlap, terpotong atau tertutup navigasi.

Contoh: VN boleh menambah ikon mic dekat input Smart Chat serta status rekam/transkripsi. Custom Item/ATK boleh menambah akses input nama, jumlah, satuan dan harga. Model Manager boleh menambah kategori Smart AI di Pengaturan setelah eksperimen layak. Contoh ini tidak mengizinkan mengganti header, warna kartu, tab Transaksi atau layout Pesanan yang tidak berkaitan.

Utamakan memakai ulang ruang dan komponen existing; jangan membuat halaman/sidebar/tombol duplikat tanpa kebutuhan. Kontrol baru mengikuti palet dan peran konteks aktif, bukan memaksakan palet V3 lama. Jika perlu warna/token baru yang belum memiliki padanan, jelaskan usulan dan tunggu persetujuan sebelum menerapkannya.

Jika kebutuhan meluas menjadi perubahan struktur halaman, pemindahan informasi utama, perubahan warna existing, redesign atau dampak global, berhenti pada bagian tersebut dan minta keputusan konkret beserta contoh sebelum/sesudah. Lanjutkan bagian independen yang tetap berada dalam scope.

### 0.5 Bukti perlindungan desain

Sebelum implementasi milestone, catat commit/working tree dan screenshot baseline pada mode terang/gelap, desktop/mobile. Sesudah implementasi, bandingkan pada minimal 320/399/768/1440 CSS px untuk area terdampak.

Perbedaan yang diizinkan hanya elemen baru dan penyesuaian lokal yang diperlukan fitur tersebut. Periksa computed style, parent efektif, hover/fokus/disabled dan area ketukan; jangan sekadar membandingkan HEX. Catat diff agar source sistem tidak merusak CSS/layout secara tidak sengaja.

Jika ada perubahan visual di luar scope, kembalikan HANYA perubahan milik implementasi tersebut, tanpa rollback perubahan pengguna. Temuan audit UI/UX adalah daftar masalah untuk ditinjau, bukan izin memperbaiki semuanya otomatis.

### 0.6 Status keputusan pemilik produk

Gunakan status berikut; jangan menanyakan ulang keputusan yang sudah diberikan atau menganggap rincian yang masih terbuka sudah disetujui:

| ID | Keputusan | Status dan batas |
|---|---|---|
| K01 | AI Offline dan VN pada rilis komersial pertama | DISETUJUI 1 Januari 2027: keduanya wajib tersedia, terintegrasi dan lulus penerimaan sebelum mulai dijual; bukan hanya placeholder atau rencana update |
| K02 | Harga paket dan hak fitur | DISETUJUI: Basic Rp69.000, Pro Rp99.000 sekali bayar; AI Offline dan VN masuk Pro. Pemilik dapat mengatur pembagian fitur untuk penjualan berikutnya; pelanggan lama tetap memperoleh fitur yang termasuk saat membeli. Daftar akhir fitur lain dan bentuk alat pengelolaan belum final |
| K03 | Lisensi dan update | DISETUJUI: maksimal 3 perangkat gabungan Windows dan Android per lisensi, bukan 3 perangkat per platform; perbaikan bug/keamanan gratis selama versi masih didukung; peningkatan besar ditentukan kemudian, tanpa janji update berkelanjutan. Aktivasi, instalasi ulang, lepas/pindah perangkat, durasi dukungan, pemberitahuan akhir dukungan dan cara distribusi update BELUM FINAL |
| K04 | Identitas/signing/distribusi production dan alur membawa data QA ke production | BELUM FINAL; jangan mengganti identitas/signing QA atau mengasumsikan data pindah otomatis |
| K05 | Model, revision, kuantisasi dan runtime production final | BELUM FINAL; kandidat hanya untuk evaluasi, final setelah benchmark/lisensi/kompatibilitas |
| K06 | Target latensi/RAM, perangkat resmi yang didukung dan kriteria rilis AI/VN final | BELUM FINAL; angka estimasi/target eksperimen bukan hasil aktual |
| K07 | Penggunaan/download model LLM lebih besar dari0.6B atau Whisper di luar batas kandidat yang diizinkan | MEMERLUKAN PERSETUJUAN TAMBAHAN jika diperlukan berdasarkan hasil eksperimen |

Untuk K01–K03, minta hanya rincian yang masih terbuka. Harga, batas3perangkat, kewajiban AI/VN pada rilis pertama, penempatannya pada Pro, pengelolaan pembagian fitur oleh pemilik serta prinsip update di tabel sudah disetujui. Jangan menanyakan ulang keputusan tersebut. Jelaskan rincian dukungan/distribusi dengan bahasa umum ketika tahapnya relevan. K04–K07 diajukan dengan opsi, bukti dan kebutuhan nyata pada tahap terkait; jangan memaksa pemilik memutuskan detail teknis tanpa benchmark/rancangan konkret.

Keputusan tambahan pemilik, dikonfirmasi 1 Januari 2027:

1. Batas maksimal 3 perangkat adalah gabungan Windows dan Android untuk satu lisensi. Contoh: 1 Windows + 2 Android, atau 2 Windows + 1 Android.
2. Pelanggan lama tetap mendapatkan fitur yang termasuk saat membeli. Perubahan pembagian paket untuk penjualan berikutnya tidak mencabut hak fitur yang telah dibeli. Fitur baru yang belum termasuk atau dijanjikan saat membeli tetap memerlukan keputusan tersendiri; bukan otomatis gratis untuk semua lisensi lama.

Pemilik memilih PWA sebagai arah kemungkinan dukungan iOS di masa depan, bukan implementasi sekarang. Catat pada Bagian48; prioritas saat ini tetap Windows dan Android. Jangan menjalankan pengembangan PWA/web production, server lisensi atau sinkronisasi sebelum milestone dan cakupannya disetujui.

Rincian model/benchmark, bentuk alat pemilik, mekanisme aktivasi/perpindahan dan durasi dukungan tidak perlu dipaksakan sekarang. Ajukan dengan rancangan dan bukti saat menjadi dependency milestone, tanpa menanyakan ulang keputusan produk yang sudah jelas.

Penambahan UI yang tercakup pada 0.1/0.4 sudah diizinkan secara prinsip. Tidak perlu mengubahnya kembali menjadi pertanyaan persetujuan umum. Pelaksanaan milestone tetap menunggu instruksi sesuai Bagian0/66/69.

## 1. TUJUAN MASTER PROMPT

Gunakan prompt ini sebagai acuan konsolidasi dan kelanjutan pengembangan NotaCopy dari kondisi terkini sampai produk siap dijual dan dipelihara setelah peluncuran.

Prompt ini mencakup:

- Identitas produk.
- Arsitektur.
- Keputusan pengembangan sebelumnya.
- Fitur existing.
- Status pengembangan.
- Pekerjaan QA yang belum selesai.
- Custom Item dan ATK.
- Smart Input.
- Smart Chat Standar.
- Smart Chat AI Offline.
- Voice Note AI Offline.
- Pengelolaan model AI.
- Backup lokal.
- Google Drive Backup.
- Native background scheduler.
- Finalisasi aplikasi.
- Lisensi Basic dan Pro.
- Beta testing.
- Distribusi.
- Peluncuran.
- Maintenance.

Jangan memperlakukan NotaCopy sebagai proyek baru.

Jangan mengulang implementasi fitur yang sudah selesai.

Jangan menghapus keputusan sebelumnya hanya karena tidak tercantum dalam laporan pengembangan terbaru.

Pertahankan struktur Goal, Phase, milestone, dan ID pekerjaan existing.

Petakan seluruh isi prompt ini ke roadmap existing.

## 2. BACA KONTEKS REPOSITORY

Sebelum implementasi, baca secara terarah:

- AGENTS.md jika tersedia.
- MASTER_CONTEXT.md.
- ROADMAP.md.
- PROGRESS.md.
- DECISIONS.md.
- TESTING.md.
- Dokumentasi arsitektur.
- Dokumentasi Smart Input.
- Dokumentasi Smart Chat.
- Dokumentasi Voice Note SI.07.
- Dokumentasi AI Offline sebelumnya.
- Dokumentasi backup dan restore.
- Dokumentasi Action System dan UX Consistency.
- Dokumentasi lisensi dan distribusi.
- Laporan QA terbaru.
- Laporan pengembangan tanggal 31 Desember 2026.
- Source code yang berkaitan langsung dengan pekerjaan aktif.

Gunakan lokasi aktual dokumen dalam repository.

Baca docs/UI_UX.md sebagai pedoman induk tampilan dan perilaku aktual. Jadikan perlindungan Bagian0 sebagai batas setiap milestone. Dokumen Action System dan screenshot historis hanya referensi keputusan yang masih berlaku.

MASTER_CONTEXT.md belum boleh diasumsikan tersedia. Temukan dokumen konteks sejenis di lokasi aktual; jika memang belum ada, usulkan atau susun hanya ketika tahap konsolidasi telah diperintahkan. Jangan mengganti Master_Prompt.md, AGENTS.md atau dokumen aktif hanya karena draf ini menyebut nama berkas lain.

Jangan melakukan audit seluruh repository apabila tidak diperlukan.

Periksa working tree sebelum perubahan.

Pertahankan perubahan pengguna yang sudah ada.

Jangan melakukan reset, clean, checkout, stash atau tindakan Git destruktif terhadap perubahan pengguna.

Jika terdapat konflik keputusan:

- Gunakan keputusan terbaru yang telah disetujui pemilik produk.
- Pertahankan catatan historis.
- Tandai keputusan lama yang digantikan sebagai SUPERSEDED.
- Jangan menganggap usulan teknis sebagai persetujuan pemilik produk.

## 3. IDENTITAS DAN POSITIONING PRODUK

Nama produk:

NotaCopy.

NotaCopy merupakan aplikasi nota digital offline-first khusus usaha:

- Fotocopy.
- Print.
- Penjilidan.
- Laminating.
- Scan dokumen.
- Percetakan sederhana.
- Penjualan ATK sebagai pelengkap usaha.

Target pengguna:

- Pemilik usaha fotocopy.
- Operator usaha fotocopy.
- Usaha mikro dan kecil.
- Pengguna yang tidak memiliki pengetahuan teknis tinggi.
- Pengguna komputer dan HP berspesifikasi rendah hingga menengah.

NotaCopy bukan:

- POS retail umum.
- ERP.
- Aplikasi akuntansi kompleks.
- Sistem gudang.
- Marketplace.
- Aplikasi chatbot umum.

Keunggulan produk:

- Calculation engine khusus fotocopy.
- Pembuatan nota yang cepat.
- Pengelolaan pesanan.
- Pengelolaan pembayaran dan piutang.
- Backup data.
- Smart Input.
- Smart Chat AI Offline.
- Voice Note AI Offline.

Jangan mengiklankan fitur yang belum tersedia atau belum lulus pengujian.

## 4. PRINSIP PENGEMBANGAN

Pertahankan:

1. Offline-first.
2. SQLite sebagai sumber data utama.
3. Tidak membutuhkan internet untuk transaksi normal.
4. Tidak membutuhkan server AI.
5. Tidak membutuhkan biaya API AI berulang.
6. Tidak melakukan training atau fine-tuning AI.
7. Sederhana dan mudah digunakan.
8. Satu fungsi memakai satu proses bersama; beberapa akses kontekstual yang telah disetujui tetap diperbolehkan.
9. Tidak menduplikasi sistem atau workflow.
10. Menggunakan kembali komponen existing.
11. Akurasi transaksi lebih penting daripada kemampuan AI.
12. Aman terhadap kehilangan data.
13. Ringan untuk perangkat pengguna.
14. Pemisahan QA dan production.
15. Pengembangan berdasarkan bukti pengujian.

Prinsip satu proses bersama mengikuti docs/UI_UX.md dan keputusan terbaru. Pertahankan empat akses pembayaran Transaksi, Detail Nota, Pesanan dan Piutang; jangan menghapus shortcut dengan alasan satu pintu.

Seluruh shortcut pembayaran harus menggunakan workflow pembayaran yang sama.

Jangan membuat sistem pembayaran terpisah.

## 5. ARSITEKTUR TEKNIS

Pertahankan stack existing.

Frontend:

- React.
- TypeScript.
- Vite.
- Tailwind CSS.

Native:

- Tauri 2.
- Rust.

Database:

- SQLite.

AI Offline, target eksperimen/implementasi lanjutan, BUKAN dependency existing yang sudah terbukti:

- llama.cpp.
- Model pretrained/instruct.
- GGUF terkuantisasi.

Voice Note, target eksperimen/implementasi lanjutan, BUKAN transkripsi aktif saat ini:

- whisper.cpp.
- Model multilingual.

Backup cloud:

- Google Drive API.
- OAuth existing.
- Scope drive.file.

Background scheduler:

- Windows Task Scheduler.
- Android WorkManager.

Pengujian:

- Vitest.
- Rust test.
- Typecheck.
- Lint.
- Frontend build.
- Native runtime testing.

Ketentuan arsitektur:

- Tidak ada SQL langsung dari UI.
- Gunakan repository dan service existing.
- Gunakan integer Rupiah.
- Pertahankan snapshot transaksi.
- Pertahankan harga historis.
- Perubahan master tidak mengubah nota historis.
- Gunakan migrasi non-destruktif apabila disetujui.
- Jangan mengganti SQLite.
- Jangan menambahkan server tanpa persetujuan.
- Jangan mengubah application ID QA dan production secara sembarangan.

## 6. BASELINE PENGEMBANGAN TERKINI

Pisahkan baseline paket, source dan hasil runtime:

| Lapisan | Baseline terdokumentasi |
|---|---|
| Repository ketika draf ini dikoreksi | commit0be81fda5b72f16ce264638c2ef501e4ec172b68; berisi pedoman UI/UX terbaru |
| Paket distribusi QA terakhir | QA0.1.9 r7; Android versionCode1014 |
| Tes pada build r7 | 501Vitest/67file;81RustPASS/1ignored; typecheck/lint/frontendbuildPASS |
| Source setelah perubahan backup lokal | 501Vitest/67file;91RustPASS/1ignored; typecheck/lint/frontendbuildPASS |
| Audit UI/UX source | 248kombinasi halaman/viewport/tema;56interaksi browser;42sampel kontrol/162keadaan; bukan pengujian native |
| Ikon native dan perlindungan backup lokal terbaru | Source sudah diubah; belum dikemas pada r7/code1014 |
| Scheduler Windows/Android tertutup | Ada bukti runtime historis pada paket/lingkungan tertentu; bukan seluruh matriks lulus untuk source/paket baru |
| Google OAuth | Laporan historis External/In production dan akun non-penguji berhasil; status Console/branding harus diverifikasi jika pekerjaan terkait diaktifkan |
| AI dan VN | Parser/percakapan existing; recorder parsial di source, tidak ditemukan pemanggil UI aktif pada audit; transkripsi/model inferensi belum aktif |

Tidak ada P0/P1 baru yang diketahui pada cakupan pemeriksaan terakhir, bukan klaim seluruh produk bebas bug. Audit juga mencatat temuan UX yang belum otomatis disetujui untuk diperbaiki.

Verifikasi baseline terhadap repository, dokumen dan hash paket aktual ketika mulai bekerja. Jika ada hasil lebih baru, gunakan bukti yang cocok. Jangan menyatukan hasil source dengan hasil paket atau menyalin PASS native lama ke revisi baru.

Gunakan status: PLANNED, DEFERRED, IN PROGRESS, IMPLEMENTED, AUTOMATED PASS, NATIVE PASS, ACCEPTED, BLOCKED, NOT VERIFIED, SUPERSEDED. Pisahkan PASS_BROWSER dan bukti perangkat fisik/emulator bila diperlukan. Jangan memberi persentase selesai tanpa dasar.

# BAGIAN A — ROADMAP FONDASI DAN FITUR INTI

## 7. FONDASI APLIKASI

Pertahankan fondasi existing:

- React dan Tauri.
- SQLite.
- Repository layer.
- Service layer.
- Domain model.
- Master data.
- Application settings.
- Tema terang dan gelap.
- Responsive layout.
- Windows desktop.
- Android.

Jangan mengulang pembangunan fondasi aplikasi.

Perbaiki hanya apabila terdapat bug atau dependency nyata terhadap pekerjaan aktif.

## 8. MASTER LAYANAN DAN CALCULATION ENGINE

Pertahankan kemampuan master layanan existing.

Cakupan:

- Fotocopy.
- Print.
- Penjilidan.
- Laminating.
- Scan.
- Layanan tambahan yang sudah tersedia.

Pertahankan parameter:

- Ukuran kertas.
- Warna.
- Satu sisi.
- Dua sisi.
- Halaman.
- Lembar.
- Rangkap.
- Kuantitas.
- Tarif.
- Harga grosir.
- Diskon.
- Parameter khusus layanan.

Calculation engine existing merupakan sumber kebenaran seluruh perhitungan transaksi.

Jangan menggantinya dengan perhitungan dari AI.

Jangan membuat calculation engine kedua.

## 9. PEMBUATAN NOTA

Pertahankan workflow existing:

- Buat Nota.
- Input Manual.
- Smart Input.
- Smart Chat.
- Pilih layanan.
- Editor item.
- Nama pelanggan.
- Penyimpanan pelanggan ke master secara opsional.
- Draft.
- Diskon.
- Catatan.
- Jatuh tempo.
- Metode pembayaran.
- Uang Pas.
- Status pesanan.
- Preview.
- Simpan.
- Simpan dan cetak.
- Simpan tanpa cetak.

Nama pelanggan tetap wajib sesuai keputusan existing.

Penyimpanan pelanggan ke master tetap opsional.

Jangan mengubah workflow pembuatan nota yang telah disetujui tanpa kebutuhan dan persetujuan.

## 10. TRANSAKSI DAN PEMBAYARAN

Pertahankan:

- Daftar Transaksi.
- Detail Nota.
- Pembayaran awal.
- Belum Bayar.
- DP.
- Lunas.
- Pembayaran tambahan.
- Riwayat pembayaran.
- Piutang.
- Pesanan aktif.
- Status pesanan.
- Pembatalan pembayaran.
- Pembatalan nota.
- Trash dan restore sesuai kemampuan existing.
- Laporan transaksi.

Pertahankan pemisahan status pembayaran dan status pesanan.

Nota lunas tidak boleh memiliki sisa pembayaran yang salah.

Nota DP tidak boleh diedit sehingga total lebih kecil daripada pembayaran aktif.

Jangan menghapus pembayaran aktif secara langsung.

Pembatalan pembayaran harus mengikuti aturan existing dan alasan pembatalan yang diwajibkan.

Jangan menambahkan sistem refund kompleks dalam scope saat ini.

## 11. ACTION SYSTEM DAN UX CONSISTENCY

Gunakan docs/UI_UX.md dan keputusan Action System terbaru, termasuk revisi pemilik produk SETELAH V3. Jangan memakai sebutan v2 atau aturan V3 historis untuk mengembalikan desain lama.

Detail Nota tetap berfokus informasi/riwayat baca saja. Tidak menambah Edit, Duplikat, Hapus, Cetak, PDF, Bagikan atau titik tiga. Bayar eligible tetap pengecualian.

Daftar Transaksi tetap pusat pengelolaan dokumen. Pertahankan tabel desktop dan kartu Android aktual; jangan memaksakan susunan kartu historis ke semua layar.

Pada kartu HP Transaksi dan Pesanan:

- Ketuk badan kartu membuka Detail Nota; tombol/menu tidak ikut memicu detail.
- Jangan menampilkan kembali tombol Detail langsung yang telah disembunyikan.
- Bayar berada di panel nominal sebelah titik tiga; pertahankan warna biru dan ikon dompet.
- Jika lunas, slot menjadi Lunas hijau nonaktif, bukan pembayaran baru.
- Draft, Dihapus dan Batal tetap mengikuti slot, warna dan kondisi nonaktif existing.
- Jangan mengembalikan tombol Cetak atau baris tindakan tambahan pada kartu HP yang sudah diringkas; akses dokumen tetap melalui mekanisme existing.
- Jangan menambah kembali tombol pin atau kemajuan pengerjaan di bawah kartu Pesanan; gunakan menu titik tiga existing.

Lima tab Transaksi tetap Semua/Piutang/Lunas/Draft/Sampah. Piutang hanya berdasarkan pelanggan; jangan mengembalikan tab Belum Lunas atau kontrol Pelanggan/Nota. Pertahankan search dan perilaku Piutang source terbaru, bukan filter yang hanya disebut dokumen lama.

Lima tab Pesanan tetap Semua/Proses/Selesai/Diambil/Batal; awal Proses. Menunggu lama dipetakan operasional tanpa menulis ulang histori. Status dan sematan/manual/cancel mengikuti aturan existing; pembatalan pengerjaan terpisah tetap ditunda.

Pertahankan warna Tagihan ungu dengan teks/ikon putih dan desain tanpa outline pada konteks kartu Piutang sekarang. Jangan mengganti warna Bayar/Lunas/Draft/Batal berdasarkan palet umum lama.

Penambahan Custom Item/ATK/VN/Model Manager mengikuti Bagian0. Tidak mengubah desain halaman existing yang tidak terdampak.

# BAGIAN B — BACKUP DAN QA

## 12. BACKUP LOKAL

Pertahankan:

- Backup manual.
- Backup otomatis.
- Backup sebelum restore.
- Validasi integritas.
- Retensi backup otomatis.
- Pencegahan duplikasi.
- Penanganan kegagalan.
- Recovery proses backup yang terputus.

Retensi yang telah direncanakan atau diimplementasikan:

- 3.
- 5.
- 7.
- 10.
- 14.
- 30 cadangan otomatis.

Retensi otomatis tidak boleh menghapus backup manual atau backup pengaman sebelum restore.

Pertahankan prinsip satu backup logis per jadwal yang jatuh tempo.

Jangan membuat backup berulang akibat:

- Aplikasi dibuka ulang.
- Proses terhenti.
- Metadata belum tersimpan.
- Scheduler berjalan bersamaan.
- Kegagalan sementara.

Backup lokal otomatis saat ini berjalan ketika aplikasi aktif, kecuali repository terbaru membuktikan adanya mekanisme native tambahan.

Jangan mengklaim backup lokal tetap berjalan ketika aplikasi ditutup tanpa bukti.

## 13. GOOGLE DRIVE BACKUP

Pertahankan:

- Google OAuth.
- Scope drive.file.
- Backup manual.
- Backup otomatis.
- Riwayat backup.
- Validasi checksum.
- Validasi manifest.
- Download backup.
- Restore.
- Catch-up scheduler.
- Offline retry.
- Isolasi akun.
- Pencegahan upload ganda.
- Penanganan OAuth dicabut.
- Penanganan pergantian akun.

Windows:

- Gunakan Windows Task Scheduler existing.

Android:

- Gunakan WorkManager existing.
- Tangani keterbatasan background execution.
- Dokumentasikan autostart dan pengaturan baterai jika diperlukan.
- Jangan menjanjikan eksekusi tepat pada menit tertentu.

Jangan menambahkan izin penghapusan file Google Drive tanpa persetujuan.

Jangan mengubah backup menjadi sinkronisasi multi-device.

Jangan menambahkan server scheduler berbayar.

## 14. RESTORE MERGE

Pertahankan prinsip restore:

- Data lokal existing tetap dipertahankan.
- Record yang belum tersedia ditambahkan.
- Data lokal terbaru tidak ditimpa.
- Tidak membuat duplikasi.
- Restore berulang bersifat idempotent.
- Relasi data tetap valid.
- Riwayat pembayaran tetap konsisten.
- Snapshot transaksi tetap dipertahankan.

Jangan melakukan restore destruktif.

Jangan mereset database pengguna.

Periksa perlindungan terhadap record yang sebelumnya dihapus atau dibatalkan sesuai kemampuan existing.

Jika ditemukan kebutuhan tombstone atau perubahan schema untuk mencegah kebangkitan data lama, laporkan kebutuhan tersebut sebelum mengubah kontrak restore.

## 15. KONSOLIDASI QA 0.1.9

Prioritas pekerjaan aktif adalah menyelesaikan pengujian yang masih tertunda.

Cakupan:

- Build Windows dari source terbaru.
- Build Android dari source terbaru.
- Verifikasi ikon aplikasi terpasang.
- Verifikasi update tanpa kehilangan data.
- Instalasi bersih.
- Backup lokal terbaru.
- Retensi backup.
- Natural schedule backup lokal.
- Regresi Windows Task Scheduler.
- Regresi Android WorkManager.
- Regresi Google Drive.
- Regresi restore merge.
- Cetak nota.
- Simpan PDF.
- Bagikan PDF.
- Keyboard Android.
- Tombol Back Android.
- Rotasi layar.
- Responsive layout.
- Font scaling.
- Kompatibilitas database lama.

Periksa pekerjaan QA yang telah selesai.

Jangan mengulang seluruh pengujian yang sudah PASS kecuali terdampak perubahan terbaru.

Pisahkan:

- Automated test.
- Browser test.
- Native test.
- Physical device test.
- Blocked test.
- Not verified.

Pemilik produk hanya diminta melakukan pengujian manual yang benar-benar membutuhkan perangkat fisik atau interaksi manusia.

Acceptance gate:

- Tidak ada P0/P1 terbuka dalam cakupan rilis.
- Tidak ada kehilangan data.
- Tidak ada duplikasi transaksi.
- Tidak ada regresi pembayaran.
- Backup dan restore berfungsi.
- Cetak dan PDF berfungsi pada konfigurasi yang didukung.
- Paket terbaru memiliki bukti pengujian native.

# BAGIAN C — CUSTOM ITEM DAN ATK

## 16. CUSTOM ITEM & ATK

Tujuan:

Memungkinkan usaha fotocopy membuat nota gabungan layanan fotocopy dan penjualan barang ATK.

Contoh:

- Fotocopy F4.
- Print A4.
- Laminating.
- Penjilidan.
- Pulpen.
- Pensil.
- Buku tulis.
- Map.
- Penghapus.
- Penggaris.
- Biaya antar.
- Jasa tambahan.

Periksa apakah master layanan existing sudah mendukung item sederhana atau custom.

Jangan membuat implementasi kedua jika kemampuan tersebut sudah tersedia.

Cakupan minimal:

- Item custom sekali pakai.
- Jenis Barang atau Jasa.
- Nama item.
- Jumlah.
- Satuan.
- Harga satuan.
- Subtotal.
- Pilihan menyimpan ke master secara opsional.

Contoh satuan:

- Pcs.
- Buah.
- Lembar.
- Pak.
- Dus.
- Set.
- Jasa.

Perhitungan:

Subtotal = jumlah × harga satuan.

Gunakan integer Rupiah dan validasi sesuai domain model.

Jangan mengganti calculation engine khusus fotocopy.

Integrasikan dengan:

- Buat Nota.
- Draft.
- Edit Nota.
- Duplikat Nota.
- Diskon.
- Pembayaran.
- Piutang.
- Pesanan.
- Cetak.
- PDF.
- Laporan.
- Backup.
- Restore.
- Smart Input.
- Smart Chat AI.
- Voice Note.

Pertahankan snapshot nama, satuan, kuantitas dan harga.

Perubahan master tidak boleh mengubah nota historis.

Di luar scope:

- Stok.
- Barcode.
- Supplier.
- Harga modal.
- Laba per barang.
- Pembelian barang.
- Gudang.
- Stok opname.
- POS retail lengkap.

Custom Item merupakan perluasan pembuatan nota, bukan pembangunan sistem retail baru.

Pemilik produk telah mengizinkan arah Custom Item & ATK beserta penambahan kontrol dan penyesuaian desain lokal yang diperlukan. Implementasi dimulai ketika milestone ini diaktifkan, bukan saat draf prompt sedang ditinjau.

Gunakan kembali kemampuan unit/customService existing sejauh memenuhi kebutuhan. Pilihan Barang/Jasa adalah scope fitur baru; jangan menganggap model schema existing sudah membedakannya. Jika perlu migrasi, ajukan rancangan non-destruktif dan dampak backup sebelum mengubah schema.

Tambahkan akses/form pada alur Buat Nota yang sama. Pertahankan kartu/checkout/warna/layout existing; tempatkan field nama, jumlah, satuan, harga dan simpan master mengikuti pola existing. Penyesuaian ruang hanya pada area terkait, bukan redesign seluruh editor. Jangan meminta persetujuan ulang atas keberadaan fitur atau field yang sudah tercakup, tetapi laporkan kebutuhan di luar batas tersebut.

# BAGIAN D — SMART INPUT DAN SMART CHAT

## 17. SMART INPUT EXISTING

Pertahankan:

- Smart Input.
- Smart Chat Standar.
- Rule-based parser.
- Context engine.
- Master layanan.
- Input Manual.
- Workflow transaksi existing.

Periksa kemampuan yang sudah diimplementasikan.

Jangan membangun ulang Smart Input dari nol.

Smart Chat Standar harus tetap dapat digunakan tanpa mengunduh model AI.

## 18. SMART INPUT ENHANCEMENT

Tingkatkan kemampuan pemahaman:

- Bahasa Indonesia sehari-hari.
- Singkatan.
- Typo.
- Istilah fotocopy.
- Ukuran kertas.
- Warna.
- Halaman.
- Lembar.
- Rangkap.
- Sisi.
- Kuantitas.
- Nama pelanggan.
- Nominal Rupiah.
- Pembayaran.
- DP.
- Beberapa layanan sekaligus.
- Custom Item dan ATK jika tersedia.

Contoh:

"FC F4 100 lembar."

"Print warna A4 20 halaman."

"Fotocopy 3 rangkap masing-masing 20 halaman."

"Fotocopy F4 bolak-balik 100 lembar, laminating 3."

"Pulpen 5 buah dan buku tulis 2."

Normalisasi angka:

- Seratus.
- Dua ratus lima puluh.
- Seribu.
- Seratus ribu.
- 100rb.
- 100 ribu.
- 1,5 juta.

Gunakan alias layanan yang dapat dikaitkan dengan master aktual.

Jangan menebak parameter yang ambigu.

Jangan membuat item berdasarkan layanan yang tidak tersedia tanpa konfirmasi.

# BAGIAN E — SMART CHAT AI OFFLINE

## 19. TUJUAN SMART CHAT AI

Mengembangkan Smart Chat berbasis chatbot AI offline yang:

- Ringan.
- Natural.
- Kontekstual.
- Memahami bahasa Indonesia.
- Memahami percakapan beberapa giliran.
- Memahami koreksi.
- Memahami penambahan item.
- Memahami perubahan informasi.
- Meminta klarifikasi.
- Terintegrasi dengan calculation engine existing.

Smart Chat bukan sekadar parser satu kali.

Smart Chat harus dapat mempertahankan konteks percakapan selama pembuatan nota.

Tujuan bukan membuat chatbot umum seperti ChatGPT.

Tujuan adalah membuat asisten transaksi khusus NotaCopy.

## 20. KEPUTUSAN TEKNOLOGI AI OFFLINE

Kandidat utama untuk dievaluasi dalam roadmap ini:

Gemma Indonesia.

Jangan menyebut kandidat sebagai pilihan production yang telah disetujui. Riwayat sebelumnya mencatat pekerjaan AI dijeda; daftar ini merupakan arah evaluasi setelah milestone diaktifkan. Runtime/model belum dianggap terpasang atau layak sebelum verifikasi dan benchmark.

Runtime:

llama.cpp.

Format prioritas:

GGUF Q4.

Target:

- Windows x64.
- Android ARM64.

Gunakan model pretrained/instruct siap pakai.

Jangan melakukan:

- Fine-tuning.
- Training.
- Pembuatan dataset pelatihan.
- Pembangunan model AI dari nol.

Konversi model dan kuantisasi diperbolehkan apabila diperlukan dan kompatibel.

Gunakan eksperimen terarah sebelum integrasi penuh.

## 21. MODEL UTAMA — GEMMA 3 270M INDONESIA

Repository kandidat:

https://huggingface.co/alphaedge-ai/gemma-3-270m-it-ind-16384

Dokumentasi lama menyebut Gemma 3 111M Indonesia dengan perkiraan ukuran 56 MB.

Penyebutan tersebut harus dikoreksi.

Gunakan Gemma 3 270M Indonesia sebagai nama kandidat berdasarkan repository yang telah ditentukan.

Verifikasi identitas aktual melalui:

- Model card.
- Config.
- Jumlah parameter.
- Arsitektur.
- Tokenizer.
- Chat template.
- Context length.
- Format bobot.
- Dukungan GGUF.
- Kompatibilitas llama.cpp.
- Lisensi.
- Hak penggunaan komersial.
- Hak redistribusi.

Perkiraan ukuran Q4 untuk perencanaan:

140–240 MB.

Jangan menganggap perkiraan tersebut sebagai ukuran file aktual.

Laporkan ukuran file yang benar-benar tersedia atau dihasilkan setelah konversi.

Jika model tidak memiliki GGUF siap pakai, periksa kemungkinan konversi tanpa training.

Jangan mengubah arsitektur model secara kompleks untuk memaksakan kompatibilitas.

## 22. MODEL ALTERNATIF SMART CHAT

Gunakan strategi pemilihan bertahap.

### Prioritas 1

Gemma 3 270M Indonesia.

Perkiraan Q4:

140–240 MB.

### Prioritas 2

Qwen2.5 0.5B Instruct.

Repository:

https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct

Perkiraan Q4:

350–400 MB.

### Prioritas 3

Qwen3 0.6B.

Repository:

https://huggingface.co/Qwen/Qwen3-0.6B

Perkiraan Q4:

400–500 MB.

Gunakan mode non-thinking jika tersedia dan sesuai untuk ekstraksi transaksi.

### Prioritas 4 — kandidat evaluasi tambahan

Qwen2.5 1.5B Instruct.

Repository:

https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct

Prioritaskan Q4_K_M.

Perkiraan ukuran:

1–1,2 GB.

### Prioritas 5 — kandidat evaluasi tambahan

Qwen2.5 3B Instruct.

Repository:

https://huggingface.co/Qwen/Qwen2.5-3B-Instruct

Prioritaskan Q4_K_M.

Perkiraan ukuran:

1,8–2,2 GB.

Seluruh ukuran merupakan estimasi perencanaan dan harus diverifikasi.

Qwen2.5 1.5B dan 3B merupakan kandidat tambahan berdasarkan kebutuhan pemahaman konteks yang lebih baik.

Jangan otomatis mengunduh seluruh model.

Jangan otomatis mengganti Gemma dengan Qwen 1.5B atau 3B.

Jika kandidat 270M, 0.5B dan 0.6B gagal memenuhi kebutuhan:

- Laporkan hasil pengujian.
- Jelaskan penyebab kegagalan.
- Rekomendasikan kandidat berikutnya.
- Laporkan kebutuhan penyimpanan dan RAM.
- Minta persetujuan sebelum mengunduh atau mengintegrasikan model yang lebih besar dari 0.6B.

Model alternatif lain seperti Gemma 2 2B atau Llama 3.2 1B/3B tidak menjadi prioritas aktif.

Jangan menambah terlalu banyak kandidat model tanpa alasan teknis.

Prinsip:

Gunakan model terkecil yang benar-benar memenuhi kebutuhan NotaCopy.

Jangan memilih model berdasarkan ukuran saja.

## 23. RUNTIME LLAMA.CPP

Gunakan:

https://github.com/ggml-org/llama.cpp

Evaluasi:

- Kompatibilitas model.
- GGUF.
- Inferensi CPU.
- Windows x64.
- Android ARM64.
- Integrasi Rust.
- Integrasi Tauri 2.
- Chat template.
- Tokenizer.
- Structured output.
- JSON grammar.
- Pembatalan inferensi.
- Penggunaan RAM.
- Thread management.

Jangan menjadikan Ollama, Python atau server AI lokal sebagai dependency wajib pengguna akhir.

Tooling eksperimen diperbolehkan apabila sudah tersedia.

Jangan memasang software sistem tambahan tanpa persetujuan.

Jangan menambahkan runtime besar apabila proof of concept belum membuktikan kelayakan.

## 24. PERCAKAPAN NATURAL DAN CONTEXT ENGINE

Gunakan context engine existing sebagai sumber konteks transaksi.

Jangan menyerahkan seluruh state transaksi kepada ingatan LLM.

Context engine harus menyimpan informasi terstruktur yang relevan:

- Pelanggan.
- Item aktif.
- Layanan.
- Parameter.
- Kuantitas.
- Informasi yang telah dikonfirmasi.
- Informasi yang belum lengkap.
- Koreksi terakhir.
- Pertanyaan yang belum dijawab.
- Pembayaran yang disebut pengguna.

Contoh percakapan:

Pengguna: Fotocopy F4.

AI: Mau berapa lembar?

Pengguna: 50.

AI: Satu sisi atau dua sisi?

Pengguna: 3 halaman 2 sisi.

AI: Apakah 50 tadi maksudnya jumlah rangkap?

AI tidak boleh menebak jumlah rangkap apabila informasi masih ambigu.

Contoh koreksi:

Pengguna: Fotocopy F4 100 lembar.

AI: Satu sisi atau dua sisi?

Pengguna: Dua sisi, tapi ubah menjadi 150.

AI: Baik, jumlahnya menjadi 150 lembar dengan dua sisi.

Pengguna: Tambah laminating 3 lembar.

AI: Baik, saya tambahkan laminating 3 lembar.

Contoh perubahan item:

Pengguna: Hapus laminating, ganti jilid dua buku.

AI harus mengubah item draft yang sesuai, bukan menghapus transaksi final.

Contoh pembayaran:

Pengguna: Pelanggannya Pak Budi, sudah bayar seratus ribu.

AI harus mengekstrak nama pelanggan dan usulan nominal pembayaran.

Status pembayaran ditentukan oleh business rules NotaCopy, bukan oleh AI.

Ketentuan:

- Pertahankan konteks.
- Jangan mengulang pertanyaan yang sudah dijawab.
- Jangan kehilangan informasi yang sudah dikonfirmasi.
- Jangan mengabaikan koreksi terbaru.
- Jangan menebak informasi ambigu.
- Jangan mengarang layanan.
- Jangan mengarang harga.
- Gunakan pertanyaan singkat dan natural.
- Gunakan master aktual.
- Reset konteks ketika memulai nota baru.
- Jangan mencampur konteks pelanggan berbeda.
- Sediakan pembatalan dan pengulangan percakapan.

## 25. ARSITEKTUR HYBRID SMART CHAT

Gunakan arsitektur:

Input teks atau Voice Note
→ Normalisasi
→ Parser existing
→ Context engine existing
→ AI Offline apabila diperlukan atau mode AI aktif
→ Structured output
→ Validasi domain
→ Master layanan
→ Calculation engine
→ Preview
→ Konfirmasi pengguna
→ Repository
→ SQLite.

Pertahankan Smart Chat Standar tanpa LLM.

Dalam mode AI, gunakan LLM untuk:

- Pemahaman bahasa natural.
- Intent.
- Ekstraksi parameter.
- Koreksi.
- Ambiguitas.
- Respons percakapan.

Gunakan parser untuk instruksi deterministik yang dapat dipahami dengan aman.

Jangan membuat dua sistem transaksi.

Seluruh jalur input harus berakhir pada domain model, calculation engine dan workflow penyimpanan yang sama.

## 26. SYSTEM PROMPT DAN FEW-SHOT

Gunakan system prompt khusus NotaCopy.

System prompt harus menjelaskan:

- AI merupakan asisten transaksi fotocopy.
- AI hanya memahami instruksi.
- AI tidak menghitung harga.
- AI tidak mengarang parameter.
- AI menggunakan konteks transaksi.
- AI meminta klarifikasi jika informasi kurang.
- AI menghasilkan output terstruktur.
- AI tidak menyimpan transaksi.

Gunakan beberapa contoh percakapan dan structured output.

Prioritaskan 2–3 contoh yang paling representatif sebagai baseline.

Contoh harus mencakup:

- Fotocopy satu sisi dan dua sisi.
- Halaman, lembar dan rangkap.
- Koreksi item.
- Instruksi ambigu.
- Pembayaran.

Tambahkan contoh hanya jika terbukti meningkatkan kualitas.

Jangan membuat system prompt terlalu panjang untuk model kecil.

Jangan memasukkan seluruh master layanan dan daftar harga ke context apabila tidak diperlukan.

Gunakan hanya layanan dan informasi yang relevan dengan percakapan.

Few-shot prompting bukan training dan diperbolehkan.

## 27. STRUCTURED OUTPUT

Gunakan schema terstruktur yang sesuai domain model existing.

AI dapat menghasilkan:

- Intent.
- Usulan tindakan draft.
- Referensi layanan.
- Nama pelanggan.
- Kuantitas.
- Halaman.
- Lembar.
- Rangkap.
- Satuan.
- Sisi.
- Ukuran kertas.
- Warna.
- Parameter layanan.
- Usulan pembayaran.
- Koreksi.
- Informasi yang belum lengkap.
- Pertanyaan klarifikasi.

Contoh konseptual:

```json
{
  "intent": "update_draft",
  "customer_name": "Pak Budi",
  "items": [
    {
      "service_query": "Fotocopy F4",
      "quantity": 150,
      "unit": "lembar",
      "parameters": {
        "sides": "duplex"
      }
    }
  ],
  "payment_suggestion": {
    "amount": 100000
  },
  "unresolved_fields": [],
  "clarification": null
}
```

Schema tersebut hanya ilustrasi.

Gunakan schema aktual yang sesuai domain model NotaCopy.

Evaluasi constrained generation atau JSON grammar melalui llama.cpp apabila kompatibel.

Validasi:

- Struktur JSON.
- Tipe data.
- Range nilai.
- Integer.
- Overflow.
- Referensi layanan.
- Parameter yang diizinkan.
- Konsistensi konteks.
- Aturan bisnis.
- Informasi yang belum lengkap.

JSON valid tidak berarti transaksi valid.

Jangan menjalankan tindakan dari output AI tanpa validasi semantik.

## 28. KEAMANAN DAN AKURASI TRANSAKSI

AI dilarang:

- Mengarang tarif.
- Mengarang harga grosir.
- Mengarang diskon.
- Mengarang kuantitas.
- Mengarang pembayaran.
- Mengarang nomor nota.
- Mengarang layanan.
- Menjalankan SQL.
- Mengubah database langsung.
- Mengubah master tarif.
- Menyimpan transaksi otomatis.
- Menghapus transaksi final.
- Membatalkan pembayaran.
- Mengubah status transaksi tanpa workflow yang sah.
- Menjalankan perintah sistem.
- Mengakses file yang tidak relevan.
- Mengirim data pelanggan ke server.
- Melewati business rules.

Seluruh perhitungan tetap dilakukan oleh NotaCopy:

- Tarif.
- Harga grosir.
- Diskon.
- Kuantitas.
- Subtotal.
- Total.
- DP.
- Pelunasan.
- Sisa pembayaran.

AI hanya memahami maksud pengguna dan menghasilkan usulan parameter.

Calculation engine tetap menjadi sumber kebenaran.

Pengguna harus dapat memeriksa dan mengoreksi hasil sebelum penyimpanan.

# BAGIAN F — VOICE NOTE AI OFFLINE

## 29. TUJUAN VOICE NOTE

Voice Note atau VN memungkinkan pengguna membuat nota melalui instruksi suara.

VN merupakan bagian resmi roadmap NotaCopy yang sebelumnya ditunda, bukan dihapus.

Gunakan VN untuk mempercepat pembuatan nota ketika operator sedang melayani pelanggan.

VN harus terintegrasi dengan Smart Chat dan Smart Input.

Jangan membuat halaman transaksi terpisah untuk VN.

Penambahan ikon mic, status rekaman/transkripsi dan koreksi teks di area Smart Chat existing diizinkan untuk milestone VN. Jangan mengganti desain chat, tombol Kirim, bar total, checkout atau navigasi yang sudah rapi. Teks dan suara memakai percakapan/draft yang sama.

## 30. RUNTIME WHISPER.CPP

Gunakan:

https://github.com/ggml-org/whisper.cpp

Model:

https://huggingface.co/ggerganov/whisper.cpp

Gunakan model multilingual.

Jangan menggunakan model English-only.

Bahasa utama:

Bahasa Indonesia.

Pemrosesan audio dilakukan secara lokal.

Tidak menggunakan cloud speech-to-text.

## 31. PRIORITAS MODEL VOICE NOTE

### Prioritas 1

Whisper Tiny multilingual Q5_1.

Nama file:

`ggml-tiny-q5_1.bin`

Perkiraan ukuran:

32,2 MB.

### Prioritas 2

Whisper Tiny multilingual Q8_0.

Nama file:

`ggml-tiny-q8_0.bin`

Perkiraan ukuran:

43,5 MB.

### Prioritas 3

Whisper Tiny multilingual FP16.

Nama file:

`ggml-tiny.bin`

Perkiraan ukuran:

75–77,7 MB.

### Prioritas 4

Whisper Base multilingual.

Nama file standar:

`ggml-base.bin`

Perkiraan ukuran:

149 MB.

Verifikasi ketersediaan file, ukuran aktual, lisensi, checksum dan kompatibilitas.

Gunakan Q5_1 terlebih dahulu.

Jika akurasi kurang:

- Bandingkan dengan Q8_0.
- Bandingkan dengan Tiny standar.
- Evaluasi Base multilingual apabila diperlukan.

Jangan langsung menggunakan Whisper Small, Medium atau Large tanpa persetujuan.

Perkiraan RAM Whisper Tiny Q5_1:

200–275 MB.

Angka tersebut hanya referensi awal.

Ukur penggunaan RAM aktual pada Windows dan Android.

## 32. PEREKAMAN SUARA SI.07

Periksa implementasi perekaman suara SI.07 existing.

Pertahankan apabila masih sesuai.

Jangan membuat sistem perekaman kedua tanpa kebutuhan yang terbukti.

Keberadaan VoiceInput.tsx belum membuktikan recorder ditampilkan pada UI aktif; audit terakhir tidak menemukan pemanggilnya, dan transcribe adapter belum tersedia. Verifikasi status aktual sebelum reuse/integrasi, tanpa menandai transkripsi selesai berdasarkan komponen perekam saja.

Kontrol baru di bawah diizinkan secara prinsip, mengikuti warna, radius, ukuran ikon dan state keluarga kontrol existing. Jangan mengubah warna atau posisi kontrol lama di luar kebutuhan lokal untuk menempatkan kontrol VN.

Sediakan:

- Tombol mikrofon.
- Indikator perekaman.
- Durasi rekaman.
- Tombol berhenti.
- Tombol batal.
- Status transkripsi.
- Penanganan izin mikrofon.
- Penanganan mikrofon tidak tersedia.
- Penanganan rekaman kosong.
- Penanganan rekaman gagal.
- Penanganan aplikasi berpindah ke background.
- Penanganan pembatalan.
- Penanganan transkripsi gagal.

Jangan merekam terus-menerus.

Jangan menggunakan mikrofon tanpa tindakan pengguna.

Jangan melakukan perekaman background yang tidak diperlukan.

## 33. ALUR VOICE NOTE

Alur:

1. Pengguna membuka Smart Chat.
2. Pengguna menekan mikrofon.
3. Pengguna mengucapkan instruksi transaksi.
4. Pengguna menghentikan rekaman.
5. Audio diproses melalui whisper.cpp.
6. Hasil transkripsi ditampilkan.
7. Pengguna dapat mengoreksi transkripsi.
8. Teks diteruskan ke percakapan Smart Chat yang sama.
9. Parser dan context engine memproses instruksi.
10. AI Offline membantu memahami instruksi jika diperlukan.
11. Parameter divalidasi.
12. Calculation engine menghitung harga.
13. Preview transaksi ditampilkan.
14. Pengguna mengonfirmasi.
15. Nota disimpan melalui workflow existing.

Pengguna dapat bergantian menggunakan teks dan suara dalam percakapan yang sama.

VN tidak boleh memiliki:

- Calculation engine sendiri.
- Context engine sendiri.
- Database transaksi sendiri.
- Workflow pembayaran sendiri.

## 34. PRIVASI VOICE NOTE

- Audio tidak dikirim ke server.
- Transkripsi tidak dikirim ke server.
- Pemrosesan lokal.
- File audio sementara dihapus setelah selesai atau dibatalkan.
- Rekaman tidak disimpan sebagai bagian nota pada tahap awal.
- Rekaman tidak ikut backup transaksi.
- Tidak ada perekaman background tersembunyi.

# BAGIAN G — SMART AI MODEL MANAGER

## 35. PENGATURAN SMART AI

Setelah eksperimen layak dan milestone Model Manager diaktifkan, penambahan SATU kategori Smart AI pada halaman Pengaturan diizinkan. Gunakan layout kategori/detail existing, tanpa merombak kategori lain.

Gunakan pola UI existing.

Jangan mengganti warna, urutan/susunan kategori existing, header, navigasi, ukuran atau layout bagian Pengaturan lain. Konten/kontrol kategori baru mengikuti pola existing dan batas penyesuaian lokal Bagian0.

### Smart Chat

Pilihan:

- Smart Chat Standar.
- Gemma Indonesia.
- Qwen yang telah dinyatakan kompatibel.

Smart Chat Standar:

- Parser bawaan.
- Tanpa unduhan model.
- Tetap berfungsi offline.

Tampilkan:

- Nama model.
- Versi model.
- Ukuran aktual.
- Status model.
- Status kompatibilitas.
- Model aktif.
- Tombol unduh.
- Progres unduhan.
- Tombol batal.
- Tombol coba lagi.
- Tombol hapus model.
- Pesan kegagalan.

Jangan menampilkan model yang belum didukung sebagai fitur yang siap digunakan.

### Voice Note

Tampilkan:

- Model suara aktif.
- Bahasa.
- Ukuran aktual.
- Status model.
- Tombol unduh.
- Progres.
- Pembatalan.
- Penghapusan.
- Pesan kegagalan.

Smart Chat dan Voice Note harus dapat dikelola secara independen.

Pengguna yang hanya membutuhkan VN tidak harus mengunduh LLM.

Pengguna yang hanya membutuhkan Smart Chat tidak harus mengunduh Whisper.

## 36. DISTRIBUSI MODEL

Jangan memasukkan bobot model ke APK atau installer utama.

Gunakan unduhan model terpisah.

Internet diperlukan untuk mengunduh model.

Setelah model tersedia, inferensi dan transkripsi berjalan offline.

Simpan model di direktori data aplikasi yang terpisah dari SQLite.

Sediakan:

- Pemeriksaan ruang penyimpanan.
- Informasi ukuran unduhan.
- Progres.
- Pembatalan.
- Penanganan koneksi terputus.
- File sementara untuk unduhan belum selesai.
- Validasi checksum.
- Manifest model.
- Validasi format.
- Penanganan model rusak.
- Penggantian model.
- Penghapusan model.
- Unduh ulang.
- Informasi versi.

Gunakan manifest dan sumber unduhan yang dapat diverifikasi.

Jangan menganggap file siap pakai sebelum unduhan dan validasi selesai.

Model tidak ikut:

- Backup SQLite.
- Backup lokal transaksi.
- Backup Google Drive transaksi.
- Retensi cadangan transaksi.

Menghapus model tidak boleh menghapus transaksi atau master data.

Jangan membuat server distribusi baru tanpa persetujuan.

## 37. PERKIRAAN PENYIMPANAN MODEL

Paket model utama:

- Gemma 3 270M Q4: 140–240 MB.
- Whisper Tiny Q5_1: 32,2 MB.
- Total: 172,2–272,2 MB.

Paket alternatif:

- Qwen2.5 0.5B Q4: 350–400 MB.
- Whisper Tiny Q5_1: 32,2 MB.
- Total: 382,2–432,2 MB.

Paket alternatif yang lebih besar:

- Qwen2.5 1.5B Q4: 1–1,2 GB.
- Whisper Tiny Q5_1: 32,2 MB.

Seluruh ukuran merupakan estimasi.

Belum termasuk:

- Runtime native.
- KV cache.
- RAM inferensi.
- Buffer audio.
- File sementara.
- Database.
- Aplikasi utama.

Gunakan ukuran aktual dalam UI.

# BAGIAN H — EKSPERIMEN DAN PENGUJIAN AI

## 38. PROOF OF CONCEPT

Lakukan eksperimen terisolasi sebelum integrasi penuh.

Urutan:

1. Verifikasi model.
2. Verifikasi lisensi.
3. Verifikasi runtime.
4. Unduh kandidat utama.
5. Uji inferensi dasar.
6. Uji bahasa Indonesia.
7. Uji structured output.
8. Uji konteks percakapan.
9. Uji koreksi.
10. Uji ambiguitas.
11. Ukur performa.
12. Ukur RAM.
13. Evaluasi kompatibilitas native.
14. Tentukan kelayakan.
15. Integrasikan jika layak.

Pengunduhan kandidat utama Gemma dan Whisper Tiny hanya diperbolehkan ketika pemilik produk telah memerintahkan pelaksanaan milestone eksperimen terkait. Penyusunan/review/konsolidasi prompt dan roadmap tidak memicu download, instalasi atau integrasi runtime.

Kandidat Qwen 0.5B dan 0.6B dapat diuji apabila Gemma gagal memenuhi kebutuhan.

Model lebih besar memerlukan persetujuan tambahan.

Jangan mengunduh seluruh kandidat tanpa kebutuhan.

Jangan memasukkan runtime ke production sebelum proof of concept berhasil.

## 39. DATASET PENGUJIAN

Gunakan data sintetis atau data tanpa informasi pelanggan nyata.

Target awal pengujian:

- Minimal 100 instruksi teks.
- Minimal 50 contoh rekaman suara.
- Percakapan beberapa giliran.
- Skenario koreksi.
- Skenario ambigu.
- Skenario beberapa item.
- Skenario pembayaran.
- Skenario Custom Item dan ATK jika tersedia.

Dataset tersebut digunakan untuk pengujian, bukan training.

Contoh kategori:

- Fotocopy sederhana.
- Fotocopy bolak-balik.
- Halaman, lembar dan rangkap.
- Print warna.
- Laminating.
- Penjilidan.
- Beberapa layanan.
- Typo.
- Singkatan.
- Bahasa sehari-hari.
- Angka dalam bentuk kata.
- Nominal Rupiah.
- Perubahan jumlah.
- Penggantian item.
- Penghapusan item draft.
- Pelanggan.
- DP.
- Layanan tidak tersedia.
- Instruksi tidak valid.
- Instruksi yang mencoba melewati aturan transaksi.

Untuk VN, tambahkan:

- Suara pelan.
- Suara cepat.
- Kebisingan mesin fotocopy.
- Variasi pengucapan bahasa Indonesia.
- Istilah ukuran kertas.
- Nominal pembayaran.
- Nama pelanggan.
- Rekaman kosong.

## 40. METRIK PENGUJIAN

Ukur:

- Ketepatan intent.
- Ketepatan layanan.
- Ketepatan kuantitas.
- Ketepatan parameter.
- Ketepatan satuan.
- Ketepatan nominal pembayaran.
- Kemampuan mempertahankan konteks.
- Kemampuan memahami koreksi.
- Kemampuan mendeteksi ambiguitas.
- Ketepatan pertanyaan klarifikasi.
- Persentase structured output valid.
- Persentase transaksi yang membutuhkan koreksi.
- Akurasi transkripsi.
- Waktu pemuatan model.
- Waktu inferensi.
- Waktu transkripsi.
- Peak RAM.
- Penggunaan CPU.
- Penggunaan baterai.
- Thermal throttling.
- Ukuran runtime.
- Ukuran APK.
- Ukuran installer.
- Keberhasilan pemrosesan offline.

Bandingkan dengan Smart Chat Standar.

AI harus memberikan manfaat yang nyata dibandingkan parser existing.

Jangan memilih model yang lebih besar jika peningkatan kualitasnya tidak sebanding dengan kebutuhan resource.

## 41. TARGET PERANGKAT

Windows:

- RAM 4 GB sebagai profil perangkat rendah.
- RAM 8 GB sebagai profil perangkat umum.
- CPU tanpa GPU dedicated.

Android:

- ARM64.
- RAM 3–4 GB sebagai profil perangkat rendah.
- RAM 6–8 GB sebagai profil perangkat umum.

Profil tersebut merupakan target pengujian, bukan spesifikasi minimum resmi.

Gunakan perangkat aktual yang tersedia.

Jangan mengklaim kompatibilitas perangkat yang belum diuji.

## 42. ACCEPTANCE CRITERIA AI

Target evaluasi awal:

- Akurasi field transaksi kritis minimal 95% pada dataset representatif.
- Tidak ada transaksi disimpan otomatis oleh AI.
- Tidak ada harga hasil karangan AI yang diterapkan.
- Tidak ada output invalid yang diterima sebagai transaksi.
- Informasi ambigu harus meminta klarifikasi atau koreksi.
- Konteks percakapan tidak tercampur antar-nota.
- UI tetap responsif.
- Inferensi dapat dibatalkan.
- Tidak ada crash pada perangkat yang dinyatakan didukung.
- Pemrosesan dapat berjalan tanpa internet.
- Smart Chat Standar tetap berfungsi.
- Input Manual tetap berfungsi.

Target 95% bukan klaim kemampuan model saat ini.

Laporkan akurasi per kategori dan field, bukan hanya satu nilai agregat.

Tetapkan target latensi dan RAM final berdasarkan benchmark.

Jika model tidak layak:

- Jangan memaksakan integrasi.
- Jangan melakukan training.
- Gunakan kandidat alternatif sesuai urutan.
- Laporkan blocker.

## 43. RESOURCE MANAGEMENT

- Jangan memuat model saat startup jika tidak diperlukan.
- Muat model ketika Smart AI digunakan.
- Jalankan inferensi di luar thread UI.
- Jangan membuat aplikasi freeze.
- Gunakan context yang sesuai kebutuhan.
- Jangan menggunakan context maksimum secara default.
- Batasi jumlah inferensi bersamaan.
- Sediakan pembatalan.
- Lepaskan resource ketika tidak diperlukan.
- Tangani RAM rendah.
- Tangani penyimpanan rendah.
- Tangani model rusak.
- Tangani model gagal dimuat.
- Tangani thermal throttling.
- Hindari LLM dan Whisper berjalan berat bersamaan pada perangkat rendah.
- Jangan mengganggu penyimpanan transaksi.
- Jangan mengganggu backup lokal.
- Jangan mengganggu native scheduler.

Kegagalan AI tidak boleh membuat NotaCopy tidak dapat digunakan.

# BAGIAN I — FINALISASI PRODUK

## 44. REGRESI DAN STABILITAS

Setelah integrasi fitur yang disetujui:

- Jalankan typecheck.
- Jalankan lint.
- Jalankan Vitest.
- Jalankan Rust test.
- Jalankan frontend build.
- Jalankan native build.
- Uji Windows.
- Uji Android.
- Uji offline.
- Uji transaksi.
- Uji pembayaran.
- Uji piutang.
- Uji pesanan.
- Uji cetak.
- Uji PDF.
- Uji backup lokal.
- Uji Google Drive.
- Uji restore merge.
- Uji scheduler.
- Uji update.
- Uji instalasi bersih.
- Uji Smart Input.
- Uji Smart Chat Standar.
- Uji Smart Chat AI.
- Uji VN.
- Uji pengelolaan model.
- Uji model gagal.
- Uji kondisi RAM rendah.

Jangan menganggap build berhasil sebagai bukti seluruh fitur berfungsi.

## 45. FINALISASI UX

Finalisasi UX adalah pemeriksaan dan stabilisasi integrasi fitur baru, BUKAN kesempatan mendesain ulang halaman yang sudah final.

Pertahankan seluruh warna existing pada terang/gelap; layout yang sudah rapi; kartu/tabel; susunan informasi/nominal; posisi tindakan; font/ukuran/radius/border/padding/spacing; header/sidebar/bottom navigation; hover/pressed/selected/fokus/loading/disabled existing.

Gunakan satu proses bersama dengan akses kontekstual yang disetujui. Pertahankan istilah/alur existing kecuali perubahan perilaku benar-benar bagian fitur yang disetujui. Jangan menerapkan seluruh temuan audit sebagai daftar perubahan otomatis.

Yang boleh bertambah: elemen Custom Item/ATK, mic/status/koreksi VN, kontrol/model category Smart AI dan elemen fitur lain yang diaktifkan. Penyesuaian layout hanya lokal dan minimum untuk menampung elemen baru, menjaga keterbacaan, keyboard, area sentuh dan responsivitas.

AI/VN menyatu dengan Smart Chat existing; tidak membuat editor transaksi/kalkulasi/pembayaran kedua. Kontrol baru harus mempunyai normal/hover/pressed/focus/selected/loading/disabled/error yang relevan dengan pola yang sama.

Bandingkan baseline sebelum/sesudah dan computed style pada empat lebar/dua tema. Kembalikan perubahan visual tidak terkait milik implementasi, tanpa rollback pekerjaan pengguna. Jika diperlukan perubahan desain existing di luar penambahan lokal, laporkan contoh konkret dan tunggu persetujuan. Tidak ada pengecualian redesign kecil/besar berdasarkan selera atau alasan teknis yang belum disetujui.

## 46. KEAMANAN DAN DATA

Periksa secara terarah:

- Integritas SQLite.
- Foreign key.
- Snapshot transaksi.
- Migrasi.
- Backup.
- Restore.
- OAuth.
- Penyimpanan credential.
- Permission Android.
- Akses file model.
- Unduhan model.
- Validasi checksum.
- File sementara.
- Input AI.
- Output AI.
- Kebocoran data pelanggan.
- Privasi audio.

Jangan mengirim data transaksi atau audio ke layanan eksternal untuk inferensi.

# BAGIAN J — LISENSI DAN DISTRIBUSI

## 47. LISENSI BASIC DAN PRO

Pertahankan keputusan existing.

Baseline Basic:

- Rp69.000 sekali bayar, menggantikan harga Basic Rp49.000 historis berdasarkan keputusan 1 Januari 2027.
- Backup lokal.
- Fungsi inti sesuai keputusan lisensi sebelumnya.

Baseline Pro:

- Google Drive Backup.
- Native background scheduler Google Drive.
- Fitur tambahan sesuai keputusan pemilik produk.

Harga Pro Rp99.000 sekali bayar berdasarkan keputusan 1 Januari 2027. Jangan mengembalikan harga sebelumnya atau menyebut harga Pro belum ditetapkan.

AI Offline dan Voice Note wajib tersedia pada rilis komersial pertama sebagai fitur Pro. Pengguna Basic tetap dapat menggunakan input manual dan Smart Chat Standar sesuai kontrak existing, tanpa mengunduh model LLM/Whisper.

Pemilik produk harus dapat mengatur fitur mana saja yang menjadi fitur Pro. AI Offline dan VN menjadi penetapan awal Pro; pembagian fitur lain tidak boleh diputuskan pengembang sendiri.

Gunakan satu daftar kemampuan/hak fitur terpusat dan matriks paket yang dapat dikelola pemilik, bukan pemeriksaan Basic/Pro yang tersebar dan sulit diubah. Mekanisme pengelolaan dapat berupa konfigurasi/alat pemilik pada tahap awal; panel pengelolaan khusus pemilik hanya dibuat setelah kebutuhan dan aksesnya ditetapkan. Ini bukan tombol Pengaturan pelanggan yang dapat mengaktifkan Pro sendiri, dan tidak otomatis memerlukan server baru.

Satu fitur tetap memakai satu implementasi domain dan workflow yang sama. Pembatasan hak fitur tidak cukup hanya menyembunyikan tombol; entry point dan operasi terkait harus memeriksa hak dengan mekanisme bersama. Mode QA dapat menguji kedua paket secara terisolasi, tanpa membocorkan sakelar QA menjadi aktivasi produksi.

Simpan identitas/versi definisi paket dan hak yang diberikan pada penerbitan lisensi. DISETUJUI: pelanggan lama tetap mendapatkan fitur yang termasuk saat membeli. Perubahan pembagian fitur untuk penjualan berikutnya tidak boleh mencabut hak lisensi yang telah terbit. Evaluasi hak menggunakan definisi pembelian tersebut, bukan hanya matriks paket terbaru. Ketentuan fitur baru yang belum termasuk atau dijanjikan saat membeli ditentukan tersendiri; jangan otomatis menjanjikan seluruh fitur masa depan.

Penambahan hak fitur tidak boleh mengubah warna, layout atau desain kontrol existing secara global. Jika diperlukan indikator/pesan fitur Pro atau pengelolaan paket, tambahkan secara lokal mengikuti Bagian0. Jangan membangun mesin transaksi, backup atau kalkulasi kedua untuk paket berbeda.

Jangan menetapkan pembatasan fitur secara sepihak.

Jangan mengubah harga Basic Rp69.000 atau Pro Rp99.000 tanpa keputusan baru pemilik.

Jangan menambahkan biaya langganan tanpa persetujuan.

## 48. SISTEM LISENSI

Rencanakan:

- Aktivasi lisensi.
- Validasi lisensi.
- Penyimpanan status lisensi.
- Hak akses fitur.
- Instalasi ulang.
- Pergantian perangkat.
- Kebijakan update.
- Penanganan lisensi tidak valid.
- Penggunaan offline.
- Pemisahan QA dan production.

Jangan menambahkan server lisensi berbayar tanpa persetujuan.

Jangan membuat fungsi inti membutuhkan internet terus-menerus.

Batas lisensi yang disetujui adalah maksimal 3 perangkat gabungan Windows dan Android per lisensi, bukan 3 perangkat untuk masing-masing platform. Cara melepas/memindahkan perangkat dan mengenali instalasi ulang belum ditetapkan. Ajukan rancangan konkret sebelum menerapkan mekanisme tersebut; jangan otomatis menganggap instalasi ulang sebagai pembelian lisensi baru.

Prinsip kebijakan update DISETUJUI 1 Januari 2027:

- Pembelian sekali bayar bukan langganan wajib.
- Perbaikan bug dan keamanan diberikan gratis untuk versi yang masih didukung.
- Peningkatan besar, fitur besar atau versi mayor ditentukan kemudian; jangan otomatis menjanjikan gratis atau menetapkan berbayar.
- Tidak ada komitmen update terus-menerus, penambahan fitur berkala atau dukungan selamanya. Kelanjutan pengembangan dievaluasi pemilik berdasarkan perkembangan produk dan penjualan.
- Durasi dukungan versi, jadwal rilis dan cara pemberitahuan akhir dukungan belum ditetapkan. Jangan membuat jangka waktu atau tanggal kedaluwarsa lisensi sepihak.
- Berakhirnya dukungan/update tidak otomatis membuat lisensi sekali bayar kedaluwarsa atau menonaktifkan aplikasi yang sudah dibeli. Kebijakan yang berbeda memerlukan keputusan eksplisit pemilik sebelum diterapkan.

Makna yang sudah dijelaskan dan diterima pemilik: jika pengembang menyediakan perbaikan kesalahan atau keamanan untuk versi yang masih dirawat, pelanggan versi tersebut tidak membayar tambahan untuk perbaikannya. Kalimat ini tidak menjanjikan pengembangan/perbaikan terus-menerus, jadwal update berkala, atau kewajiban menambah fitur selamanya. Bila pengembangan berhenti, hak menggunakan versi yang dibeli tidak otomatis dicabut; kemampuan runtime tetap bergantung pada kompatibilitas perangkat dan layanan eksternal yang dipakai, bukan jaminan semua layanan akan tersedia selamanya.

### Penjelasan lisensi untuk pengguna aplikasi

Ketika milestone lisensi diperintahkan, masukkan penjelasan berikut ke bagian informasi Lisensi dengan memakai container, tipografi, warna dan layout existing. Penambahan teks ini tidak mengizinkan redesign halaman atau penerapan sistem lisensi sekarang.

> **Lisensi dan pembaruan NotaCopy**
>
> Basic Rp69.000 dan Pro Rp99.000 dibeli sekali bayar, dengan batas maksimal 3 perangkat gabungan Windows dan Android per lisensi. AI Offline dan Voice Note merupakan fitur Pro.
>
> Pelanggan tetap mendapatkan fitur yang termasuk dalam paket saat membeli, meskipun pembagian fitur paket untuk pembelian baru berubah kemudian. Ketentuan fitur baru yang belum termasuk atau dijanjikan saat pembelian akan diinformasikan tersendiri.
>
> Pembelian memberikan hak menggunakan versi aplikasi yang dibeli sesuai paket dan ketentuan lisensinya. Berhentinya pembaruan tidak otomatis membatalkan lisensi atau menonaktifkan versi yang sudah dibeli.
>
> Jika tersedia perbaikan bug atau keamanan untuk versi yang masih didukung, perbaikan tersebut diberikan tanpa biaya tambahan. Tidak ada janji pembaruan berkala, penambahan fitur terus-menerus atau dukungan selamanya.
>
> Ketentuan peningkatan besar dan fitur baru akan ditentukan serta diinformasikan kemudian. Kemampuan aplikasi tetap bergantung pada kompatibilitas perangkat; fitur yang memakai layanan eksternal juga bergantung pada ketersediaan layanan tersebut.

Naskah di atas merangkum keputusan yang sudah diberikan. Sebelum publikasi komersial, lengkapi rincian berikut setelah pemilik mengonfirmasinya:

- Cara aktivasi, lepas/pindah perangkat dan pengenalan instalasi ulang; batas gabungan Windows/Android sudah ditetapkan.
- Durasi dukungan, cara pemberitahuan akhir dukungan dan distribusi pembaruan.

Jangan menampilkan rekomendasi atau rincian yang belum diputuskan sebagai syarat lisensi final bagi pelanggan. Jangan mengubah label simulasi menjadi lisensi aktif sebelum implementasi dan verifikasi yang sebenarnya selesai.

### Arah masa depan: PWA untuk iOS — belum diimplementasikan

Pemilik menyampaikan preferensi PWA yang sederhana untuk perangkat iOS di masa depan. Platform produk saat ini tetap Windows dan Android; pilihan arah tersebut tidak mengaktifkan milestone, menjadikan PWA syarat rilis komersial pertama, atau menetapkan iOS/macOS sebagai platform yang sudah didukung. Dukungan macOS belum ditetapkan.

Saat tahap PWA kelak diminta, ajukan cakupan fitur, penyimpanan data, backup/pemulihan, kebutuhan hosting dan perilaku offline untuk ditinjau terlebih dahulu. Gunakan kembali desain existing tanpa redesign; jangan menjanjikan kesetaraan seluruh fitur native, AI/VN, atau scheduler sebelum diuji. Rancangan lisensi PWA ditunda sesuai arahan pemilik. Tidak ada implementasi PWA yang diperintahkan oleh draf ini.

Usulan untuk dibahas jika versi web kelak disetujui: satu lisensi dapat memiliki hak lintas platform dan memakai jatah aktivasi bersama. Contoh usulan 1 Windows + 1 Android + 1 aktivasi web. Pencakupan web dalam harga Basic/Pro serta jatah 3 perangkat BELUM DISETUJUI; jangan menjual janji tersebut sekarang.

Identitas aktivasi web perlu rancangan khusus. Profil browser atau pemasangan PWA dapat menjadi unit aktivasi, tetapi tidak identik dengan perangkat fisik; jangan menghitung setiap tab atau setiap login sebagai perangkat baru. Pergantian browser, penghapusan data browser dan pemulihan aktivasi perlu ditangani tanpa menjanjikan pengenalan perangkat yang sempurna. Penyimpanan browser dapat dihapus pengguna dan mode privat biasanya menghapus data setelah sesi berakhir; lihat [MDN Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria).

Jika memakai akun/layanan aktivasi bersama, ajukan rancangan biaya, keamanan, pemulihan dan perilaku offline terlebih dahulu. Jangan menambahkan server atau kewajiban internet terus-menerus berdasarkan usulan ini. Lisensi lintas platform tidak berarti data usaha otomatis tersinkron; arsitektur penyimpanan/sinkronisasi tetap pembahasan terpisah yang belum disetujui. AI Offline, VN, cetak dan scheduler pada browser Apple harus dibuktikan kompatibilitasnya tersendiri, bukan dianggap langsung bekerja karena implementasi Windows/Android tersedia.

Bedakan prinsip yang sudah disetujui dari detail teknis yang masih terbuka:

- Update aplikasi: mengganti versi program; desain/kontrak data existing tetap dilindungi dan database harus dipertahankan melalui update/migrasi yang diuji.
- Update model AI/VN: paket model terpisah; bukan alasan mengubah aplikasi atau mengunduh file besar diam-diam.
- Cara distribusi: unduh/pasang manual atau updater; pilihan teknis belum ditetapkan, jangan menambah updater/server secara otomatis.
- Hak mendapatkan update: perbaikan bug/keamanan gratis selama versi didukung; peningkatan besar belum diputuskan; tidak ada janji update gratis selamanya.

Terangkan pilihan detail dukungan/distribusi beserta dampak penggunaan, data dan biaya kepada pemilik. Usulan tambahan harus diberi label USULAN, bukan menggantikan prinsip yang sudah disetujui. Jangan mengubah harga menjadi langganan, mewajibkan server update, menjanjikan kalender rilis atau membatasi fungsi aplikasi lama hanya karena detail update belum ditentukan.

Sistem lisensi production tetap perencanaan sampai milestone terkait diaktifkan dan rincian K02/K03 yang menjadi dependency telah ditetapkan. Keputusan harga, AI/VN Pro, pengelolaan fitur oleh pemilik dan prinsip update tidak perlu disetujui ulang. UI tambahan lisensi yang diperlukan boleh dirancang mengikuti pola existing; jangan langsung mengunci fitur, mengganti harga, mengubah layar pembelian atau mengaktifkan server berdasarkan draf ini.

## 49. DISTRIBUSI APLIKASI

Windows:

- Installer production.
- Identitas production.
- Signing.
- Versioning.
- SHA-256.
- Dokumentasi instalasi.

Android:

- APK production.
- Application ID production.
- Signing.
- VersionCode.
- VersionName.
- SHA-256.
- Dokumentasi instalasi.

Jangan menggunakan signing atau identitas QA untuk paket production.

Identitas/signing production dan jalur perpindahan data QA harus dirancang serta disetujui sebelum digunakan. Jangan mengubah ID/signing aplikasi QA existing, melakukan uninstall atau mengasumsikan data/pengaturan berpindah otomatis. Pertahankan artefak QA sebagai referensi terpisah.

Jangan memasukkan bobot model AI ke installer utama.

Jangan mendistribusikan model tanpa verifikasi hak penggunaan dan redistribusi.

# BAGIAN K — BETA TESTING

## 50. BETA TESTING PENGUSAHA FOTOCOPY

Target awal:

5–10 pengusaha fotocopy.

Jumlah peserta dapat disesuaikan.

Gunakan variasi:

- Jenis usaha.
- Jumlah transaksi.
- Komputer.
- HP Android.
- Printer.
- Kemampuan teknis pengguna.

Uji penggunaan nyata:

- Buat Nota.
- Input Manual.
- Smart Input.
- Smart Chat.
- Fotocopy.
- Print.
- Penjilidan.
- Laminating.
- Custom Item dan ATK.
- Pembayaran.
- DP.
- Piutang.
- Pesanan.
- Cetak.
- PDF.
- Backup.
- Restore.
- AI Offline jika tersedia.
- Voice Note jika tersedia.

Kumpulkan masukan:

- Kemudahan penggunaan.
- Kecepatan transaksi.
- Kesalahan input.
- Manfaat AI.
- Manfaat VN.
- Kendala perangkat.
- Fitur yang paling sering digunakan.
- Kebutuhan yang belum terpenuhi.
- Kesediaan membeli.
- Harga yang dianggap wajar.

Kelompokkan masukan:

- Bug.
- UX improvement.
- Kebutuhan inti.
- Nice to have.
- Di luar scope.

Jangan menambahkan seluruh permintaan beta secara otomatis.

# BAGIAN L — PRODUCT LAUNCH

## 51. PERSIAPAN PELUNCURAN

Siapkan:

- Installer Windows production.
- APK Android production.
- Website produk.
- Kebijakan privasi.
- Informasi lisensi.
- Informasi harga.
- Panduan instalasi.
- Panduan penggunaan.
- FAQ.
- Screenshot.
- Video tutorial.
- Demo aplikasi.
- Materi promosi.
- Informasi dukungan pelanggan.
- Mekanisme distribusi.
- Mekanisme update.

Website informasi existing:

https://ahmadfauzi9.github.io/notacopy-info/

Periksa status website aktual.

Pertahankan source aplikasi agar tidak ikut dipublikasikan ke repository informasi produk.

## 52. GOOGLE OAUTH BRANDING

Baseline:

- External.
- In production.
- Scope drive.file.
- Akun non-penguji berhasil.
- Website tersedia.
- Kebijakan privasi tersedia.
- Kepemilikan website telah diverifikasi.
- Branding verification belum selesai berdasarkan laporan terakhir.

Verifikasi status aktual.

Jangan mengubah konfigurasi Google Cloud tanpa persetujuan.

Selesaikan kebutuhan Branding sesuai proses resmi yang berlaku.

Jangan mengklaim verifikasi selesai sebelum terdapat bukti.

## 53. POSITIONING PEMASARAN

Positioning dasar:

NotaCopy adalah aplikasi nota digital khusus usaha fotocopy dan print yang membantu menghitung biaya layanan, membuat nota, mengelola pesanan, mencatat piutang, dan menjaga data usaha.

Jika Custom Item dan ATK telah tersedia:

Tambahkan kemampuan membuat nota gabungan jasa fotocopy dan penjualan ATK.

Jika Smart Chat AI dan VN telah lulus pengujian:

Gunakan sebagai pembeda pemasaran.

Contoh manfaat:

- Buat nota melalui percakapan.
- Buat nota melalui suara.
- Tidak perlu mengetik seluruh item secara manual.
- AI berjalan offline.
- Tidak membutuhkan biaya API AI berulang.

Jangan mengiklankan kemampuan yang belum terbukti.

Jangan menjanjikan AI selalu memahami seluruh instruksi tanpa koreksi.

## 54. PRODUCT LAUNCH

Peluncuran dilakukan setelah:

- Fitur wajib rilis diterima.
- Tidak ada bug kritis terbuka dalam cakupan rilis.
- Installer production tersedia.
- APK production tersedia.
- Lisensi siap.
- AI Offline dan Voice Note tersedia secara nyata, terintegrasi dengan alur existing, diuji pada platform yang didistribusikan dan diterima sesuai kriteria; placeholder atau komponen recorder saja tidak cukup.
- Dokumentasi siap.
- Backup dan restore terverifikasi.
- Pengujian beta selesai sesuai kriteria.
- Pemilik produk menyetujui peluncuran.

Keputusan 1 Januari 2027: AI Offline dan VN WAJIB pada rilis komersial pertama. Jika belum layak atau belum terverifikasi, jangan menyatakan produk siap dijual dengan janji keduanya akan menyusul. Laporkan blocker; perubahan syarat ini hanya boleh diputuskan pemilik produk.

Jangan menghapus AI dan VN dari roadmap apabila tidak menjadi bagian rilis pertama.

# BAGIAN M — MAINTENANCE

## 55. PEMELIHARAAN SETELAH PELUNCURAN

Cakupan:

- Perbaikan bug.
- Update keamanan.
- Kompatibilitas Windows.
- Kompatibilitas Android.
- Kompatibilitas printer.
- Kompatibilitas Google Drive.
- Migrasi database.
- Optimasi performa.
- Peningkatan parser.
- Peningkatan Smart Chat.
- Peningkatan model AI.
- Peningkatan transkripsi VN.
- Pengelolaan versi model.
- Evaluasi permintaan pengguna.
- Dokumentasi.
- Dukungan pelanggan.

Jangan mengubah model AI pengguna secara diam-diam.

Jangan mengunduh model baru berukuran besar tanpa persetujuan pengguna.

Pertahankan kompatibilitas transaksi dan backup lama.

Jangan memperluas produk menjadi ERP atau POS kompleks tanpa keputusan produk baru.

# BAGIAN N — URUTAN PENGEMBANGAN

## 56. ROADMAP DARI AWAL SAMPAI AKHIR

Petakan urutan berikut ke Goal dan Phase existing:

1. Fondasi aplikasi.
2. Master layanan.
3. Calculation engine.
4. Pembuatan nota.
5. Draft dan preview.
6. Transaksi dan pembayaran.
7. Piutang dan pesanan.
8. Laporan.
9. Smart Input.
10. Smart Chat Standar.
11. Context engine.
12. Fondasi Voice Note SI.07.
13. Backup lokal.
14. Restore merge.
15. Google Drive Backup.
16. Windows Task Scheduler.
17. Android WorkManager.
18. Action System dan UX Consistency.
19. Konsolidasi QA terkini.
20. Custom Item dan ATK.
21. Smart Input Enhancement.
22. Proof of concept Gemma Indonesia.
23. Benchmark Smart Chat AI.
24. Evaluasi Qwen apabila diperlukan.
25. Integrasi Smart Chat AI.
26. Proof of concept Whisper Tiny.
27. Benchmark Voice Note.
28. Integrasi Voice Note.
29. Smart AI Model Manager.
30. Optimasi AI dan VN.
31. Finalisasi UX.
32. Regresi seluruh fitur.
33. Finalisasi keamanan.
34. Lisensi Basic dan Pro.
35. Distribusi QA.
36. Beta testing.
37. Perbaikan hasil beta.
38. Installer production.
39. APK production.
40. Persiapan pemasaran.
41. Product Launch.
42. Maintenance.

Jangan menandai seluruh daftar sebagai pekerjaan baru.

Identifikasi pekerjaan yang sudah selesai.

Pertahankan ID dan status existing.

Jangan mengulang milestone yang sudah diterima.

## 57. URUTAN PEKERJAAN AKTIF

Prioritas berdasarkan kondisi terakhir:

Tahap A:

Konsolidasi QA 0.1.9 dan pengujian native tertunda.

Tahap B:

Custom Item dan ATK.

Tahap C:

Smart Input Enhancement dan Smart Chat Standar.

Tahap D:

Eksperimen Smart Chat AI Offline.

Tahap E:

Integrasi Smart Chat AI jika model layak.

Tahap F:

Eksperimen dan integrasi Voice Note Offline.

Tahap G:

Smart AI Model Manager.

Tahap H:

Finalisasi dan regresi.

Tahap I:

Lisensi dan distribusi.

Tahap J:

Beta testing.

Tahap K:

Product Launch.

Tahap L:

Maintenance.

Eksperimen AI dan VN yang terisolasi dapat dipersiapkan tanpa mengubah fitur production.

Kalimat ini hanya mengatur cara menjalankan milestone eksperimen SETELAH diperintahkan, bukan izin memulainya saat konsolidasi atau review prompt. Jangan mengunduh model, menambah dependency, mengaktifkan mic atau menyentuh produk sebelum tahap tersebut diaktifkan.

Jangan mencampur perubahan AI besar dengan build konsolidasi QA apabila dapat menyulitkan identifikasi regresi.

Jika Custom Item belum tersedia, eksperimen AI dapat menggunakan layanan existing terlebih dahulu.

Integrasi penuh AI dengan ATK dilakukan setelah domain Custom Item tersedia.

Jangan menjalankan seluruh roadmap sekaligus.

Selesaikan pekerjaan per milestone dengan bukti pengujian dan acceptance gate.

# BAGIAN O — BATAS SCOPE

## 58. FITUR DI LUAR PRIORITAS

Jangan mengimplementasikan tanpa persetujuan:

- Cloud AI.
- API AI berbayar.
- Server AI.
- Training AI.
- Fine-tuning AI.
- Sinkronisasi multi-device.
- POS retail lengkap.
- Stok.
- Gudang.
- Supplier.
- Barcode.
- Harga modal.
- Akuntansi kompleks.
- Payroll.
- Marketplace.
- Arsip.
- iOS.
- Web multi-tenant.
- Refund kompleks.
- Chatbot umum.
- Model AI besar yang tidak sesuai target perangkat.

Jangan melakukan:

- Reset database.
- Penghapusan data QA.
- Penghapusan data production.
- Redesign atau perubahan visual existing di luar penambahan fitur/penyesuaian lokal yang dibatasi Bagian0, termasuk perubahan warna atau layout yang sudah rapi.
- Refactoring tanpa kebutuhan.
- Pengulangan Goal selesai.
- Perubahan business rules tanpa persetujuan.
- Perubahan schema tanpa kebutuhan dan persetujuan.
- Pemasangan software sistem tanpa persetujuan.
- Push GitHub tanpa instruksi.

# BAGIAN P — DOKUMENTASI DAN KONTINUITAS

## 59. MASTER_CONTEXT.MD

Perbarui:

- Identitas produk.
- Target pengguna.
- Platform.
- Arsitektur.
- Prinsip.
- Business rules.
- Keputusan penting.
- Batas scope.
- Referensi roadmap.
- Keputusan AI Offline.
- Keputusan Voice Note.

Jangan membuat dokumen duplikat apabila dokumen sejenis sudah tersedia.

## 60. ROADMAP.MD

Setiap milestone harus memiliki:

- ID.
- Nama.
- Tujuan.
- Status.
- Prioritas.
- Dependency.
- Cakupan.
- Di luar scope.
- Deliverable.
- Acceptance criteria.
- Bukti penyelesaian.
- Risiko.
- Blocker.
- Keputusan yang diperlukan.

Pertahankan struktur Goal dan Phase existing.

Pastikan AI Offline dan Voice Note tercantum secara eksplisit.

Pastikan Custom Item dan ATK tercantum.

Pastikan roadmap tidak berhenti pada Google Drive Backup.

Roadmap harus mencakup sampai peluncuran dan maintenance.

## 61. PROGRESS.MD

Perbarui:

- Versi terkini.
- Build terkini.
- Goal aktif.
- Phase aktif.
- Pekerjaan selesai.
- Pekerjaan aktif.
- Pekerjaan tertunda.
- Blocker.
- Pengujian belum selesai.
- Langkah berikutnya.

Gunakan bukti aktual.

Jangan mencatat fitur sebagai selesai hanya karena direncanakan.

## 62. DECISIONS.MD

Catat keputusan:

- Offline-first.
- SQLite.
- Restore merge.
- Native scheduler.
- Pemisahan QA dan production.
- Action System terbaru.
- AI Offline dan VN wajib pada rilis komersial pertama sesuai keputusan 1 Januari 2027.
- Basic Rp69.000, Pro Rp99.000 sekali bayar; harga lama menjadi historis/SUPERSEDED.
- Batas maksimal 3 perangkat gabungan Windows dan Android per lisensi; detail aktivasi/perpindahan/pengenalan instalasi ulang belum final. Pelanggan lama mempertahankan fitur yang termasuk saat membeli.
- AI Offline dan VN masuk fitur Pro; pemilik dapat mengatur pembagian fitur paket secara terpusat.
- Perbaikan bug dan keamanan gratis selama versi didukung; peningkatan besar ditentukan kemudian; tanpa janji update terus-menerus. Durasi dukungan/distribusi belum final; fitur yang termasuk saat pembelian pelanggan lama tetap dipertahankan. Pembahasan implementasi lisensi ditunda pemilik.
- Custom Item dan ATK.
- Smart Chat Standar.
- Parser existing.
- Context engine existing.
- Gemma Indonesia sebagai kandidat utama.
- Koreksi penyebutan 111M menjadi kandidat 270M berdasarkan repository.
- Qwen2.5 0.5B sebagai alternatif.
- Qwen3 0.6B sebagai alternatif.
- Qwen2.5 1.5B dan 3B sebagai kandidat evaluasi tambahan.
- llama.cpp.
- Whisper Tiny multilingual Q5_1.
- Whisper Tiny Q8_0 sebagai alternatif.
- Whisper Tiny standar dan Base sebagai alternatif.
- whisper.cpp.
- Tidak ada training.
- Tidak ada fine-tuning.
- Model diunduh terpisah.
- AI tidak menghitung harga.
- AI tidak menyimpan transaksi otomatis.
- AI tidak mengakses database langsung.
- Lisensi model wajib diverifikasi.
- Smart Chat dan VN dikelola secara independen.

Bedakan:

- Keputusan yang sudah disetujui.
- Koreksi teknis.
- Kandidat eksperimen.
- Usulan tambahan.
- Keputusan production yang belum ditetapkan.

## 63. TESTING.MD

Tambahkan atau perbarui:

- Pengujian QA terkini.
- Custom Item.
- Smart Input.
- Smart Chat Standar.
- Smart Chat AI.
- Context engine.
- Structured output.
- Validasi AI.
- Voice Note.
- Pengelolaan model.
- Benchmark.
- Offline testing.
- Low-memory testing.
- Native runtime.
- Regresi transaksi.
- Regresi backup.
- Regresi scheduler.

Jangan menandai pengujian belum dilakukan sebagai PASS.

## 64. DOKUMENTASI KHUSUS SMART AI

Buat atau perbarui:

`docs/AI_OFFLINE_AND_VOICE_ROADMAP.md`

Jika dokumen sejenis sudah tersedia, gunakan dokumen existing.

Isi:

- Tujuan.
- Keputusan historis.
- Kandidat model.
- Prioritas model.
- Runtime.
- Lisensi.
- Distribusi.
- Arsitektur hybrid.
- Context engine.
- System prompt.
- Few-shot.
- Structured output.
- Smart Chat.
- Voice Note.
- Smart AI Model Manager.
- Resource management.
- Benchmark.
- Acceptance criteria.
- Risiko.
- Blocker.
- Status eksperimen.
- Keputusan yang belum final.

Jangan menghapus rencana AI Offline hanya karena sedang tidak aktif.

## 65. AGENTS.MD

Gunakan AGENTS.md sebagai petunjuk ringkas untuk sesi Codex berikutnya.

Instruksikan agar setiap sesi:

1. Membaca MASTER_CONTEXT.md.
2. Membaca ROADMAP.md.
3. Membaca PROGRESS.md.
4. Membaca DECISIONS.md yang relevan.
5. Mengidentifikasi Goal dan Phase aktif.
6. Memeriksa status implementasi.
7. Tidak mengulang pekerjaan selesai.
8. Tidak mengganti keputusan yang telah disetujui.
9. Tidak mengerjakan fitur DEFERRED tanpa arahan.
10. Memperbarui dokumentasi setelah perubahan signifikan.

Jangan menyalin seluruh roadmap ke AGENTS.md.

Sertakan ringkasan larangan mengganti desain existing, kewajiban membaca docs/UI_UX.md, dan izin penambahan elemen fitur baru secara lokal. AGENTS.md tidak boleh meniadakan instruksi pengguna terbaru atau menganggap seluruh kandidat fitur telah diimplementasikan.

Gunakan referensi agar dokumentasi tidak terduplikasi.

# BAGIAN Q — PELAKSANAAN MASTER PROMPT

## 66. LANGKAH PERTAMA

Bagian ini baru berlaku setelah pemilik produk memberi instruksi eksplisit untuk MENJALANKAN prompt. Pada saat penyusunan draf ini, jangan menjalankannya.

Tahap pertama terbatas pada konsolidasi dokumentasi:

- Baca konteks dan docs/UI_UX.md; verifikasi baseline source/paket/native terpisah.
- Identifikasi Goal/Phase, fitur selesai, QA tertunda, Custom Item/ATK existing dan penambahan yang diperlukan.
- Bedakan parser/Smart Chat existing, recorder source parsial, STT/LLM yang belum terimplementasi.
- Petakan roadmap sampai maintenance tanpa mengulang milestone selesai.
- Catat izin penambahan fitur/UI lokal dan larangan mengubah desain existing pada Bagian0.
- Catat status K01–K07 secara terpisah: K01 disetujui; K02 menetapkan harga, AI/VN Pro dan pengelolaan fitur oleh pemilik; K03 menetapkan batas3perangkat dan prinsip update. Hanya rincian yang memang belum ditetapkan tetap terbuka. Jangan membuat keputusan atas nama pemilik.
- Perbarui hanya dokumen konsolidasi yang relevan setelah tahap ini diperintahkan.

Pada tahap konsolidasi, DILARANG mengubah source UI/CSS/domain/native, build EXE/APK, install/update aplikasi, mengunduh model/runtime, mengubah database, mengganti identitas/signing, mengubah Google Cloud, commit atau push GitHub.

Setelah laporan Bagian69 selesai, BERHENTI dan tunggu arahan milestone berikutnya. Jangan menganggap daftar prioritas atau izin scope fitur sebagai instruksi menjalankan semua tahap.

## 67. LANGKAH IMPLEMENTASI BERIKUTNYA

Setelah konsolidasi:

Implementasi berikut hanya dimulai setelah pemilik memilih/mengaktifkan milestone. Jangan melanjutkan otomatis dari laporan konsolidasi. Izin penambahan UI fitur pada Bagian0 tetap berlaku tanpa meminta ulang setiap tombol/field; keputusan baru hanya untuk perubahan di luar scope atau K01–K07 yang benar-benar menjadi dependency.

- Selesaikan pekerjaan aktif yang telah disetujui.
- Pertahankan baseline stabil.
- Pisahkan perubahan berdasarkan milestone.
- Lakukan eksperimen AI secara terisolasi ketika memasuki tahap AI.
- Unduh Gemma dan Whisper Tiny sesuai kebutuhan eksperimen.
- Gunakan model alternatif hanya apabila kandidat utama gagal.
- Integrasikan model hanya setelah kelayakan terbukti.
- Lakukan build QA setelah integrasi.
- Jalankan regresi yang relevan.
- Laporkan hasil aktual.

Jika ditemukan pekerjaan QA yang memerlukan tindakan pemilik produk, laporkan secara spesifik.

Jangan meminta pemilik produk mengulang pengujian yang sudah memiliki bukti PASS dan tidak terdampak perubahan.

## 68. ATURAN PELAPORAN

Instruksi tambahan pemilik 1 Januari2027: **setiap selesai pengembangan atau perbaikan, tampilkan posisi tahap aktual dan roadmap pengembangan berikutnya sesuai master prompt ini**. Bedakan pekerjaan selesai, sisa tahap, rekomendasi berikutnya, milestone belum diaktifkan dan pekerjaan ditunda. Jangan menyatakan seluruh tahap selesai karena satu perbaikan lulus.

Setiap pekerjaan harus melaporkan:

- Goal.
- Phase.
- Tujuan.
- Scope.
- File yang diubah.
- Perubahan implementasi.
- Pengujian yang dijalankan.
- Hasil pengujian.
- Bukti runtime.
- Blocker.
- Keterbatasan.
- Risiko.
- Pekerjaan belum diverifikasi.
- Path artifact jika dibuat.
- Versi build.
- Langkah berikutnya.

Untuk AI tambahkan:

- Nama model aktual.
- Repository.
- Revision model.
- Jumlah parameter.
- Format.
- Kuantisasi.
- Ukuran file aktual.
- Checksum.
- Lisensi.
- Runtime.
- Akurasi.
- Latensi.
- Peak RAM.
- Kompatibilitas Windows.
- Kompatibilitas Android.
- Kualitas percakapan.
- Kualitas structured output.
- Kualitas transkripsi.
- Alasan model diterima atau ditolak.

Jangan mengarang hasil benchmark.

Jangan mengklaim model production-ready tanpa bukti.

Untuk setiap perubahan UI fitur baru, laporkan elemen yang ditambahkan, alasan kebutuhan, file/style terkait, screenshot sebelum/sesudah, state interaktif dan area existing yang tetap. Bukti Git checkpoint membantu perbandingan, bukan pengganti persetujuan pemilik atau bukti regresi.

## 69. LAPORAN AWAL YANG WAJIB DIHASILKAN

Setelah konsolidasi dokumentasi, tampilkan:

1. Versi NotaCopy aktual.
2. Goal dan Phase aktif.
3. Daftar fitur selesai.
4. Daftar fitur belum selesai.
5. Daftar pengujian tertunda.
6. Roadmap awal sampai akhir.
7. Posisi Custom Item dan ATK.
8. Posisi Smart Input.
9. Posisi Smart Chat Standar.
10. Posisi Smart Chat AI Offline.
11. Posisi Voice Note.
12. Posisi Smart AI Model Manager.
13. Kandidat model AI dan VN.
14. Risiko dan dependency.
15. Posisi lisensi.
16. Posisi beta testing.
17. Posisi Product Launch.
18. Dokumen yang diperbarui.
19. Keputusan yang membutuhkan persetujuan.
20. Rekomendasi milestone implementasi berikutnya.

Gunakan tabel status yang jelas.

Pisahkan pekerjaan yang sudah disetujui dari usulan baru.

Setelah konsolidasi dokumentasi dan laporan awal selesai, berhenti.

Tunggu arahan pemilik produk sebelum memulai milestone implementasi berikutnya.

Pisahkan dengan tegas: (1) izin arah fitur dan penambahan UI lokal yang sudah diberikan, (2) instruksi menjalankan milestone yang belum diberikan, (3) keputusan K01–K07 yang sudah disetujui atau masih terbuka menurut tabel0.6. Jangan menanyakan ulang persetujuan umum Custom Item/ATK, mic VN, kewajiban AI/VN pada rilis pertama, harga paket atau batas3perangkat; tanyakan hanya rincian yang belum ditentukan dan relevan.

# TUJUAN AKHIR

NotaCopy menjadi aplikasi nota digital khusus usaha fotocopy yang:

- Ringan.
- Cepat.
- Mudah digunakan.
- Offline-first.
- Akurat.
- Aman terhadap kehilangan data.
- Mendukung jasa fotocopy dan ATK.
- Mendukung Smart Input.
- Mendukung Smart Chat natural.
- Mendukung AI Offline.
- Mendukung Voice Note Offline.
- Tidak membutuhkan biaya API AI berulang.
- Tidak membutuhkan training model.
- Mempertahankan calculation engine existing.
- Mendukung Windows dan Android.
- Siap dijual kepada pengusaha fotocopy.

Pemilik produk telah memerintahkan pelaksanaan pada 1 Januari2027. Pelaksanaan dimulai hanya dengan konsolidasi dokumentasi/roadmap berdasarkan repository aktual dan laporan Bagian69. Setelah konsolidasi, berhenti menunggu arahan milestone berikutnya; tidak ada implementasi semua fitur, download model atau build native otomatis.
