# Laporan roadmap NotaCopy — 2 Januari 2027

## Posisi sekarang

Versi pengembangan tetap QA 0.1.9. Custom Item/ATK, katalog Barang/Jasa, penyempurnaan UI dan kelanjutan Smart Input tersedia pada source/web dan siap ditinjau. Hasil ini belum menjadi persetujuan akhir produk atau bukti paket Windows/Android terbaru.

**Langkah terdekat yang direkomendasikan: tinjau hasil B/C, kemudian lakukan QA native source terbaru setelah persetujuan pembuatan paket.** Eksperimen AI Offline belum dimulai. Laporan ini tidak mengaktifkan milestone baru, build, unduhan model atau push.

Laporan diperbarui 2 Januari. Angka pengujian di bawah berasal dari bukti pengujian terakhir 1 Januari, bukan pengulangan tes pada 2 Januari.

## Yang sudah tersedia

- Alur nota, pembayaran, piutang, pesanan, laporan, PDF, backup/restore dan scheduler existing tetap menjadi fondasi aplikasi. Bukti runtime historis hanya berlaku pada paket/lingkungan yang benar-benar diuji.
- Custom Item/ATK sekali pakai dan katalog Barang/Jasa dengan nama, kode, satuan serta harga tersimpan.
- ATK bawaan otomatis terdaftar tanpa harga; harga kosong dibedakan dari Rp0 yang sengaja diisi. Aktivasi manual layanan telah dihapus.
- Pengaturan layanan melalui daftar dan modal Edit; harga grosir, detail layanan dan perbaikan validasi grosir nonaktif.
- Input manual nota ringkas dengan pencarian, pilihan Layanan Fotokopi dan ATK/Jasa; Ubah Harga, Diskon dan Rincian tetap tersedia.
- Penyempurnaan Smart Input: klarifikasi jumlah ambigu, pemeriksaan satuan, multi-item per baris, nama katalog berisi “dan”, koreksi item, dan review typo tanpa membuat barang baru otomatis.

Rincian UI: [laporan input manual](LAYOUT_INPUT_MANUAL_NOTA.md), [katalog Barang/Jasa](KATALOG_BARANG_JASA_QA_0_1_9.md), [layanan tanpa aktivasi manual](LAYANAN_TANPA_AKTIVASI_MANUAL.md). Rincian Smart Input: [laporan Tahap C](PENYEMPURNAAN_SMART_INPUT_TAHAP_C_2027_01_01.md).

## Status tahap A–L

| Tahap | Status terbaru | Pekerjaan berikutnya / syarat selesai |
|---|---|---|
| **A — QA Windows/Android terbaru** | **Belum ditutup untuk source sekarang** | Setelah izin paket: uji update tanpa kehilangan data, katalog/ATK, transaksi/pembayaran, PDF, backup/restore dan regresi scheduler. Pisahkan hasil host, browser dan perangkat. |
| **B — Custom Item & ATK** | **Source/web tersedia, siap ditinjau** | Tinjauan akhir alur dan tampilan; pembuktian pada paket native terbaru masih diperlukan. Bukan stok/barcode/supplier. |
| **C — Penyempurnaan Smart Input** | **Kelanjutan source/web selesai, siap ditinjau** | Hasil corpus dan browser tersedia. Native/keyboard perangkat belum diuji pada revisi ini; masukan bahasa dari penggunaan berikutnya tetap menjadi regresi tambahan. |
| **D — Eksperimen AI Offline** | **Belum dimulai** | Setelah instruksi: uji kandidat model/runtime, lisensi model, akurasi Bahasa Indonesia, penggunaan RAM, ukuran dan kecepatan Windows/ARM64. Kandidat belum dianggap pilihan final. |
| **E — Integrasi Smart Chat AI** | **Belum dimulai** | Menunggu hasil D layak dan persetujuan integrasi. AI mengisi usulan terstruktur melalui validator/engine existing, tanpa mengarang harga atau menyimpan transaksi otomatis. |
| **F — Voice Note offline** | **Belum tersedia sebagai fitur aktif yang siap dijual** | Source recorder parsial bukan bukti transkripsi. Perlu uji rekam, izin mic, transkripsi angka/nama layanan, koreksi teks, offline, batal dan lifecycle perangkat. |
| **G — Pengelolaan model** | **Belum dimulai** | Setelah kandidat chat/VN layak: unduh, progres, batal, coba lagi, pemeriksaan file dan hapus model; model terpisah dari database/backup. |
| **H — Stabilisasi akhir** | **Menunggu integrasi fitur rilis** | Regresi lengkap data, native, offline, resource, backup/restore dan visual; perbaikan bug tanpa redesign. |
| **I — Lisensi dan distribusi** | **Pembahasan/implementasi masih ditunda pemilik** | Rancangan aktivasi, pindah/reinstall, alat pengaturan fitur paket, identitas produksi dan mekanisme pembaruan masih perlu keputusan. UI simulasi bukan lisensi produksi. |
| **J — Beta usaha** | **Belum dimulai** | Setelah stabilitas/lisensi/paket beta disetujui: uji pada beberapa usaha dan variasi perangkat/printer, tangani temuan. |
| **K — Penjualan/peluncuran** | **Belum siap dinyatakan selesai** | AI Offline dan VN Pro harus nyata dan diterima; lisensi, paket produksi, dokumentasi, privasi dan dukungan harus siap; perlu persetujuan pemilik. |
| **L — Pemeliharaan** | **Sesudah peluncuran** | Bug, keamanan dan kompatibilitas untuk versi yang didukung, sesuai kemampuan dan keputusan pemilik. Tidak ada janji pembaruan terus-menerus. |

