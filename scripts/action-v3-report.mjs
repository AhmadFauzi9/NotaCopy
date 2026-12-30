import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const folder='artifacts/action-system-v3'
const read=async path=>{const b=await readFile(path);return b[0]===255&&b[1]===254?b.subarray(2).toString('utf16le'):b.toString('utf8')}
const audit=JSON.parse(await read(folder+'/after-runtime.json')),workflows=JSON.parse(await read(folder+'/workflows.json')),documents=JSON.parse(await read(folder+'/documents.json')),states=JSON.parse(await read(folder+'/control-states.json')),eligibility=JSON.parse(await read(folder+'/eligibility.json')),native=JSON.parse(await read(folder+'/native-integrity.json'))
const preview=JSON.parse(await read(folder+'/preview-version.json'));assert.equal(preview.version,'0.1.9 (Web QA)')
assert.equal(audit.length,184);assert.equal(workflows.length,32);assert.equal(documents.length,8);assert.equal(states.length,32);assert.equal(eligibility.length,16);assert.deepEqual(native.changed,[])
const controls=audit.flatMap(s=>s.actions),icons=controls.flatMap(a=>a.icons??[])
assert.ok(icons.length>0);for(const screen of audit)assert.deepEqual(screen.multiplePrimaryGroups,[]);for(const a of controls){assert.equal(a.transparent,false);assert.ok(a.textContrast>=4.5);assert.ok(a.surfaceDistance>=25);assert.ok(a.surfaceContrast>=3||a.borderContrast>=3);for(const i of a.icons??[])assert.ok(i.contrast>=3)}
const logs={};for(const name of ['vitest','build','lint','rust','modals','receivables','backup-layout','backup-actions','background-settings','scheduler-ui','viewport','outside-dismiss','theme-interactive','workflows','documents','control-states','eligibility','business'])logs[name]=await read(folder+'/'+name+'.log')
assert.match(logs.vitest,/427 passed/);assert.match(logs.build,/built in/);assert.ok(!logs.lint.trim());assert.match(logs.rust,/74 passed; 0 failed; 1 ignored/)
for(const width of [320,399,768,1440])assert.match(logs.business,new RegExp('PASS business web '+width))
for(const [name,pattern]of Object.entries({modals:/PASS 176/,receivables:/PASS 10/,'backup-layout':/PASS 8/,'backup-actions':/PASS browser adapters/,'background-settings':/PASS 8/,'scheduler-ui':/PASS scheduler preview/,viewport:/PASS 77/,'outside-dismiss':/"pass":52/,'theme-interactive':/PASS interactive 1440/,workflows:/PASS 32 shared/,documents:/PASS 8 document/,eligibility:/PASS 16/}))assert.match(logs[name],pattern,name)
const stats={screens:audit.length,controls:controls.length,icons:icons.length,transparent:controls.filter(c=>c.transparent).length,minTextContrast:Math.min(...controls.map(c=>c.textContrast)),minIconContrast:Math.min(...icons.map(i=>i.contrast)),minSurfaceDistance:Math.min(...controls.map(c=>c.surfaceDistance)),overflow:audit.filter(s=>s.overflow).length,nativeFilesUnchanged:native.files,vitest:427,rustPass:74,rustSkipped:1,workflows:32,documents:8,eligibility:16,states:32}
await writeFile(folder+'/summary.json',JSON.stringify(stats,null,2))
const report=`# Laporan perkembangan NotaCopy QA 0.1.9 — V3

**Status: implementasi source dan pengujian otomatis selesai; siap ditinjau melalui web. Belum diterima pemilik produk. Tidak membangun EXE/APK dan tidak push GitHub.**

## Hasil utama

Sistem tindakan bersama diterapkan pada Button existing, raw button, menu, pilihan, disclosure, navigasi dan tombol ikon. Setiap kontrol memakai permukaan solid dan peran warna, dengan border/fokus yang jelas; target ponsel minimal48 CSSpx. Detail Nota kini informasi, ringkasan sisa dan riwayat baca saja; Bayar tetap dekat sisa. Cetak/PDF/bagikan/edit/duplikat/arsip tersedia di Daftar Transaksi sesuai status. Cetak langsung pada lunas tidak digandakan dalam menu. Pesanan mempertahankan pengerjaan/pin, Detail dan Bayar tanpa kumpulan dokumen.

Empat akses pembayaran memakai **PaymentDialog yang sama** dan addPayment existing. Repository dibaca ulang saat dialog dibuka dan sebelum commit. Jika sisa berubah, operator harus meninjau ulang. Idempotency/lock/validasi existing tetap; Batal tidak menulis data. Riwayat/koreksi pembayaran historis tetap pusatnya di Pembayaran & Piutang. Edit final tidak memuat tindakan dokumen/pembayaran tambahan dan tidak membuat pembayaran baru.

Perbaikan tambahan hasil audit: fokus keyboard modal, satu lapisan pada Escape/Back, menu mengikuti pemicu yang masih terlihat ketika halaman bergulir, padding kartu piutang untuk ikon48px, dan ikon di atas permukaan logo/sakelar/navigasi aktif tetap kontras tanpa transisi warna yang menurunkan keterbacaan. CSS kanvas/kartu/struktur Antigravity dipertahankan di luar penyesuaian kontrol yang diwajibkan V3.

## Hasil aktual

| Pemeriksaan | Status dan cakupan |
|---|---|
| Vitest | **PASS otomatis:427 tes /57 file**; tambahan20 tes peran/status tindakan, seluruh tes transaksi/draft/DRF/snapshot/pembayaran/laporan/retry existing ikut dijalankan |
| Rust | **PASS otomatis host Windows:74; SKIPPED1** Credential Manager ignored. Termasuk konkurensi snapshot/backup, restore/idempotensi, akun/jurnal/retry dan pengaman pembayaran |
| Typecheck | **PASS**; termasuk konfigurasi tes strict |
| Lint | **PASS tanpa warning**; variabel test viewport yang tidak dipakai dibersihkan |
| Frontend build | **PASS**; warning chunk besar pdfmake existing tetap dicatat, bukan kegagalan build |
| Audit route | **PASS browser:${stats.screens} kombinasi /23 route-kategori**,320/399/768/1440px, terang/gelap; ${stats.controls} kemunculan kontrol dan ${stats.icons} ikon di dalam kontrol |
| Permukaan/kontras | **PASS computed/composited**:transparan0, overflow0, teks minimum${stats.minTextContrast.toFixed(2)}:1, ikon minimum${stats.minIconContrast.toFixed(2)}:1. Semua permukaan berbeda dari parent efektif; indikator memenuhi3:1 lewat permukaan atau border |
| State tombol/pilihan | **PASS browser:32 kelompok state +8 panel pilihan**, normal/hover/pressed/focus/disabled/loading, filter compositing dan fokus diperiksa |
| Empat akses pembayaran | **PASS browser/adapter:32 kombinasi**, nota tujuan benar, sebagian/pelunasan, stale balance, overpay, double-submit, cancel, busy/Back, halaman asal dan status pengerjaan |
| Kelayakan pembayaran | **PASS browser/adapter:16 kasus**, shortcut tidak muncul untuk lunas/batal/draft/sampah; dialog yang dipanggil langsung tidak dapat menyimpan |
| Dokumen/Edit | **PASS browser:8 kombinasi**, menu status, tanpa duplikat Cetak, PDF asli, print/share adapter, Detail bersih, Edit final tanpa kumpulan dokumen |
| Regresi bisnis | **PASS browser:4 ukuran**, transaksi/Sisa0, sebagian/pelunasan/koreksi, edit DP/lunas, pembatalan lewat Pesanan, trash/pemulihan dan laporan/CSV |
| Regresi kartu piutang | **PASS browser:10 kombinasi**, total/sisa, filter, riwayat lunas, isolasi pelanggan, menu dan tanpa mutasi |
| Backup/feedback | **PASS browser:8 kombinasi,48 baris cadangan,40 feedback opaque**; aksi batal/selected file/verifikasi/busy/double-submit juga PASS dengan adapter |
| Modal | **PASS browser:176 kasus** susunan dan tindakan sesuai V3; **52 kasus** tutup luar/nested/saving/isian checkout |
| Viewport | **PASS browser:77 kasus /21 route**, bilah bawah diperbesar, kontrol terakhir dan keyboard/visualViewport adapter |
| Tema interaktif | **PASS browser:4 ukuran**, receipt identik terang/gelap, hover/focus/pilihan/token bersama |
| UI scheduler | **PASS browser:8 kombinasi background settings** plus preview jadwal399/1440, consent/opt-in/save/cancel/disable dan status preview jujur; bukan scheduler OS/Google nyata |
| Integritas native | **PASS:${native.files} hash file native sama** dengan awal audit V3; scheduler, WorkManager, headless, engine, locks, OAuth, identity/signing tidak diubah |
| Perangkat nyata QA0.1.9 | **NOT VERIFIED** Windows/Android, printer/Google dan runtime scheduler setelah update |
| EXE/APK, install/update perangkat, push | **SKIPPED sesuai instruksi pengguna** pada tahap web |

Beberapa percobaan awal tes gagal karena assertion UI lama, typing fixture strict atau timeout navigasi dev server ketika verifikasi bersamaan. Selector/assertion diperbarui sesuai UI V3, typing diperbaiki, waktu tunggu navigasi disesuaikan tanpa force click atau melemahkan validasi. Kegagalan produk yang ditemukan ditangani sebagaimana tabel audit. Hasil PASS di atas adalah hasil pengujian ulang yang telah selesai; tidak menyembunyikan kegagalan yang masih aktif.

## Berkas utama

- Komponen/peran:src/components/ui/button.tsx, action-intent.ts, action-menu.tsx, disclosure.tsx, modal-backdrop.tsx; atribut data-action pada kontrol existing lintas fitur.
- Tema/layout:src/styles/actions.css, invoice-actions-v3.css, receivable-cards.css; deklarasi layer di index.css dan import di main.tsx.
- Nota:InvoiceList, InvoiceActionMenu, InvoiceDetailDialog, InvoicePrintDialog, ReceiptInternalPricing, invoiceActions dan InvoiceBuilder.
- Pembayaran:PaymentDialog, PaymentShortcut, PaymentsPage; readTransaction pada DemoProvider/demo-context, tetap melalui repository.
- Pesanan/Beranda:OrdersPage, TransactionDetail memakai detail bersama.
- Versi web:qa-web-version.json dan vite.config.ts. Konfigurasi/identity/versionCode native tidak dialokasikan ulang.
- Tes/bukti:scripts/action-system-audit.mjs, action-audit-inspect.mjs, action-v3-* dan regresi existing yang disesuaikan V3.
- Dokumentasi:ACTION_SYSTEM_V3_QA_0_1_9.md, UJI_NOTACOPY_QA_0_1_9.md, HASIL_NOTACOPY_QA_0_1_9.csv, PROGRESS/DECISIONS/TESTING/ROADMAP/UI_UX/DARK_THEME; panduan lama diberi penanda arsip.

## Keputusan teknis dan batas

1. Pakai layer CSS tindakan pusat untuk mengatasi override legacy; bukan rewrite tema atau CSS warna per halaman. Peran eksplisit didukung, label existing menjadi jembatan migrasi.
2. Gunakan reader repository khusus untuk validasi dialog; UI tidak membaca storage/SQL langsung. Validasi atomik di repository tetap penentu terakhir.
3. Pisahkan kanvas cetak dari Detail supaya fungsi cetak existing tetap mendapatkan ReceiptView/ReceiptDocument yang benar.
4. Nomor0.1.9 khusus tinjauan web; paket native tetap baseline. Hotfix startup1010 dipertahankan, bukan kembali ke1009 yang gagal perangkat.
5. Pemeriksaan jarak warna sRGB minimal25 adalah heuristik tambahan visibilitas, bukan pengganti WCAG; bukti kontras, border, compositing dan screenshot disertakan. Sentuhan48CSSpx dan viewport adapter bukan bukti48dp/perangkat nyata.

Tidak ada migrasi/schema, reset/uninstall, penghapusan data pengguna, perubahan harga historis, scheduler/credential/OAuth/scope/restore merge. Tidak menambah layanan bisnis, licensing, AI, sync atau thermal. Belum ada blocker implementasi yang terdeteksi pada cakupan otomatis; tinjauan visual pemilik produk dan QA perangkat tetap diperlukan.

## Tinjauan dan langkah berikutnya

1. Buka aplikasi http://localhost:5174 dan [galeri web](http://localhost:5174/artifacts/action-system-v3/review.html).
2. Ikuti U13, X01–X06 serta U10/U11 bagian web pada [panduan0.1.9](UJI_NOTACOPY_QA_0_1_9.md). Bandingkan mode terang/gelap dan screenshot sebelum/sesudah. Tidak perlu membuka data usaha terpasang.
3. Catat hasil pada CSV manual; **164 baris awal NOT VERIFIED**, bukan hasil otomatis.
4. Setelah pengguna menyetujui web, barulah siapkan EXE/APK/versionCode berikutnya, verifikasi identity/signing/update non-destruktif, lalu jalankan U01,U10/U11,U13–U15,U20,V05 dan S01–S08 pada perangkat. Waktu Android tidak presisi dan force stop tetap mengikuti batas platform.

Pratinjau memakai port5174 dan cache Vite terpisah. Server pengembangan5173 yang sudah berjalan masih mempunyai define label versi lama0.1.5, walaupun modul source yang diuji sudah terbaru; server lama tidak dihentikan. Label tersebut bukan identitas baseline native. DOM pratinjau5174 telah diperiksa menunjukkan **0.1.9 (Web QA)**; bukti preview-version.json. Screenshot sebelum merekam keadaan server lama pada awal audit, sedangkan screenshot sesudah diperbarui dari pratinjau0.1.9 dengan animasi dinonaktifkan hanya untuk pengambilan gambar yang stabil. Aplikasi tetap memakai animasi yang disetujui. Pembukaan galeri otomatis melalui koneksi browser lokal gagal karena pipe kendali tidak tersedia; URL aplikasi/galeri tetap dapat dibuka langsung.

Bukti lokal:artifacts/action-system-v3/review.html, before/after screenshot, after-runtime.json, control-states.json, workflows.json, documents.json, eligibility.json, native-integrity.json, summary.json dan log pemeriksaan. Galeri menghubungkan bukti; file build native tidak dibuat pada tahap ini.
`
await writeFile('docs/LAPORAN_PERKEMBANGAN_QA_0_1_9.md',report)
console.log(JSON.stringify(stats))
