# Tahap B — Custom Item dan ATK

Tanggal: 1 Januari 2027. Versi pengembangan tetap QA 0.1.9. Tahap B diaktifkan pemilik setelah perbaikan Smart Chat, mendahului pengujian native Tahap A. **Hasil source/web siap ditinjau; belum menjadi paket Windows/Android baru atau penerimaan perangkat.**

## Hasil pengembangan

Pada **Buat Nota → Item nota** tersedia tombol **Custom / ATK**. Pada mode Smart Input, tombol yang sama tersedia ketika **Rekap item** dibuka. Tombol membuka dialog memakai pola modal, input, pilihan dan tombol existing.

Pengguna mengisi nama, jenis Barang/Jasa, jumlah, satuan dan harga satuan. Satuan yang disediakan: pcs, buah, lembar, pak, dus, set, buku dan jasa. Subtotal memakai engine satuan existing. Harga kosong ditolak; Rp0 sah setelah persetujuan layanan gratis existing.

- Tanpa mencentang **Simpan ke daftar layanan**: item hanya ikut nota/draft, tidak menambah master.
- Dengan mencentang pilihan tersebut lalu menekan **Tambah ke nota**: master ikut disimpan dan dapat dipilih lagi, termasuk melalui Smart Chat. Tidak perlu menunggu nota final untuk tindakan simpan master yang dipilih secara eksplisit ini.
- **Batal**, Escape atau klik area luar sebelum submit tidak menulis item/master. Selama proses submit berjalan, penutupan ditahan agar proses tidak ditinggalkan di tengah.
- Jika penyimpanan master gagal, item tidak ditambahkan. Form tetap terbuka dengan pesan kesalahan; retry tidak membuat item/master ganda dalam pengujian yang dijalankan.
- Snapshot inline menyimpan nama, jenis, satuan, harga serta konfigurasi yang dipakai item. Perubahan master kemudian tidak menimpa snapshot tersebut.
- Item baru bisa diedit melalui editor item existing. Nama Barang/Jasa untuk item ini dapat diperbaiki, jumlah dan harga mengikuti kontrol existing. Ukuran kertas dan label sisi cetak tidak dipaksakan pada item Barang/Jasa baru.
- Jika pengguna memilih Ganti layanan pada item baru, harga manual/kertas barang sebelumnya tidak dibawa ke layanan pengganti. Jumlah, identitas item dan diskon dipertahankan; ukuran kertas mengikuti layanan yang dipilih. Kasus barang→fotokopi serta barang→jasa mempunyai regresi domain, dan barang→fotokopi diuji melalui browser.

Tidak ada stok, barcode, supplier, harga modal, laba per barang, server, model AI atau sistem transaksi kedua.

## Arsitektur dan kompatibilitas data

`Service.kind='unit'`, `InvoiceDraftItem.customService`, engine, snapshot, repository, checkout, pembayaran dan receipt renderer existing dipakai kembali. Metadata opsional `itemType: goods|service` ditambahkan pada Service dan PriceSnapshot. Nilai tersebut mengikuti payload JSON katalog/transaksi/workspace existing; **tidak ada ALTER TABLE, migrasi SQL atau tabel baru**.

Audit `src-tauri/src/lib.rs` menunjukkan katalog disimpan sebagai JSON pada app_settings, transaksi menyimpan payload lengkap dan snapshot pricing JSON; backup/restore existing memindahkan data tersebut. Source native tidak diubah. Data lama tanpa itemType tetap valid. Ini merupakan bukti kontrak source dan regresi host; roundtrip item baru melalui aplikasi native terpasang dan backup/restore native **belum diverifikasi**.

Item sekali pakai tetap memiliki identitas sendiri. Master mempunyai identitas/kode unik; nama master sama setelah trim/perbandingan huruf besar-kecil ditolak untuk mencegah penambahan tidak sengaja. Pilihan memakai sekali saja tetap diperbolehkan. Tidak ada penggabungan pembayaran atau perubahan identitas pelanggan.

Harga eksplisit pada dialog merupakan snapshot item. Saat memakai master melalui daftar layanan atau Smart Chat tanpa override, perhitungan grosir existing tetap berlaku dan konfigurasi master pada saat pemilihan dibawa sebagai snapshot inline. Nomor nota, aturan DP/lunas, status pengerjaan, koreksi dan pembatalan pembayaran tetap mengikuti workflow existing.

## Perlindungan desain

