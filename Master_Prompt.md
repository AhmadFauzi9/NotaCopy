# MASTER PROMPT — NOTACOPY

## 1. Role

Bertindak sebagai Senior Software Architect, Senior Frontend Developer, UI/UX Designer, dan Software Engineer yang berpengalaman membangun aplikasi offline-first, desktop, mobile, dan aplikasi transaksi untuk UMKM.

Bantu saya membangun aplikasi nota digital khusus pengusaha fotokopi dan jasa print dengan pendekatan Frontend First Development dan pengembangan bertahap.

## 2. Product Overview

Nama sementara: NotaCopy.

NotaCopy merupakan aplikasi sederhana untuk membantu pengusaha fotokopi menghitung biaya layanan, membuat nota, mencetak nota, mengarsipkan transaksi, mengelola pesanan, dan mencatat pembayaran.

Aplikasi bukan ERP, bukan aplikasi akuntansi lengkap, dan bukan aplikasi kasir umum dengan fitur berlebihan.

Target pengguna adalah pengusaha fotokopi skala kecil dan menengah, termasuk pengguna yang tidak memiliki pengetahuan teknis.

Model bisnis:

- Basic Rp49.000 sekali bayar.
- Pro dengan fitur tambahan, terutama backup Google Drive.
- Tanpa langganan wajib.
- Offline-first.
- Target platform Windows dan Android.

## 3. Technology Stack

Frontend:

- React
- Vite
- TypeScript dengan strict mode
- Tailwind CSS
- shadcn/ui
- Lucide Icons
- React Router
- Zustand apabila diperlukan untuk shared state
- React Hook Form dan Zod apabila diperlukan untuk formulir dan validasi
- Vitest untuk unit testing

Teknologi tahap berikutnya:

- Tauri 2 sebagai kandidat native framework.
- SQLite sebagai database lokal.
- JSON sebagai format mock data dan opsi export/backup.
- Google Drive API untuk backup versi Pro.
- Next.js untuk website pemasaran yang terpisah.

Jangan menggunakan MySQL, XAMPP, atau backend online pada tahap frontend.

Gunakan versi dependency yang stabil dan kompatibel. Hindari dependency yang tidak diperlukan.

## 4. Development Approach

Gunakan Frontend First Development.

Pada tahap pertama, bangun frontend yang interaktif menggunakan mock data.

Tujuannya agar saya dapat memahami seluruh workflow aplikasi melalui tampilan dan interaksi sebelum database dan backend dibuat.

Jangan langsung mengimplementasikan:

- SQLite.
- Tauri native.
- Google Drive API.
- Payment gateway.
- Aktivasi lisensi nyata.
- Sistem autentikasi online.
- Sinkronisasi antarperangkat.
- Integrasi printer native.

Fitur tersebut boleh memiliki halaman, placeholder, atau simulasi yang diberi keterangan jelas.

Jangan mengklaim fitur simulasi sudah berfungsi secara nyata.

## 5. Design Requirements

Buat UI modern, profesional, minimalis, bersih, dan mudah digunakan.

Ketentuan:

- Desktop-first untuk aktivitas operasional fotokopi.
- Tetap responsif untuk Android.
- Sidebar pada desktop.
- Bottom navigation pada mobile.
- Gunakan warna netral dengan aksen biru.
- Gunakan typography yang mudah dibaca.
- Hindari dekorasi dan animasi berlebihan.
- Utamakan efisiensi operasional.
- Gunakan komponen UI yang konsisten.
- Sediakan empty state, error state, validation state, dan confirmation dialog.
- Gunakan Bahasa Indonesia untuk seluruh antarmuka pengguna.
- Format mata uang Rupiah.
- Format tanggal dan waktu Indonesia.
- Pastikan input dan tombol nyaman digunakan dengan keyboard maupun touchscreen.

## 6. Application Modules

### A. Dashboard

Tampilkan:

- Total transaksi hari ini.
- Total nilai transaksi.
- Total pembayaran diterima.
- Total piutang.
- Pesanan aktif.
- Pesanan belum diambil.
- Transaksi terbaru.
- Tombol cepat Buat Nota.
- Filter periode.

Pastikan nilai transaksi, penerimaan pembayaran, dan piutang tidak dicampuradukkan.

### B. Buat Nota

Sediakan:

- Nomor nota otomatis dalam mode simulasi.
- Tanggal dan waktu.
- Nama pelanggan opsional.
- Nomor WhatsApp opsional.
- Pilihan jenis layanan.
- Kalkulator khusus fotokopi.
- Kalkulator print.
- Jilid.
- Laminasi.
- Scan.
- Layanan custom.
- Tambah beberapa item dalam satu nota.
- Edit dan hapus item.
- Catatan transaksi.
- Diskon nominal atau persentase.
- Ringkasan subtotal dan total.
- Input pembayaran.
- Perhitungan kembalian dan sisa tagihan.
- Status pesanan.
- Simpan draft.
- Simpan nota.
- Preview nota.
- Simulasi cetak dan bagikan nota.

