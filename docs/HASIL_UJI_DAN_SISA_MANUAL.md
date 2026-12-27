# Hasil pengujian dan sisa pengujian pengguna

Tanggal: 27 Desember 2026. Build QA: asset `index-BkrNZk2s.js`.

## Sudah diuji otomatis

| Pengujian | Hasil | Cakupan |
| --- | --- | --- |
| Ukuran layanan mengalahkan default global yang berbeda | PASS | Browser399/1440 dengan fixture A4/B4 melawan default B5 JIS; native memakai layanan bertarif yang tersedia |
| Harga kartu, ganti layanan tanpa item ganda, layanan multiukuran | PASS | Browser399/1440 |
| Mode halaman:3halaman satu sisi/bolak-balik | PASS | Engine dan browser, native Windows/Android |
| Mode lembar fisik:3bolak-balik=3xtarifduasisi | PASS | Browser dan native Windows/Android |
| Handoff Kalkulator ke nota | PASS | Browser dan native Windows/Android |
| Override satu sisi/dua sisi independen, master tidak berubah | PASS | Browser399/1440; override satu sisi juga pada native kedua platform |
| Smart Input lengkap, Edit Item ID tetap, Undo | PASS | Browser399/1440 dan native Windows/Android |
| Riwayat chat/sesi pulih setelah reload WebView | PASS | Native Windows/Android, dibandingkan isi sesi SQLite |
| Draft pulih setelah proses aplikasi ditutup/dibuka ulang | PASS | Cold restart Windows QA dan force-stop/reopen Android QA, snapshot draft identik |
| Diskon, DP dan pelunasan | PASS | Browser dan native Windows/Android: subtotal5000,diskon1000,tagihan4000,DP1500,pelunasan2500 |
| Satu draft menjadi tepat satu nota final | PASS | Native Windows/Android; dua pembayaran aktif, total4000, tidak ada nota final ganda |
| Harga historis tetap setelah perubahan tarif master | PASS | Browser fixture, bukan perubahan harga usaha pada HP |
| PDF Letter ukuran dan nilai benar | PASS | Browser pdfjs,215,9x279,4mm,tagihan4000 danLUNAS |
| Grosir nonaktif menyembunyikan tabel/tombol/simulator | PASS | Browser320/399/768/1024/1440 dan native Windows/Android |
| Nonaktif/aktif grosir mempertahankan rentang/harga tersimpan | PASS | Browser/reload dan native; tidak menghapus tier |
| Pesan warning/error di baris penuh di bawah rentang | PASS | Browser320–1440 dan native; semua kolom termasuk Hapus digabung, ukuran input tetap, teks tidak overflow |
| Kenaikan tarif tetap memberi warning; simpan diperbolehkan | PASS | Browser; validasi angka kosong/invalid tetap memblokir simpan |

Bukti lokal: `docs/testing/user-acceptance-automated/`, `docs/testing/service-paper-package/`, `docs/testing/wholesale-visibility-feedback/`. Folder bukti tidak dipublikasikan ke GitHub karena memuat snapshot QA. Skrip pengujiannya berada di `scripts/`.

## Data QA yang sengaja ditambahkan

- Pada awal run Android, katalog masih null dan daftar transaksi kosong. Layanan **Uji Otomatis QA / AUTO-QA** dibuat melalui UI agar pengujian dapat dilakukan. Tarif A4 satu sisi250/dua sisi350, dengan rentang grosir QA. Ini bukan data usaha.
- Masing-masing database Windows/Android QA mendapat **satu nota final** dengan pelanggan **QA OTOMATIS - BUKAN TRANSAKSI USAHA**, total4000, pembayaran1500+2500. Nomor/ID per platform ada di `*-native-result.json`.
- Nota tersebut sengaja dibiarkan sebagai bukti; tidak menghapus pembayaran atau registry nomor untuk menyamarkan pengujian. Karena sudah lunas, nota tidak menambah piutang tetapi menambah nilai transaksi/pembayaran pada laporan QA.
- Transaksi/settings yang sudah ada sebelum run tetap utuh. Toggle grosir Windows menyimpan preset kertas yang sebelumnya hanya dilengkapi saat dibaca; ukuran lama beserta flag dan seluruh layanan/tarif lama diperiksa tetap sama. Tidak mengklaim raw katalog persis sama sebelum penambahan preset itu.

## Yang masih perlu Anda lakukan

Hasil PASS manual T01–T07/T09 terdahulu tetap berlaku untuk cakupan yang Anda laporkan. Daftar di bawah membedakan gate Goal04 dan pemeriksaan fisik build terbaru.

### M01 / T08 — Instalasi Windows bersih (gate Goal04)

