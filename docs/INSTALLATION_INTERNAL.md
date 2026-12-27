# Installer Windows internal

## Goal 03 standalone dan QA

Build standalone production dengan `pnpm.cmd exec tauri build --no-bundle` menghasilkan `src-tauri/target/release/notacopy.exe` ber-identifier `id.notacopy.app`. Jangan jalankan binary tersebut untuk QA pada profil yang berisi database production. UI Goal 03 diuji dengan executable release ID `id.notacopy.goal03qa` dan DB `%APPDATA%\id.notacopy.goal03qa\notacopy.db`. Installer internal bukan installer release; pemasangan pada profil Windows bersih belum diverifikasi.

## Membuat installer

Pada Windows dengan Rust stable MSVC, Visual Studio C++ Build Tools, Windows SDK dan WebView2 tersedia, jalankan:

```powershell
pnpm.cmd install --frozen-lockfile
pnpm.cmd run tauri:build:internal
```

Installer NSIS x64 berada di `src-tauri/target/release/bundle/nsis/NotaCopy Internal Test_0.1.0_x64-setup.exe`; executable bundle berada di `src-tauri/target/release/notacopy.exe`. Installer memakai identifier `id.notacopy.internaltest`, terpisah dari database aplikasi pengguna dengan ID `id.notacopy.app`.

Executable standalone dengan konfigurasi production (`id.notacopy.app`) dapat dibangun tanpa menghasilkan installer production dengan `pnpm.cmd exec tauri build --no-bundle`. Build ini menghasilkan `src-tauri/target/release/notacopy.exe`; pada sesi Goal 03 binary dibangun tetapi tidak dijalankan agar tidak membuka database pengguna. Installer internal tetap memakai konfigurasi dan database terisolasi.

## Instalasi dan penggunaan

Jalankan installer lalu ikuti dialog NSIS dan buka **NotaCopy Internal Test** dari Start Menu. Tidak perlu menjalankan XAMPP, Node, Vite atau backend. WebView2 dan database SQLite lokal dipakai oleh runtime desktop. Pastikan pengujian dilakukan dengan data internal test, bukan folder AppData production.

Build yang diverifikasi pada 25 Desember 2026 berhasil dibuat, dipasang silent ke `src-tauri/target/release/internal-install-goal03-final`, executable diluncurkan, dan shortcut Start Menu terdeteksi. Sesudah aplikasi ditutup/dibuka kembali, setting custom receipt 123 × 234 mm dan header tetap tersedia. Pemasangan itu diuji pada profil Windows pengembangan yang sama, bukan komputer bersih.

## Batas installer

Installer ini unsigned dan hanya untuk pengujian internal. Windows SmartScreen/Defender dapat menampilkan peringatan. Belum ada code signing, auto-update, validasi komputer bersih, atau distribusi komersial. Jangan menganggap artifact internal sebagai installer release. Pembuatan/pemasangan bundle tidak menghapus database aplikasi pengguna.



### Pemeriksaan artifact terbaru Goal 04

Artifact NSIS internal setelah penguatan scope file berukuran 4.520.047 byte dengan SHA-256 `181F0F67C9BF96697EB3AB3017E58664839C4396F940AF054CDF6635B98C5FDC`. Validasi ini hanya memeriksa artifact dan checksum; installer tidak dipasang atau dijalankan kembali. Status QA native terbaru tercatat di `TESTING.md`.


### Installer terbaru untuk T08
NotaCopy Lifecycle QA_0.1.0_x64-setup.exe ada di src-tauri/target/release/bundle/nsis, identifier id.notacopy.lifecycleqa. Ukuran3818359byte, SHA-256 A32178D6CFA3305A0FCA1CCD27890C4FC05BE0FB2A231F80F6AD1D1462066CF7. Silentinstall exit0 pada folder workspace lifecycle-installer-qa; bukan bukti komputerbersih. ExecutableQAfinal sudah diuji native/CDP dan restart. T08 tetap NOT VERIFIED; langkah di PENDING_CONFIRMATIONS.md. Installer internal unsigned, tidak menggantikan distribusi produksi atau memakaiDBusaha.

## Peringatan paket QA (27 Desember 2026)
Installer/EXE final saat ini NotSigned; APKQA valid v2 dengan sertifikat AndroidDebug. WindowsSmartScreen belummengenalpenerbit dan Androidmenampilkanpersetujuansumbertakdikenal sesuai laporan pengguna. PemindaianDefenderlokal ketigaartifact0deteksi saatrun,bukanjaminanuniversal. Kunci/sertifikat produksi tidakdiganti dan proteksi tidakdimatikan. Lihat HASIL_UJI_DAN_SISA_MANUAL.md untuk hasil,checksum dan tindaklanjut; T08 tetapbelumdiuji.
