# Penggantian ikon aplikasi NotaCopy

Tanggal: 31 Desember 2026. Sumber: gambar `NotaCopy_Icon_NoPadding.png` yang diberikan pengguna, 786×884 piksel, RGBA/transparan.

## Perubahan

- Gambar asli disalin tanpa perubahan ke `public/notacopy-logo.png`. `public/notacopy-icon.png` ternyata sudah identik dengan sumber yang diberikan; berkas itu tetap dipakai oleh header, sidebar dan favicon.
- Ikon Windows `src-tauri/icons/icon.ico` dan `icon.png` diganti dengan turunan gambar tersebut. Sumber yang tidak persegi dipasang dengan metode contain agar proporsi terjaga dan tidak ada bagian yang dipotong.
- Lima kelompok density Android (mdpi hingga xxxhdpi) diperbarui, masing-masing untuk ikon biasa, round dan foreground.
- Ikon adaptif Android memakai resource inset khusus agar seluruh gambar berada di dalam mask launcher. Background putih existing dipertahankan; tidak membuat palet baru. Inset hanya berlaku pada resource launcher Android, bukan padding header atau halaman aplikasi.
- Tidak mengubah CSS, ukuran/posisi logo header, layout, data, identitas, versi, signing, aturan bisnis atau scheduler.

SHA256 sumber asli dan salinan web:

`1DA057336D4F0666E483D23C2E9557C9B655518D5F53C8072034867BA276295B`

## Cara pembuatan aset

Gunakan generator ikon Tauri existing dengan sumber `public/notacopy-icon.png`, opsi `--fit contain`, dan output sementara. Hanya hasil Windows serta Android yang disalin ke source aplikasi. Hasil platform lain tetap berada di direktori sementara dan tidak ditambahkan ke proyek.

Resource `drawable/ic_launcher_foreground_logo.xml` membungkus foreground Android dengan inset 26% pada canvas adaptif 108 dp. `mipmap-anydpi-v26/ic_launcher.xml` mengarah ke resource tersebut. Jika generator ikon dijalankan kembali, pertahankan referensi ini supaya logo tidak terpotong oleh mask lingkaran. Resource vector template lama yang tidak dipakai oleh referensi aktif tidak dihapus.

## Pemeriksaan aktual

- Typecheck, lint, 501 Vitest/67 file dan frontend build: PASS.
- Kompilasi resource Android dengan aapt2: PASS. Ini bukan build/pemasangan APK.
- Browser frontend terbaru: delapan kombinasi lebar 320/399/768/1440 dan tema terang/gelap; logo termuat dengan dimensi sumber benar, object-fit contain, tanpa overflow horizontal.
- Ikon Windows hasil generator dan pratinjau mask Android diperiksa secara visual. Gambar utuh dan proporsi terjaga.
- Launcher Windows/Android setelah memasang paket baru: NOT VERIFIED. Tidak membuat atau memasang EXE/APK baru pada perubahan ini. Paket r7/code1014 sebelumnya tidak ditimpa dan belum memuat perubahan ikon native ini.
- Tidak melakukan push GitHub pada langkah penggantian logo ini.

## Checkpoint dan bukti lokal

`src-tauri/target/logo-update-2026-12-31/before` menyimpan ikon lama dengan struktur path asli. Manifest `before-sha256.json` mencatat checksum salinan awal. Berkas resource inset baru tidak ada pada baseline; rollback khusus perubahan logo perlu mengembalikan aset lama dan menghapus resource baru tersebut, tanpa mengembalikan source lain.

Bukti pratinjau: `src-tauri/target/logo-update-2026-12-31/verification.json`, `android-mask-preview.png`, serta `app-*-light.png`/`app-*-dark.png`. Screenshot mask merupakan simulasi, bukan screenshot launcher HP.

Log pemeriksaan source: `src-tauri/target/qa019-independent/logo-update`.
