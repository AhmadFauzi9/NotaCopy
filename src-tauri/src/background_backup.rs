//! OS-independent consent/cancellation and headless bootstrap. No credentials in files or arguments.
use serde_json::{json, Value};
use std::{fs, path::Path};
use tauri::AppHandle;
#[cfg(target_os = "android")]
use tauri::Manager;

pub fn generation(directory: &Path) -> Result<String, String> {
    match fs::read_to_string(directory.join("background-generation")) {
        Ok(v) if !v.trim().is_empty() => Ok(v),
        Ok(_) => Err("Penanda jadwal rusak.".into()),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok("legacy".into()),
        Err(_) => Err("Penanda jadwal tidak dapat dibaca.".into()),
    }
}
pub fn invalidate(directory: &Path) -> Result<(), String> {
    // Dedicated short lock: never wait for the upload execution lock just to cancel it.
    let lock = fs::OpenOptions::new()
        .create(true)
        .truncate(false)
        .read(true)
        .write(true)
        .open(directory.join("generation.lock"))
        .map_err(|_| "Kunci jadwal tidak tersedia.")?;
    lock.lock().map_err(|_| "Kunci jadwal tidak tersedia.")?;
    let tmp = directory.join("generation.tmp");
    let mut file = fs::File::create(&tmp).map_err(|_| "Penanda jadwal gagal disimpan.")?;
    use std::io::Write;
    file.write_all(crate::native_drive_random_id().as_bytes())
        .and_then(|_| file.sync_all())
        .map_err(|_| "Penanda jadwal gagal disimpan.")?;
    fs::rename(tmp, directory.join("background-generation"))
        .map_err(|_| "Penanda jadwal gagal diperbarui.".to_string())
}
pub fn check(directory: &Path, expected: &str) -> Result<(), String> {
    if generation(directory)? == expected {
        Ok(())
    } else {
        Err("Pekerjaan dihentikan karena pengaturan atau akun berubah.".into())
    }
}
pub async fn sync(app: &AppHandle, directory: &Path) -> Result<(), String> {
    let s = crate::drive_schedule::load(directory)?;
    let enabled = s.config.enabled && s.config.background;
    #[cfg(target_os = "windows")]
    {
        let _ = app;
        crate::windows_background_scheduler::sync(directory, enabled)
    }
    #[cfg(target_os = "android")]
    {
        let root = app
            .path()
            .app_config_dir()
            .map_err(|_| "Folder aplikasi belum tersedia.")?;
        crate::native_drive_android::background_sync(app, &root, enabled).await
    }
}
pub async fn platform_status(app: &AppHandle, directory: &Path) -> Value {
    #[cfg(target_os = "windows")]
    {
        let _ = app;
        crate::windows_background_scheduler::status(directory)
    }
    #[cfg(target_os = "android")]
    {
        let _ = directory;
        crate::native_drive_android::background_status(app)
            .await
            .unwrap_or(
                json!({"registered":false,"message":"Status WorkManager belum dapat diperiksa."}),
            )
    }
}
#[cfg(target_os = "windows")]
pub fn windows_entry() -> Option<i32> {
    if !std::env::args_os()
        .skip(1)
        .any(|a| a == "--background-backup")
    {
        return None;
    }
    if !cfg!(feature = "drive-windows-qa") {
        return Some(2);
    }
    let result = (|| -> Result<(), String> {
        let root = std::path::PathBuf::from(
            std::env::var_os("APPDATA").ok_or("Folder pengguna belum tersedia.")?,
        )
        .join("id.notacopy.driveqa");
        if !root.join("notacopy.db").is_file() {
            return Err("Database belum tersedia.".into());
        }
        let directory = root.join("drive-qa");
        let result =
            tauri::async_runtime::block_on(crate::native_drive::background_run(&root, None, None));
        // A sanitized receipt only; never persist raw OAuth/HTTP error bodies.
        let receipt = json!({"at":crate::unix_now(),"ok":result.is_ok(),"status":result.as_ref().ok().and_then(|v|v["status"].as_str()).unwrap_or("failed")});
        crate::native_drive::persist(&directory.join("background-last.json"), &receipt)?;
        result.map(|_| ())
    })();
    Some(if result.is_ok() { 0 } else { 1 })
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn legacy_background_is_opt_in_and_generation_cancels_other_handles() {
        let d = crate::tests::test_directory("background-generation");
        let old = generation(&d).unwrap();
        let _upload = crate::drive_schedule::claim(&d).unwrap();
        invalidate(&d).unwrap();
        assert!(check(&d, &old).is_err());
        let new = generation(&d).unwrap();
        assert!(check(&d, &new).is_ok());
        invalidate(&d).unwrap();
        assert!(check(&d, &new).is_err());
        let config: crate::drive_schedule::Config = serde_json::from_str(
            r#"{"enabled":true,"frequency":"daily","weekday":0,"time":"21:00"}"#,
        )
        .unwrap();
        assert!(!config.background);
        drop(_upload);
        let _ = fs::remove_dir_all(d);
    }
}

