# Penyempurnaan pengaturan - 29 Desember 2026

## Yang berubah

1. Riwayat backup lokal lebih ringkas. Nama file panjang turun baris; ukuran dan Hapus tetap di kanan. Hapus, konfirmasi dan format file tidak diubah.
2. Tema Terang/Gelap diubah dengan toggle pada navbar dan langsung tersimpan; menu Tampilan telah dihapus. Pilihan bertahan setelah reload. Nota cetak/PDF tetap di kertas putih.
3. Versi di Tentang aplikasi/sidebar mengikuti versi paket native. Web menampilkan versi konfigurasi QA dengan penanda Web QA, bukan mengklaim sebagai installer baru. Tentang aplikasi juga memuat ringkasan fitur/mode data.
4. Pengaturan printer Windows membaca driver dengan EnumPrintersW/GetDefaultPrinterW. Pilih metode Printer Windows, pilih perangkat, Simpan perubahan. Saat mencetak nota ada konfirmasi lalu WebView2 PrintSettings2 mengirim ke printer itu. Default Windows tidak diganti. Browser/Android tetap memakai dialog/bridge existing. Printer hilang/offline memberi kegagalan tanpa cetak ulang otomatis.
5. Textarea header/footer tinggi awal42px, dapat digeser/diresize untuk teks panjang.
6. Grosir baru diawali dua rentang1-100 dan101-tanpa batas. Tiga rentang yang sebelumnya tersimpan tetap ada.
7. Ruang bawah mengikuti tinggi bilah fixed yang tampil. Footer tidak lagi menumpuk padding tetap dengan halaman; ruang aman tombol/navigasi dipertahankan.
8. Template installer Windows dikustomisasi agar NSIS yang sudah terpasang langsung diupdate/reinstall tanpa pilihan uninstall. Uninstaller tetap tersedia melalui Windows. Identitas/lokasi/data tidak diubah; downgrade ditolak, migrasi MSI legacy tetap mekanisme upstream.

## Hasil aktual

| Pemeriksaan | Status | Batas |
| --- | --- | --- |
| pnpm12.23.0, typecheck, lint | PASS | Source terbaru |
| Vitest | PASS | 371 tes, 50 file |
| Build frontend | PASS | Warning chunk besar existing |
| Rust host Windows x64 | PASS | 60 tes, 1 Credential Manager diabaikan; termasuk concurrency/restore merge dan enum printer |
| Web320/399/768/1440 | PASS | Semua route utama dan kategori pengaturan; tema simpan/reload, footer aman, textarea, overflow |
| Riwayat backup lokal | PASS web | Komponen runtime yang sama, props terisolasi; tidak membaca/menghapus backup pengguna |
| Enum printer Windows nyata | PASS host | 6 driver terbaca, 1 default; tidak mencetak atau mengganti default |
| Pilihan printer Windows | PASS adapter/UI | Preview contoh terisolasi, memilih nama/metode dan menyimpan; bukan cetak fisik |
| Profil/logo dan shell-avatar | PASS web | Profil399/768/1440, shell1366/399/320 |
| Installer baru / update nyata | NOT VERIFIED | Tidak build/pasang EXE/APK pada tahap web |
| Cetak printer fisik dari aplikasi terpasang | NOT VERIFIED | Compile native dan enum host bukan bukti kertas tercetak |
| Android runtime setelah perubahan | NOT VERIFIED | Tidak build/pasang APK |

Percobaan tambahan: preprocess NSIS memakai cache Tauri terhenti pada plugin nsis_tauri_utils::SemverCompare yang tidak dikenali. Preprocess template baseline yang belum dimodifikasi juga gagal pada plugin/baris include yang sama, sehingga kegagalan ini tidak diatribusikan ke patch. Bukan build installer PASS. Perbandingan source template terhadap upstream CLI2.13.1 memastikan hanya wrapper halaman maintenance yang berubah; schema konfigurasi mendukung template dan allowDowngrades. Build installer dan uji update tetap wajib sebelum penyerahan paket.

