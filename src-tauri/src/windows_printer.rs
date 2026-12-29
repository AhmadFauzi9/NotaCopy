//! Windows spooler enumeration and WebView2 printing; never changes OS defaults.
#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WindowsPrinter {
    name: String,
    is_default: bool,
}

#[cfg(target_os = "windows")]
fn installed_printers() -> Result<Vec<WindowsPrinter>, String> {
    use windows::{
        core::{PCWSTR, PWSTR},
        Win32::Graphics::Printing::*,
    };
    unsafe {
        let mut length = 0;
        let _ = GetDefaultPrinterW(None, &mut length);
        let mut default = vec![0u16; length.min(32768) as usize];
        let default_name = if !default.is_empty()
            && GetDefaultPrinterW(Some(PWSTR(default.as_mut_ptr())), &mut length).as_bool()
        {
            PWSTR(default.as_mut_ptr()).to_string().unwrap_or_default()
        } else {
            String::new()
        };
        let mut needed = 0;
        let mut count = 0;
        let flags = PRINTER_ENUM_LOCAL | PRINTER_ENUM_CONNECTIONS;
        let probe = EnumPrintersW(flags, PCWSTR::null(), 4, None, &mut needed, &mut count);
        if needed == 0 {
            return if probe.is_ok() {
                Ok(vec![])
            } else {
                Err(
                    "Daftar printer belum dapat dibaca. Periksa layanan Print Spooler Windows."
                        .into(),
                )
            };
        }
        if needed > 16 * 1024 * 1024 {
            return Err("Daftar printer terlalu besar.".into());
        }
        // usize provides alignment required by PRINTER_INFO_4W and embedded strings.
        let mut buffer = vec![0usize; (needed as usize).div_ceil(std::mem::size_of::<usize>())];
        let bytes = std::slice::from_raw_parts_mut(buffer.as_mut_ptr() as *mut u8, needed as usize);
        EnumPrintersW(
            flags,
            PCWSTR::null(),
            4,
            Some(bytes),
            &mut needed,
            &mut count,
        )
        .map_err(|_| "Daftar printer Windows belum dapat dibaca.".to_owned())?;
        if count as usize * std::mem::size_of::<PRINTER_INFO_4W>() > bytes.len() {
            return Err("Daftar printer tidak valid.".into());
        }
        let rows =
            std::slice::from_raw_parts(buffer.as_ptr() as *const PRINTER_INFO_4W, count as usize);
        let mut result = vec![];
        for row in rows {
            let name = row
                .pPrinterName
                .to_string()
                .map_err(|_| "Nama printer tidak dapat dibaca.")?;
            if !name.is_empty() {
                result.push(WindowsPrinter {
                    is_default: name == default_name,
                    name,
                })
            }
        }
        result.sort_by(|a, b| b.is_default.cmp(&a.is_default).then(a.name.cmp(&b.name)));
        result.dedup_by(|a, b| a.name == b.name);
        Ok(result)
    }
}

#[tauri::command]
pub async fn list_windows_printers() -> Result<Vec<WindowsPrinter>, String> {
    #[cfg(target_os = "windows")]
    {
        tauri::async_runtime::spawn_blocking(installed_printers)
            .await
            .map_err(|_| "Pembacaan printer terhenti.".to_owned())?
    }
    #[cfg(not(target_os = "windows"))]
    {
        Err("Daftar printer ini hanya tersedia di Windows.".into())
    }
}

#[tauri::command]
pub async fn print_windows_receipt(
    window: tauri::WebviewWindow,
    printer_name: String,
) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        use webview2_com::{Microsoft::Web::WebView2::Win32::*, PrintCompletedHandler};
        use windows::core::{Interface, HSTRING};
        let (tx, rx) = tokio::sync::oneshot::channel();
        window.with_webview(move |webview| {
   let setup=(|| -> windows::core::Result<()> {unsafe{
    let environment:ICoreWebView2Environment6=webview.environment().cast()?;
    let settings=environment.CreatePrintSettings()?;
    let settings2:ICoreWebView2PrintSettings2=settings.cast()?;
    settings2.SetPrinterName(&HSTRING::from(printer_name))?;
    settings.SetShouldPrintBackgrounds(true)?;
    settings.SetShouldPrintHeaderAndFooter(false)?;
    let core:ICoreWebView2_16=webview.controller().CoreWebView2()?.cast()?;
    let handler=PrintCompletedHandler::create(Box::new(move |error,status|{
      let result=if error.is_err(){Err("Windows tidak dapat memproses pencetakan.".to_owned())}else if status==COREWEBVIEW2_PRINT_STATUS_SUCCEEDED{Ok(())}else if status==COREWEBVIEW2_PRINT_STATUS_PRINTER_UNAVAILABLE{Err("Printer tidak tersedia. Periksa koneksi dan driver printer.".to_owned())}else{Err("Pencetakan gagal. Periksa antrean printer Windows.".to_owned())};
      let _=tx.send(result);Ok(())
    }));
    core.Print(&settings,&handler)?;Ok(())
   }})();
   // Failed setup drops tx, so caller receives a failure without indefinite loading.
   if setup.is_err(){/* callback is released together with this failed request */}
  }).map_err(|_|"Menu cetak Windows tidak dapat dibuka.".to_owned())?;
        tokio::time::timeout(std::time::Duration::from_secs(180),rx).await.map_err(|_|"Status cetak belum diterima. Periksa antrean Windows sebelum mencetak ulang.".to_owned())?.map_err(|_|"Printer atau WebView2 tidak mendukung pengaturan ini. Gunakan dialog cetak Windows.".to_owned())?
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = (window, printer_name);
        Err("Printer Windows tidak tersedia di perangkat ini.".into())
    }
}

#[cfg(all(test, target_os = "windows"))]
mod tests {
    #[test]
    fn enumerate_real_windows_printers_without_printing_or_changing_default() {
        let printers = super::installed_printers().expect("Windows spooler enumeration");
        println!(
            "Windows EnumPrintersW: {} printer(s), {} default",
            printers.len(),
            printers.iter().filter(|p| p.is_default).count()
        );
        for printer in &printers {
            assert!(!printer.name.is_empty());
        }
        let mut names = printers.iter().map(|p| p.name.as_str()).collect::<Vec<_>>();
        names.sort();
        names.dedup();
        assert_eq!(names.len(), printers.len());
    }
}
