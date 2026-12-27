pub fn report_startup_error(error: &str) {
    eprintln!("NotaCopy startup: {error}");
    #[cfg(target_os = "windows")]
    {
        #[link(name = "user32")]
        extern "system" {
            fn MessageBoxW(
                window: *mut std::ffi::c_void,
                text: *const u16,
                title: *const u16,
                flags: u32,
            ) -> i32;
        }
        let text: Vec<u16> = "NotaCopy belum dapat dibuka. Tutup aplikasi NotaCopy lain, periksa ruang penyimpanan dan izin folder aplikasi, lalu coba lagi. Jika masih gagal, hubungi dukungan NotaCopy."
            .encode_utf16().chain(Some(0)).collect();
        let title: Vec<u16> = "NotaCopy tidak dapat dibuka"
            .encode_utf16()
            .chain(Some(0))
            .collect();
        // Native Windows fallback is available even if Tauri/plugin initialization failed.
        unsafe {
            MessageBoxW(std::ptr::null_mut(), text.as_ptr(), title.as_ptr(), 0x10);
        }
    }
}