Skrip lama qa014-web-smoke.mjs (mode history-only) FAIL pada baris70: mengharapkan tombol Bayar langsung di setiap kartu. Source InvoiceList yang sudah ada sebelum pekerjaan ini memakai menu tindakan dan detail, sehingga ekspektasi skrip sudah tidak cocok. InvoiceList dan alur pembayaran tidak diubah untuk memaksakan PASS. Ini dibedakan dari371 unit test PASS dan smoke pengaturan terbaru PASS. Percobaan shell-avatar awal mengarah ke port5233 yang mati; dijalankan ulang ke localhost5173 dan PASS. Pembacaan WMI pembanding tidak diizinkan sandbox; jalur aplikasi memakai Win32 spooler, bukan WMI.

## Revisi Profil Usaha dan Penomoran

Profil Usaha: Foto/Logo di kartu kiri dan Identitas Usaha di kanan; ponsel bertumpuk foto lalu identitas. Penomoran ada pada Desain Nota dan disimpan lewat Simpan desain nota. Ubah awalan, lihat contoh nomor/preview, simpan, lalu simpan profil dan pastikan awalan tetap. Nota lama tidak berubah.

## Cara meninjau sekarang di web

Buka http://localhost:5173/pengaturan.

1. Toggle tema di navbar: aktifkan untuk Gelap, buka menu lain, lalu reload. Nonaktifkan untuk Terang. Tidak perlu tombol Simpan tambahan. Periksa teks, dropdown dan dialog; warna nota tetap putih.
2. Desain nota: Header/Footer lebih pendek, teks panjang tetap bisa diedit. Tarik sudut textarea jika memerlukan area lebih besar.
3. Layanan & harga: tambahkan layanan sementara dan aktifkan grosir. Seharusnya ada dua rentang awal. Layanan yang sudah disimpan tidak boleh kehilangan rentangnya.
4. Tentang aplikasi: versi mengikuti konfigurasi QA dengan penanda Web QA. Versi native nanti berasal dari paket yang benar-benar berjalan.
5. Buka transaksi, pesanan, kalkulator, layanan dan cadangan pada ponsel/tablet/desktop. Gulir ke bawah; konten akhir harus bisa dilihat di atas tombol/navigasi.

Preview hasil otomatis tersedia di artifacts/settings-refinement: theme-dark-399.png, theme-dark-1440.png, local-history-399.png, printer-preview-1440.png dan ukuran lainnya. Preview printer memakai contoh karena browser tidak dapat membaca driver Windows.

## Setelah build Windows berikutnya disetujui

- Jalankan installer di atas QA yang terpasang tanpa uninstall. Tidak boleh ada pilihan uninstall/don't uninstall. Periksa nota, pengaturan dan koneksi Google tetap ada.
- Pengaturan Printer: Muat ulang printer; cocokkan dengan daftar Windows. Pilih printer nyata dan Simpan. Buka preview nota, cetak, coba Batal dahulu, kemudian konfirmasi Cetak dan periksa kertas. Pilih printer default/berbeda; default OS tidak boleh berubah.
- Matikan atau lepas printer lalu coba cetak: harus ada pesan gagal; tidak mencetak ulang otomatis setelah printer hidup.
- Uji tema dan ruang bawah pada Android setelah paket baru tersedia. Tidak menghapus data atau uninstall.

## Batas data dan paket

Tidak memakai database QA pengguna, menghapus file Drive, mengubah scheduler/restore merge/perhitungan, atau membuat build EXE/APK baru. Paket0.1.4 sebelumnya tetap artifact historis dan tidak memuat revisi ini. Checkpoint file yang disentuh tersedia di src-tauri/target/settings-refinement-source-before-2026-12-29.

Referensi implementasi: [WebView2 Print](https://learn.microsoft.com/en-us/microsoft-edge/webview2/how-to/print), [template Tauri CLI2.13.1](https://github.com/tauri-apps/tauri/blob/tauri-cli-v2.13.1/crates/tauri-bundler/src/bundle/windows/nsis/installer.nsi). Template disertakan dengan LICENSE-MIT.