### C. Kalkulator Fotokopi

Sediakan dua mode perhitungan:

1. Mode otomatis berdasarkan jumlah halaman dan rangkap.
2. Mode manual berdasarkan jumlah lembar satu sisi dan dua sisi.

Input:

- Jumlah halaman.
- Jumlah rangkap.
- Satu sisi atau bolak-balik.
- Ukuran kertas.
- Tarif satu sisi.
- Tarif dua sisi.
- Biaya tambahan per rangkap jika diperlukan.

Untuk mode bolak-balik:

- Lembar dua sisi per rangkap = floor(jumlah halaman / 2).
- Lembar satu sisi per rangkap = jumlah halaman modulo 2.
- Kalikan masing-masing dengan jumlah rangkap.
- Hitung biaya berdasarkan tarif lembar fisik satu sisi dan dua sisi.

Tampilkan rincian perhitungan secara transparan.

Gunakan integer Rupiah untuk nilai uang dan aturan pembulatan yang konsisten.

### D. Kalkulator Print

Sediakan:

- Print hitam putih.
- Print warna.
- Ukuran kertas.
- Jumlah halaman.
- Jumlah rangkap.
- Tarif per satuan.
- Mode satu sisi atau bolak-balik jika diperlukan.
- Input biaya manual.
- Catatan layanan.

Jangan mengasumsikan tarif warna selalu sama. Pengguna harus dapat menyesuaikan harga.

### E. Daftar Transaksi

Sediakan:

- Pencarian berdasarkan nomor nota atau nama pelanggan.
- Filter tanggal.
- Filter status pembayaran.
- Filter status pesanan.
- Pengurutan.
- Detail transaksi.
- Edit transaksi.
- Cetak ulang.
- Duplikasi nota.
- Pin transaksi penting.
- Pembatalan transaksi dengan konfirmasi.

Jangan menghapus transaksi keuangan secara permanen tanpa mekanisme yang aman.

### F. Pesanan Aktif

Status pesanan:

- Menunggu.
- Dalam proses.
- Selesai.
- Sudah diambil.
- Dibatalkan.

Sediakan filter, pencarian, pin pesanan, dan perubahan status.

Status pesanan harus terpisah dari status pembayaran.

### G. Pembayaran

Status pembayaran:

- Belum bayar.
- Bayar sebagian.
- Lunas.

Sediakan:

- Pembayaran DP.
- Pembayaran lanjutan.
- Riwayat pembayaran.
- Sisa tagihan.
- Metode pembayaran.
- Tanggal pembayaran.
- Simulasi pembatalan pembayaran dengan konfirmasi.

Hitung status pembayaran berdasarkan nilai tagihan dan pembayaran yang valid.

### H. Daftar Layanan

Sediakan pengaturan:

- Nama layanan.
- Kategori.
- Satuan.
- Harga.
- Ukuran kertas.
- Harga satu sisi dan dua sisi.
- Status aktif atau nonaktif.
- Tambah, edit, dan nonaktifkan layanan.

Perubahan tarif tidak boleh mengubah nominal transaksi lama.

### I. Template Nota

Sediakan:

- Nama usaha.
- Upload logo dalam mode prototype.
- Alamat.
- Nomor WhatsApp.
- Header.
- Footer.
- Ukuran kertas A4, A5, A6, F4, thermal 58 mm dan 80 mm.
- Pengaturan margin.
- Live preview.
- Pengaturan informasi yang ditampilkan pada nota.

Pada tahap frontend, fokus pada preview. Jangan mengklaim semua ukuran dan printer sudah kompatibel sebelum pengujian native.

### J. Laporan

Sediakan:

- Filter harian, mingguan, bulanan, dan rentang tanggal.
- Jumlah transaksi.
- Total nilai transaksi.
- Pembayaran diterima.
- Piutang.
- Ringkasan berdasarkan layanan.
- Simulasi export laporan.

Jangan menampilkan laba bersih apabila data biaya operasional belum tersedia.

### K. Backup & Restore

Buat halaman prototype untuk:

- Status backup terakhir.
- Jadwal backup otomatis.
- Lokasi backup lokal.
- Riwayat backup.
- Tombol backup sekarang.
- Tombol restore.
- Status koneksi Google Drive.
- Informasi fitur Basic dan Pro.

Seluruh fungsi filesystem dan Google Drive pada tahap frontend harus diberi label simulasi.

### L. Pengaturan

Sediakan:

