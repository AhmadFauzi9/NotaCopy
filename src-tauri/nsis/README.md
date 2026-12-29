# Installer NotaCopy

Template diambil dari Tauri CLI 2.13.1 (MIT; lihat LICENSE-MIT yang disertakan): https://github.com/tauri-apps/tauri/blob/tauri-cli-v2.13.1/crates/tauri-bundler/src/bundle/windows/nsis/installer.nsi

Perubahan hanya PageReinstall menjadi NotaCopyUpdatePage: NSIS existing langsung memasang ulang/update tanpa uninstall, mempertahankan lokasi/identitas/data dan uninstaller Windows. Downgrade ditolak. Migrasi MSI lama tetap mengikuti upstream. Tinjau ulang patch ini saat menaikkan Tauri CLI. Belum membangun atau menjalankan installer baru pada tahap persetujuan web.
