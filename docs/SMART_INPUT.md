# Smart Input NotaCopy

Status: Goal SI diizinkan pada26Desember2026. Smart Chat/Dynamic Form termasuk workflow v2 telah diverifikasi browser dan native QA Windows/Android. Benchmark/model suara ditunda sesuai pilihan pengguna; tidak ada klaim SmartVoice transkripsi selesai. SI.01-SI.10 mengikuti penomoran prompt Goal SI terbaru; tabel lama di bawah menjadi riwayat rancangan. Lihat SMART_INPUT_IMPLEMENTATION.md dan PROGRESS.md.

## Tujuan dan batas

Memasukkan nota melalui bahasa Indonesia sehari-hari dengan Smart Chat, form pelengkap, dan Voice Note offline opsional. Input manual dan cepat tetap tersedia. Fokus penerapan hanya usaha fotokopi/print NotaCopy. Pemisahan komponen memungkinkan penggunaan kembali inti normalisasi/parser di masa depan, tanpa membangun produk usaha lain atau refactor besar sekarang.

Parser berbasis aturan lokal menjadi prioritas. Tidak memerlukan API AI berbayar atau layanan cloud. Whisper.cpp multilingual hanya kandidat STT; keputusan dibuat setelah uji Tiny, Base, dan varian terkuantisasi. Model suara merupakan paket opsional agar installer utama tetap ringan. Pembaruan rancangan ini tidak memasang dependency, mengubah database, atau menambah implementasi fitur.

## Arsitektur konseptual

Alur: Chat UI / Voice Input → Speech-to-Text Adapter (khusus suara) → teks yang dapat dikoreksi → Input Normalizer → Intent Parser → usulan perubahan item → Business Rules Adapter → Dynamic Form bila belum lengkap → Calculation Engine yang sudah ada → rekap draft → konfirmasi → Transaction Engine dan repository yang sudah ada.

| Komponen | Tanggung jawab dan batas |
| --- | --- |
| Chat UI | Input teks, pesan klarifikasi, koreksi, undo dan rekap. Tidak menulis SQLite langsung. |
| Voice Input | Rekam Voice Note dengan tindakan mulai/berhenti/batal; izin mikrofon saat digunakan. Tidak merekam latar. |
| Speech-to-Text Adapter | Kontrak konseptual transcribe(audio, bahasa, pembatalan) → teks, segmen dan indikator ketidakpastian bila tersedia; implementasi platform terpisah. Tidak menentukan tarif atau menyimpan nota. |
| Input Normalizer | Normalisasi angka, satuan, sinonim, singkatan dan salah ketik umum memakai kamus berversi; menjaga teks asli dan asal setiap nilai. |
| Intent Parser | Aturan deterministik untuk tambah/ubah/hapus item, pembayaran, diskon dan konfirmasi; menghasilkan kandidat dan bagian ambigu, tidak mengarang nilai. |
| Dynamic Form | Menampilkan hanya field yang belum lengkap/ambigu: radio sisi/mode, angka, layanan aktif dan ukuran kertas. |
| Business Rules Adapter | Menghubungkan kandidat layanan/ukuran ke katalog dan memvalidasi parameter sesuai aturan NotaCopy. Tidak menghitung ulang rumus atau menggandakan engine. |
| Calculation Engine | Menggunakan `src/domain/calculationEngine.ts`: calculateCopy, calculatePrint, calculateUnit dan validasi yang sudah ada. |
| Transaction Engine | Istilah konseptual untuk application service/provider/repository nota yang sudah ada; mengelola draft, pembayaran, snapshot, nomor atomik dan persistensi final. Bukan engine pengganti baru. |

Inti normalisasi dan parser berbentuk fungsi murni, terpisah dari React/Tauri, dengan konfigurasi kosakata dan daftar slot. Aturan fotokopi, ukuran kertas dan harga berada di adapter NotaCopy. Jangan membuat framework lintas usaha sebelum ada kebutuhan nyata.

### Kontrak data rancangan