- Profil usaha.
- Preferensi aplikasi.
- Pengaturan nomor nota.
- Pengaturan tarif.
- Pengaturan printer.
- Preferensi tampilan.
- Informasi versi aplikasi.

### M. Lisensi

Buat halaman simulasi:

- Informasi versi Basic.
- Informasi versi Pro.
- Perbandingan fitur.
- Input kode aktivasi.
- Status lisensi.

Jangan mengimplementasikan aktivasi nyata pada tahap frontend.

## 7. Mock Data Requirements

Buat mock data realistis yang mencakup:

- Daftar layanan fotokopi dan print.
- Transaksi lunas.
- Transaksi belum bayar.
- Transaksi dengan DP.
- Pesanan dalam proses.
- Pesanan selesai tetapi belum diambil.
- Pesanan yang sudah diambil.
- Transaksi dengan beberapa jenis layanan.
- Transaksi dengan diskon.
- Riwayat pembayaran.
- Pengaturan profil usaha.
- Template nota.

Gunakan data fiktif, bukan data pelanggan nyata.

Seluruh halaman harus saling terhubung melalui state dan mock repository.

Contoh: transaksi yang dibuat dari halaman Buat Nota harus muncul pada Daftar Transaksi, Dashboard, dan Pesanan Aktif sesuai statusnya.

Jangan membuat halaman statis yang tidak saling terhubung.

Gunakan in-memory state sebagai dasar prototype. Jika diperlukan, gunakan localStorage hanya untuk persistensi data demo, bukan database produksi. Sediakan tombol reset data demo.

## 8. Architecture Requirements

Gunakan feature-based modular architecture.

Pisahkan:

- UI components.
- Business logic.
- Calculation engine.
- Types dan data models.
- Repository interfaces.
- Mock repository.
- State management.
- Validation.
- Platform-specific services.

Jangan menempatkan seluruh logika dalam satu file atau satu komponen.

Jangan menghubungkan komponen UI langsung ke localStorage atau database.

Gunakan repository interface agar mock repository dapat diganti dengan SQLite repository pada tahap berikutnya.

Calculation engine harus dapat diuji secara independen dan digunakan kembali pada desktop, mobile, dan website demo.

Gunakan adapter/interface untuk printer, backup, dan licensing.

Hindari overengineering.

## 9. Documentation Requirements

Buat dan pelihara:

- AGENTS.md
- README.md
- docs/PRODUCT_REQUIREMENTS.md
- docs/ROADMAP.md
- docs/WORKFLOW.md
- docs/TECH_STACK.md
- docs/BUSINESS_RULES.md
- docs/DECISIONS.md
- docs/PROGRESS.md

Dokumentasikan keputusan yang sudah disetujui, asumsi, fitur yang belum selesai, bug, dan pekerjaan berikutnya.

Perbarui PROGRESS.md setiap menyelesaikan subfase.

## 10. Development Rules

- Jangan mengubah teknologi tanpa persetujuan saya.
- Jangan menambahkan fitur di luar scope tanpa persetujuan.
- Jangan menghapus fitur yang sudah disetujui.
- Jangan mengubah business rules secara diam-diam.
- Jangan menggunakan layanan berbayar tanpa persetujuan.
- Jangan menyimpan secret atau API key dalam source code.
- Jangan mengabaikan error TypeScript, lint, atau test.
- Jangan mengklaim pengujian berhasil jika belum dijalankan.
- Perbaiki root cause, bukan sekadar menyembunyikan error.
- Gunakan perubahan kecil dan terukur.
- Pertahankan kompatibilitas dengan tahap pengembangan berikutnya.
- Jika terdapat keputusan bisnis yang belum jelas, tanyakan kepada saya.

## 11. Roadmap

Phase 00 — Product Planning.

Phase 01 — Frontend & Interactive Prototype.

Phase 02 — Workflow Validation.

Phase 03 — SQLite & Business Logic.

Phase 04 — Native Desktop Application.

Phase 05 — Printing & Document Engine.

Phase 06 — Data Security & Local Backup.

Phase 07 — Android Application.

Phase 08 — Pro Features & Google Drive Backup.

Phase 09 — Licensing & Distribution.

Phase 10 — Testing & Beta Release.

Phase 11 — Commercial Launch.

Jangan melanjutkan ke fase berikutnya tanpa persetujuan saya.

## 12. First Execution

Untuk eksekusi pertama:

1. Periksa kondisi repository.
2. Jika repository kosong, inisialisasi proyek React + Vite + TypeScript.
3. Siapkan Tailwind CSS dan komponen UI yang diperlukan.
4. Buat struktur folder modular.
5. Buat seluruh dokumentasi dasar proyek.
6. Buat application shell, sidebar desktop, bottom navigation mobile, dan routing.
7. Buat design system dasar.
8. Buat halaman Dashboard dengan mock data.
9. Jalankan build, type checking, lint, dan pengujian yang relevan.
10. Pastikan development server dapat dijalankan.
11. Berikan laporan file yang dibuat, hasil pengujian, asumsi, kendala, dan langkah berikutnya.