Baseline sebelum perubahan: 8 screenshot pada lebar 320/399/768/1440, masing-masing terang/gelap. Snapshot hash source juga disimpan sebelum implementasi, termasuk perubahan Smart Chat pengguna yang belum dikomit.

Perubahan visual terbatas pada:

1. Tombol Custom / ATK pada heading Item nota.
2. Dialog penambahan fitur baru dengan komponen existing.
3. Isian/label khusus item Barang/Jasa baru, tanpa ukuran kertas atau tulisan satu/dua sisi yang tidak relevan.

Tidak mengubah CSS global, warna/token, header, sidebar, bottom navigation, kartu transaksi/pesanan/piutang atau struktur checkout. Perbandingan computed style komposer, pemilih layanan, kartu layanan, judul halaman dan bilah bawah cocok dengan baseline pada 8 kombinasi, dengan pembulatan geometri 0,001px untuk menghindari noise floating point. Ini bukan sertifikasi pixel-perfect seluruh aplikasi.

Screenshot dialog 399 gelap dan halaman 399 terang diperiksa secara visual. Pemeriksaan rekap Smart Input mencakup overflow/overlap heading yang sekarang berisi tombol baru. Bukti berada di `src-tauri/target/custom-atk-2027-01-01/` (lokal, diabaikan Git).

## Pengujian aktual

| Pemeriksaan | Hasil |
|---|---|
| Seluruh Vitest | PASS_AUTO: 578 tes, 69 file; 42 regresi fitur baru |
| Typecheck dan lint | PASS_AUTO, exit 0 |
| Frontend build | PASS_AUTO; warning chunk >500kB existing |
| Seluruh Rust library `drive-windows-qa` | PASS_AUTO: 91 lulus, 1 ignored; bukan uji perangkat baru |
| Custom/ATK browser | PASS_BROWSER: 8 kombinasi lebar/tema, nota campuran, DP, detail, simpan master, reload katalog, Smart Chat dan batal |
| Edit nota DP dan duplikat | PASS_BROWSER pada 399 terang; item/snapshot tetap dan pembayaran tidak disalin ke draft |
| Gagal simpan/retry, Rp0 dan Ganti layanan | PASS_BROWSER pada 399; storage gagal disimulasikan hanya dalam context browser QA terisolasi |
| Rekap Smart Input | PASS_BROWSER: 8 kombinasi; tombol baru terjangkau, tanpa overlap, koreksi jumlah memperbarui item yang sama |
| Regresi angka/ambigu Smart Chat | PASS_BROWSER: 8 kombinasi existing; kasus angka salah/klarifikasi tetap berjalan |
| PDF | File PDF preview nyata dibuat di browser, dibuka dengan parser PDF pada host; nama, satuan, nominal, DP dan sisa sesuai |
| Diskon barang | PASS_BROWSER pada399 dan PDF diekstrak: harga kotorRp10.000, diskonRp1.000, totalRp9.000; potongan tampil satu kali |
| Aplikasi Windows/Android terpasang, printer fisik, backup/restore berisi item baru | NOT VERIFIED untuk revisi ini; tidak build/install paket |

Contoh yang dibuktikan: 5 pcs Pulpen @Rp2.000 + 1 jasa antar @Rp5.000 + 10 lembar fotokopi @Rp300 = **Rp18.000**. DP Rp3.000 menghasilkan **sisa Rp15.000**. PDF berasal dari preview sebelum commit, sehingga nomor draft sebelum alokasi final mengikuti perilaku existing; bukan klaim pencetakan fisik atau PDF final pada perangkat.

Ruang kerja dan transaksi demo browser tidak dianggap data native yang bertahan setelah restart perangkat. Penyimpanan master browser setelah reload diverifikasi secara terpisah; unit test repository menguji serialisasi/pemuatan workspace. Tidak ada transaksi usaha, akun Google, jadwal usaha atau backup pengguna dipakai untuk percobaan.

Hambatan yang diperbaiki selama pengujian: master Barang/Jasa tidak lagi diminta disimpan sebagai layanan baru oleh Smart Chat; edit inline custom tidak lagi meminta keputusan master sekali lagi. Tes fixture grosir sempat memakai tier pertama mulai10 yang tidak valid menurut aturan existing; fixture dikoreksi menjadi mulai1, tanpa mengubah engine. Assertion browser juga disesuaikan untuk render asinkron dan perpindahan ke tab Draft existing setelah duplikasi, bukan mengubah UI agar tes lulus.

