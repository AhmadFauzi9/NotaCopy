import {readFileSync,writeFileSync} from 'node:fs'
const raw=readFileSync('docs/UJI_NOTACOPY_QA_0_1_8.md','utf8'),old=raw.slice(raw.indexOf('# Panduan'))
let guide=old.replace(/^# .*\r?\n[\s\S]*?(?=## B\.)/,`# Panduan pengujian NotaCopy QA 0.1.9 — tahap web V3

**Belum ada EXE/APK QA0.1.9. Jangan memasang ulang paket lama untuk menguji perubahan ini.**

Laporan: [Action System V3](ACTION_SYSTEM_V3_QA_0_1_9.md), [perkembangan QA0.1.9](LAPORAN_PERKEMBANGAN_QA_0_1_9.md). Hasil manual: HASIL_NOTACOPY_QA_0_1_9.csv. Semua hasil perangkat QA0.1.9 dimulai NOT VERIFIED; hasil paket sebelumnya tidak disalin.

## A. Persiapan dan cara mengisi

1. Untuk tinjauan sekarang, buka http://localhost:5174. Periksa Tentang aplikasi menunjukkan **0.1.9 (Web QA)**. Ini mode web/demo, bukan database usaha pada aplikasi terpasang.
2. Catat mode terang/gelap dan ukuran layar. Uji 320,399,768,1440px melalui browser; hasil ini ditulis sebagai PASS web/manual, bukan PASS perangkat.
3. Gunakan nota uji. Jangan memasukkan pembayaran palsu pada tagihan pelanggan nyata, menghapus file/data pengguna, uninstall atau reset database.
4. Utamakan U13, U10/U11 bagian browser, U14, U15, U20, V05 dan X01–X06. Langkah native/file/cetak/printer/Google/scheduler yang tidak tersedia di web ditandai SKIPPED pada web, **NOT VERIFIED** pada perangkat.
5. U01 dan S01–S08 di bawah adalah rencana QA perangkat berikutnya. Jalankan setelah pemilik produk menyetujui web dan paket baru tersedia. Jangan mengubah pengaturan akun/jadwal perangkat hanya untuk mengisi PASS web.
6. Saat paket berikutnya disetujui, cocokkan manifest/identity/signing dengan QA terpasang. Android code1009 punya masalah startup historis; hotfix1010 dipertahankan sebagai baseline source. VersionCode paket berikutnya belum dialokasikan pada tahap web ini.
7. Setiap skenario: catat PASS/FAIL, langkah yang gagal, platform, tema, screenshot dan catatan. PASS otomatis, PASS web/manual, PASS perangkat nyata, FAIL, SKIPPED dan NOT VERIFIED dipisahkan.
8. Scheduler native tetap opt-in dan memakai engine existing. Windows perlu pengguna pemilik kredensial sudah login. Android dapat tertunda dan tidak dijanjikan eksekusi tepat menit/setelah force stop.

`)
guide=guide.replace('Mulai **U01 ? S01 ? S02 (Windows)/S03 (Android) ? S06 ? S05 ? S07 ? C10 ? U12?U15**.','Pada tahap perangkat berikutnya mulai **U01 → S01 → S02 (Windows)/S03 (Android) → S06 → S05 → S07 → C10 → U12–U15**. Pada tinjauan web mulai U13 dan X01–X06.')
function section(id,body){const pattern=new RegExp('## '+id+'[^\\n]*\\n[\\s\\S]*?(?=\\n## [A-Z]\\d{2}|$)');if(!pattern.test(guide))throw Error(id);guide=guide.replace(pattern,body+'\n')}
section('U13',`## U13 — Bayar dan lunasi melalui empat akses

**Tujuan:** memastikan empat tombol membuka form Catat pembayaran yang sama, dengan nomor/sisa yang benar, tanpa berpindah ke menu piutang.

**Platform:** web desktop/ponsel sekarang; Windows dan Android native setelah paket baru tersedia.

**Kondisi awal:** siapkan empat nota uji final A–D, masing-masing total Rp100.000 dan DP Rp30.000. Catat nomor, pelanggan dan status pengerjaan. Gunakan data uji, bukan piutang nyata.

1. **Daftar Transaksi:** pada A tekan **Lunasi**. Periksa nomor A, total100.000/dibayar30.000/sisa70.000. Tekan Batal, lalu buka lagi. Tidak boleh ada pembayaran baru karena Batal.
2. Pilih **Sebagian**, isi10.000, simpan sekali. A menjadi dibayar40.000/sisa60.000 tanpa mengubah nomor atau status pengerjaan. Buka lagi, pilih Lunasi, periksa60.000 lalu simpan. A menjadi Lunas dan tombol Bayar/Lunasi hilang.
3. **Detail Nota:** dari daftar tekan Detail B. Periksa rincian, status dan sisa. Tekan Lunasi dekat sisa, pilih Sebagian10.000 dan simpan. Tetap di detail B, sisa60.000. Lunasi60.000; status Lunas. Buka/tutup Riwayat pembayaran melalui disclosure; tidak ada tombol koreksi atau tindakan dokumen di detail.
4. **Pesanan:** cari C. Tekan Lunasi, periksa nomor C/sisa70.000, simpan sebagai pelunasan uji. Tetap di Pesanan; status pengerjaan sebelumnya tidak berubah, sisa0.
5. **Pembayaran & Piutang:** cari D, tekan Lihat tagihan, lalu Bayar pada D. Periksa data D. Pilih Sebagian10.000, simpan; buka tagihan lagi dan lunasi60.000. Rekap sesuai pembayaran aktif dan nomor tetap.
6. Pada nota uji yang masih punya sisa, coba Sebagian kosong,0,negatif dan nominal di atas sisa. Simpan tidak boleh dapat dijalankan. Tekan Batal sesudah memeriksa.
7. Pada keempat akses, nota lunas/batal/draft/sampah tidak menawarkan pembayaran tambahan. Riwayat nota lunas tetap tersedia melalui filter Semua nota dan riwayat.

**Hasil yang diharapkan:** satu proses addPayment existing, data nota tujuan benar, cicilan/pelunasan sah; Batal tanpa perubahan. Koreksi historis hanya melalui Pembayaran & Piutang. Klik ganda dan perubahan data saat dialog terbuka diuji otomatis dengan adapter terkontrol, bukan diminta dipaksakan pada data usaha.

| PASS/FAIL | Catatan |
|---|---|
| NOT VERIFIED | Isi platform/tema/nomor nota uji dan hasil aktual. |
`)
guide=guide.replace('5. Buka detail nota QA → **Cetak ulang nota**.','5. Buka **Transaksi → Daftar Transaksi**. Pada nota lunas tekan **Cetak**; pada nota belum lunas buka **Lainnya (titik tiga) → Cetak ulang nota**.')
guide=guide.replace('1. Buka detail nota QA, tekan cetak.','1. Buka **Transaksi → Daftar Transaksi**. Pada nota lunas tekan **Cetak**; bila belum lunas pilih **Lainnya → Cetak ulang nota**.')
guide=guide.replace('3. Coba tombol **Simpan PDF** aplikasi secara terpisah.','3. Dari Daftar Transaksi buka **Lainnya → Simpan PDF** secara terpisah.')
guide=guide.replace('5. Coba bagikan file lewat aplikasi lain jika diperlukan, lalu kembali ke NotaCopy.','5. Pada Android buka **Lainnya → Bagikan PDF**, pilih aplikasi tujuan atau Batal, lalu kembali ke NotaCopy. Ini memakai kemampuan berbagi existing; web/Windows tanpa bridge tidak menampilkan kemampuan palsu.')
guide=guide.replace('1. Edit nota itu menjadi400 lembar, total120.000. Simpan perubahan.','1. Dari **Daftar Transaksi → Lainnya → Edit nota**, ubah nota itu menjadi400 lembar, total120.000. Tinjau lalu Simpan perubahan. Tidak ada kumpulan cetak/PDF/bagikan/riwayat/pembayaran tambahan pada Edit final.')
guide=guide.replace('Detail, PDF/cetak dan duplikat tetap dapat digunakan.','Detail tetap informasi; Cetak langsung serta PDF/duplikat dari Lainnya di Daftar Transaksi tetap dapat digunakan.')
guide=guide.replace('1. Buka Transaksi, Detail salah satu nota, lalu riwayat pembayaran.','1. Buka Transaksi → Detail nota, perluas Riwayat pembayaran, lalu buka Bayar/Lunasi bila nota eligible. Riwayat adalah disclosure informasi, bukan modal terpisah.')
guide=guide.replace('Hanya modal teratas yang menutup','Bila form pembayaran terbuka, hanya modal pembayaran yang menutup').replace('Alur bayar tetap satu pintu.','Empat akses bayar menggunakan form yang sama; dokumen melalui Daftar Transaksi, Detail tetap informasi.')
guide=guide.replace('4. Periksa versi **0.1.8**.','4. Periksa versi paket baru sesuai manifest yang nanti diberikan; pada tahap web harus **0.1.9 (Web QA)**.')
guide=guide.replace('Periksa versi **0.1.8**.','Periksa versi paket yang nantinya disetujui; pada tahap web harus **0.1.9 (Web QA)**.').replace('QA0.1.8 belum diterima sampai pengujian perangkat pemilik produk selesai.','QA0.1.9 belum diterima sampai tinjauan web dan pengujian perangkat pemilik produk selesai.').replaceAll('Batalkan transaksi','Batalkan nota')
guide=guide.replace(/## U01([^\n]*)\n/,'## U01$1\n\n> Rencana perangkat berikutnya. Belum ada installer QA0.1.9; jangan menjalankan pemasangan pada tahap web.\n')
guide=guide.replace(/## S01([^\n]*)\n/,'## S01$1\n\n> S01–S08 dipertahankan sebagai regresi native. Seluruh hasil QA0.1.9 masih NOT VERIFIED perangkat; jangan mengisinya dari browser/adapter.\n')
guide+=`\n## X01 — Permukaan tombol dan hierarki tindakan

**Tujuan:** tombol dapat dibedakan dari kartu/halaman pada kedua tema.
**Platform:** web320/399/768/1440; perangkat setelah build disetujui.
**Kondisi awal:** source web QA0.1.9, kedua tema tersedia.

1. Buka Beranda, Kalkulator, Buat Nota, Transaksi, Pesanan, Piutang dan Laporan.
2. Buka setiap kategori Pengaturan, termasuk Printer dan Cadangan data.
3. Periksa tombol utama, sekunder, ikon, silang, kembali, panah, filter, tab, menu dan pilihan. Semuanya memiliki permukaan berwarna yang terlihat berbeda dari tempatnya.
4. Cocokkan label/ikon: Bayar hijau/Wallet, Simpan biru/Save, dokumen biru lembut, Edit kuning, Riwayat ungu, Bagikan teal, Hapus merah, Batal netral.
5. Dalam satu kelompok, jangan ada dua tindakan yang sama-sama berpenekanan utama. Kontrol nonaktif tetap terlihat berbeda, tidak menyatu dengan latar.

**Hasil yang diharapkan:** tidak ada ghost/transparan atau batas yang hanya bergantung border; ikon/label terbaca. Audit computed style/kontras otomatis tersedia terpisah.
**PASS/FAIL:** ______ **Catatan:** ______

## X02 — Tindakan dokumen tetap ditemukan

**Tujuan:** tidak ada fungsi hilang akibat pemindahan.
**Platform:** web, Windows, Android sesuai kemampuan.
**Kondisi awal:** nota uji belum bayar, DP, lunas, draft, batal dan sampah.

1. Pada daftar periksa Detail, Bayar/Lunasi bila bersisa; pada lunas periksa Cetak.
2. Buka Lainnya tiap status. Periksa Edit/Lanjutkan draft, Cetak bila belum menjadi tombol langsung, PDF, Bagikan bila Android didukung, sematkan, duplikat dan tindakan aman yang sesuai.
3. Pada lunas pastikan Cetak tidak juga ada di Lainnya, dan tidak ada Edit/Bayar.
4. Buka Detail: hanya informasi, riwayat baca saja, Bayar bila eligible dan Tutup. Tidak ada PDF/cetak/edit/duplikat/hapus/titik tiga.
5. Sampah menawarkan pulihkan; purge hanya draft eligible. Jangan menjalankan penghapusan permanen pada data usaha.

**Hasil yang diharapkan:** fungsi tetap tersedia di tempat yang sesuai, tanpa tindakan duplikat dalam kelompok.
**PASS/FAIL:** ______ **Catatan:** ______

## X03 — Keyboard, fokus dan modal bertumpuk

**Tujuan:** kontrol dapat dioperasikan tanpa mouse dan hanya modal teratas yang ditutup.
**Platform:** desktop web/Windows; ketukan luar dan Back pada Android.
**Kondisi awal:** nota uji masih berutang; tidak ada proses simpan berjalan.

1. Gunakan Tab/Shift+Tab. Fokus terlihat; Enter/Space mengaktifkan kontrol yang tepat.
2. Buka pembayaran, gunakan Tab sampai akhir dan kembali; fokus tidak masuk halaman di belakang.
3. Buka pilihan Metode. Gunakan panah/Enter atau ketuk pilihan. Pilihan diterapkan tanpa menutup form pembayaran.
4. Buka lagi, ketuk luar atau Escape. Hanya pilihan teratas yang tutup. Tutup form dan pastikan fokus kembali ke pemicu yang masih tersedia.
5. Buka menu lainnya dan gulir; menu mengikuti pemicu yang masih terlihat atau menutup bila pemicunya keluar viewport, tanpa terpotong bilah bawah.

**Hasil yang diharapkan:** fokus jelas, label aksesibel benar, Back/Escape/Batal tidak mencatat pembayaran.
**PASS/FAIL:** ______ **Catatan:** ______

## X04 — Jangkauan dan ruang tampilan

**Tujuan:** target sentuh dan isi tidak bertumpuk.
**Platform:** web320/399/768/1440; Android nyata setelah paket tersedia.
**Kondisi awal:** pakai nama pelanggan/file panjang dan beberapa item nota.

1. Gulir setiap halaman ke bagian terbawah.
2. Buka modal pembayaran, detail, konfirmasi, pilihan serta kartu cadangan.
3. Periksa tombol tidak menutupi angka/nama, modal dapat digulir, dan halaman tidak melebar horizontal.
4. Pada Android coba keyboard terbuka/tertutup, tegak/mendatar dan ukuran teks biasa. Periksa target ikon nyaman disentuh; bukti browser48px bukan pengganti uji dp/perangkat.

**Hasil yang diharapkan:** item/form terbawah tetap terjangkau dan tidak tertutup bilah tindakan/navigasi.
**PASS/FAIL:** ______ **Catatan:** ______

## X05 — Tampilan cetak terisolasi

**Tujuan:** sistem warna tombol tidak mewarnai kertas nota/PDF.
**Platform:** web/PDF; fisik Windows/Android setelah paket tersedia.
**Kondisi awal:** nota uji dan kedua tema.

1. Dari Daftar Transaksi simpan PDF pada tema terang lalu gelap.
2. Cocokkan identitas, angka, margin, warna kertas dan isi kedua file.
3. Buka Cetak dari daftar dan periksa preview hanya kertas nota, tanpa navigasi/tombol aplikasi.

**Hasil yang diharapkan:** dokumen tetap konsisten; hasil cetak fisik hanya ditandai PASS sesudah kertas diperiksa.
**PASS/FAIL:** ______ **Catatan:** ______

## X06 — Regresi backup tanpa mengubah scheduler

**Tujuan:** perubahan tombol tidak mengubah account binding, opt-in atau alur file.
**Platform:** web adapter untuk UI; Windows/Android nyata untuk scheduler/Google.
**Kondisi awal:** pengaturan dan riwayat cadangan tercatat; gunakan backup QA.

1. Periksa tombol lokal/Drive, filter dan status jadwal pada kedua tema.
2. Coba Batal pada pemeriksaan/pemulihan; data tidak boleh berubah.
3. Untuk runtime nyata, gunakan C10 dan S01–S08 yang tetap tersedia, jangan menganggap status preview sebagai scheduler OS aktif.

**Hasil yang diharapkan:** UI tetap jujur tentang kemampuan; pemeriksaan file, restore merge dan jadwal existing dipertahankan.
**PASS/FAIL:** ______ **Catatan:** ______
`
writeFileSync('docs/UJI_NOTACOPY_QA_0_1_9.md',guide)
for(const id of ['U10','U11','U13','U14','U15','U20','V05'])if(!guide.includes('## '+id))throw Error(id)
for(const id of ['S01','S02','S03','S04','S05','S06','S07','S08'])if(!guide.includes('## '+id))throw Error(id)
const scenarios=[...guide.matchAll(/^## ([UCVSX]\d{2})[^\n]*/gm)].map(m=>({id:m[1],title:m[0].replace(/^## /,'')}))
const csv=['id,skenario,platform,versi,tema,hasil,catatan']
for(const item of scenarios)for(const platform of ['Web desktop','Web ponsel','Windows native','Android native'])csv.push([item.id,item.title,platform,'QA 0.1.9','','NOT VERIFIED','Isi hanya sesudah pengujian aktual; bagian native belum ada paket'].map(s=>'"'+s.replaceAll('"','""')+'"').join(','))
writeFileSync('docs/HASIL_NOTACOPY_QA_0_1_9.csv','\uFEFF'+csv.join('\n')+'\n')
for(const version of ['5','6','7','8']){
 const path=`docs/UJI_NOTACOPY_QA_0_1_${version}.md`,text=readFileSync(path,'utf8')
 const banner='> **Arsip paket lama.** Aturan tindakan dan alur web terbaru mengikuti [panduan QA0.1.9](UJI_NOTACOPY_QA_0_1_9.md). U13 kini memakai empat akses; U10/U11 dokumen dari Daftar Transaksi, bukan Detail Nota. Hasil perangkat lama tidak berlaku otomatis pada QA0.1.9.\n\n'
 if(!text.includes('Arsip paket lama.'))writeFileSync(path,banner+text)
}
console.log('Prepared '+scenarios.length+' scenarios; '+(csv.length-1)+' manual rows, all NOT VERIFIED; S01-S08 retained')
