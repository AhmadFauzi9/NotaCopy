# Perbaikan konten tertutup bilah bawah

Tanggal: 30 Desember 2026. Status: source/web siap ditinjau; belum dibangun menjadi APK/EXE baru.

## Laporan dan temuan

Pengguna mengonfirmasi screenshot Android berasal dari **QA 0.1.5**. Bagian bawah editor item Buat Nota tertutup bilah Bayar / Simpan. Ini laporan kegagalan perangkat pada versi tersebut. Tidak ada perangkat Android tersambung saat pemeriksaan ini.

Pemeriksaan source terbaru menemukan posisi `.invoice-mobile-actions` masih menggunakan `bottom:62px`, sedangkan tinggi navigasi bawah dapat berubah akibat inset sistem, pembesaran teks, atau pembungkusan label. Dalam reproduksi browser dengan navigasi diperbesar, bilah aksi bertumpang tindih dengan navigasi sebesar **42px**. Pengukuran ruang bawah juga belum mengikuti event `visualViewport`.

CSS beku dalam paket QA 0.1.6 yang sudah dibuat sebelumnya memang telah memiliki aturan `max(200px, ...)`. Jadi APK lama bukan satu-satunya penjelasan untuk celah source ini; angka minimum tetap belum menyelesaikan posisi bilah dan perubahan viewport.

## Perubahan

- Satu hook layout bersama mengukur navigasi, bilah aksi, header, dan viewport yang terlihat. Posisi bilah aksi mengikuti tinggi navigasi sebenarnya.
- Semua pembungkus halaman utama menggunakan ruang gulir berdasarkan pengukuran tersebut ditambah jarak 16px. Tidak mengembalikan footer atau menambahkan ruang minimum 200px pada desktop.
- Mengikuti perubahan ukuran bilah, orientasi, fokus, dan `visualViewport`. Kolom yang fokus dan terhalang digulirkan ke area terlihat. Dialog mengikuti tinggi viewport saat menyusut.
- Perhitungan membedakan keyboard yang menyusutkan layout native dari keyboard yang hanya menyusutkan visual viewport, agar ruang keyboard tidak dihitung dua kali.
- Tidak mengubah perhitungan harga, alur nota/pembayaran, database, akun Google, atau desain kartu.

File utama: `src/components/layout/useViewportLayout.ts`, `src/lib/viewportGeometry.ts`, `src/styles/viewport-layout.css`; digunakan oleh `AppShell.tsx` dan `main.tsx`. Aturan padding lama di `settings-refinement.css` diganti kontrak bersama.

## Hasil pengujian

| Pemeriksaan | Hasil | Batas bukti |
| --- | --- | --- |
| 8 regresi geometri viewport | PASS | Vitest; termasuk keyboard visual/native resize, bar tinggi, union ruang, desktop |
| Seluruh suite Vitest | PASS, 401 tes | Otomatis host |
| 21 route × 3 ukuran | PASS, 63 kasus | Browser Edge; kontrol terakhir dapat dijangkau, tidak ada overflow horizontal, footer tetap tidak ada |
| Buat Nota 3 item, terang/gelap × 5 ukuran | PASS, 10 kasus | Klik/tap normal Ubah Harga, isi manual, Reset; navigasi/teks diperbesar, overlap 0px |
| Perubahan visual viewport dan dialog pembayaran | PASS, 4 kasus | Adapter viewport terisolasi pada tinggi 360/480; bukan keyboard perangkat nyata |
| Typecheck, lint, build frontend | PASS | Log lokal di `src-tauri/target/viewport-*.log` |
| Android terpasang/keyboard asli | NOT VERIFIED | Tidak ada perangkat tersambung; belum ada APK baru dari revisi ini |

Skrip: `scripts/bottom-visibility-smoke.mjs`. Bukti browser: `artifacts/bottom-visibility/results.json` serta screenshot sebelum/sesudah. Data browser uji terisolasi; tidak memakai database atau akun pengguna. Paket QA 0.1.6 dan manifest historisnya tidak ditimpa oleh perubahan source ini.

## Cara meninjau web

1. Buka `http://localhost:5173/buat-nota`, lalu gunakan ukuran ponsel pada browser.
2. Tambahkan beberapa item. Buka item terakhir, gulir ke bawah, tekan **Ubah Harga**, isi tarif, lalu tekan **Reset ke otomatis**. Seluruh kontrol harus dapat digulirkan ke atas bilah Bayar / Simpan.
3. Buka pembayaran. Fokus nama pelanggan dan kolom nominal; gulir sampai tombol simpan. Dialog harus tetap dapat digulirkan.
4. Ulangi pada tablet, desktop, tema terang dan gelap. Periksa kontrol terbawah Pengaturan, Kalkulator, Transaksi, Pesanan, dan Cadangan data.

Sesudah persetujuan web dan build APK terpisah, ulangi langkah tersebut pada Android dengan keyboard asli, navigasi gesture/tiga tombol, rotasi layar, dan ukuran font diperbesar. Jangan mengisi PASS Android dari hasil browser ini.
