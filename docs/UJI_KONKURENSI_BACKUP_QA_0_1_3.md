# Bukti konkurensi penyimpanan nota dan backup — QA 0.1.3

Tanggal: 29 Desember 2026. Cakupan hanya bagian Uji 12: menyimpan nota saat backup berjalan. Tidak memakai database QA pengguna, credential, akun Google nyata, atau file Drive pengguna. Tidak membuat installer/APK baru.

## Jalur yang benar-benar diuji

- `save_serialized` → `persist_transaction`, yaitu repository Rust yang juga dipanggil perintah simpan nota. Bukan repository mock frontend.
- Jalur snapshot scheduler `prepare_archive` → mutex penyimpanan nota → `Native Backup Engine` → SQLite `VACUUM INTO` → arsip `.notacopy` dan manifest/checksum.
- Protokol transfer existing `drive_transfer::transfer`, checkpoint operasi, penyimpanan `schedule.json`, bukti `verified.json`, dan policy jadwal/retry existing.
- Kunci file execution/upload existing tetap dipegang selama operasi uji. Google IO diganti adapter file terisolasi dengan ID remote tetap; bukan akses Drive nyata. Waktu jadwal menggunakan clock tetap, bukan menunggu sehari.

Dua blok existing diekstrak menjadi fungsi internal bersama: `prepare_archive` dan `record_verification`. Produksi dan pengujian memanggil fungsi yang sama. Urutan mutex, pembuatan arsip, checksum, fingerprint dan pencatatan hasil tidak diubah. Tidak ada perubahan workflow, aturan bisnis, validasi meninggalkan nota, draft, atau indikator UI.

## Cara membuktikan kedua operasi bertumpang tindih

Hook SQLite hanya terpasang dari modul `#[cfg(test)]`. Seluruh fixture berada di direktori sementara bernama unik. Pool menggunakan opsi SQLite startup native dan satu koneksi stabil agar hook pasti berasal dari operasi yang dituju. Hal ini menguji serialisasi aman melalui mutex aplikasi; tidak dimaksudkan sebagai benchmark banyak koneksi/semua mode jurnal SQLite.

- Snapshot ditahan oleh progress handler SQLite **di dalam eksekusi `VACUUM INTO`**, bukan sekadar sebelum fungsi backup dipanggil. Tidak ada operasi SQL lain antara pemasangan hook dan snapshot. Save future benar-benar dipoll dan wajib `Pending` karena mutex masih dipegang snapshot.
- Upload ditahan dengan channel. Channel baru dilepas setelah repository menyelesaikan commit nota. Dengan demikian simpan nota tidak dapat bergantung pada selesainya upload.
- Skenario gagal memakai commit hook SQLite: upload dibiarkan gagal saat nota benar-benar berada sebelum commit. Commit baru dilanjutkan setelah error upload dan status retry tercatat.
- Barrier SQL memakai `Condvar::wait_timeout`; operasi async dan keseluruhan setiap skenario memakai timeout 20 detik. Gate juga dilepas saat keluar dari scope. Tidak menggunakan `sleep` sebagai bukti konkurensi.
- Trace pelepasan SQL dicatat sambil memegang mutex barrier sebelum worker SQLite dapat melanjutkan. Urutan penting diperiksa dengan assertion, bukan hanya dicetak.

## Hasil empat skenario

| Skenario | Hasil shared Rust pada host Windows | Bukti dan hasil yang diperiksa |
| --- | --- | --- |
| 1. Simpan saat snapshot SQLite | PASS | `sqlite_snapshot_aktif → simpan_dimulai → simpan_menunggu_mutex → snapshot_dilepas → simpan_selesai`. Snapshot memuat tiga nota awal; database lokal memuat empat. Mengirim ulang permintaan simpan yang sama menghasilkan nomor yang sama dan tidak menambah nota. |
| 2. Simpan saat upload | PASS | `upload_masuk → simpan_dimulai → simpan_selesai → upload_dilepas → upload_diterima`. Save selesai sebelum adapter upload boleh melanjutkan. Snapshot pertama tetap tiga nota; lokal empat. Fingerprint baru berbeda dari backup terverifikasi. |
| 3. Jadwal berikutnya | PASS | Slot harian yang sama tidak dijalankan ulang. Clock dimajukan ke slot harian berikutnya yang sah. Data berubah terdeteksi; snapshot kedua memuat empat nota dan fingerprint sesuai database lokal. Ada dua ID/file dan dua bukti verifikasi, tanpa operasi pending. |
| 4. Upload gagal saat commit nota | PASS | `upload_masuk → commit_nota_aktif → upload_gagal_saat_commit → commit_dilepas → simpan_selesai`. Simulasi server sudah menerima file tetapi respons gagal. Status `deferred`, retry +60 detik, belum ada sukses palsu. Setelah reload jurnal dan clock mencapai retry, ID remote lama diperiksa lalu diverifikasi: satu alokasi, satu upload diterima, satu bukti verifikasi. Nota lokal tetap empat dan perubahan barunya tetap belum dianggap dicadangkan. |

