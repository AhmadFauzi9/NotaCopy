# Audit Sumber Data & Optimalisasi Smart Input

26 Desember 2026. Cakupan: Smart Chat/Dynamic Form dan tata letak, tanpa perubahan schema, calculation engine, rumus, dependency, atau implementasi Smart Voice.

| Data/proses | Sumber yang dipakai bersama | Hasil audit |
| --- | --- | --- |
| Master layanan, aktif/favorit, harga grosir | DemoProvider/useDemo → CatalogRepository | InvoiceBuilder meneruskan services yang sama ke SmartInputPanel, parser dan DynamicForm. Tidak ada katalog Smart tersendiri. |
| Ukuran aktif/default | paperSizes dari provider yang sama | Manual memilih default aktif, kemudian ukuran aktif pertama untuk nota baru. Smart memakai ukuran yang dikenali; bila belum jelas, pengguna memilih melalui form. Penanda bawaan pada opsi berasal dari katalog yang sama. Sesi lama tetap mempertahankan pilihannya. |
| Tarif per ukuran, satu/dua sisi dan override | domain/invoiceCalculation.itemCalculation | Manual, composer cepat, adapter Smart dan preview Dynamic Form menggunakan helper yang sama. Tidak ada tarif permanen atau perkalian tarif dua sisi dari satu sisi di Smart. |
| Harga grosir/diskon/perhitungan | domain/calculationEngine | Parser menghasilkan input, bukan nominal. Aturan All-Units dan ganjil per rangkap tidak diubah. |
| Item, checkout, draft, pembayaran | InvoiceBuilder dan InvoiceDraftItem yang sama | Chat memperbarui workspace yang sama; konfirmasi final tetap lewat checkout. |
| Penyimpanan | createRepositories: SQLite native; mock hanya browser | Smart tidak mengakses storage dan tidak menambahkan repository atau fallback produksi. |
| Snapshot historis | LineItem.calculation dari result.snapshot | Perubahan master digunakan pada kalkulasi baru; payload nota lama tidak ditulis ulang oleh perubahan katalog. |

Favorit adalah pintasan UI pada manual/cepat. Smart tidak memilih salah satu dari beberapa layanan ambigu hanya karena favorit; pengguna mengklarifikasi. Ini perbedaan interaksi, bukan master harga berbeda. Service tidak memiliki field default terpisah; tidak menambah aturan/model baru. Referensi data mock pada unit test adalah fixture, bukan sumber katalog runtime Smart.

## Perubahan interaksi

- Fotokopi: layanan yang belum pasti dipilih, lalu ukuran/sisi/jumlah yang kurang.
- Fotokopi A4: ukuran dan layanan menjadi ringkasan editable; hanya sisi dan jumlah diminta.
- Fotokopi A4 satu sisi: hanya jumlah lembar menjadi isian utama.
- Pesan lengkap dan valid langsung menambah item.
- Ringkasan yang sudah dikenali memiliki tindakan Ubah untuk layanan, ukuran, mode, sisi dan jumlah. Ubah Harga tetap menyediakan dua input independen dan reset otomatis.
- Tidak ada pesan negatif pada form baru yang sekadar belum lengkap. Validasi angka ditampilkan sesudah kolom terkait disentuh/ditinggalkan. Input ambigu tetap diklarifikasi, bukan ditebak.

## Tata letak

Percakapan dan Dynamic Form berada pada satu area scroll. Composer berada di bawah area chat dan mengikuti visual viewport/WebView melalui useChatViewport. Pada layar sempit total hanya satu, rekap dapat dibuka/ditutup di atas percakapan, serta Simpan Draft dan Bayar/Simpan tetap tersedia. Saat mengetik pada layar pendek, judul/tab/header chat diringkas sementara agar composer mendapat ruang. Desktop tetap percakapan kiri dan rekap kanan.

Undo dinonaktifkan saat tidak ada perubahan yang dapat diurungkan atau nota telah diubah lewat input lain. Tidak mengirim pesan berulang dari Undo kosong. Respons sistem dipendekkan. VoiceInput tidak dipasang pada UI selama transkripsi ditunda; kode adapter/recorder tetap tersimpan untuk pengembangan berikutnya. Tidak mengunduh model atau meminta mikrofon.

Percakapan/proposal/undo tetap sementara; item yang sudah diterapkan memakai pemulihan sesi editor dan draft lama. Metode tampilan dapat kembali ke manual saat restart; item, jumlah, tarif override, catatan dan pembayaran workspace tetap dipulihkan. Tidak mengklaim log percakapan dipersistensikan.