Tidak ada persentase penyelesaian yang diberikan karena bagian AI/VN dan lisensi belum memiliki hasil eksperimen/implementasi yang cukup untuk estimasi persentase yang sah.

## Bukti pengujian terakhir

| Pemeriksaan | Hasil yang tersedia | Batas klaim |
|---|---|---|
| Vitest | **687 lulus, 73 file** | Termasuk 86 regresi baru Tahap C; bukan pengujian perangkat. |
| Rust host | **91 lulus, 1 diabaikan** | Tes Credential Manager diabaikan; bukan bukti scheduler alami atau Google Drive nyata pada paket baru. |
| Typecheck, lint, frontend build | **Lulus** | Frontend build bukan installer Windows/APK. Warning ukuran chunk existing tetap dicatat. |
| Browser Tahap C | **8 kombinasi lulus** | Lebar320/399/768/1440, terang/gelap; enam pesan invalid per kombinasi, multi-item, koreksi, Undo dan typo-review. |
| Pelestarian UI Tahap C | **57 hash file UI/CSS identik**, computed style yang diukur cocok dengan baseline | Bukan klaim pixel-perfect seluruh aplikasi atau sentuhan/keyboard perangkat fisik. |
| Native revisi B/C terbaru | **Belum diverifikasi** | Hasil paket lama tidak disalin sebagai PASS untuk source terbaru. |

Bukti: `src-tauri/target/smart-corpus-c-2027-01-01/summary.json`, log, screenshot dan hash dalam folder yang sama. [CSV per kasus](HASIL_UJI_SMART_INPUT_TAHAP_C_2027_01_01.csv) memuat 86 kasus corpus serta delapan kasus browser. Jangan menjumlahkan corpus86 lagi ke Vitest687 karena sudah termasuk.

## Urutan rekomendasi berikutnya

1. **Tinjau hasil B/C melalui web.** Fokus pemilik pada kenyamanan dan kesesuaian alur; pengujian teknis yang sudah dibuktikan pada source/lingkungan sama tidak perlu diulang tanpa alasan.
2. **Aktifkan QA native terbaru (A), setelah izin paket.** Bekukan snapshot, bedakan artefak/hash, lalu uji Windows/Android pada data QA terisolasi. Tidak menimpa data usaha atau menyalin PASS paket lama.
3. **Aktifkan eksperimen AI Offline (D).** Sasarannya laporan kelayakan, bukan langsung mengganti Smart Input atau mengunduh model tanpa arahan.
4. **Jika layak, lanjutkan E dan F, kemudian G.** Integrasikan chat AI, transkripsi VN dan pengelolaan model sambil menjaga alur manual/standar tetap bekerja.
5. **H, I, J dan K mengikuti persetujuan masing-masing.** Lisensi tidak diaktifkan kembali hanya karena tercantum dalam urutan rekomendasi. L dimulai setelah peluncuran.

Ini rekomendasi urutan, bukan instruksi otomatis menjalankan tahap-tahap tersebut.

## Keputusan produk yang tetap berlaku

- Basic **Rp69.000** dan Pro **Rp99.000**, sekali bayar, sesuai keputusan pemilik terbaru.
- Maksimal **3 perangkat gabungan Windows/Android**; aturan teknis aktivasi/pindah/reinstall belum final.
- **AI Offline dan VN termasuk Pro dan wajib tersedia sebelum mulai dijual.** Kegagalan eksperimen tidak otomatis menghapus kewajiban ini.
- Pemilik ingin mengatur pembagian fitur paket. Hak pelanggan lama tetap sesuai fitur ketika membeli.
- Perbaikan bug/keamanan yang tersedia gratis selama versinya didukung. Durasi dukungan dan peningkatan besar belum final; berhentinya dukungan tidak otomatis mematikan hak memakai versi yang dibeli.
- PWA sederhana untuk iOS merupakan arah masa depan, bukan pekerjaan aktif. Web berlisensi, sinkronisasi, stok, printer thermal langsung dan pembatalan pengerjaan terpisah belum diaktifkan.
- Desain existing dipertahankan. UI fitur baru yang telah disetujui boleh ditambah secara lokal, tanpa mengganti warna/layout rapi di bagian lain.

## Yang masih menghalangi kesiapan jual

AI/VN belum tersedia sebagai fitur Pro yang telah diterima; lisensi produksi belum selesai; source B/C terbaru belum dibuktikan pada paket native; serta beta dan persetujuan peluncuran belum dilakukan. Karena itu, hasil pengujian source/web tidak boleh dipasarkan sebagai bukti seluruh produk siap dijual.

Laporan ini hanya memperbarui dokumentasi. Tidak menjalankan pengembangan milestone baru, mengulang pengujian, membuat installer/APK, mengunduh model, menaikkan versi atau push GitHub.