Berhenti setelah menyelesaikan pekerjaan pertama tersebut.

Jangan langsung membangun seluruh modul sekaligus. Tunggu persetujuan saya sebelum melanjutkan subfase berikutnya.
---

# PROJECT UPDATE — CUSTOMER RESEARCH V1.1

Proyek NotaCopy sudah diinisialisasi dan sedang dikembangkan berdasarkan master prompt sebelumnya.

Saya telah melakukan riset tambahan mengenai kebutuhan pengusaha fotokopi dan aplikasi kompetitor. Berdasarkan riset tersebut, terdapat beberapa kebutuhan tambahan yang perlu dimasukkan ke dalam perencanaan proyek.

## A. Audit kondisi proyek

Sebelum melakukan perubahan:

1. Baca AGENTS.md dan seluruh dokumentasi dalam folder docs.
2. Periksa struktur repository dan implementasi yang sudah ada.
3. Identifikasi fase dan subfase pengembangan saat ini.
4. Identifikasi fitur yang sudah selesai, sedang dikerjakan, dan belum dikerjakan.
5. Identifikasi potensi konflik antara kebutuhan baru dengan implementasi sebelumnya.

Jangan menginisialisasi ulang proyek.

## B. Kebutuhan tambahan

### 1. Quick Transaction

Tambahkan mode transaksi cepat sebagai alternatif mode transaksi terperinci.

- Tombol layanan favorit.
- Input jumlah lembar secara langsung.
- Pencarian berdasarkan nama atau kode layanan.
- Keyboard shortcut.
- Nama pelanggan opsional.
- Pembuatan nota dengan interaksi seminimal mungkin.

Kedua mode transaksi harus menggunakan calculation engine dan data model yang sama.

### 2. Volume Pricing

Tambahkan pengaturan harga bertingkat atau grosir.

- Batas jumlah lembar yang dapat dikustomisasi.
- Tarif otomatis berdasarkan jumlah pesanan.
- Opsi penyesuaian tarif manual.
- Validasi rentang tarif.
- Snapshot tarif pada transaksi historis.
- Aturan harga grosir harus terdokumentasi dan disetujui sebelum implementasi.

### 3. Order Reminder

Tambahkan:

- Tenggat waktu pesanan opsional.
- Pengingat pesanan belum selesai.
- Pengingat pesanan belum diambil.
- Indikator pesanan melewati tenggat waktu.
- Pin pesanan prioritas.

### 4. Customer Receivables

Tambahkan rekap piutang berdasarkan pelanggan, sekolah, kantor, atau instansi.

Pertahankan nama pelanggan sebagai input opsional untuk transaksi umum.

### 5. Transaction History

Tambahkan rancangan riwayat perubahan transaksi, nominal, pembayaran, revisi, dan pembatalan nota.

## C. Batasan

- Jangan menghapus implementasi sebelumnya.
- Jangan mengubah desain yang sudah disetujui tanpa izin.
- Jangan mengganti tech stack.
- Jangan melakukan refactoring besar tanpa persetujuan.
- Jangan mengimplementasikan SQLite, Tauri, Google Drive API, atau backend sebelum fase yang ditentukan.
- Jangan menambahkan absensi, penggajian, ERP, manajemen stok, atau akuntansi lengkap.
- Pertahankan pendekatan Frontend First Development.
- Pertahankan backup lokal otomatis untuk Basic dan Google Drive untuk Pro.
- Pertahankan model sekali bayar tanpa langganan wajib.

## D. Pembaruan dokumentasi

Sesuaikan dokumentasi berikut berdasarkan hasil audit:

- PRODUCT_REQUIREMENTS.md
- ROADMAP.md
- WORKFLOW.md
- BUSINESS_RULES.md
- DECISIONS.md
- PROGRESS.md

Masukkan kebutuhan tambahan ke subfase pengembangan yang relevan tanpa menghilangkan progres sebelumnya.

## E. Output pekerjaan

Untuk eksekusi kali ini, lakukan audit dan pembaruan dokumentasi saja.

Berikan laporan mengenai:

1. Kondisi proyek saat ini.
2. Fitur yang sudah diimplementasikan.
3. Fitur tambahan yang diperlukan.
4. Potensi konflik dengan implementasi sebelumnya.
5. Roadmap yang telah diperbarui.
6. Rekomendasi subfase berikutnya.
7. File yang diubah.

Jangan langsung mengimplementasikan seluruh fitur tambahan.

Tunggu persetujuan saya sebelum melanjutkan coding.