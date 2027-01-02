# Pedoman NotaCopy

Baca Master_Prompt.md dan docs/PROGRESS.md sebelum bekerja. Ikuti stack React/Vite/TypeScript strict/Tailwind/shadcn/ui/Lucide/React Router/Vitest. UI dan dokumentasi berbahasa Indonesia.

- Baca docs/MASTER_CONTEXT.md, bagian aktif docs/ROADMAP.md dan keputusan relevan docs/DECISIONS.md untuk Goal/Phase, status dan dependency aktual. Riwayat di bawah acuan aktif tidak mengaktifkan fase baru; jangan mengulang pekerjaan selesai atau membuka milestone DEFERRED tanpa arahan.
- Gunakan docs/UI_UX.md dan source aktual sebagai baseline; jangan mengganti warna, layout rapi atau state kontrol existing. UI fitur baru yang disetujui boleh ditambah secara lokal saat milestone aktif, memakai pola existing tanpa mengubah default komponen global.
- Pelaksanaan master roadmap revisi 1 Januari2027 dimulai dengan konsolidasi dokumentasi/laporan saja; setelah laporan, tunggu arahan milestone. Arah Custom Item/ATK/AI/VN bukan izin menjalankan semua tahap sekaligus. Perbarui dokumentasi setelah perubahan signifikan.

- Frontend first; tanpa SQLite, Tauri, backend, Drive, aktivasi atau printer native pada prototype.
- Jangan melanjutkan fase/subfase tanpa persetujuan pengguna. Jangan menambah scope atau layanan berbayar.
- Pisahkan UI, domain, repository, state, validasi dan adapter platform. UI tidak mengakses storage langsung.
- Uang integer Rupiah; status pesanan dan pembayaran terpisah. Harga item adalah snapshot.
- Pertahankan perubahan pengguna. Jangan menyimpan secret.
- Perbarui PROGRESS.md setiap subfase; catat asumsi, bug, batas dan hasil aktual.
- Setiap laporan selesai pengembangan/perbaikan harus menampilkan posisi tahap dan roadmap berikutnya sesuai master prompt aktif; bedakan rekomendasi dari milestone yang telah diaktifkan.
- Jalankan pnpm run typecheck, pnpm run lint, pnpm test, pnpm run build; jangan abaikan kegagalan.
- Package manager proyek adalah pnpm 12.23.0. Gunakan pnpm-lock.yaml; jangan membuat package-lock.json. Pada PowerShell gunakan pnpm.cmd jika execution policy memblokir pnpm.ps1.
- Sesuai instruksi pengguna: kerjakan dan tinjau perubahan melalui web/browser terlebih dahulu, termasuk layar desktop dan ponsel. Jangan build atau pasang EXE/APK sebelum tampilan/perilaku web disetujui atau pengguna secara eksplisit meminta build.


