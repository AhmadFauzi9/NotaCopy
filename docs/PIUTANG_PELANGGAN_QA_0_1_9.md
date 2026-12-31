# Piutang hanya berdasarkan pelanggan — QA 0.1.9

31 Desember 2026. Versi tidak dinaikkan. Siap untuk tinjauan web, bukan paket distribusi.

## Audit source aktual

- `PaymentsPage.tsx` semula memilih cabang pelanggan atau InvoiceList embedded. Kontrol di toolbar dan state/props pengelompokan dibuang; kartu pelanggan, tabel desktop, ringkasan, pencarian serta logika pembayaran dipertahankan.
- Baseline aktual hanya mempunyai pencarian dan pilihan Pelanggan/Nota. Dropdown Belum lunas/Semua nota, status, tanggal dan urutan **tidak ada di UI sebelum pekerjaan ini**. Tidak dihapus atau ditambahkan kembali. `receivableView.ts` dan tes filter unpaid/all/status/tanggal/sort tetap utuh. Daftar awal tetap nota aktif belum lunas seperti baseline. Ini membedakan kemampuan domain dari kontrol UI yang benar-benar tersedia.
- `groupPaymentTransactions` memakai `receivableIdentity`: ID pelanggan master jika ditemukan; fallback satu nota jika identitas master tidak ada. Nama sama tidak otomatis digabung. Tidak ada perubahan identitas/database.
- Pencarian nama/nomor tetap menyaring nota sebelum pengelompokan; pencarian nomor salah satu nota Budi memperlihatkan cakupan nota itu, bukan diam-diam seluruh nota. Ringkasan atas tetap berdasarkan cakupan existing, bukan berubah karena pencarian.
- `PaymentGroupDialog` menyediakan bills, pay, detail, history dan cancel. `PaymentDialog` tetap satu form/proses addPayment, termasuk validasi nominal, lock dan pemuatan data aktual. Koreksi tetap di Piutang, CancelPayment dengan alasan dan audit existing.
- Browser memakai MockTransactionRepository; native memakai SqliteTransactionRepository melalui `createRepositories(isNative)`. Tidak ada perubahan jalur backup/Drive/native.

## Perubahan

1. Piutang selalu pelanggan. State/props/cabang Nota dilepas dari halaman ini; InvoiceList tetap tersedia pada Transaksi dan tidak dihapus.
2. Alias Belum Lunas/unpaid/group=nota masuk Piutang pelanggan. Identitas nota pada state shortcut masih diteruskan lewat mekanisme requestedId existing.
3. Satu tagihan aktif: Bayar langsung, label Bayar, ikon dompet, hijau token existing. Tidak ada tombol Lihat tagihan tambahan. Banyak tagihan: Lihat tagihan di area existing. Menu riwayat/detail/koreksi tetap. Setelah pembayaran jumlah tagihan menentukan tindakan secara reaktif.
4. Demo Budi Santoso: customerId `cus-budi-demo`, nota `NC-001029`–`NC-001031`, nilai50.000/100.000/50.000, dibayar0/25.000/25.000, sisa150.000. Layanan fotokopi/print/jilid; status Dalam proses/Selesai. Snapshot harga dan riwayat demo disediakan. Enam nota demo existing tetap, urutan fixture lama tetap untuk kompatibilitas tes. Mock repository menghitung nomor berikutnya dari issuedNumbers existing sehingga nomor demo baru tetap unik.
5. Penambahan hanya pada seed mock dan daftar pelanggan mock. Tidak menulis ke repository native, tidak melakukan migrasi/seed usaha. Constructor baru membuat satu salinan seed; list() tidak menambahkan ulang. Pembayaran browser pengujian memakai konteks terisolasi dan tidak menetap; halaman review baru tetap kondisi awal.

## File produk