1. Gunakan komputer Windows lain atau VM Windows bersih. Profil baru pada komputer pengembangan hanya membuktikan profil baru, bukan seluruh sistem bersih.
2. Salin installer `src-tauri/target/release/bundle/nsis/NotaCopy Lifecycle QA_0.1.0_x64-setup.exe`.
3. Catat versi Windows, pesan SmartScreen dan apakah installer meminta WebView2/internet. Jangan mematikan proteksi Windows.
4. Pasang lalu buka lewat Start Menu, tanpa Node/Vite/XAMPP.
5. Buat layanan QA, satu draft dan satu nota. Tutup aplikasi dan restart Windows secara normal.
6. Buka kembali: data/nomor/total harus tetap. Putus internet dan coba Kalkulator serta membuka nota.
7. Laporkan instalasi, startup, persistensi dan offline terpisah. Jangan tandai PASS jika belum dilakukan.

### M02 — Kenyamanan keyboard dan sentuh build terbaru

1. Android: Kalkulator > lembar manual > ketuk jumlah. Isi3, pilih Bolak-balik. Jumlah/tombol/rincian harus dapat dijangkau dengan scroll.
2. Smart Input: ketik kode layanan QA, ukuran, sisi dan jumlah. Saat keyboard masih terbuka, tekan Kirim sekali. Pesan harus terkirim sekali tanpa perlu ketukan kedua.
3. Buka pengaturan grosir, fokus kolom bawah dan coba modal pilihan. Pastikan tidak tertutup keyboard.
4. Putar HP mendatar/tegak dan kembali. Catat kehilangan isian atau tombol yang tidak dapat dijangkau.

### M03 — Cetak fisik dan dialog OS terbaru

1. Buka nota QA, pilih ukuran desain Letter atau A4. Simpan desain dan cetak ulang.
2. Pastikan ukuran pada dialog printer sesuai ukuran desain. Cetak satu lembar pada printer yang tersedia.
3. Periksa logo/nomor/item/harga/total terbaca, tidak terpotong, dan margin sesuai kemampuan printer.
4. Catat merek printer, driver/layanan cetak, ukuran dan skala. PDF browser yang PASS bukan bukti printer fisik baru.

### M04 — Pemulihan setelah aplikasi berat pada build terbaru

1. Buka draft QA, ubah catatan menjadi `UJI KEMBALI` tanpa menyimpan final.
2. Buka Instagram/Reels30–60detik, lalu kembali.
3. Periksa editor/item/catatan sama dan tidak tercipta nota/pembayaran baru.
4. Simpan draft atau buang perubahan uji. Hasil terdahulu tetap PASS; ini pemeriksaan ulang build terbaru, bukan membuka kembali gate lama.

### M05 — Pengamatan penggunaan berulang

Gunakan database QA selama3–7hari sebagai pengamatan awal. Catat jumlah nota/pembayaran/piutang, tutup/buka aplikasi dan restart normal. Periksa tidak ada hilang/duplikat. Ini tidak membuktikan ketahanan jangka panjang penuh. Power-loss nyata/disk OS penuh tetap NOT VERIFIED dan bukan instruksi mencabut listrik atau memenuhi disk pengguna.

### M06 — Dialog simpan/buka file dan backup/restore fisik

Simpan PDF/cadangan lewat dialog OS ke folder QA, buka file hasilnya. Untuk restore gunakan instalasi/database QA terpisah dan cadangan data tujuan terlebih dahulu; restore dapat mengganti isi tujuan. Catat apakah batal dialog kembali normal tanpa menyimpan transaksi ganda. Tes dialog OS yang sudah PASS historis tidak dianggap tes baru pada run otomatis ini.

```text
Perangkat / versi Windows atau Android:
M01/T08: PASS / GAGAL / BELUM DIUJI
M02:
M03 (printer/driver/ukuran):
M04:
M05 (lama pengamatan):
M06:
Masalah, langkah, angka, screenshot:
```

## Peringatan installer

Laporan pengguna: Windows “Windows protected your PC … unrecognized/uncategorized app”; Android konfirmasi risiko aplikasi dari sumber tak dikenal. Ini berbeda dari laporan antivirus yang menyebut nama ancaman tertentu.

- Pemeriksaan file aktual: installer dan EXE **NotSigned**. APK valid secara signature v2, penerbit **Android Debug**. Paket ini tetap QA, bukan distribusi produksi.
- Defender lokal pada ketiga artifact final selesai dengan **0 deteksi NotaCopy**. Ini hasil satu scanner pada waktu run, bukan jaminan bebas malware universal dan bukan bukti reputasi SmartScreen sudah terbentuk.
- Windows: distribusi resmi memerlukan pilihan tanda tangan penerbit tepercaya atau Store. Sertifikat baru pun tidak menjamin warning langsung hilang. Tidak membeli layanan/sertifikat tanpa persetujuan.
- Android: paket rilis harus memakai kunci rilis yang dikelola aman. Konfirmasi sumber tak dikenal dapat tetap muncul pada sideload dan tidak dapat dihapus lewat CSS/kode aplikasi. Tidak mengganti sertifikat pada paket QA terpasang karena dapat memutus pembaruan; tidak meminta uninstall atau mematikan Play Protect.
- Belum ada perubahan kunci, kredensial signing, akun Store atau layanan berbayar.

Sumber resmi: [SmartScreen dan reputasi](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation), [Android app signing](https://developer.android.com/studio/publish/app-signing), [Google Play Protect](https://support.google.com/googleplay/answer/2812853).