## Bukti dan batas

Folder docs/testing/smart-ux berisi screenshot sebelum/sesudah dan hasil JSON. shared-*-result.json membandingkan input manual/chat setelah mengubah tarif melalui UI Layanan & Harga. *-result.json memeriksa konteks form, Undo, satu total, rekap, percakapan panjang, dan layout lima ukuran. Uji viewport yang dipersempit dipisahkan dari pengujian IME Android fisik. Native memakai paket/database QA terpisah; katalog QA dipulihkan sesudah pengujian.

Hasil native, APK, keyboard dan batas aktual dilengkapi pada PROGRESS.md/TESTING.md setelah build dan pengujian. Jangan menganggap rencana pengujian sebagai PASS. Goal SI tetap membawa penundaan STT/benchmark; Goal 05 tidak dimulai.
## Penyerahan optimalisasi Smart Input

Audit data bersama dan alur form tersedia di [SMART_INPUT_UX_AUDIT.md](SMART_INPUT_UX_AUDIT.md). Browser, Windows QA dan Android QA membuktikan master yang diubah lewat UI dipakai manual/chat dengan hasil sama, termasuk grosir, override independen dan halaman/rangkap. Nota historis tidak berubah. Seluruh 121 unit test lulus; hasil native/draft/restart tercatat pada TESTING.md dan PROGRESS.md.

Kontrol Voice Note sekarang disembunyikan sesuai permintaan. Bagian dokumentasi lama yang menjelaskan recorder di UI adalah riwayat implementasi, bukan kontrol yang masih terlihat pada build terbaru. STT/model tetap ditunda. Satu total dan tindakan editor menggantikan ringkasan Smart yang berulang. Form yang sudah dikenali dipadatkan menjadi ringkasan editable; hanya isian kurang/yang sedang dikoreksi ditampilkan.
## Hasil akhir dan artifact

| Kriteria | Hasil |
| --- | --- |
| Katalog, tarif, engine dan repository bersama | PASS audit dan pengujian UI perubahan master browser/Windows/Android |
| Tarif normal/grosir/override/halaman-rangkap manual sama dengan chat | PASS; shared-*-result.json dan 121 unit test |
| Form hanya meminta yang kurang, ringkasan editable, tanpa error awal | PASS browser/Windows/Android |
| Chat-first, satu total, rekap lipat, desktop berdampingan | PASS enam kondisi viewport native dan browser |
| Draft/DP/diskon/preview/final-save/restart/snapshot historis | PASS skenario tercatat; baseline bisnis QA tidak berubah |
| Keyboard Android portrait fisik | PASS pengguna, mInputShown=true, batas DOM dan screenshot |
| Rotasi sensor fisik HP / perangkat lain | NOT VERIFIED; viewport portrait/landscape native PASS |
| Voice Note/STT/model | DITUNDA; kontrol disembunyikan, tidak mengunduh model |

Windows QA: [notacopy-smart-ux-qa.exe](../src-tauri/target/lifecycle-qa/notacopy-smart-ux-qa.exe). APK ARM64 QA: [app-arm64-release.apk](../src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release.apk), sudah terpasang pada HPQA. Ukuran13.303.041byte, +1.024byte dari13.302.017byte sebelumnya (+0,0077%). Model suara tidak disertakan. Rincian ukuran/checksum di testing/android/apk-size-current.json dan testing/smart-ux/delivery-result.json.

Screenshot [sebelum Android](testing/smart-ux/before-android-device-current.png), [sesudah Android](testing/smart-ux/after-android-device.png), [keyboard fisik](testing/smart-ux/android-keyboard-device.png), [desktop](testing/smart-ux/after-windows-1440x1000.png). Bukti draft/final/restart terbaru berada di testing/smart-input/; audit dan layout di testing/smart-ux/.

APK final dibersihkan hanya cache packaging generated dan dipasang ulang, kemudian seluruh suite Android dijalankan ulang. Pemeriksaan keyboard dilakukan pada source/frontend yang sama sebelum packaging ulang; tidak ada perubahan UI antara keduanya. Tidak mengklaim rotasi fisik, semua keyboard, cleanWindowsinstall atau STT lulus. InstallerWindowslama tidak diperbarui pada pekerjaan ini; executableQA baru tersedia. Tidak memasuki Goal05.