- NormalizedInput: teks asli, teks normalisasi, token, rentang asal teks dan sumber teks/suara.
- ParsedIntent: jenis tindakan, referensi item, kandidat service ID/paper ID, mode halaman atau lembar, jumlah/rangkap, sisi, override masing-masing sisi, diskon/pembayaran, nilai yang belum pasti dan slot yang hilang.
- PendingChange: ID tindakan sesi, revisi draft asal, perubahan yang diusulkan dan alasan klarifikasi; belum menjadi transaksi tersimpan.
- Hasil kalkulasi memakai CalculationResult/PriceSnapshot yang ada. LineItem, Transaction, Payment dan customer ID tetap mengikuti model saat ini.

Kontrak ini belum berupa schema SQLite. Teks percakapan/audio tidak dimasukkan ke payload transaksi atau backup secara otomatis. Jika kelak perlu persistensi sesi/rekaman, tentukan tujuan, retensi dan migration melalui keputusan terpisah. Draft yang sengaja disimpan memakai repository draft yang ada; status percakapan yang belum disimpan harus dijelaskan saat keluar.

## Workflow

1. Pengguna memilih input manual/cepat atau Smart Input. Smart Input tidak mengambil alih halaman secara otomatis.
2. Pengguna mengetik pesan atau merekam Voice Note. Untuk suara, tampilkan teks transkripsi yang dapat diperiksa dan diedit sebelum diterapkan.
3. Normalizer/parser memecah satu pesan menjadi satu atau beberapa usulan item. Masing-masing mempunyai identitas sementara agar koreksi tidak salah sasaran.
4. Cocokkan ke katalog aktif. Jika ada beberapa kandidat atau data kurang, tampilkan pertanyaan singkat dan Dynamic Form di dekat item terkait. Informasi yang sudah jelas tidak ditanyakan ulang.
5. Jalankan validasi dan calculation engine yang sama. Rekap memperlihatkan item, ukuran, jumlah/sisi, total, pembayaran dan sisa/kembalian; berubah setelah input yang valid diterapkan.
6. Pengguna dapat mengoreksi teks, mengubah field, membatalkan usulan atau undo perubahan terakhir sebelum penyimpanan final. Referensi seperti “yang kedua” mengacu ke daftar terlihat; referensi ambigu diklarifikasi.
7. Lanjutkan ke penyelesaian nota yang ada: pelanggan opsional, diskon, catatan, tenggat, uang diterima, metode, preview, simpan draft, simpan, atau simpan dan cetak.
8. Penyimpanan final selalu melalui konfirmasi eksplisit pada rekap terbaru. Perintah “simpan” hanya membuka konfirmasi; transkripsi atau pesan masuk tidak melakukan commit otomatis. Klik berulang menggunakan perlindungan penyimpanan yang sudah ada.
9. Cetak hanya setelah commit berhasil dan menggunakan transaksi tersimpan; pembatalan print tidak menghapus nota. Error simpan mempertahankan input agar bisa dicoba kembali tanpa klaim berhasil.

Undo sesi tidak membatalkan transaksi final atau pembayaran historis. Sesudah commit, koreksi dan pembatalan masuk workflow arsip/pembayaran yang sudah ada beserta konfirmasi dan histori. Pembatalan sesi tidak boleh menandai nota historis dibatalkan.

## Contoh perintah dan klarifikasi

Tarif contoh tidak ditanam sebagai aturan; seluruh harga otomatis berasal dari katalog lokal.