- `src/features/payments/PaymentsPage.tsx`
- `src/features/invoice/TransactionWorkspace.tsx`
- `src/features/invoice/transactionNavigation.ts`
- `src/repositories/mock/data.ts`
- `src/repositories/mock/MockTransactionRepository.ts`
- `src/styles/receivable-cards.css` — tambahan warna hijau hanya `.receivable-pay-button`, tidak mengubah aturan layout.

Tes ditambah pada `customerOnlyDemo.test.ts`, navigasi diperbarui, ekspektasi agregasi demo pada calculations.test.ts disesuaikan untuk tiga nota baru. Rumus perhitungan tidak diubah.

## Bukti visual dan batas

[Galeri sebelum/sesudah](http://localhost:5173/artifacts/piutang-customer-only/review.html) memuat 8 baseline dan 8 hasil halaman (320/399/768/1440, terang/gelap), serta daftar tiga tagihan Budi dan dialog pembayaran. File di `artifacts/piutang-customer-only/`.

Computed style kartu existing dibandingkan: font, warna teks, background, padding, border, radius dan gap untuk identitas, judul, nominal dan tombol cocok; background/ink/border Bayar dikecualikan sesuai persetujuan hijau. Tidak ada CSS layout kartu/panel nominal yang diganti. Perbedaan data demo menyebabkan ringkasan dan daftar bertambah sesuai seed, bukan redesign.

Hash CSS Pesanan dan PaymentGroupDialog cocok baseline. `OrdersPage.tsx` berubah eksternal setelah snapshot05:21; timestamp05:24 dan perubahan pada badge/import terdeteksi. Pekerjaan Piutang tidak menulis file tersebut dan tidak mengembalikannya. Karena itu tidak mengklaim hash seluruh Pesanan identik. Diff `src-tauri` kosong. Tidak mengubah scheduler, schema, identitas aplikasi atau sertifikat.

## Hasil aktual

| Pemeriksaan | Hasil |
|---|---|
| Typecheck, lint | PASS |
| Vitest | PASS491tes/64file |
| Rust serial | PASS74,1ignored |
| Frontend build | PASS; warning chunkPDF besar existing |
| Browser customer-only | PASS8kombinasi ukuran/tema; pencarian nama/nomor, alias URLlama, tiga nota/nominal, pembayaran3→2→1→0, riwayat dan tanpa overflow |
| Pembayaran sebagian/koreksi | PASS2tema; klik ganda tidak menambah dua pembayaran; alasan koreksi wajib; sisa kembali benar |
| Identitas sama nama berbeda, filter domain unpaid/all/status/tanggal, pencegahan pembayaran ganda | PASSVitest existing dan regresi baru |
| Isolasi demo/native | PASSunit pemilihan repository; seed hanya source mock, adapter native tidak berubah |
| EXE/APK baru | TIDAK DIBUAT |
| Perangkat Windows/Android nyata revisi ini | NOT VERIFIED |

Percobaan awal tes gagal karena ekspektasi navigasi lama dan nilai/index fixture demo yang bertambah; diperbaiki dengan mempertahankan posisi enam fixture lama serta memperbarui agregasi yang memang bertambah. Pemeriksaan integritas seluruh OrdersPage tidak PASS karena perubahan eksternal, bukan disembunyikan sebagai berhasil. Tidak melakukan pengujian OAuth/WorkManager nyata pada perangkat.

## Hal yang belum diuji perangkat

Persistensi setelah aplikasi native ditutup/dibuka, upgrade tanpa hilang data, input keyboard Android, UI pada WebView aktual, backup terjadwal runtime dan pemulihan ke perangkat. Hasil host/browser tidak menggantikan skenario perangkat S01–S08. Penyederhanaan pembatalan pengerjaan terpisah tetap ditunda.

Panduan: [Uji web pelanggan](UJI_WEB_PIUTANG_PELANGGAN_QA_0_1_9.md).

Tambahan visual:8stress-test label nama panjang pada DOM browser terisolasi PASS tanpa overflow dan tombol tetap dapat dijangkau. Ini bukan perubahan data pelanggan/persistensi. Bukti `long-name-results.json` dan `after/long-name-*.png`.
