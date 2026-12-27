# NotaCopy

Aplikasi nota digital untuk pengusaha fotokopi dan jasa print. Prototype browser tetap memakai mock repository. Goal 02 menghubungkan workflow ke SQLite lokal; Goal 03 menyelesaikan aplikasi Windows standalone, dialog file, preview nota, cetak Windows/WebView2, dan ekspor PDF offline. Keterbatasan uji printer dan installer internal tercatat pada dokumentasi pengujian.

## Stack

React, Vite, TypeScript strict, Tailwind CSS, React Router, Lucide, Vitest, Oxlint, dan pnpm 12.23.0. Playwright dipakai untuk browser dan native WebView2 workflow test. Tidak ada backend HTTP/database server.

## Menjalankan

```powershell
pnpm.cmd install --frozen-lockfile
pnpm.cmd run dev --host 127.0.0.1 --port 5174
```

Buka `http://127.0.0.1:5174/`. Untuk Tauri Windows gunakan `pnpm.cmd tauri dev`; development webview memakai port 5175 dan membutuhkan Rust MSVC serta Visual Studio C++ Build Tools. Untuk pemeriksaan browser otomatis, Microsoft Edge harus tersedia atau atur `NOTACOPY_BROWSER` ke browser Chromium yang terpasang:

```powershell
pnpm.cmd run test:e2e
```

Quality gates:

```powershell
pnpm.cmd run typecheck
pnpm.cmd run lint
pnpm.cmd test
pnpm.cmd run build
```

## Batas penyimpanan

Di browser, transaksi berada dalam memori dan data demo katalog/settings memakai mock repository. Pada runtime Tauri Windows, transaksi, item, snapshot tarif, pembayaran, histori, customer, layanan/tier/ukuran/harga, profil, preferensi/nomor nota dan receipt template tersimpan di SQLite AppConfig. Reset demo hanya tersedia di browser. SQLite belum diaktifkan di Android.

Preview, cetak, dan ekspor nota memakai satu model berbasis snapshot transaksi. Dalam runtime Tauri Windows, logo dipilih lewat dialog file native; ekspor PDF memakai font yang dibundel dan dialog simpan native. Cetak memakai dialog printer Windows/WebView2. Browser memakai download PDF dan dialog cetak browser. Kompatibilitas driver, hasil cetak fisik, serta dialog native pada komputer bersih masih memerlukan validasi manual. Backup/restore, Drive, dan lisensi tetap simulasi. Installer pengujian internal unsigned tersedia; distribusi komersial, printer khusus, background reminder, Google Drive API, backup filesystem produksi, serta APK tetap di fase berikutnya.

Installer internal dapat dibuat dengan `pnpm.cmd run tauri:build:internal`. Identifier `id.notacopy.internaltest` memisahkan database installer uji dari database pengguna `id.notacopy.app`.

## Operasional Windows dan nota

Panduan installer internal ada di [INSTALLATION_INTERNAL.md](docs/INSTALLATION_INTERNAL.md), dan panduan preview/cetak/PDF ada di [PRINTING.md](docs/PRINTING.md). Hasil QA dan checklist native yang belum terverifikasi ada di [TESTING.md](docs/TESTING.md).

## Dokumentasi

Mulai dari [PROGRESS](docs/PROGRESS.md), lalu [ROADMAP](docs/ROADMAP.md), [WORKFLOW](docs/WORKFLOW.md), [PRODUCT_REQUIREMENTS](docs/PRODUCT_REQUIREMENTS.md), [BUSINESS_RULES](docs/BUSINESS_RULES.md), [DECISIONS](docs/DECISIONS.md), [TECH_STACK](docs/TECH_STACK.md), [DATABASE_SCHEMA](docs/DATABASE_SCHEMA.md), [DATABASE_MIGRATION](docs/DATABASE_MIGRATION.md), [DATABASE_REPOSITORY](docs/DATABASE_REPOSITORY.md), dan [TESTING](docs/TESTING.md).