| Pesan | Interpretasi atau pertanyaan |
| --- | --- |
| “Fotokopi A4 7 halaman 3 rangkap bolak balik” | Copy mode halaman; engine menghasilkan 9 lembar dua sisi dan 3 satu sisi. |
| “Fotokopi A4 100 lembar satu sisi” | Copy manual 100 satu sisi, nol dua sisi; tarif grosir ditentukan engine untuk item ini. |
| “Fotokopi A4, 3 lembar satu sisi dan 2 lembar dua sisi” | Satu item dengan jumlah sisi eksplisit. |
| “Print warna A3 10 halaman satu rangkap satu sisi, tambah jilid spiral 2 buku” | Dua usulan item jika katalog memiliki kecocokan; satuan jilid harus sesuai katalog. |
| “Print 20” | Tanyakan jenis print, satuan jumlah, ukuran dan sisi yang belum jelas; jangan menebak. |
| “Fotokopi 20 lembar bolak balik” | Tanyakan apakah 20 lembar fisik atau 20 halaman sumber sebelum menghitung. |
| “Yang kedua ganti A5” | Ubah ukuran item kedua lalu hitung ulang dengan katalog A5; jika target tidak ada, minta pilih item. |
| “Harga satu sisi 777, dua sisi 888 untuk item pertama” | Override per sisi hanya untuk item pertama. |
| “Tarif dua sisi otomatis lagi” | Reset override dua sisi pada item terpilih; override satu sisi tetap berlaku. |
| “Diskon 10 persen, bayar dua puluh ribu tunai” | Usulan diskon nota dan uang diterima, tampilkan rekap sebelum simpan. |
| “DP 20 ribu” | Usulan pembayaran awal; metode yang belum jelas dilengkapi. Bukan status lunas manual. |
| “Atas nama Bu Rina” | Nama opsional untuk nota; jangan memilih/menggabungkan customer ID berdasarkan nama saja. |
| “Undo”, “batalkan item kedua”, “simpan” | Undo draft, usulan hapus item, atau buka konfirmasi final sesuai konteks, bukan perintah SQL. |

## Normalisasi dan validasi

- Bentuk seperti “dua puluh”, “20”, “20 rb”, “20 ribu”, “Rp20.000” dikenali sesuai konteks kuantitas/uang; “20k” perlu kamus dan konteks. Bentuk “1,5”, “1.000”, “seratus lima puluh” serta pemisah desimal/ribuan harus diuji; bentuk ambigu ditanyakan.
- Sinonim awal rancangan: fotokopi/fotokopi salah ketik umum/fc, lembar/lbr, halaman/hal, rangkap/rkp, bolak balik/dua sisi. “Copy” tidak otomatis berarti rangkap jika bisa berarti layanan. Normalisasi tidak boleh mengganti nama orang atau kode layanan secara agresif.
- Fuzzy matching hanya mengusulkan kandidat katalog; kandidat yang tidak unik, harga, ukuran atau angka meragukan wajib diklarifikasi. Layanan nonaktif tidak dipilih otomatis. Layanan belum dikenal diarahkan ke pemilihan layanan/custom yang sudah tersedia, tanpa membuat master baru.
- Jumlah halaman/rangkap dan kuantitas memakai bilangan bulat valid sesuai engine; nol boleh untuk salah satu sisi manual bila total lembar valid. Tarif Rupiah integer nonnegatif; kosong berarti otomatis, nol override eksplisit tetap nol.
- Mode halaman dan lembar fisik tidak dijumlahkan bersamaan. Halaman ganjil dihitung per rangkap oleh engine. Tarif satu dan dua sisi independen.
- Harga berdasarkan layanan/ukuran dan grosir All-Units per item tetap sama. Jangan menggabungkan item atau pesan sehingga mengubah acuan grosir tanpa tindakan eksplisit pengguna.
- Override satu sisi tidak mengubah dua sisi atau master. Diskon setelah harga grosir/override; batas dan pembulatan mengikuti engine. Jangan mengoreksi tarif pengguna otomatis atau mengembalikan warning batas grosir yang sudah dihapus.
- Pembayaran, DP, pelunasan, kembalian dan piutang mengikuti business logic saat ini. Status pesanan terpisah dari pembayaran; jangan menandai lunas hanya karena teks “lunas” tanpa nilai pembayaran valid dan konfirmasi.
- Memilih pelanggan tersimpan memakai ID dan konfirmasi kandidat. Kesamaan nama tidak cukup untuk menggabungkan identitas/piutang. Transaksi anonim tetap tersedia.
- Jika katalog berubah selama sesi, revalidasi usulan baru dan tampilkan perubahan harga sebelum konfirmasi. Jangan menghitung ulang snapshot historis secara diam-diam.
- Simpan final melalui service/repository native yang sama: nomor atomik, snapshot aktual, payment/history dan rollback. SQLite gagal tidak boleh beralih ke mock/localStorage secara tersembunyi.