## File terdampak

Regresi tambahan memeriksa diskon pada renderer Barang/Jasa baru: baris harga harus memakai subtotal kotor, lalu diskon ditampilkan terpisah. Perbaikan dibatasi pada snapshot itemType baru; renderer item lama dan rumus keuangan existing tidak diubah. Bukti tambahan `discount-results.json`, `custom-item-discount.pdf` dan `discount-pdf-text.txt`.

- Baru: `src/domain/customItem.ts`, `src/domain/customItem.test.ts`, `src/features/invoice/CustomItemDialog.tsx`.
- Integrasi: models, invoiceSession, invoiceCalculation, receiptDocument dan InvoiceBuilder.
- Smart Input: adapter, parser, followUp, numericInput serta SmartInputPanel. Perubahan terarah untuk snapshot, satuan baru dan edit inline; perlindungan angka salah sebelumnya tetap dipertahankan.
- QA: `scripts/custom-atk-smoke.mjs`, `custom-atk-failure-smoke.mjs`, `custom-atk-smart-recap-smoke.mjs`, `custom-atk-discount-smoke.mjs`.
- Dokumentasi: laporan ini, panduan web, CSV hasil serta konteks/roadmap/progress/decisions/testing/UI_UX.

Tidak ada perubahan Rust/Kotlin/schema/dependency, versi, application ID, signing, scheduler atau engine perhitungan dasar. Tidak uninstall/reset database, build EXE/APK, unduh model, commit atau push. Paket r7/code1014 lama tidak memuat fitur baru ini.

## Bukti dan batas hasil

Direktori bukti: `src-tauri/target/custom-atk-2027-01-01/`. Berisi before.json/source-before.json, screenshot before/after/dialog/preview/smart-recap, log perintah, browser-results.json, failure-retry-results.json, smart-recap-results.json, custom-items.pdf, pdf-text.txt, pdf-verification.json dan source-verification.json. CSV: [HASIL_UJI_CUSTOM_ITEM_DAN_ATK.csv](HASIL_UJI_CUSTOM_ITEM_DAN_ATK.csv).

Belum ada bukti native fitur baru, keyboard fisik/IME, printer fisik atau restore merge berisi metadata baru pada paket terpasang. Pengujian host/schema existing tidak disamakan dengan hal tersebut. Proses terputus tepat setelah simpan master tetapi sebelum workspace tersimpan juga belum diuji native; master dapat sudah tersimpan karena tindakan tersebut terpisah dari penyimpanan nota final. Tidak ada klaim exactly-once seluruh kondisi power-loss.

## Posisi dan roadmap berikutnya

**Tahap B: implementasi source dan QA web selesai untuk ditinjau; penerimaan pemilik serta native masih menunggu.** Urutan berikut tetap dibedakan dari instruksi pelaksanaan:

1. A — pengujian paket source terbaru, termasuk Custom/ATK, ikon, backup lokal dan gap scheduler. Menunggu instruksi build/native.
2. C — sisa peningkatan Smart Input/Chat Standar: corpus bahasa, katalog dan konteks; perbaikan angka yang sudah lulus tidak dibangun ulang.
3. D–E — eksperimen lalu integrasi AI Offline setelah kelayakan model/runtime terbukti.
4. F–G — VN Offline dan pengelolaan model.
5. H — stabilisasi; I — lisensi/distribusi (pembahasan lisensi ditunda).
6. J–L — beta, peluncuran setelah seluruh gate termasuk AI/VN Pro diterima, lalu pemeliharaan.

PWA iOS tetap arah masa depan. Tidak menjalankan tahap berikut otomatis. Panduan tinjauan: [PANDUAN_UJI_WEB_CUSTOM_ITEM_DAN_ATK.md](PANDUAN_UJI_WEB_CUSTOM_ITEM_DAN_ATK.md).

## Penyempurnaan berikutnya: katalog tersimpan

Atas permintaan pemilik, Barang ATK/Jasa kini dapat dikelola langsung di Pengaturan dan dipilih dari kelompok kartu tersendiri. Harga otomatis dipakai kembali; tidak perlu input manual berulang. Hasil terbaru 584 Vitest/70 file dan browser 8 kombinasi. Rincian: [laporan katalog](KATALOG_BARANG_JASA_QA_0_1_9.md). Jumlah 578 tes di atas adalah riwayat sebelum penyempurnaan ini.