#[cfg(any(target_os = "android", test))]
pub fn plan(root: &Path) -> Value {
    match crate::drive_schedule::load(&root.join("drive-qa")) {
        Ok(mut s) => {
            let now = chrono::Local::now().fixed_offset();
            s.normalize_clock(now.timestamp());
            let enabled = s.config.enabled && s.config.background;
            let at = if !enabled || s.blocked {
                None
            } else if s.due(now) {
                Some(now.timestamp())
            } else {
                s.retry_at.or_else(|| Some(s.config.next(now).timestamp()))
            };
            json!({"enabled":enabled,"dueAt":at,"blocked":s.blocked})
        }
        Err(_) => json!({"enabled":false,"error":true}),
    }
}

#[cfg(any(target_os = "android", test))]
pub fn external_failure(root: &Path, epoch: &str, auth: bool) -> Result<(), String> {
    let dir = root.join("drive-qa");
    let _lock = crate::drive_schedule::claim(&dir)?;
    check(&dir, epoch)?;
    let mut s = crate::drive_schedule::load(&dir)?;
    if !s.config.enabled || !s.config.background {
        return Ok(());
    }
    if s.begin_attempt().is_ok() {
        s.fail(
            if auth {
                "Izin Google perlu diperbarui. Hubungkan akun kembali."
            } else {
                "Tidak dapat terhubung ke Google. Periksa internet lalu coba lagi."
            },
            chrono::Local::now().timestamp(),
        );
    }
    crate::drive_schedule::save(&dir, &s)
}

#[cfg(test)]
mod background_tests {
    use super::*;
    #[test]
    fn plan_and_external_retry_are_persistent_bounded_and_account_bound() {
        let root = crate::tests::test_directory("background-plan");
        let dir = root.join("drive-qa");
        fs::create_dir_all(&dir).unwrap();
        let mut s = crate::drive_schedule::Schedule::default();
        s.config.enabled = true;
        s.config.background = true;
        s.account = Some("original-account".into());
        crate::drive_schedule::save(&dir, &s).unwrap();
        assert_eq!(plan(&root)["enabled"], true);
        assert!(plan(&root)["dueAt"].is_number());
        let epoch = generation(&dir).unwrap();
        for i in 1..=4 {
            external_failure(&root, &epoch, false).unwrap();
            let state = crate::drive_schedule::load(&dir).unwrap();
            assert_eq!(state.attempts, i);
            assert_eq!(state.account.as_deref(), Some("original-account"));
        }
        assert!(crate::drive_schedule::load(&dir).unwrap().blocked);
        assert!(plan(&root)["dueAt"].is_null());
        invalidate(&dir).unwrap();
        assert!(external_failure(&root, &epoch, true).is_err());
        let epoch = generation(&dir).unwrap();
        let mut s = crate::drive_schedule::load(&dir).unwrap();
        s.attempts = 0;
        s.blocked = false;
        crate::drive_schedule::save(&dir, &s).unwrap();
        external_failure(&root, &epoch, true).unwrap();
        assert_eq!(
            crate::drive_schedule::load(&dir).unwrap().status,
            "reconnect"
        );
        s.config.enabled = false;
        crate::drive_schedule::save(&dir, &s).unwrap();
        assert_eq!(plan(&root)["enabled"], false);
        assert!(plan(&root)["dueAt"].is_null());
        let _ = fs::remove_dir_all(root);
    }
    #[test]
    fn background_disabled_never_creates_database_or_snapshot() {
        tauri::async_runtime::block_on(async {
            let root = crate::tests::test_directory("headless-disabled");
            let dir = root.join("drive-qa");
            fs::create_dir_all(&dir).unwrap();
            let result = crate::native_drive::background_run(&root, None, None)
                .await
                .unwrap();
            assert_eq!(result["status"], "disabled");
            assert!(!root.join("notacopy.db").exists());
            assert!(!dir.join("archives").exists());
            let _ = fs::remove_dir_all(root);
        })
    }
}