## Voice dan evaluasi STT

Voice Note adalah rekaman pendek yang dikirim pengguna untuk ditranskripsi, bukan percakapan mikrofon terus-menerus. Paket/model tidak wajib untuk Smart Chat. Jika tidak tersedia, tampilkan input teks dan alasan singkat; tidak memakai STT cloud sebagai fallback.

Pada SI.07, bandingkan kandidat whisper.cpp multilingual Tiny dan Base, masing-masing tanpa kuantisasi serta varian kuantisasi yang kompatibel. Catat versi engine/model, lisensi, asal/checksum paket, ukuran unduhan/terpasang, RAM puncak, CPU, waktu cold/warm start, latensi/rasio waktu nyata, akurasi kata dan terutama angka/nominal/ukuran/sisi, kebisingan mesin fotokopi, aksen serta nama/kode layanan. Uji Windows dan perangkat Android kelas target; catat panas/baterai dan kegagalan/cancel. Tidak mengasumsikan model English-only cocok untuk bahasa Indonesia.

Ambang performa, ukuran maksimum rekaman dan perangkat minimum ditetapkan dari benchmark dan disetujui sebelum memilih kandidat. Model harus tersedia lokal agar pengujian offline sah. Jangan menyatakan kandidat final atau angka performa tanpa bukti. Paket opsional memerlukan pemeriksaan integritas, kompatibilitas versi, ruang kosong, kegagalan pemasangan dan penghapusan paket yang tidak menghapus data transaksi. Distribusi/download dan hak redistribusi ditinjau saat subfase terkait; tidak dipasang sekarang.

## Risiko dan pengendalian

| Risiko | Penanganan rancangan |
| --- | --- |
| Salah dengar angka, sisi atau ukuran | Tampilkan transkripsi dan rekap; klarifikasi ambiguitas; konfirmasi final eksplisit. |
| Parser terlalu percaya hasil cocok | Simpan asal nilai dalam sesi; tampilkan kandidat; tidak ada threshold keyakinan sebagai izin commit. |
| Koreksi salah item/hasil STT terlambat | Referensi ID/revisi draft; batalkan pekerjaan lama dan tolak hasil yang revisinya usang. |
| Save ganda atau kegagalan sebagian | Reuse perlindungan save/transaction/rollback; simpan dan cetak memakai satu nota. |
| Beban model di Android | Benchmark beberapa model/perangkat, paket opsional, cancel dan fallback teks. |
| Mikrofon ditolak atau terputus | Pesan sederhana, retry atau ketik; input yang sudah ada tidak hilang. |
| Audio mengandung data pribadi | Proses lokal; tanpa isi audio/chat di log/debug/analytics; rekaman sementara dibersihkan setelah selesai/batal sesuai kebijakan yang disetujui. |
| Konten input berbahaya | Perlakukan seluruh teks sebagai data, escape UI; tidak menjalankan perintah sistem/SQL atau mengubah izin dari pesan. |
| Banyak formulir dan klik | Form hanya untuk slot relevan, fokus keyboard, radio jelas, total mudah dijangkau; uji operasional nyata. |

## Subfase SI.01–SI.10

Semua berstatus DIRENCANAKAN. Pekerjaan dokumentasi ini tidak menyatakan SI.01 selesai atau memberi izin implementasi otomatis.

