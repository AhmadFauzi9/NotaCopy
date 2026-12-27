# Preview, cetak dan PDF nota

## Hasil validasi Goal 03

Receipt Design Simplification V1.3 menata tabel hitam putih untuk kertas lebar dan rincian vertikal untuk thermal. Setiap baris layanan memakai tarif aktual yang tersimpan; fotokopi mencetak kuantitas dan tarif satu/dua sisi secara terpisah. Metadata tier/override hanya ditampilkan pada detail internal transaksi dan tidak disertakan oleh renderer pelanggan/PDF.

PDF dan render print diuji pada A4, A5, A6, F4 210 × 330 mm, Thermal 58/80 mm dan Custom dengan 50 item, teks panjang, logo, diskon dan pembayaran. PDF diperiksa dengan PDF.js; nota panjang berpaginasi tanpa kehilangan item. Print memakai `window.print()` WebView2. Preview native berhasil dibuka dan dibatalkan; pengiriman job dari UI NotaCopy dan hasil printer fisik belum diverifikasi.

PDF receipt disimpan lewat command native dan dibuka lagi dari filesystem. Native Save/Open dialog, overwrite, pemilih logo dan pembukaan dengan aplikasi PDF eksternal masih perlu checklist manual. Untuk WhatsApp pengguna menyimpan lalu melampirkan PDF secara manual.

## Sumber nota

Preview, cetak, simpan PDF dan cetak ulang memakai `ReceiptDocument` yang disusun dari transaksi tersimpan dan snapshot item. Tarif master yang berubah sesudah transaksi tidak mengubah nominal nota historis. Status belum bayar/sebagian/lunas mengikuti pembayaran yang valid. Print atau reprint tidak membuat transaksi baru dan tidak mengubah status pembayaran.

## Ukuran halaman

Renderer dan PDF menerima A4 (210 × 297 mm), A5 (148 × 210 mm), A6 (105 × 148 mm), F4 (210 × 330 mm), thermal 58 mm dan 80 mm, serta Custom sesuai template. Dimensi thermal memakai lebar nominal dan panjang dinamis berdasarkan isi. Margin template diaplikasikan pada preview/PDF. Ukuran halaman yang dapat dipilih driver dan hasil potong tetap bergantung pada driver/printer Windows.

## Cetak Windows

Tombol **Cetak nota** membuka jalur print WebView2 (`window.print()`), lalu pengguna memilih printer/opsi melalui antarmuka yang disediakan WebView2 dan Windows. Aplikasi tidak memasang driver sendiri. Ketersediaan ukuran, orientasi, salinan dan pembatalan dialog bergantung driver dan belum diuji pada printer fisik di sesi ini. Print diterima/dikirim bukan bukti bahwa kertas fisik berhasil keluar.

**Cetak ulang nota** pada arsip menggunakan model dan snapshot invoice yang sama; aksi ini tidak mencatat pembayaran dan tidak mengganti nomor nota.

## PDF dan berbagi

PDF dibuat lokal dengan pdfmake dan font Roboto yang ikut dibundel. Di Tauri, dialog simpan Windows memilih path; file yang ada meminta konfirmasi sebelum ditimpa. Dialog dapat dibatalkan. Setelah menyimpan, pengguna dapat memilih membuka PDF. Di browser, file diunduh melalui browser. Tidak ada layanan cloud.

Untuk WhatsApp, simpan PDF lalu lampirkan sendiri melalui WhatsApp Desktop/Web. NotaCopy tidak mengirim pesan atau lampiran otomatis dan tidak menyatakan pengiriman berhasil.

Browser E2E memeriksa header `%PDF-`, penanda akhir `%%EOF`, dan MediaBox lebar 80 mm. Belum ada pembukaan PDF oleh reader eksternal atau pembandingan cetak fisik. Ikuti checklist pada `TESTING.md` untuk validasi manual.

## Batas kompatibilitas

Driver printer menentukan ketersediaan ukuran kertas, margin minimum, orientasi, jumlah salinan dan perilaku thermal. NotaCopy tidak menjanjikan semua ukuran berjalan di semua printer. USB, LAN, Wi-Fi atau Bluetooth dapat dipakai hanya jika perangkat dikenali Windows sebagai printer kompatibel. Printer ESC/POS khusus dan driver sendiri tidak termasuk.