Pada skenario 1, `snapshot_selesai` juga dicetak; urutannya terhadap kelanjutan save dapat mengikuti penjadwalan executor setelah mutex dilepas. Assertion menggunakan barrier SQL dan hasil final, bukan menuntut urutan log executor yang tidak diperlukan.

## Pemeriksaan integritas

Untuk database lokal dan SQLite hasil ekstraksi setiap snapshot:

- `PRAGMA integrity_check` menghasilkan `ok`.
- `PRAGMA foreign_key_check` tidak menghasilkan pelanggaran.
- Jumlah transaksi, item, pembayaran, serta referensi nomor yang diterbitkan tepat tiga atau empat sesuai titik snapshot. Ketiga nota awal tetap ada.
- Setiap referensi berhubungan dengan ID transaksi/nomor nota yang sama; permintaan simpan ulang idempotent.
- Layanan Fotokopi A4, satuan lembar, ukuran A4, jumlah 10, satu sisi 10, dua sisi 0, tarif snapshot Rp777, total/subtotal Rp7.770 dan pembayaran Rp1.000 per nota tetap sesuai.
- Ekstraksi memvalidasi manifest, `Native Backup Engine::inspect` memvalidasi arsip/database, dan SHA-256 serta ukuran file hasil transfer harus sama dengan sumber. Fingerprint dihitung kembali dari SQLite yang diekstrak.
- Tidak ada kehilangan/duplikasi nota, deadlock, korupsi atau kunci permanen dalam empat skenario ini. Pool ditutup dan direktori sementara dihapus setelah operasi selesai.

## Menjalankan ulang

Dari `src-tauri`:

```powershell
cargo test --lib --features drive-windows-qa concurrency:: -- --nocapture --test-threads=1
cargo test --lib --features drive-windows-qa
```

File pengujian baru: `src-tauri/src/native_backup_concurrency_tests.rs`. File jalur bersama yang disesuaikan: `src-tauri/src/native_drive_scheduler.rs`. Tidak menambahkan dependency atau mengubah versi paket/identitas aplikasi.

Hasil source akhir:

- Empat tes konkurensi PASS dengan satu test thread dalam suite regresi, lalu PASS lagi dengan eksekusi paralel default. Tidak ada FAIL.
- Regresi Rust: **51 PASS, 0 FAIL, 1 ignored**. Satu tes Windows Credential Manager existing sengaja tidak dijalankan, agar tidak memakai penyimpanan credential OS untuk batch konkurensi ini.
- Frontend: typecheck, lint, **349 Vitest/46 file** dan build frontend PASS. Peringatan ukuran chunk existing tetap dicatat. Tidak ada perubahan UI sehingga tidak mengulang tinjauan visual/browser atau build native.
- Log lengkap regresi host: `src-tauri/target/concurrency-qa-0.1.3-2026-12-29/rust-regression.log`. Log ini artefak lokal, bukan installer dan tidak dilacak Git. Nomor versi QA tetap 0.1.3.

## Batas kesimpulan

**Bagian Uji 12 tentang konkurensi penyimpanan nota dan backup dapat diterima berdasarkan bukti otomatis shared Rust engine pada host Windows**, untuk empat skenario di atas. Ini bukan penerimaan seluruh Uji 12 atau jaminan terhadap semua kemungkinan crash/perangkat/beban.

| Lingkungan | Status |
| --- | --- |
| Shared Rust engine/repository/SQLite, host `x86_64-pc-windows-msvc`, Rust 1.101.0 | PASS empat skenario |
| Jalur snapshot, jurnal verifikasi, policy dan protokol transfer native yang sama | PASS pada harness terisolasi |
| Aplikasi Windows terpasang, IPC Tauri, lifecycle UI dan jaringan Google nyata pada build QA 0.1.3 | NOT VERIFIED oleh pengujian ini |
| Runtime native Android/SQLite Android/lifecycle perangkat | NOT VERIFIED |

Entry point Tauri yang membutuhkan `AppHandle`/OAuth tidak dijalankan. Harness menggerakkan clock dan policy existing serta memanggil blok scheduler/engine/protokol yang sama; bukan menjalankan seluruh loop UI scheduler. Riwayat yang diperiksa adalah jurnal/bukti verifikasi dan file pada adapter remote, bukan respons listing Google nyata. Hasil manual sebelumnya tetap berlaku sesuai cakupannya. Pengujian 08/11 serta sisa regresi fungsi utama Uji 12 tidak otomatis berubah menjadi PASS.