| Subfase | Pekerjaan | Bukti penerimaan sebelum lanjut |
| --- | --- | --- |
| SI.01 Kebutuhan dan corpus | Kumpulkan contoh fiktif, kosakata, ambigu/koreksi, target platform dan metrik usability; sepakati keputusan terbuka. | Corpus berlabel dan checklist skenario disetujui. |
| SI.02 Normalizer | Angka/uang/satuan/sinonim/salah ketik, pemetaan asal, batas input. | Unit test deterministik positif/negatif/ambigu; tidak merusak nama/kode. |
| SI.03 Parser aturan | Intent, multi-item, konteks target koreksi dan slot yang hilang. | Corpus test memisahkan hasil pasti, ambigu dan tidak dikenali; tidak mengarang nilai. |
| SI.04 Chat dan Dynamic Form | Prototype UI, klarifikasi relevan, radio/angka/katalog, desktop/mobile dan keyboard. | Browser mock E2E, pemeriksaan aksesibilitas dan usability input sederhana/ambigu. |
| SI.05 Integrasi NotaCopy | Adapter katalog, engine bersama, rekap, override, pembayaran, draft dan customer ID. | Paritas hasil dengan input manual termasuk snapshot dan batas grosir; belum commit otomatis. |
| SI.06 Koreksi dan konfirmasi | Undo/cancel, konfirmasi final, simpan/cetak, error/retry dan histori. | Native SQLite QA: save ganda, rollback, restart, laporan dan piutang konsisten. |
| SI.07 Benchmark suara | Uji kandidat Tiny/Base multilingual dan kuantisasi, performa/akurasi/lisensi/paket opsional. | Laporan benchmark Windows/Android dan keputusan teknologi/ambang disetujui; belum mengunci whisper.cpp. |
| SI.08 Voice Note | Izin mikrofon, rekam/batal, adapter STT terpilih, koreksi transkripsi dan paket opsional. | Uji offline nyata, model hilang/rusak, deny izin, cancel, privacy dan fallback teks. |
| SI.09 Integrasi perangkat | Lifecycle, keyboard, back, tugas STT tertunda, pemulihan draft dan alur print/PDF yang sudah didukung. | Native Windows/Android QA terpisah, restart/background serta catatan perangkat/printer yang diuji. |
| SI.10 Validasi dan penyerahan | Regression menyeluruh, usability, dokumentasi, kinerja, scope dan keputusan paket. | Matriks PASS/FAIL/BLOCKED/NOT VERIFIED, bukti tidak ada regresi dan persetujuan rilis. |

## Acceptance criteria goal

1. Chat teks bekerja offline tanpa API berbayar; manual/cepat tetap dapat digunakan ketika Smart Input/voice tidak tersedia.
2. Satu pesan beberapa layanan menghasilkan item yang benar tanpa penggabungan grosir diam-diam. Semua slot ambigu diklarifikasi sebelum item/final dianggap siap.
3. Dynamic Form hanya meminta data relevan, memakai radio untuk sisi/mode dan angka valid; nyaman keyboard/touch dan tidak overflow di desktop/mobile.
4. Input yang sama melalui manual, chat, form dan suara terkoreksi menghasilkan jumlah, tarif, diskon, total, pembayaran, kembalian dan piutang sama dari engine bersama.
5. Kasus 7 halaman × 3 rangkap bolak-balik menghasilkan 9 lembar dua sisi dan 3 satu sisi; regression juga mencakup genap, manual, print, jasa satuan, grosir 99/100/499/500, per ukuran, override satu/kedua sisi, reset, diskon dan input tidak sah.
6. Koreksi/undo/cancel sebelum commit menjaga item yang tepat; setelah commit menggunakan histori dan workflow transaksi yang ada. Hasil async usang tidak menimpa koreksi baru.
7. Simpan final selalu memerlukan konfirmasi eksplisit pada rekap terakhir; duplicate submit tidak membuat nota/pembayaran ganda; error DB tidak memberi sukses palsu atau fallback mock.
8. Snapshot historis, customer ID, pelanggan anonim, piutang, laporan, pembayaran dan nomor atomik bertahan setelah restart SQLite QA. Master tarif berubah tidak merusak histori.
9. Benchmark STT dan keputusan kandidat tersedia sebelum integrasi; model opsional, transkripsi dapat dikoreksi, mode offline/izin/cancel/kegagalan teruji pada perangkat nyata.
10. Pengujian typecheck/lint/unit/browser/build dan Rust/native/perangkat yang relevan lulus; keterbatasan fisik/Android dilaporkan sesuai bukti. Dokumentasi dan matriks penerimaan lengkap.

## Keputusan terbuka dan urutan roadmap

- Basic/Pro, jadwal implementasi, kandidat STT/model final, ukuran/retensi rekaman, target perangkat minimum dan ambang performa belum diputuskan. Jangan menebak atau memasukkan biaya fitur sekarang.
- Prioritas utama tetap menutup pekerjaan Phase 06/07 dan pending verification Goal 03. Goal Smart Input merupakan jalur tambahan yang pelaksanaannya dijadwalkan dengan persetujuan setelah prasyarat relevan siap, bukan pengganti Phase 08–11 atau izin memulai fase tersebut.
- SI.02–SI.06 dirancang dapat dikembangkan tanpa model suara setelah implementasi disetujui; SI.07–SI.09 bergantung pada hasil benchmark, toolchain dan runtime platform. Tidak membuat scaffold/dependency STT pada pembaruan ini.
- Referensi: [Roadmap](ROADMAP.md), [Aturan bisnis](BUSINESS_RULES.md), [Workflow](WORKFLOW.md), [Pengujian](TESTING.md), dan [Progres](PROGRESS.md).

### Penyerahan Smart Chat — 26 Desember 2026
SI.01–SI.06 selesai untuk cakupan terdokumentasi; browser, executable Windows QA dan ARM64 Android QA lulus workflow Smart Chat, Dynamic Form, draft, final-save dan persistensi sesi setelah restart. SI.07 recorder PARTIAL; SI.08 STT ditunda pengguna; SI.09–SI.10 Chat/build PASS tetapi pengujian suara belum selesai. Goal SI penuh belum ditutup dan Goal 05 tidak dimulai. Matriks akhir, lokasi artifact, ukuran APK dan bukti: [SMART_INPUT_IMPLEMENTATION.md](SMART_INPUT_IMPLEMENTATION.md), TESTING.md dan PROGRESS.md. T08 Windows bersih dan pengujian ketahanan nyata tetap NOT VERIFIED.
### Optimalisasi Smart Input dan audit data bersama
Lihat [SMART_INPUT_UX_AUDIT.md](SMART_INPUT_UX_AUDIT.md). Form hanya meminta parameter yang kurang; informasi dikenali dapat diubah dari ringkasan. Mobile memakai chat/composer/rekap lipat dan satu total; desktop chat dan rekap berdampingan. Semua item memakai katalog/engine/workspace/repository yang sama. Undo kosong dinonaktifkan, respons dipendekkan, kontrol Voice Note disembunyikan sampai transkripsi tersedia. Tidak mengubah aturan harga/schema; tidak mengunduh model. Hasil browser/native/keyboard/artifact dicatat aktual di TESTING.md/PROGRESS.md; Goal 05 tidak dimulai.
## Peningkatan v2 - konteks dan riwayat
Parser konteks dipisahkan pada domain/conversation.ts; normalisasi/alias dan pencocokan satu edit untuk kata nama layanan minimal lima huruf memakai katalog aktif. Pencocokan samar hanya membantu nama, meminta pemeriksaan; tidak menebak angka, nominal, ukuran atau pembayaran. Beberapa kandidat menampilkan pemilihan, bukan commit diam-diam.

Form pending/applied/cancelled memakai identitas pesan dan item. Membuka riwayat tidak menjalankan kalkulasi transaksi baru atau menambah item. Form yang diterapkan dapat diedit; item dihapus/undo ditampilkan tidak aktif. Riwayat dibatasi 40 entri terbaru (termasuk pesan dan kartu); satu pesan maksimal 15 usulan agar form belum selesai tidak terbuang. Ini batas sesi UI, bukan batas jumlah item nota (tetap 500). Undo terbatas 10 perubahan sesi dan tidak dipulihkan sebagai operasi finansial setelah restart. Model/audio/Smart Voice masih ditunda pengguna.

Konteks/riwayat tersimpan sebagai metadata editor versi1 pada payload JSON yang sudah tersedia, termasuk draft. Tidak ada migration/schema baru. Finalisasi hanya menyimpan item/snapshot/histori bisnis; metadata percakapan tidak ikut nota final. Lihat WORKFLOW_V2.md untuk grammar dan pengujian.


Workflowv2.1 mengganti form otomatis panjang menjadi percakapan bertahap; form tersedia melalui Edit isian/Edit Item. Rincian implementasi dan aturan harga terdapat di SMART_INPUT_IMPLEMENTATION.md dan BUSINESS_RULES.md. Suara tetap ditunda.
