use serde_json::Value;
use sqlx::{sqlite::SqliteConnectOptions, SqlitePool};
use std::fs;
use std::path::{Path, PathBuf};
use tauri::{AppHandle, Manager, State};
use tauri_plugin_fs::FsExt;
use tauri_plugin_sql::{Migration, MigrationKind};
mod android_files;
mod windows_printer;
mod backup;
mod backup_filename;
mod draft_reference;
mod business_fingerprint;
mod business_category;
mod invoice_numbering;
mod drive_schedule;
mod drive_transfer;
#[cfg(any(target_os = "windows", target_os = "android"))]
mod native_backup_engine;
#[cfg(any(target_os = "windows", target_os = "android"))]
mod native_drive;
#[cfg(any(target_os = "windows", target_os = "android"))]
mod oauth_attempt;
#[cfg(any(target_os = "windows", target_os = "android"))]
mod drive_identity;
#[cfg(target_os = "android")]
mod native_drive_android;
#[cfg(target_os = "windows")]
mod native_drive_oauth;
#[cfg(any(target_os = "windows", target_os = "android"))]
use native_drive::native_drive;

#[cfg(not(any(target_os = "windows", target_os = "android")))]
#[tauri::command]
fn native_drive() -> Result<Value, String> {
    Ok(serde_json::json!({"available":false}))
}
#[cfg(any(target_os="windows",target_os="android"))]
mod background_backup;
#[cfg(target_os="windows")]
mod windows_background_scheduler;
#[cfg(target_os="android")]
mod android_background;
mod startup;
mod transaction_trash;
mod transaction_policy;

struct Database(SqlitePool, tokio::sync::Mutex<()>);

fn require_dialog_granted_path(app: &AppHandle, path: &Path) -> Result<(), String> {
    if app.fs_scope().is_allowed(path) {
        Ok(())
    } else {
        Err("Akses file ditolak. Pilih file atau folder melalui dialog NotaCopy.".into())
    }
}

#[tauri::command]
async fn create_local_backup(
    path: String,
    app: AppHandle,
    db: State<'_, Database>,
) -> Result<Value, String> {
    #[cfg(target_os = "android")]
    if path.starts_with("content://") {
        let _guard = db.1.lock().await;
        let directory = android_backup_directory(&app)?;
        let backup_result = create_named_backup(&db.0, &directory, "manual").await?;
        let snapshot = PathBuf::from(
            backup_result
                .get("path")
                .and_then(Value::as_str)
                .ok_or_else(|| "Snapshot cadangan tidak ditemukan.".to_owned())?,
        );
        let archive_bytes = match android_files::export_backup(&app, &path, &snapshot) {
            Ok(bytes) => bytes,
            Err(error) => {
                let _ = fs::remove_file(&snapshot);
                let _ = fs::remove_file(backup::manifest_path(&snapshot));
                return Err(error);
            }
        };
        let created_at = unix_now();
        let result = serde_json::json!({"path":"File cadangan Android", "bytes":archive_bytes, "createdAtUnix":created_at, "kind":"manual"});
        sqlx::query("INSERT INTO app_settings (key, value_json, updated_at) VALUES ('backup:last', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at")
            .bind(result.to_string()).execute(&db.0).await.map_err(|error| error.to_string())?;
        return Ok(result);
    }

    let destination = PathBuf::from(path);
    if destination
        .extension()
        .and_then(|ext| ext.to_str())
        .is_none_or(|ext| !ext.eq_ignore_ascii_case("sqlite"))
    {
        return Err("File cadangan harus menggunakan ekstensi .sqlite.".into());
    }
    require_dialog_granted_path(&app, &destination)?;
    let source = app
        .path()
        .app_config_dir()
        .map_err(|error| error.to_string())?
        .join("notacopy.db");
    if destination == source {
        return Err("Lokasi backup tidak boleh menunjuk database aktif.".into());
    }
    if destination.exists() || destination.with_extension("notacopy.json").exists() {
        return Err("File backup atau manifest sudah ada. Pilih nama lain.".into());
    }
    let _guard = db.1.lock().await;
    backup::create_snapshot(&db.0, &destination).await?;
    if let Err(error) = backup::write_manifest_for(&destination, "manual") {
        let _ = fs::remove_file(&destination);
        return Err(error);
    }
    let metadata = fs::metadata(&destination).map_err(|error| error.to_string())?;
    let created_at = unix_now();
    let mut config = read_backup_config(&db.0).await?;
    if let Some(parent) = destination.parent().and_then(|path| path.to_str()) {
        config["directory"] = Value::String(parent.to_owned());
        write_backup_config(&db.0, &config).await?;
    }
    sqlx::query("INSERT INTO app_settings (key, value_json, updated_at) VALUES ('backup:last', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at")
        .bind(serde_json::json!({"path": destination.to_string_lossy(), "bytes": metadata.len(), "createdAtUnix": created_at, "kind": "manual"}).to_string())
        .execute(&db.0).await.map_err(|error| error.to_string())?;
    Ok(
        serde_json::json!({"path": destination.to_string_lossy(), "bytes": metadata.len(), "createdAtUnix": created_at, "kind": "manual", "manifest": destination.with_extension("notacopy.json").to_string_lossy()}),
    )
}

fn unix_now() -> u64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|duration| duration.as_secs())
        .unwrap_or(0)
}

fn prune_automatic_backups(directory: &std::path::Path, keep: usize) -> Result<usize, String> {
    let mut automatic = fs::read_dir(directory)
        .map_err(|error| error.to_string())?
        .filter_map(Result::ok)
        .map(|entry| entry.path())
        .filter(|path| {
            path.is_file()
                && path.extension().and_then(|ext| ext.to_str()) == Some("sqlite")
                && backup::manifest_backup_type(path).as_deref() == Some("automatic")
        })
        .collect::<Vec<_>>();
    automatic.sort_by_key(|path| {
        fs::metadata(path)
            .and_then(|metadata| metadata.modified())
            .ok()
    });
    let remove_count = automatic.len().saturating_sub(keep);
    for old in automatic.into_iter().take(remove_count) {
        fs::remove_file(&old)
            .map_err(|error| format!("Cadangan otomatis lama tidak dapat dirapikan: {error}"))?;
        fs::remove_file(backup::manifest_path(&old)).ok();
    }
    Ok(remove_count)
}

fn default_backup_config() -> Value {
    serde_json::json!({"directory": null, "schedule": "off", "retention": 7, "lastAutomaticAt": null})
}

#[cfg(target_os = "android")]
fn android_backup_directory(app: &AppHandle) -> Result<PathBuf, String> {
    let directory = app
        .path()
        .app_data_dir()
        .map_err(|error| format!("Penyimpanan aplikasi tidak dapat dibuka: {error}"))?
        .join("backups");
    fs::create_dir_all(&directory)
        .map_err(|error| format!("Folder cadangan aplikasi gagal disiapkan: {error}"))?;
    Ok(directory)
}

#[cfg(target_os = "android")]
fn android_restore_staging_directory(app: &AppHandle) -> Result<PathBuf, String> {
    let cache = app
        .path()
        .app_cache_dir()
        .map_err(|error| format!("Penyimpanan sementara tidak tersedia: {error}"))?;
    let nonce = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|duration| duration.as_nanos())
        .unwrap_or(0);
    let directory = cache.join(format!("backup-restore-{}-{nonce}", std::process::id()));
    fs::create_dir_all(&directory)
        .map_err(|error| format!("Folder pemulihan sementara gagal dibuat: {error}"))?;
    Ok(directory)
}

async fn read_backup_config(pool: &SqlitePool) -> Result<Value, String> {
    let value: Option<String> =
        sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key = 'backup:config'")
            .fetch_optional(pool)
            .await
            .map_err(|error| error.to_string())?;
    let mut config = value
        .map(|raw| serde_json::from_str::<Value>(&raw).map_err(|error| error.to_string()))
        .transpose()?
        .unwrap_or_else(default_backup_config);
    if config.get("retention").and_then(Value::as_u64).is_none() {
        config["retention"] = serde_json::json!(7);
    }
    Ok(config)
}

async fn write_backup_config(pool: &SqlitePool, config: &Value) -> Result<(), String> {
    sqlx::query("INSERT INTO app_settings (key, value_json, updated_at) VALUES ('backup:config', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at")
        .bind(config.to_string()).execute(pool).await.map_err(|error| error.to_string())?;
    Ok(())
}

async fn create_named_backup(
    pool: &SqlitePool,
    directory: &std::path::Path,
    prefix: &str,
) -> Result<Value, String> {
    fs::create_dir_all(directory)
        .map_err(|error| format!("Folder cadangan tidak dapat digunakan: {error}"))?;
    let unique = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_err(|_| "Waktu perangkat tidak valid.")?.as_nanos();
    let destination = directory.join(backup_filename::name(prefix, "sqlite", &unique.to_string()));
    backup::create_snapshot(pool, &destination).await?;
    let kind = match prefix {
        "auto" => "automatic",
        "manual" => "manual",
        "safety" => "safety",
        _ => {
            let _ = fs::remove_file(&destination);
            return Err("Jenis cadangan tidak valid.".into());
        }
    };
    if let Err(error) = backup::write_manifest_for(&destination, kind) {
        let _ = fs::remove_file(&destination);
        return Err(error);
    }
    let metadata = fs::metadata(&destination).map_err(|error| error.to_string())?;
    Ok(
        serde_json::json!({"path": destination.to_string_lossy(), "bytes": metadata.len(), "createdAtUnix": unix_now(), "kind": prefix}),
    )
}

#[tauri::command]
async fn load_backup_config(_app: AppHandle, db: State<'_, Database>) -> Result<Value, String> {
    let mut config = read_backup_config(&db.0).await?;
    #[cfg(target_os = "android")]
    {
        let directory = android_backup_directory(&_app)?;
        if config.get("directory").and_then(Value::as_str)
            != Some(directory.to_string_lossy().as_ref())
        {
            config["directory"] = Value::String(directory.to_string_lossy().into_owned());
            let _guard = db.1.lock().await;
            write_backup_config(&db.0, &config).await?;
        }
    }
    let latest: Option<String> =
        sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key = 'backup:last'")
            .fetch_optional(&db.0)
            .await
            .map_err(|error| error.to_string())?;
    config["lastBackup"] = latest
        .map(|value| serde_json::from_str(&value).unwrap_or(Value::Null))
        .unwrap_or(Value::Null);
    Ok(config)
}

#[tauri::command]
async fn save_backup_config(
    config: Value,
    app: AppHandle,
    db: State<'_, Database>,
) -> Result<Value, String> {
    let previous_config = read_backup_config(&db.0).await?;
    let previous_directory = previous_config
        .get("directory")
        .and_then(Value::as_str)
        .filter(|path| !path.trim().is_empty());
    let directory = config
        .get("directory")
        .and_then(Value::as_str)
        .filter(|path| !path.trim().is_empty());
    if let Some(path) = directory {
        let path = PathBuf::from(path);
        if previous_directory != Some(path.to_string_lossy().as_ref()) {
            require_dialog_granted_path(&app, &path)?;
        }
        if !path.is_dir() {
            return Err("Folder cadangan tidak ditemukan. Pilih folder yang tersedia.".into());
        }
    }
    let schedule = string(&config, "schedule", "off");
    if !["off", "daily", "weekly"].contains(&schedule.as_str()) {
        return Err("Jadwal cadangan tidak valid.".into());
    }
    if schedule != "off" && directory.is_none() {
        return Err("Pilih folder sebelum mengaktifkan cadangan otomatis.".into());
    }
    let retention = integer(&config, "retention");
    if !(1..=30).contains(&retention) {
        return Err("Retensi harus antara 1 dan 30 cadangan otomatis.".into());
    }
    let mut stored = previous_config;
    stored["directory"] = directory
        .map(|path| Value::String(path.to_owned()))
        .unwrap_or(Value::Null);
    stored["schedule"] = Value::String(schedule);
    stored["retention"] = Value::Number(retention.into());
    let _guard = db.1.lock().await;
    write_backup_config(&db.0, &stored).await?;
    Ok(stored)
}

#[tauri::command]
async fn list_local_backups(db: State<'_, Database>) -> Result<Vec<Value>, String> {
    let config = read_backup_config(&db.0).await?;
    let Some(directory) = config.get("directory").and_then(Value::as_str) else {
        return Ok(Vec::new());
    };
    let entries = match fs::read_dir(directory) {
        Ok(entries) => entries,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(Vec::new()),
        Err(error) => return Err(format!("Folder cadangan tidak dapat dibaca: {error}")),
    };
    let mut backups = Vec::new();
    for entry in entries {
        let entry = entry.map_err(|error| error.to_string())?;
        let path = entry.path();
        if !path.is_file()
            || path
                .extension()
                .and_then(|ext| ext.to_str())
                .is_none_or(|ext| !ext.eq_ignore_ascii_case("sqlite"))
        {
            continue;
        }
        let metadata = entry.metadata().map_err(|error| error.to_string())?;
        let kind = backup::manifest_backup_type(&path);
        let database_valid = backup::verify_database(&path).await.is_ok();
        backups.push(serde_json::json!({"path": path.to_string_lossy(), "name": path.file_name().and_then(|name| name.to_str()).unwrap_or("Cadangan"), "bytes": metadata.len(), "modifiedAtUnix": metadata.modified().ok().and_then(|time| time.duration_since(std::time::UNIX_EPOCH).ok()).map(|duration| duration.as_secs()), "automatic": kind.as_deref() == Some("automatic"), "safety": kind.as_deref() == Some("safety"), "valid": kind.is_some() && database_valid}));
    }
    backups.sort_by(|left, right| {
        right
            .get("modifiedAtUnix")
            .and_then(Value::as_u64)
            .cmp(&left.get("modifiedAtUnix").and_then(Value::as_u64))
    });
    Ok(backups)
}

fn remove_managed_local_backup(directory:&Path,path:&Path)->Result<bool,String>{
    let metadata=fs::symlink_metadata(path).map_err(|_|"Backup tidak ditemukan.")?;
    if metadata.file_type().is_symlink() || !metadata.is_file() { return Err("Pilih file backup aplikasi.".into()); }
    let directory=directory.canonicalize().map_err(|_|"Folder backup tidak ditemukan.")?;
    let path=path.canonicalize().map_err(|_|"Backup tidak ditemukan.")?;
    if path.parent()!=Some(directory.as_path()) || path.extension().and_then(|v|v.to_str())!=Some("sqlite") || backup::manifest_backup_type(&path).is_none() {
        return Err("Hanya backup NotaCopy dari folder cadangan terpilih yang dapat dihapus.".into());
    }
    fs::remove_file(&path).map_err(|_|"Backup belum dapat dihapus. File mungkin sedang digunakan.")?;
    Ok(fs::remove_file(backup::manifest_path(&path)).is_ok())
}
#[tauri::command]
async fn delete_local_backup(path:String,confirmed:bool,db:State<'_,Database>)->Result<Value,String>{
    if !confirmed { return Err("Konfirmasi penghapusan diperlukan.".into()); }
    let _guard=db.1.lock().await;
    let config=read_backup_config(&db.0).await?;
    let directory=config["directory"].as_str().ok_or("Folder backup belum dipilih.")?;
    let cleaned=remove_managed_local_backup(Path::new(directory),Path::new(&path))?;
    Ok(serde_json::json!({"deleted":true,"metadataRemoved":cleaned}))
}

#[tauri::command]
async fn run_scheduled_backup(
    _app: AppHandle,
    db: State<'_, Database>,
) -> Result<Option<Value>, String> {
    // Phase 08 Windows Drive QA is manual-only, including after restoring settings.
    if _app.config().identifier == "id.notacopy.driveqa" {
        return Ok(None);
    }
    let _guard = db.1.lock().await;
    let mut config = read_backup_config(&db.0).await?;
    #[cfg(target_os = "android")]
    {
        let directory = android_backup_directory(&_app)?;
        if config.get("directory").and_then(Value::as_str)
            != Some(directory.to_string_lossy().as_ref())
        {
            config["directory"] = Value::String(directory.to_string_lossy().into_owned());
            write_backup_config(&db.0, &config).await?;
        }
    }
    let schedule = string(&config, "schedule", "off");
    let Some(directory) = config
        .get("directory")
        .and_then(Value::as_str)
        .map(PathBuf::from)
    else {
        return Ok(None);
    };
    let interval = match schedule.as_str() {
        "daily" => 24 * 60 * 60,
        "weekly" => 7 * 24 * 60 * 60,
        _ => return Ok(None),
    };
    let last = config
        .get("lastAutomaticAt")
        .and_then(Value::as_u64)
        .unwrap_or(0);
    let now = unix_now();
    if now.saturating_sub(last) < interval {
        return Ok(None);
    }
    let result = match create_named_backup(&db.0, &directory, "auto").await {
        Ok(result) => result,
        Err(error) => {
            let failure = serde_json::json!({"kind":"error", "message":error, "createdAtUnix":now});
            sqlx::query("INSERT INTO app_settings (key, value_json, updated_at) VALUES ('backup:last', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at")
                .bind(failure.to_string()).execute(&db.0).await.map_err(|write_error| format!("{error}; status gagal disimpan: {write_error}"))?;
            return Err(error);
        }
    };
    config["lastAutomaticAt"] = Value::Number(now.into());
    write_backup_config(&db.0, &config).await?;
    sqlx::query("INSERT INTO app_settings (key, value_json, updated_at) VALUES ('backup:last', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at")
        .bind(result.to_string()).execute(&db.0).await.map_err(|error| error.to_string())?;

    let keep = config.get("retention").and_then(Value::as_u64).unwrap_or(7) as usize;
    prune_automatic_backups(&directory, keep)?;
    Ok(Some(result))
}

#[tauri::command]
async fn restore_local_backup(
    path: String,
    app: AppHandle,
    db: State<'_, Database>,
) -> Result<Value, String> {
    #[cfg(target_os = "android")]
    if path.starts_with("content://") {
        let _guard = db.1.lock().await;
        let staging_directory = android_restore_staging_directory(&app)?;
        let source = match android_files::import_backup(&app, &path, &staging_directory).await {
            Ok(source) => source,
            Err(error) => {
                let _ = fs::remove_dir_all(&staging_directory);
                return Err(error);
            }
        };
        let directory = android_backup_directory(&app)?;
        let safety = create_named_backup(&db.0, &directory, "safety").await?;
        if let Err(error) = backup::restore_snapshot(&db.0, &source).await {
            let _ = fs::remove_dir_all(&staging_directory);
            return Err(format!(
                "Data belum diubah karena pemulihan gagal: {error} Cadangan pengaman tersimpan di {}.",
                safety["path"].as_str().unwrap_or("folder cadangan aplikasi")
            ));
        }
        sqlx::query("INSERT INTO app_settings (key, value_json, updated_at) VALUES ('backup:last', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at")
            .bind(serde_json::json!({"path":"Pemulihan file Android", "createdAtUnix":unix_now(), "kind":"restore"}).to_string()).execute(&db.0).await.map_err(|error| error.to_string())?;
        let _ = fs::remove_dir_all(&staging_directory);
        return Ok(serde_json::json!({"restored": true, "safetyBackup": safety["path"]}));
    }

    let source = PathBuf::from(path);
    if source
        .extension()
        .and_then(|ext| ext.to_str())
        .is_none_or(|ext| !ext.eq_ignore_ascii_case("sqlite"))
    {
        return Err("Pilih file cadangan .sqlite.".into());
    }
    #[cfg(target_os = "android")]
    {
        let directory = android_backup_directory(&app)?;
        if !backup::verify_managed_snapshot(&source, &directory)? {
            require_dialog_granted_path(&app, &source)?;
        }
    }
    #[cfg(not(target_os = "android"))]
    require_dialog_granted_path(&app, &source)?;
    backup::verify_database(&source).await?;
    let _guard = db.1.lock().await;
    let config = read_backup_config(&db.0).await?;
    let directory = config
        .get("directory")
        .and_then(Value::as_str)
        .map(PathBuf::from)
        .unwrap_or_else(|| {
            source
                .parent()
                .unwrap_or(std::path::Path::new("."))
                .to_path_buf()
        });
    let safety = create_named_backup(&db.0, &directory, "safety").await?;
    if let Err(error) = backup::restore_snapshot(&db.0, &source).await {
        return Err(format!(
            "Data belum diubah karena pemulihan gagal: {error} Cadangan pengaman tersimpan di {}.",
            safety["path"].as_str().unwrap_or("folder cadangan")
        ));
    }
    sqlx::query("INSERT INTO app_settings (key, value_json, updated_at) VALUES ('backup:last', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at")
        .bind(serde_json::json!({"path": source.to_string_lossy(), "createdAtUnix": unix_now(), "kind": "restore"}).to_string()).execute(&db.0).await.map_err(|error| error.to_string())?;
    Ok(serde_json::json!({"restored": true, "safetyBackup": safety["path"]}))
}

fn string(value: &Value, key: &str, fallback: &str) -> String {
    value
        .get(key)
        .and_then(Value::as_str)
        .unwrap_or(fallback)
        .to_owned()
}

fn integer(value: &Value, key: &str) -> i64 {
    value.get(key).and_then(Value::as_i64).unwrap_or(0)
}

#[tauri::command]
fn read_logo_file(path: String, app: AppHandle) -> Result<Vec<u8>, String> {
    #[cfg(target_os = "android")]
    {
        let bytes = android_files::read_limited(&app, &path, 2 * 1024 * 1024)?;
        let valid = bytes.starts_with(b"\x89PNG\r\n\x1a\n")
            || bytes.starts_with(b"\xff\xd8\xff")
            || bytes.starts_with(b"GIF87a")
            || bytes.starts_with(b"GIF89a")
            || (bytes.starts_with(b"RIFF") && bytes.get(8..12) == Some(b"WEBP"));
        if !valid {
            return Err("Format logo harus PNG, JPG, WEBP, atau GIF.".into());
        }
        return Ok(bytes);
    }

    #[cfg(not(target_os = "android"))]
    {
        let path = PathBuf::from(path);
        require_dialog_granted_path(&app, &path)?;
        let extension = path
            .extension()
            .and_then(|value| value.to_str())
            .unwrap_or("")
            .to_ascii_lowercase();
        if !["png", "jpg", "jpeg", "webp", "gif"].contains(&extension.as_str()) {
            return Err("Format logo harus PNG, JPG, WEBP, atau GIF.".into());
        }
        let metadata = fs::metadata(&path)
            .map_err(|error| format!("File logo tidak dapat dibaca: {error}"))?;
        if metadata.len() > 2 * 1024 * 1024 {
            return Err("Ukuran logo melebihi batas 2 MB.".into());
        }
        fs::read(path).map_err(|error| format!("File logo tidak dapat dibaca: {error}"))
    }
}

#[tauri::command]
fn exported_file_exists(path: String, app: AppHandle) -> Result<bool, String> {
    #[cfg(target_os = "android")]
    {
        if !path.starts_with("content://") {
            return Err("Pilih lokasi PDF melalui dialog Android.".into());
        }
        // ACTION_CREATE_DOCUMENT handles an existing name in the Android picker.
        let _ = app;
        return Ok(false);
    }

    #[cfg(not(target_os = "android"))]
    {
        let path = PathBuf::from(path);
        require_dialog_granted_path(&app, &path)?;
        Ok(path.exists())
    }
}

#[tauri::command]
fn save_report_csv(path:String,text:String,overwrite:bool,app:AppHandle)->Result<(),String>{
 if text.len()>20*1024*1024{return Err("Laporan terlalu besar.".into())}
 #[cfg(target_os="android")] {let _=overwrite;return android_files::write_all(&app,&path,text.as_bytes())}
 #[cfg(not(target_os="android"))] {use std::io::Write;let path=PathBuf::from(path);require_dialog_granted_path(&app,&path)?;if path.extension().and_then(|v|v.to_str())!=Some("csv"){return Err("Pilih file CSV.".into())}let mut options=fs::OpenOptions::new();options.write(true);if overwrite{options.create(true).truncate(true);}else{options.create_new(true);}let mut file=options.open(path).map_err(|e|e.to_string())?;file.write_all(text.as_bytes()).map_err(|e|e.to_string())?;file.sync_all().map_err(|e|e.to_string())?;Ok(())}
}

#[tauri::command]
fn save_pdf_file(
    path: String,
    bytes: Vec<u8>,
    overwrite: bool,
    app: AppHandle,
) -> Result<(), String> {
    #[cfg(target_os = "android")]
    {
        let _ = overwrite;
        if bytes.len() < 8
            || !bytes.starts_with(b"%PDF-")
            || !bytes.windows(5).any(|window| window == b"%%EOF")
        {
            return Err("Dokumen PDF tidak valid atau belum selesai dibuat.".into());
        }
        return android_files::write_all(&app, &path, &bytes);
    }

    #[cfg(not(target_os = "android"))]
    {
        let path = PathBuf::from(path);
        require_dialog_granted_path(&app, &path)?;
        if path
            .extension()
            .and_then(|value| value.to_str())
            .is_none_or(|ext| !ext.eq_ignore_ascii_case("pdf"))
        {
            return Err("Lokasi simpan harus menggunakan ekstensi .pdf.".into());
        }
        if bytes.len() < 8
            || !bytes.starts_with(b"%PDF-")
            || !bytes.windows(5).any(|window| window == b"%%EOF")
        {
            return Err("Dokumen PDF tidak valid atau belum selesai dibuat.".into());
        }
        if path.exists() && !overwrite {
            return Err("File sudah ada. Konfirmasi diperlukan sebelum menimpa.".into());
        }
        fs::write(&path, bytes).map_err(|error| format!("PDF gagal disimpan: {error}"))
    }
}

#[tauri::command]
fn open_exported_file(path: String, app: AppHandle) -> Result<(), String> {
    #[cfg(target_os = "android")]
    {
        let _ = (path, app);
        return Err("Di Android, gunakan Bagikan PDF dari preview nota.".into());
    }

    #[cfg(not(target_os = "android"))]
    {
        let path = PathBuf::from(path);
        require_dialog_granted_path(&app, &path)?;
        if !path.is_file() {
            return Err("File hasil ekspor tidak ditemukan.".into());
        }
        std::process::Command::new("explorer.exe")
            .arg(path)
            .spawn()
            .map_err(|error| format!("File tidak dapat dibuka: {error}"))?;
        Ok(())
    }
}

fn transaction_total(transaction: &Value) -> (i64, i64) {
    let subtotal: i64 = transaction
        .get("items")
        .and_then(Value::as_array)
        .into_iter()
        .flatten()
        .map(|item| {
            let calculation = item.get("calculation");
            if let Some(calculation) = calculation.filter(|value| value.is_object()) {
                integer(calculation, "subtotal") - integer(calculation, "discountAmount")
            } else {
                integer(item, "quantity") * integer(item, "price") - integer(item, "discount")
            }
        })
        .sum();
    let discount = integer(transaction, "discount");
    (subtotal, (subtotal - discount).max(0))
}

#[tauri::command]
async fn load_transactions(db: State<'_, Database>) -> Result<Vec<Value>, String> {
    let _guard = db.1.lock().await;
    draft_reference::ensure(&db.0).await?;
    let rows = sqlx::query_scalar::<_, String>("SELECT value_json FROM app_settings WHERE key LIKE 'transaction:%' ORDER BY updated_at DESC")
        .fetch_all(&db.0).await.map_err(|error| error.to_string())?;
    rows.into_iter()
        .map(|json| serde_json::from_str(&json).map_err(|error| error.to_string()))
        .collect()
}

#[tauri::command]
async fn load_customers(db: State<'_, Database>) -> Result<Vec<Value>, String> {
    let rows = sqlx::query_as::<_, (String, String, String, Option<String>, i64)>(
        "SELECT id, name, kind, phone, is_active FROM customers ORDER BY name COLLATE NOCASE",
    )
    .fetch_all(&db.0)
    .await
    .map_err(|error| error.to_string())?;
    Ok(rows.into_iter().map(|(id, name, kind, phone, active)| serde_json::json!({"id": id, "name": name, "kind": kind, "phone": phone, "active": active != 0})).collect())
}

#[tauri::command]
async fn save_customer(customer: Value, db: State<'_, Database>) -> Result<Vec<Value>, String> {
    let _guard = db.1.lock().await;
    let id = string(&customer, "id", "");
    let name = string(&customer, "name", "").trim().to_owned();
    let kind = string(&customer, "kind", "Pelanggan");
    if id.is_empty() || name.is_empty() {
        return Err("ID dan nama pelanggan wajib diisi".into());
    }
    if !["Pelanggan", "Sekolah", "Kantor", "Instansi"].contains(&kind.as_str()) {
        return Err("Jenis pelanggan tidak valid".into());
    }
    let active = customer
        .get("active")
        .and_then(Value::as_bool)
        .unwrap_or(true);
    sqlx::query("INSERT INTO customers (id, name, kind, phone, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now')) ON CONFLICT(id) DO UPDATE SET name=excluded.name, kind=excluded.kind, phone=excluded.phone, is_active=excluded.is_active, updated_at=excluded.updated_at")
        .bind(id).bind(name).bind(kind).bind(customer.get("phone").and_then(Value::as_str)).bind(active).execute(&db.0).await.map_err(|error| error.to_string())?;
    drop(_guard);
    load_customers(db).await
}

#[tauri::command]
async fn deactivate_customer(id: String, db: State<'_, Database>) -> Result<Vec<Value>, String> {
    let _guard = db.1.lock().await;
    sqlx::query("UPDATE customers SET is_active = 0, updated_at = datetime('now') WHERE id = ?")
        .bind(id)
        .execute(&db.0)
        .await
        .map_err(|error| error.to_string())?;
    drop(_guard);
    load_customers(db).await
}

#[tauri::command]
async fn save_transaction(transaction: Value, db: State<'_, Database>) -> Result<String, String> {
    save_serialized(&db, transaction).await
}

async fn payment_operation(db:&Database,request:Value,cancel:bool)->Result<(),String>{
    let _guard=db.1.lock().await;
    let id=request["transactionId"].as_str().ok_or("Nomor nota wajib.")?;
    let raw:String=sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key=?").bind(format!("transaction:{id}")).fetch_optional(&db.0).await.map_err(|e|e.to_string())?.ok_or("Nota tidak ditemukan.")?;
    let current:Value=serde_json::from_str(&raw).map_err(|e|e.to_string())?;
    let next=transaction_policy::payment_change(&current,&request,cancel)?;
    if next!=current{persist_transaction_intent(&db.0,next,true).await?;}Ok(())
}
#[tauri::command]
async fn add_transaction_payment(request:Value,db:State<'_,Database>)->Result<(),String>{payment_operation(&db,request,false).await}
#[tauri::command]
async fn cancel_transaction_payment(request:Value,db:State<'_,Database>)->Result<(),String>{payment_operation(&db,request,true).await}

#[tauri::command]
async fn move_transaction_to_trash(
    id: String,
    reason: Option<String>,
    db: State<'_, Database>,
) -> Result<(), String> {
    let _guard = db.1.lock().await;
    transaction_trash::apply(&db.0, &id, transaction_trash::Action::Trash(reason)).await
}
#[tauri::command]
async fn restore_transaction_from_trash(id: String, db: State<'_, Database>) -> Result<(), String> {
    let _guard = db.1.lock().await;
    transaction_trash::apply(&db.0, &id, transaction_trash::Action::Restore).await
}
#[tauri::command]
async fn purge_transaction_from_trash(
    id: String,
    confirmation: String,
    db: State<'_, Database>,
) -> Result<(), String> {
    let _guard = db.1.lock().await;
    transaction_trash::apply(&db.0, &id, transaction_trash::Action::Purge(confirmation)).await
}

async fn save_serialized(db: &Database, transaction: Value) -> Result<String, String> {
    let _guard = db.1.lock().await;
    persist_transaction(&db.0, transaction).await
}

async fn next_invoice_number(tx:&mut sqlx::Transaction<'_,sqlx::Sqlite>)->Result<String,String>{
    invoice_numbering::next_at(tx,chrono::Local::now().date_naive()).await
}

async fn clear_invoice_workspace(
    tx: &mut sqlx::Transaction<'_, sqlx::Sqlite>,
    request_id: &str,
) -> Result<(), String> {
    sqlx::query("DELETE FROM app_settings WHERE key = 'invoice_workspace' AND (json_extract(value_json, '$.requestId') = ? OR json_extract(value_json, '$.editingId') = ?)")
        .bind(request_id).bind(request_id).execute(&mut **tx).await.map_err(|error| error.to_string())?;
    Ok(())
}

async fn persist_transaction(pool:&SqlitePool,transaction:Value)->Result<String,String>{persist_transaction_intent(pool,transaction,false).await}
async fn persist_transaction_intent(pool: &SqlitePool, mut transaction: Value,payment_operation:bool) -> Result<String, String> {
    let original_id = string(&transaction, "id", "");
    if original_id.is_empty() {
        return Err("ID transaksi wajib diisi".into());
    }
    let draft = transaction
        .get("draft")
        .and_then(Value::as_bool)
        .unwrap_or(false);
    let mut tx = pool.begin().await.map_err(|error| error.to_string())?;
    let old:Option<String>=sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key=?").bind(format!("transaction:{original_id}")).fetch_optional(&mut *tx).await.map_err(|e|e.to_string())?;
    let old:Option<Value>=old.map(|v|serde_json::from_str(&v)).transpose().map_err(|e|e.to_string())?;
    transaction_policy::validate(&transaction,old.as_ref(),payment_operation)?;
    let purged:i64=sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM app_settings WHERE key=?)").bind(format!("purged_draft:{original_id}")).fetch_one(&mut *tx).await.map_err(|e|e.to_string())?;
    if purged!=0{return Err("Draft telah dihapus permanen.".into())}
    draft_reference::prepare(&mut tx, &mut transaction, &original_id).await?;
    let blocked: i64 = sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM transactions WHERE id = ? AND deleted_at IS NOT NULL UNION ALL SELECT 1 FROM issued_invoice_numbers WHERE transaction_id = ? AND purged_at IS NOT NULL)")
        .bind(&original_id).bind(&original_id).fetch_one(&mut *tx).await.map_err(|e|e.to_string())?;
    if blocked != 0
        || transaction.get("deletedAt").is_some_and(|v| !v.is_null())
        || transaction
            .get("deletionReason")
            .is_some_and(|v| !v.is_null())
    {
        return Err(
            "Transaksi terhapus tidak dapat diubah. Pulihkan dari Tempat Sampah terlebih dahulu."
                .into(),
        );
    }
    // A committed final-save request can be retried after a lost IPC response.
    // Keep its original result instead of allocating another invoice number.
    let request_key = format!("invoice_request:{original_id}");
    if !draft {
        let previous: Option<String> =
            sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key = ?")
                .bind(&request_key)
                .fetch_optional(&mut *tx)
                .await
                .map_err(|error| error.to_string())?;
        if let Some(previous) = previous {
            let id: String = serde_json::from_str(&previous).map_err(|error| error.to_string())?;
            let available: i64 = sqlx::query_scalar(
                "SELECT EXISTS(SELECT 1 FROM transactions WHERE id = ? AND deleted_at IS NULL)",
            )
            .bind(&id)
            .fetch_one(&mut *tx)
            .await
            .map_err(|e| e.to_string())?;
            if available == 0 {
                return Err("Nota permintaan ini sudah dihapus. Tidak membuat nomor baru.".into());
            }
            clear_invoice_workspace(&mut tx, &original_id).await?;
            tx.commit().await.map_err(|error| error.to_string())?;
            return Ok(id);
        }
    }
    let existing_draft: Option<i64> =
        sqlx::query_scalar("SELECT is_draft FROM transactions WHERE id = ?")
            .bind(&original_id)
            .fetch_optional(&mut *tx)
            .await
            .map_err(|error| error.to_string())?;
    let id = if !draft && existing_draft != Some(0) {
        let number = next_invoice_number(&mut tx).await?;
        sqlx::query(
            "INSERT INTO app_settings (key, value_json, updated_at) VALUES (?, ?, datetime('now'))",
        )
        .bind(&request_key)
        .bind(serde_json::json!(number).to_string())
        .execute(&mut *tx)
        .await
        .map_err(|error| error.to_string())?;
        transaction["id"] = serde_json::json!(number);
        number
    } else {
        original_id.clone()
    };
    let date = string(&transaction, "date", "");
    if !draft {
        sqlx::query("INSERT INTO issued_invoice_numbers(invoice_number,transaction_id,issued_at) VALUES (?,?,?) ON CONFLICT(invoice_number) DO NOTHING").bind(&id).bind(&id).bind(&date).execute(&mut *tx).await.map_err(|e|e.to_string())?;
        let registered: String = sqlx::query_scalar(
            "SELECT transaction_id FROM issued_invoice_numbers WHERE invoice_number = ?",
        )
        .bind(&id)
        .fetch_one(&mut *tx)
        .await
        .map_err(|e| e.to_string())?;
        if registered != id {
            return Err("Nomor nota sudah pernah digunakan.".into());
        }
    }
    let status = string(&transaction, "status", "Menunggu");
    let (subtotal, total) = transaction_total(&transaction);
    let discount = integer(&transaction, "discount");
    let discount_kind = if discount > 0 { Some("amount") } else { None };
    let customer_id = transaction.get("customerId").and_then(Value::as_str);
    let customer = transaction.get("customer").and_then(Value::as_str);
    let pinned = transaction
        .get("pinned")
        .and_then(Value::as_bool)
        .unwrap_or(false);
    let note = transaction.get("notes").and_then(Value::as_str);
    let due = transaction.get("deadline").and_then(Value::as_str);
    let cancelled_at = if status == "Dibatalkan" {
        Some(transaction.get("cancelledAt").and_then(Value::as_str).or_else(||old.as_ref().and_then(|t|t.get("cancelledAt")).and_then(Value::as_str)).unwrap_or(date.as_str()))
    } else {
        None
    };
    let payload = serde_json::to_string(&transaction).map_err(|error| error.to_string())?;

    if id != original_id {
        sqlx::query("DELETE FROM transaction_items WHERE transaction_id = ?")
            .bind(&original_id)
            .execute(&mut *tx)
            .await
            .map_err(|error| error.to_string())?;
        sqlx::query("DELETE FROM payments WHERE transaction_id = ?")
            .bind(&original_id)
            .execute(&mut *tx)
            .await
            .map_err(|error| error.to_string())?;
        sqlx::query("DELETE FROM transaction_history WHERE transaction_id = ?")
            .bind(&original_id)
            .execute(&mut *tx)
            .await
            .map_err(|error| error.to_string())?;
        sqlx::query("DELETE FROM transactions WHERE id = ? AND is_draft = 1")
            .bind(&original_id)
            .execute(&mut *tx)
            .await
            .map_err(|error| error.to_string())?;
        sqlx::query("DELETE FROM app_settings WHERE key = ?")
            .bind(format!("transaction:{original_id}"))
            .execute(&mut *tx)
            .await
            .map_err(|error| error.to_string())?;
    }
    if let (Some(customer_id), Some(customer_name)) = (customer_id, customer) {
        sqlx::query("INSERT INTO customers (id, name, kind, is_active, created_at, updated_at) VALUES (?, ?, 'Pelanggan', 1, ?, ?) ON CONFLICT(id) DO NOTHING")
            .bind(customer_id).bind(customer_name).bind(&date).bind(&date).execute(&mut *tx).await.map_err(|error| error.to_string())?;
    }
    sqlx::query("INSERT INTO transactions (id, invoice_number, customer_id, customer_name_snapshot, order_status, is_draft, is_pinned, note, due_at, subtotal, discount_kind, discount_value, total, created_at, updated_at, cancelled_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET customer_id=excluded.customer_id, customer_name_snapshot=excluded.customer_name_snapshot, order_status=excluded.order_status, is_draft=excluded.is_draft, is_pinned=excluded.is_pinned, note=excluded.note, due_at=excluded.due_at, subtotal=excluded.subtotal, discount_kind=excluded.discount_kind, discount_value=excluded.discount_value, total=excluded.total, updated_at=excluded.updated_at, cancelled_at=excluded.cancelled_at")
        .bind(&id).bind(&id).bind(customer_id).bind(customer).bind(&status).bind(draft).bind(pinned).bind(note).bind(due).bind(subtotal).bind(discount_kind).bind(if discount > 0 { Some(discount) } else { None }).bind(total).bind(&date).bind(&date).bind(cancelled_at)
        .execute(&mut *tx).await.map_err(|error| error.to_string())?;

    sqlx::query("DELETE FROM transaction_items WHERE transaction_id = ?")
        .bind(&id)
        .execute(&mut *tx)
        .await
        .map_err(|error| error.to_string())?;
    sqlx::query("DELETE FROM payments WHERE transaction_id = ?")
        .bind(&id)
        .execute(&mut *tx)
        .await
        .map_err(|error| error.to_string())?;
    sqlx::query("DELETE FROM transaction_history WHERE transaction_id = ?")
        .bind(&id)
        .execute(&mut *tx)
        .await
        .map_err(|error| error.to_string())?;

    if let Some(items) = transaction.get("items").and_then(Value::as_array) {
        for (position, item) in items.iter().enumerate() {
            let calc = item.get("calculation").filter(|value| value.is_object());
            let item_id = string(item, "id", &format!("{id}-item-{position}"));
            let quantity = integer(item, "quantity").max(1);
            let price = integer(item, "price");
            let item_subtotal = calc
                .map(|v| integer(v, "subtotal"))
                .unwrap_or(quantity * price);
            let item_discount = calc
                .map(|v| integer(v, "discountAmount"))
                .unwrap_or_else(|| integer(item, "discount"));
            let rule_snapshot = calc.cloned().unwrap_or(Value::Null);
            let service_name = calc
                .and_then(|v| v.get("serviceName"))
                .and_then(Value::as_str)
                .or_else(|| item.get("name").and_then(Value::as_str))
                .unwrap_or("Layanan");
            let unit = calc
                .and_then(|v| v.get("unit"))
                .and_then(Value::as_str)
                .unwrap_or("lembar");
            let one_price = calc.map(|v| integer(v, "unitPrice")).unwrap_or(price);
            let two_price = calc
                .and_then(|v| v.get("duplexUnitPrice"))
                .and_then(Value::as_i64);
            let one_sheets = calc
                .map(|v| integer(v, "singleSidedSheets"))
                .unwrap_or(quantity);
            let two_sheets = calc.map(|v| integer(v, "doubleSidedSheets")).unwrap_or(0);
            let tier = calc
                .and_then(|v| v.get("tierMinimumQuantity"))
                .and_then(Value::as_i64);
            let automatic_one = calc
                .map(|v| integer(v, "automaticUnitPrice"))
                .unwrap_or(one_price);
            let automatic_two = calc
                .and_then(|v| v.get("automaticDuplexUnitPrice"))
                .and_then(Value::as_i64);
            let one_override = calc
                .and_then(|v| v.get("singleSidedOverride"))
                .and_then(Value::as_i64);
            let two_override = calc
                .and_then(|v| v.get("doubleSidedOverride"))
                .and_then(Value::as_i64);
            sqlx::query("INSERT INTO transaction_items (id, transaction_id, service_id, service_code_snapshot, service_name_snapshot, category_snapshot, unit_snapshot, paper_size_snapshot, quantity, one_side_sheets, two_side_sheets, selected_tier_minimum, automatic_one_side_price_snapshot, automatic_two_side_price_snapshot, actual_one_side_price_snapshot, actual_two_side_price_snapshot, one_side_override_snapshot, two_side_override_snapshot, pricing_rule_snapshot_json, subtotal, discount_kind, discount_value, total, position) VALUES (?, ?, ?, '', ?, '', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
                .bind(item_id).bind(&id).bind(None::<String>).bind(service_name).bind(unit).bind(item.get("paperSize").and_then(Value::as_str)).bind(quantity).bind(one_sheets).bind(two_sheets).bind(tier).bind(automatic_one).bind(automatic_two).bind(one_price).bind(two_price).bind(one_override).bind(two_override).bind(rule_snapshot.to_string()).bind(item_subtotal).bind(if item_discount > 0 { Some("amount") } else { None }).bind(if item_discount > 0 { Some(item_discount) } else { None }).bind((item_subtotal - item_discount).max(0)).bind(position as i64)
                .execute(&mut *tx).await.map_err(|error| error.to_string())?;
        }
    }

    if let Some(payments) = transaction.get("payments").and_then(Value::as_array) {
        for payment in payments {
            let payment_id = string(payment, "id", "");
            if payment_id.is_empty() {
                continue;
            }
            let cancelled = payment
                .get("cancelled")
                .and_then(Value::as_bool)
                .unwrap_or(false);
            sqlx::query("INSERT INTO payments (id, transaction_id, amount, method, paid_at, cancelled_at, cancellation_reason) VALUES (?, ?, ?, ?, ?, ?, ?)")
                .bind(payment_id).bind(&id).bind(integer(payment, "amount")).bind(string(payment, "method", "Tunai")).bind(string(payment, "date", &date)).bind(if cancelled { Some(string(payment, "cancelledAt", &string(payment,"date",&date))) } else { None::<String> }).bind(if cancelled { payment.get("cancellationReason").and_then(Value::as_str) } else { None }).execute(&mut *tx).await.map_err(|error| error.to_string())?;
        }
    }
    if let Some(events) = transaction.get("history").and_then(Value::as_array) {
        for event in events {
            let event_id = string(event, "id", "");
            if event_id.is_empty() {
                continue;
            }
            sqlx::query("INSERT INTO transaction_history (id, transaction_id, occurred_at, event_type, reason, before_json, after_json) VALUES (?, ?, ?, ?, ?, ?, ?)")
                .bind(event_id).bind(&id).bind(string(event, "date", &date)).bind(string(event, "type", "diubah")).bind(event.get("description").and_then(Value::as_str)).bind(event.get("before").map(Value::to_string)).bind(event.get("after").map(Value::to_string)).execute(&mut *tx).await.map_err(|error| error.to_string())?;
        }
    }
    sqlx::query("INSERT INTO app_settings (key, value_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at")
        .bind(format!("transaction:{id}")).bind(payload).bind(&date).execute(&mut *tx).await.map_err(|error| error.to_string())?;
    // Ruang kerja baru dibersihkan dalam commit yang sama dengan nota/draft.
    clear_invoice_workspace(&mut tx, &original_id).await?;
    tx.commit().await.map_err(|error| error.to_string())?;
    Ok(id)
}

#[tauri::command]
async fn delete_draft(id: String, db: State<'_, Database>) -> Result<(), String> {
    let _guard = db.1.lock().await;
    transaction_trash::apply(&db.0,&id,transaction_trash::Action::Trash(None)).await
}

#[tauri::command]
async fn load_catalog(db: State<'_, Database>) -> Result<Option<Value>, String> {
    let value = sqlx::query_scalar::<_, String>(
        "SELECT value_json FROM app_settings WHERE key = 'catalog'",
    )
    .fetch_optional(&db.0)
    .await
    .map_err(|error| error.to_string())?;
    value
        .map(|json| serde_json::from_str(&json).map_err(|error| error.to_string()))
        .transpose()
}

#[tauri::command]
async fn save_catalog(catalog: Value, db: State<'_, Database>) -> Result<(), String> {
    validate_catalog_ranges(&catalog)?;
    let _guard = db.1.lock().await;
    let json = serde_json::to_string(&catalog).map_err(|error| error.to_string())?;
    let mut tx = db.0.begin().await.map_err(|error| error.to_string())?;
    sqlx::query("DELETE FROM price_tiers")
        .execute(&mut *tx)
        .await
        .map_err(|error| error.to_string())?;
    sqlx::query("DELETE FROM service_prices")
        .execute(&mut *tx)
        .await
        .map_err(|error| error.to_string())?;
    sqlx::query("DELETE FROM services")
        .execute(&mut *tx)
        .await
        .map_err(|error| error.to_string())?;
    sqlx::query("DELETE FROM paper_sizes")
        .execute(&mut *tx)
        .await
        .map_err(|error| error.to_string())?;
    if let Some(papers) = catalog.get("paperSizes").and_then(Value::as_array) {
        for (position, paper) in papers.iter().enumerate() {
            let id = string(paper, "id", "");
            if id.is_empty() {
                continue;
            }
            let name = string(paper, "name", &id);
            sqlx::query("INSERT INTO paper_sizes (id, code, label, is_active, is_default, is_favorite, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)")
                .bind(&id).bind(&id).bind(name).bind(paper.get("active").and_then(Value::as_bool).unwrap_or(true)).bind(paper.get("default").and_then(Value::as_bool).unwrap_or(false)).bind(paper.get("favorite").and_then(Value::as_bool).unwrap_or(false)).bind(position as i64).execute(&mut *tx).await.map_err(|error| error.to_string())?;
        }
    }
    if let Some(services) = catalog.get("services").and_then(Value::as_array) {
        for (position, service) in services.iter().enumerate() {
            let id = string(service, "id", "");
            if id.is_empty() {
                continue;
            }
            sqlx::query("INSERT INTO services (id, code, name, category, unit, kind, is_active, is_favorite, volume_pricing_enabled, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))")
                .bind(&id).bind(string(service, "code", &id)).bind(string(service, "name", &id)).bind(string(service, "category", "Lainnya")).bind(string(service, "unit", "layanan")).bind(string(service, "kind", "unit")).bind(service.get("active").and_then(Value::as_bool).unwrap_or(true)).bind(service.get("favorite").and_then(Value::as_bool).unwrap_or(false)).bind(service.get("volumePricingEnabled").and_then(Value::as_bool).unwrap_or(false)).bind(position as i64).execute(&mut *tx).await.map_err(|error| error.to_string())?;
            let mut rates = vec![(
                None::<String>,
                service.get("price").and_then(Value::as_i64).unwrap_or(0),
                service.get("duplexPrice").and_then(Value::as_i64),
                service.get("tiers").and_then(Value::as_array),
            )];
            if let Some(paper_rates) = service.get("paperPricing").and_then(Value::as_object) {
                rates.clear();
                for (paper_name, rate) in paper_rates {
                    let paper_id: Option<String> =
                        sqlx::query_scalar("SELECT id FROM paper_sizes WHERE label = ?")
                            .bind(paper_name)
                            .fetch_optional(&mut *tx)
                            .await
                            .map_err(|error| error.to_string())?;
                    rates.push((
                        paper_id,
                        rate.get("price").and_then(Value::as_i64).unwrap_or(0),
                        rate.get("duplexPrice").and_then(Value::as_i64),
                        rate.get("tiers").and_then(Value::as_array),
                    ));
                }
            }
            for (index, (paper_id, price, duplex, tiers)) in rates.into_iter().enumerate() {
                let price_id = format!("{id}-price-{index}");
                sqlx::query("INSERT INTO service_prices (id, service_id, paper_size_id, one_side_price, two_side_price, updated_at) VALUES (?, ?, ?, ?, ?, datetime('now'))")
                    .bind(&price_id).bind(&id).bind(paper_id).bind(price).bind(duplex).execute(&mut *tx).await.map_err(|error| error.to_string())?;
                if let Some(tiers) = tiers {
                    for tier in tiers {
                        sqlx::query("INSERT INTO price_tiers (id, service_price_id, minimum_quantity, one_side_price, two_side_price, maximum_quantity, explicit_range) VALUES (?, ?, ?, ?, ?, ?, ?)")
                            .bind(format!("{price_id}-{}", integer(tier, "minimumQuantity"))).bind(&price_id).bind(integer(tier, "minimumQuantity")).bind(integer(tier, "price")).bind(tier.get("duplexPrice").and_then(Value::as_i64)).bind(tier.get("maximumQuantity").and_then(Value::as_i64)).bind(i64::from(tier.get("maximumQuantity").is_some())).execute(&mut *tx).await.map_err(|error| error.to_string())?;
                    }
                }
            }
        }
    }
    sqlx::query("INSERT INTO app_settings (key, value_json, updated_at) VALUES ('catalog', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at")
        .bind(json).execute(&mut *tx).await.map_err(|error| error.to_string())?;
    tx.commit().await.map_err(|error| error.to_string())?;
    Ok(())
}

fn validate_catalog_ranges(catalog: &Value) -> Result<(), String> {
    if let Some(services) = catalog.get("services").and_then(Value::as_array) {
        for service in services {
            let mut lists = vec![service.get("tiers")];
            if let Some(prices) = service.get("paperPricing").and_then(Value::as_object) {
                lists.extend(prices.values().map(|rate| rate.get("tiers")));
            }
            for list in lists.into_iter().flatten() {
                let tiers = list.as_array().ok_or("Daftar rentang tidak valid")?;
                let explicit = tiers
                    .iter()
                    .any(|tier| tier.get("maximumQuantity").is_some());
                let mut ranges = Vec::new();
                for tier in tiers {
                    let min = tier
                        .get("minimumQuantity")
                        .and_then(Value::as_i64)
                        .filter(|n| *n > 0)
                        .ok_or("Batas awal harus bulat positif")?;
                    let max = match tier.get("maximumQuantity") {
                        Some(Value::Null) => None,
                        Some(value) => Some(
                            value
                                .as_i64()
                                .filter(|n| *n >= min)
                                .ok_or("Batas akhir tidak valid")?,
                        ),
                        None if explicit => {
                            return Err(
                                "Seluruh rentang harus mempunyai batas akhir atau tanpa batas"
                                    .into(),
                            )
                        }
                        None => None,
                    };
                    for field in ["price", "duplexPrice"] {
                        if let Some(price) = tier.get(field) {
                            if price.as_i64().is_none_or(|n| n < 0) {
                                return Err("Tarif harus Rupiah bulat nonnegatif".into());
                            }
                        }
                    }
                    ranges.push((min, max));
                }
                ranges.sort_by_key(|r| r.0);
                if ranges.first().is_some_and(|r| r.0 != 1) {
                    return Err("Rentang pertama dimulai dari 1".into());
                }
                for pair in ranges.windows(2) {
                    if pair[0].0 == pair[1].0
                        || explicit && pair[0].1.is_none_or(|max| max >= pair[1].0)
                    {
                        return Err("Rentang harga tidak boleh bertumpuk".into());
                    }
                }
            }
        }
    }
    Ok(())
}

#[tauri::command]
async fn load_invoice_session(db: State<'_, Database>) -> Result<Value, String> {
    let raw: Option<String> =
        sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key = 'invoice_workspace'")
            .fetch_optional(&db.0)
            .await
            .map_err(|error| error.to_string())?;
    raw.map(|json| {
        serde_json::from_str(&json).map_err(|_| "Sesi nota tidak dapat dibaca".to_owned())
    })
    .unwrap_or(Ok(Value::Null))
}

async fn write_invoice_session(pool: &SqlitePool, session: Value) -> Result<(), String> {
    if session.is_null() {
        sqlx::query("DELETE FROM app_settings WHERE key = 'invoice_workspace'")
            .execute(pool)
            .await
            .map_err(|error| error.to_string())?;
        return Ok(());
    }
    let json = session.to_string();
    if session.get("version").and_then(Value::as_u64) != Some(1)
        || session
            .get("requestId")
            .and_then(Value::as_str)
            .is_none_or(str::is_empty)
        || session
            .get("items")
            .and_then(Value::as_array)
            .is_none_or(|items| items.len() > 500)
        || json.len() > 1024 * 1024
    {
        return Err("Sesi nota tidak valid".into());
    }
    sqlx::query("INSERT INTO app_settings (key, value_json, updated_at) VALUES ('invoice_workspace', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at")
        .bind(json).execute(pool).await.map_err(|error| error.to_string())?;
    Ok(())
}

#[tauri::command]
async fn save_invoice_session(session: Value, db: State<'_, Database>) -> Result<(), String> {
    write_invoice_session(&db.0, session).await
}

#[tauri::command]
async fn load_settings(db: State<'_, Database>) -> Result<Value, String> {
    let category = business_category::load(&db.0).await?;
    let profile = sqlx::query_as::<_, (String, String, String, Option<String>)>(
        "SELECT name, address, whatsapp, logo_data_url FROM business_profile WHERE id = 'local'",
    )
    .fetch_optional(&db.0)
    .await
    .map_err(|error| error.to_string())?;
    let prefs = sqlx::query_scalar::<_, String>(
        "SELECT value_json FROM app_settings WHERE key = 'app_preferences'",
    )
    .fetch_optional(&db.0)
    .await
    .map_err(|error| error.to_string())?;
    let receipt = sqlx::query_as::<_, (String, String, String, String, i64, i64, i64, i64)>("SELECT paper_format, margin_json, header, footer, show_customer, show_note, custom_width_mm, custom_height_mm FROM receipt_settings WHERE id = 'default'").fetch_optional(&db.0).await.map_err(|error| error.to_string())?;
    Ok(serde_json::json!({
        "businessProfile": profile.map(|(name, address, whatsapp, logo)| serde_json::json!({"name":name,"address":address,"whatsapp":whatsapp,"logoDataUrl":logo,"category":category})),
        "preferences": prefs.map(|value| serde_json::from_str::<Value>(&value).unwrap_or(Value::Null)),
        "receiptTemplate": receipt.map(|(paper, margins, header, footer, show_customer, show_note, custom_width, custom_height)| serde_json::json!({"paperFormat":paper,"margins":serde_json::from_str::<Value>(&margins).unwrap_or(Value::Null),"header":header,"footer":footer,"showCustomer":show_customer != 0,"showNote":show_note != 0,"customWidthMm":custom_width,"customHeightMm":custom_height}))
    }))
}

#[tauri::command]
async fn save_settings(settings: Value, db: State<'_, Database>) -> Result<(), String> {
    let _guard = db.1.lock().await;
    let profile = settings
        .get("businessProfile")
        .ok_or("Profil usaha tidak tersedia")?;
    let preferences = settings
        .get("preferences")
        .ok_or("Preferensi tidak tersedia")?;
    let receipt = settings
        .get("receiptTemplate")
        .ok_or("Template nota tidak tersedia")?;
    let category = business_category::validate(profile)?;
    let name = string(profile, "name", "");
    let address = string(profile, "address", "");
    let whatsapp = string(profile, "whatsapp", "");
    let logo = profile.get("logoDataUrl").and_then(Value::as_str);
    let prefix = string(preferences, "invoicePrefix", "NC")
        .trim()
        .to_uppercase();
    if prefix.is_empty()
        || prefix.len() > 10
        || !prefix
            .chars()
            .all(|ch| ch.is_ascii_alphanumeric() || ch == '-')
    {
        return Err("Prefix nota harus 1â€“10 huruf, angka, atau tanda hubung".into());
    }
    let reset_method = invoice_numbering::Method::parse(preferences.get("invoiceResetMethod").and_then(Value::as_str))?;
    let appearance = string(preferences, "appearance", "Terang");
    if !["Terang", "Gelap"].contains(&appearance.as_str()) {
        return Err("Preferensi tampilan tidak valid".into());
    }
    let printer = string(preferences, "printerPreference", "Dialog cetak browser");
    let paper_format = string(receipt, "paperFormat", "Thermal 80 mm");
    let custom_width = integer(receipt, "customWidthMm");
    let custom_height = integer(receipt, "customHeightMm");
    if !(30..=500).contains(&custom_width) || !(50..=2000).contains(&custom_height) {
        return Err("Ukuran custom harus memiliki lebar 30–500 mm dan tinggi 50–2000 mm.".into());
    }
    let margins = receipt
        .get("margins")
        .cloned()
        .unwrap_or(serde_json::json!({"top":4,"right":4,"bottom":4,"left":4}));
    for side in ["top", "right", "bottom", "left"] {
        let value = margins.get(side).and_then(Value::as_i64).unwrap_or(-1);
        if !(0..=100).contains(&value) {
            return Err("Margin nota harus berupa bilangan bulat 0â€“100 mm".into());
        }
    }
    let header = string(receipt, "header", "");
    let footer = string(receipt, "footer", "");
    let show_customer = receipt
        .get("showCustomer")
        .and_then(Value::as_bool)
        .unwrap_or(true);
    let show_note = receipt
        .get("showNote")
        .and_then(Value::as_bool)
        .unwrap_or(true);
    let prefs_json = serde_json::json!({"invoicePrefix":prefix,"invoiceResetMethod":reset_method.name(),"appearance":appearance,"printerPreference":printer,"printerName":preferences.get("printerName").and_then(Value::as_str).unwrap_or("")}).to_string();
    let mut tx = db.0.begin().await.map_err(|error| error.to_string())?;
    business_category::save(&mut tx, &category).await?;
    sqlx::query("INSERT INTO business_profile (id, name, address, whatsapp, logo_data_url, updated_at) VALUES ('local', ?, ?, ?, ?, datetime('now')) ON CONFLICT(id) DO UPDATE SET name=excluded.name, address=excluded.address, whatsapp=excluded.whatsapp, logo_data_url=excluded.logo_data_url, updated_at=excluded.updated_at")
        .bind(name).bind(address).bind(whatsapp).bind(logo).execute(&mut *tx).await.map_err(|error| error.to_string())?;
    sqlx::query("INSERT INTO receipt_settings (id, paper_format, margin_json, header, footer, show_customer, show_note, custom_width_mm, custom_height_mm, updated_at) VALUES ('default', ?, ?, ?, ?, ?, ?, ?, ?, datetime('now')) ON CONFLICT(id) DO UPDATE SET paper_format=excluded.paper_format, margin_json=excluded.margin_json, header=excluded.header, footer=excluded.footer, show_customer=excluded.show_customer, show_note=excluded.show_note, custom_width_mm=excluded.custom_width_mm, custom_height_mm=excluded.custom_height_mm, updated_at=excluded.updated_at")
        .bind(paper_format).bind(margins.to_string()).bind(header).bind(footer).bind(show_customer).bind(show_note).bind(custom_width).bind(custom_height).execute(&mut *tx).await.map_err(|error| error.to_string())?;
    sqlx::query("INSERT INTO app_settings (key, value_json, updated_at) VALUES ('app_preferences', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at")
        .bind(prefs_json).execute(&mut *tx).await.map_err(|error| error.to_string())?;
    sqlx::query("INSERT INTO app_settings (key, value_json, updated_at) VALUES ('invoice_prefix', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at")
        .bind(serde_json::json!(prefix).to_string()).execute(&mut *tx).await.map_err(|error| error.to_string())?;
    tx.commit().await.map_err(|error| error.to_string())?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let migrations = vec![
        Migration {
            version: 1,
            description: "initial_local_schema",
            sql: include_str!("../migrations/001_initial.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 2,
            description: "persist_business_profile_logo",
            sql: include_str!("../migrations/002_business_profile_logo.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 3,
            description: "persist_receipt_custom_dimensions",
            sql: include_str!("../migrations/003_receipt_custom_dimensions.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 4,
            description: "transaction_trash_and_invoice_registry",
            sql: include_str!("../migrations/004_transaction_trash.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 5,
            description: "explicit_price_ranges",
            sql: include_str!("../migrations/005_explicit_price_ranges.sql"),
            kind: MigrationKind::Up,
        },
    ];
    let builder = tauri::Builder::default();
    #[cfg(target_os = "android")]
    let builder = builder.plugin(native_drive_android::init());
    #[cfg(target_os = "windows")]
    let builder = builder.plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
        if let Some(window) = app.get_webview_window("main") {
            let _ = window.show();
            let _ = window.unminimize();
            let _ = window.set_focus();
        }
    }));
    builder
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:notacopy.db", migrations)
                .build(),
        )
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            native_drive,
            windows_printer::list_windows_printers,
            windows_printer::print_windows_receipt,
            create_local_backup,
            load_backup_config,
            save_backup_config,
            list_local_backups,
            delete_local_backup,
            run_scheduled_backup,
            restore_local_backup,
            read_logo_file,
            save_pdf_file,
            save_report_csv,
            exported_file_exists,
            open_exported_file,
            load_transactions,
            load_customers,
            save_customer,
            deactivate_customer,
            save_transaction,
            add_transaction_payment,
            cancel_transaction_payment,
            delete_draft,
            move_transaction_to_trash,
            restore_transaction_from_trash,
            purge_transaction_from_trash,
            load_catalog,
            save_catalog,
            load_invoice_session,
            save_invoice_session,
            load_settings,
            save_settings
        ])
        .setup(|app| {
            let result = (|| -> Result<SqlitePool, String> {
                let directory = app
                    .path()
                    .app_config_dir()
                    .map_err(|error| error.to_string())?;
                fs::create_dir_all(&directory).map_err(|error| error.to_string())?;
                let path = directory.join("notacopy.db");
                let options = SqliteConnectOptions::new()
                    .filename(path)
                    .create_if_missing(true)
                    .foreign_keys(true);
                tauri::async_runtime::block_on(async { SqlitePool::connect_with(options).await })
                    .map_err(|error| error.to_string())
            })();
            match result {
                Ok(pool) => {
                    #[cfg(any(target_os = "windows", target_os = "android"))]
                    app.manage(native_drive::NativeDriveState::default());
                    app.manage(Database(pool, tokio::sync::Mutex::new(())));
                    Ok(())
                }
                Err(error) => Err(std::io::Error::other(error).into()),
            }
        })
        .run(tauri::generate_context!())
        .unwrap_or_else(|error| startup::report_startup_error(&error.to_string()));
}

#[cfg(test)]
mod tests {
    use super::*;
    use sqlx::sqlite::SqlitePoolOptions;

    #[test]
    fn sqlite_vacuum_snapshot_contains_committed_wal_data_and_is_readable() {
        tauri::async_runtime::block_on(async {
            let directory =
                std::env::temp_dir().join(format!("notacopy-backup-{}", std::process::id()));
            std::fs::create_dir_all(&directory).unwrap();
            let source_path = directory.join("source.db");
            let backup_path = directory.join("snapshot.db");
            let source = SqlitePool::connect_with(
                SqliteConnectOptions::new()
                    .filename(&source_path)
                    .create_if_missing(true)
                    .journal_mode(sqlx::sqlite::SqliteJournalMode::Wal),
            )
            .await
            .unwrap();
            sqlx::query("CREATE TABLE sample (id INTEGER PRIMARY KEY, value TEXT NOT NULL)")
                .execute(&source)
                .await
                .unwrap();
            sqlx::query("INSERT INTO sample(value) VALUES ('committed')")
                .execute(&source)
                .await
                .unwrap();

            crate::backup::create_snapshot(&source, &backup_path)
                .await
                .unwrap();
            let snapshot = SqlitePool::connect_with(
                SqliteConnectOptions::new()
                    .filename(&backup_path)
                    .read_only(true),
            )
            .await
            .unwrap();
            let value: String = sqlx::query_scalar("SELECT value FROM sample WHERE id=1")
                .fetch_one(&snapshot)
                .await
                .unwrap();
            assert_eq!(value, "committed");
            let integrity: String = sqlx::query_scalar("PRAGMA integrity_check")
                .fetch_one(&snapshot)
                .await
                .unwrap();
            assert_eq!(integrity, "ok");
            assert!(
                crate::backup::create_snapshot(&source, &backup_path)
                    .await
                    .is_err(),
                "existing backup must not be overwritten"
            );
            snapshot.close().await;
            source.close().await;
            let _ = std::fs::remove_dir_all(directory);
        });
    }

    pub(super) async fn migrate(pool: &SqlitePool) {
        for statement in include_str!("../migrations/001_initial.sql").split(';') {
            if !statement.trim().is_empty() {
                sqlx::query(statement).execute(pool).await.unwrap();
            }
        }
        for statement in include_str!("../migrations/002_business_profile_logo.sql").split(';') {
            if !statement.trim().is_empty() {
                sqlx::query(statement).execute(pool).await.unwrap();
            }
        }
        for statement in include_str!("../migrations/003_receipt_custom_dimensions.sql").split(';')
        {
            if !statement.trim().is_empty() {
                sqlx::query(statement).execute(pool).await.unwrap();
            }
        }
        sqlx::raw_sql(include_str!("../migrations/004_transaction_trash.sql"))
            .execute(pool)
            .await
            .unwrap();
        sqlx::raw_sql(include_str!("../migrations/005_explicit_price_ranges.sql"))
            .execute(pool)
            .await
            .unwrap();
    }

    pub(super) fn test_directory(name: &str) -> std::path::PathBuf {
        let path =
            std::env::temp_dir().join(format!("notacopy-restore-{}-{name}", std::process::id()));
        let _ = std::fs::remove_dir_all(&path);
        std::fs::create_dir_all(&path).unwrap();
        path
    }

    #[test]
    fn backup_retention_never_deletes_manual_or_safety_files() {
        let directory = test_directory("retention");
        for (name, kind) in [
            ("auto-old.sqlite", "automatic"),
            ("auto-new.sqlite", "automatic"),
            ("auto-manual.sqlite", "manual"),
            ("safety-before-restore.sqlite", "safety"),
        ] {
            let path = directory.join(name);
            std::fs::write(&path, name.as_bytes()).unwrap();
            crate::backup::write_manifest_for(&path, kind).unwrap();
        }
        assert_eq!(prune_automatic_backups(&directory, 1).unwrap(), 1);
        let remaining_auto = std::fs::read_dir(&directory)
            .unwrap()
            .filter_map(Result::ok)
            .map(|entry| entry.path())
            .filter(|path| {
                crate::backup::manifest_backup_type(path).as_deref() == Some("automatic")
            })
            .count();
        assert_eq!(remaining_auto, 1);
        assert!(directory.join("auto-manual.sqlite").exists());
        assert!(directory.join("safety-before-restore.sqlite").exists());
        let _ = std::fs::remove_dir_all(directory);
    }

    pub(super) async fn test_pool(path: &std::path::Path) -> SqlitePool {
        SqlitePoolOptions::new()
            .max_connections(1)
            .connect_with(
                SqliteConnectOptions::new()
                    .filename(path)
                    .create_if_missing(true)
                    .foreign_keys(true),
            )
            .await
            .unwrap()
    }

    #[test]
    fn local_restore_adds_missing_data_atomically_and_keeps_migration_schema() {
        tauri::async_runtime::block_on(async {
            let directory = test_directory("success");
            let live_path = directory.join("live.db");
            let source_path = directory.join("source.db");
            let backup_path = directory.join("backup.sqlite");
            let live = test_pool(&live_path).await;
            let source = test_pool(&source_path).await;
            migrate(&live).await;
            migrate(&source).await;
            sqlx::query("INSERT INTO app_settings(key,value_json,updated_at) VALUES('marker','live',datetime('now'))")
                .execute(&live).await.unwrap();
            sqlx::query("INSERT INTO app_settings(key,value_json,updated_at) VALUES('marker','backup',datetime('now'))")
                .execute(&source).await.unwrap();
            sqlx::query("INSERT INTO paper_sizes(id,code,label,width_mm,height_mm) VALUES('paper-a4','A4','A4',210,297)")
                .execute(&source).await.unwrap();
            sqlx::query("INSERT INTO services(id,code,name,category,unit,kind,created_at,updated_at) VALUES('copy','FC-A4','Fotokopi A4','Fotokopi','lembar','copy',datetime('now'),datetime('now'))")
                .execute(&source).await.unwrap();
            sqlx::query("INSERT INTO service_prices(id,service_id,paper_size_id,one_side_price,two_side_price,updated_at) VALUES('price-copy','copy','paper-a4',250,350,datetime('now'))")
                .execute(&source).await.unwrap();
            sqlx::query("INSERT INTO price_tiers(id,service_price_id,minimum_quantity,one_side_price,two_side_price) VALUES('tier-copy','price-copy',1,250,350)")
                .execute(&source).await.unwrap();
            sqlx::query("INSERT INTO customers(id,name,kind,is_active,created_at,updated_at) VALUES('customer-1','SMA Contoh','Sekolah',1,datetime('now'),datetime('now'))")
                .execute(&source).await.unwrap();
            sqlx::query("INSERT INTO business_profile(id,name,address,whatsapp,logo_data_url,updated_at) VALUES('local','Usaha Contoh','Jl. Contoh','081234','data:image/png;base64,AA==',datetime('now'))")
                .execute(&source).await.unwrap();
            sqlx::query("INSERT INTO receipt_settings(id,paper_format,margin_json,header,footer,show_customer,show_note,updated_at,custom_width_mm,custom_height_mm) VALUES('default','A5','{}','Header','Footer',1,1,datetime('now'),148,210)")
                .execute(&source).await.unwrap();
            sqlx::query("INSERT INTO transactions(id,invoice_number,customer_id,customer_name_snapshot,order_status,is_draft,is_pinned,note,subtotal,total,created_at,updated_at) VALUES('tx-1','NC-1','customer-1','SMA Contoh','Dalam proses',1,1,'Simpan',2000,2000,datetime('now'),datetime('now'))")
                .execute(&source).await.unwrap();
            sqlx::query("INSERT INTO transaction_items(id,transaction_id,service_id,service_code_snapshot,service_name_snapshot,category_snapshot,unit_snapshot,paper_size_id,paper_size_snapshot,quantity,one_side_sheets,two_side_sheets,selected_tier_minimum,automatic_one_side_price_snapshot,automatic_two_side_price_snapshot,actual_one_side_price_snapshot,actual_two_side_price_snapshot,one_side_override_snapshot,two_side_override_snapshot,pricing_rule_snapshot_json,subtotal,total,position) VALUES('item-1','tx-1','copy','FC-A4','Fotokopi A4','Fotokopi','lembar','paper-a4','A4',5,3,2,1,250,350,777,888,777,888,'{\"mode\":\"all-units\"}',2000,2000,0)")
                .execute(&source).await.unwrap();
            sqlx::query("INSERT INTO payments(id,transaction_id,amount,method,paid_at) VALUES('pay-1','tx-1',1000,'Tunai',datetime('now'))")
                .execute(&source).await.unwrap();
            sqlx::query("INSERT INTO transaction_history(id,transaction_id,occurred_at,event_type,reason) VALUES('hist-1','tx-1',datetime('now'),'dibuat','uji restore')")
                .execute(&source).await.unwrap();
            crate::backup::create_snapshot(&source, &backup_path)
                .await
                .unwrap();
            crate::backup::write_manifest_for(&backup_path, "manual").unwrap();
            crate::backup::restore_snapshot(&live, &backup_path)
                .await
                .unwrap();
            let marker: String =
                sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key='marker'")
                    .fetch_one(&live)
                    .await
                    .unwrap();
            assert_eq!(marker, "live");
            let restored_logo: String =
                sqlx::query_scalar("SELECT logo_data_url FROM business_profile WHERE id='local'")
                    .fetch_one(&live)
                    .await
                    .unwrap();
            assert_eq!(restored_logo, "data:image/png;base64,AA==");
            let restored_invoice: String =
                sqlx::query_scalar("SELECT invoice_number FROM transactions WHERE id='tx-1'")
                    .fetch_one(&live)
                    .await
                    .unwrap();
            assert_eq!(restored_invoice, "NC-1");
            let restored_override: i64 = sqlx::query_scalar(
                "SELECT actual_two_side_price_snapshot FROM transaction_items WHERE id='item-1'",
            )
            .fetch_one(&live)
            .await
            .unwrap();
            assert_eq!(restored_override, 888);
            let restored_payments: i64 =
                sqlx::query_scalar("SELECT count(*) FROM payments WHERE transaction_id='tx-1'")
                    .fetch_one(&live)
                    .await
                    .unwrap();
            assert_eq!(restored_payments, 1);
            let restored_tier_price: i64 =
                sqlx::query_scalar("SELECT one_side_price FROM price_tiers WHERE id='tier-copy'")
                    .fetch_one(&live)
                    .await
                    .unwrap();
            assert_eq!(restored_tier_price, 250);
            let restored_receipt_header: String =
                sqlx::query_scalar("SELECT header FROM receipt_settings WHERE id='default'")
                    .fetch_one(&live)
                    .await
                    .unwrap();
            assert_eq!(restored_receipt_header, "Header");
            let restored_history: i64 =
                sqlx::query_scalar("SELECT count(*) FROM transaction_history WHERE id='hist-1'")
                    .fetch_one(&live)
                    .await
                    .unwrap();
            assert_eq!(restored_history, 1);
            let table_count: i64 = sqlx::query_scalar(
                "SELECT count(*) FROM sqlite_master WHERE type='table' AND name='transactions'",
            )
            .fetch_one(&live)
            .await
            .unwrap();
            assert_eq!(table_count, 1);
            live.close().await;
            source.close().await;
            let reopened = test_pool(&live_path).await;
            let persisted_customer: String =
                sqlx::query_scalar("SELECT name FROM customers WHERE id='customer-1'")
                    .fetch_one(&reopened)
                    .await
                    .unwrap();
            assert_eq!(persisted_customer, "SMA Contoh");
            reopened.close().await;
            let _ = std::fs::remove_dir_all(directory);
        });
    }

    #[test]
    fn local_restore_rolls_back_when_a_table_write_fails() {
        tauri::async_runtime::block_on(async {
            let directory = test_directory("rollback");
            let live = test_pool(&directory.join("live.db")).await;
            let source = test_pool(&directory.join("source.db")).await;
            migrate(&live).await;
            migrate(&source).await;
            sqlx::query("INSERT INTO app_settings(key,value_json,updated_at) VALUES('marker','live',datetime('now'))")
                .execute(&live).await.unwrap();
            sqlx::query("INSERT INTO app_settings(key,value_json,updated_at) VALUES('marker','backup',datetime('now'))")
                .execute(&source).await.unwrap();
            sqlx::query("INSERT INTO transactions(id,invoice_number,order_status,is_draft,is_pinned,subtotal,total,created_at,updated_at) VALUES('tx','NC-1','Menunggu',0,0,10,10,datetime('now'),datetime('now'))")
                .execute(&source).await.unwrap();
            let backup_path = directory.join("backup.sqlite");
            crate::backup::create_snapshot(&source, &backup_path)
                .await
                .unwrap();
            crate::backup::write_manifest_for(&backup_path, "manual").unwrap();
            sqlx::query("CREATE TRIGGER fail_restore BEFORE INSERT ON transactions BEGIN SELECT RAISE(ABORT, 'forced test failure'); END")
                .execute(&live).await.unwrap();
            let result = crate::backup::restore_snapshot(&live, &backup_path).await;
            assert!(result.is_err());
            let marker: String =
                sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key='marker'")
                    .fetch_one(&live)
                    .await
                    .unwrap();
            assert_eq!(
                marker, "live",
                "failed restore must preserve all active data"
            );
            let count: i64 = sqlx::query_scalar("SELECT count(*) FROM transactions")
                .fetch_one(&live)
                .await
                .unwrap();
            assert_eq!(count, 0);
            live.close().await;
            source.close().await;
            let _ = std::fs::remove_dir_all(directory);
        });
    }

    #[test]
    fn invalid_checksum_and_incompatible_schema_are_rejected_before_restore() {
        tauri::async_runtime::block_on(async {
            let directory = test_directory("invalid");
            let live = test_pool(&directory.join("live.db")).await;
            migrate(&live).await;
            sqlx::query("INSERT INTO app_settings(key,value_json,updated_at) VALUES('marker','live',datetime('now'))")
                .execute(&live).await.unwrap();
            let bad_schema_path = directory.join("wrong.sqlite");
            let bad_schema = test_pool(&bad_schema_path).await;
            sqlx::query("CREATE TABLE not_a_notacopy_database(value TEXT)")
                .execute(&bad_schema)
                .await
                .unwrap();
            bad_schema.close().await;
            crate::backup::write_manifest_for(&bad_schema_path, "manual").unwrap();
            assert!(crate::backup::restore_snapshot(&live, &bad_schema_path)
                .await
                .is_err());
            let marker: String =
                sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key='marker'")
                    .fetch_one(&live)
                    .await
                    .unwrap();
            assert_eq!(marker, "live");

            let checksum_path = directory.join("tampered.sqlite");
            std::fs::write(&checksum_path, b"valid sha metadata required first").unwrap();
            crate::backup::write_manifest_for(&checksum_path, "manual").unwrap();
            std::fs::write(&checksum_path, b"changed after manifest").unwrap();
            assert!(crate::backup::restore_snapshot(&live, &checksum_path)
                .await
                .is_err());
            let marker: String =
                sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key='marker'")
                    .fetch_one(&live)
                    .await
                    .unwrap();
            assert_eq!(marker, "live");
            live.close().await;
            let _ = std::fs::remove_dir_all(directory);
        });
    }

    pub(super) fn sample_transaction(payment_amount: i64) -> Value {
        serde_json::json!({
            "id": "DRAFT-TEST-01", "date": "2026-12-25T08:00:00Z", "status": "Menunggu", "discount": 0, "draft": true,
            "customerId": "customer-test", "customer": "Pelanggan Tes", "items": [{
                "id": "item-test", "name": "Fotokopi A4", "quantity": 10, "price": 777, "paperSize": "A4",
                "calculation": { "serviceId": "copy", "serviceName": "Fotokopi A4", "unit": "lembar", "quantity": 10,
                    "singleSidedSheets": 10, "doubleSidedSheets": 0, "tierMinimumQuantity": 1,
                    "automaticUnitPrice": 300, "automaticDuplexUnitPrice": 500, "unitPrice": 777,
                    "duplexUnitPrice": 500, "singleSidedOverride": 777, "doubleSidedOverride": null,
                    "subtotal": 7770, "discountAmount": 0 }
            }], "payments": [{"id":"payment-test", "amount":payment_amount, "date":"2026-12-25T08:00:00Z", "method":"Tunai"}],
            "history": [{"id":"event-test", "date":"2026-12-25T08:00:00Z", "type":"dibuat", "description":"Nota dibuat"}]
        })
    }

    #[test]
    fn transaction_save_is_atomic_and_snapshot_survives_reopen() {
        tauri::async_runtime::block_on(async {
            let directory =
                std::env::temp_dir().join(format!("notacopy-sqlite-{}", std::process::id()));
            std::fs::create_dir_all(&directory).unwrap();
            let path = directory.join("repository-test.db");
            let options = SqliteConnectOptions::new()
                .filename(&path)
                .create_if_missing(true)
                .foreign_keys(true);
            let pool = SqlitePoolOptions::new()
                .max_connections(1)
                .connect_with(options.clone())
                .await
                .unwrap();
            migrate(&pool).await;
            persist_transaction(&pool, sample_transaction(1000))
                .await
                .unwrap();

            let failed = persist_transaction(&pool, sample_transaction(0)).await;
            assert!(failed.is_err(), "pembayaran nol harus ditolak constraint");
            let transactions: i64 =
                sqlx::query_scalar("SELECT count(*) FROM transactions WHERE id = 'DRAFT-TEST-01'")
                    .fetch_one(&pool)
                    .await
                    .unwrap();
            assert_eq!(
                transactions, 1,
                "perubahan gagal tidak boleh menggandakan/menghapus nota yang sudah tersimpan"
            );
            pool.close().await;

            let reopened = SqlitePoolOptions::new()
                .max_connections(1)
                .connect_with(options)
                .await
                .unwrap();
            let snapshot: (i64, i64, Option<i64>, Option<i64>) = sqlx::query_as("SELECT automatic_one_side_price_snapshot, actual_one_side_price_snapshot, one_side_override_snapshot, two_side_override_snapshot FROM transaction_items WHERE id = 'item-test'")
                .fetch_one(&reopened).await.unwrap();
            assert_eq!(snapshot, (300, 777, Some(777), None));
            let payload: String = sqlx::query_scalar(
                "SELECT value_json FROM app_settings WHERE key = 'transaction:DRAFT-TEST-01'",
            )
            .fetch_one(&reopened)
            .await
            .unwrap();
            assert!(payload.contains("doubleSidedOverride"));
            reopened.close().await;
            let _ = std::fs::remove_dir_all(directory);
        });
    }

    #[test]
    fn final_invoice_numbers_are_allocated_atomically_and_never_reused() {
        tauri::async_runtime::block_on(async {
            let directory =
                std::env::temp_dir().join(format!("notacopy-numbering-{}", std::process::id()));
            std::fs::create_dir_all(&directory).unwrap();
            let path = directory.join("numbering-test.db");
            let options = SqliteConnectOptions::new()
                .filename(&path)
                .create_if_missing(true)
                .foreign_keys(true);
            let pool = SqlitePoolOptions::new()
                .max_connections(1)
                .connect_with(options)
                .await
                .unwrap();
            migrate(&pool).await;

            let mut failed = sample_transaction(0);
            failed["draft"] = serde_json::json!(false);
            let rejected = persist_transaction(&pool, failed).await;
            assert!(rejected.is_err());

            let mut first = sample_transaction(1000);
            first["payments"]=serde_json::json!([]);
            first["draft"] = serde_json::json!(false);
            let first_number = persist_transaction(&pool, first).await.unwrap();
            assert_eq!(
                first_number, "NC-00000001",
                "rollback tidak boleh menghabiskan nomor"
            );

            let mut cancelled = sample_transaction(0);
            cancelled["id"] = serde_json::json!(first_number);
            cancelled["draft"] = serde_json::json!(false);
            cancelled["status"] = serde_json::json!("Dibatalkan");
            cancelled["cancellationReason"]=serde_json::json!("QA pembatalan nomor");
            cancelled["payments"] = serde_json::json!([]);
            persist_transaction(&pool, cancelled).await.unwrap();

            let mut second = sample_transaction(1000);
            second["id"] = serde_json::json!("DRAFT-TEST-02");
            second["items"][0]["id"] = serde_json::json!("item-test-02");
            second["payments"][0]["id"] = serde_json::json!("payment-test-02");
            second["history"][0]["id"] = serde_json::json!("event-test-02");
            second["draft"] = serde_json::json!(false);
            let second_number = persist_transaction(&pool, second).await.unwrap();
            assert_eq!(
                second_number, "NC-00000002",
                "nomor nota batal tidak boleh digunakan ulang"
            );
            let count: i64 = sqlx::query_scalar(
                "SELECT count(DISTINCT invoice_number) FROM transactions WHERE is_draft = 0",
            )
            .fetch_one(&pool)
            .await
            .unwrap();
            assert_eq!(count, 2);

            let database = std::sync::Arc::new(Database(pool.clone(), tokio::sync::Mutex::new(())));
            let mut third = sample_transaction(1000);
            third["id"] = serde_json::json!("DRAFT-TEST-03");
            third["items"][0]["id"] = serde_json::json!("item-test-03");
            third["payments"][0]["id"] = serde_json::json!("payment-test-03");
            third["history"][0]["id"] = serde_json::json!("event-test-03");
            third["draft"] = serde_json::json!(false);
            let mut fourth = sample_transaction(1000);
            fourth["id"] = serde_json::json!("DRAFT-TEST-04");
            fourth["items"][0]["id"] = serde_json::json!("item-test-04");
            fourth["payments"][0]["id"] = serde_json::json!("payment-test-04");
            fourth["history"][0]["id"] = serde_json::json!("event-test-04");
            fourth["draft"] = serde_json::json!(false);
            let left_database = database.clone();
            let right_database = database.clone();
            let left =
                tauri::async_runtime::spawn(
                    async move { save_serialized(&left_database, third).await },
                );
            let right = tauri::async_runtime::spawn(async move {
                save_serialized(&right_database, fourth).await
            });
            let mut close_numbers =
                vec![left.await.unwrap().unwrap(), right.await.unwrap().unwrap()];
            close_numbers.sort();
            assert_eq!(close_numbers, vec!["NC-00000003", "NC-00000004"]);
            pool.close().await;
            let _ = std::fs::remove_dir_all(directory);
        });
    }

    #[test]
    fn receipt_dimension_migration_preserves_existing_template() {
        tauri::async_runtime::block_on(async {
            let options = SqliteConnectOptions::new()
                .filename(":memory:")
                .create_if_missing(true)
                .foreign_keys(true);
            let pool = SqlitePoolOptions::new()
                .max_connections(1)
                .connect_with(options)
                .await
                .unwrap();
            sqlx::raw_sql(include_str!("../migrations/001_initial.sql"))
                .execute(&pool)
                .await
                .unwrap();
            sqlx::raw_sql(include_str!("../migrations/002_business_profile_logo.sql"))
                .execute(&pool)
                .await
                .unwrap();
            sqlx::query("INSERT INTO receipt_settings (id,paper_format,margin_json,header,footer,show_customer,show_note,updated_at) VALUES ('default','A5','{\"top\":7}','Header QA','Footer QA',1,0,datetime('now'))")
                .execute(&pool).await.unwrap();
            sqlx::query("INSERT INTO app_settings(key,value_json,updated_at) VALUES ('transaction:DRAFT-TEST-01',?,datetime('now'))")
                .bind(sample_transaction(1000).to_string()).execute(&pool).await.unwrap();
            let before: String = sqlx::query_scalar(
                "SELECT value_json FROM app_settings WHERE key='transaction:DRAFT-TEST-01'",
            )
            .fetch_one(&pool)
            .await
            .unwrap();
            let mut upgrade = pool.begin().await.unwrap();
            sqlx::raw_sql(include_str!(
                "../migrations/003_receipt_custom_dimensions.sql"
            ))
            .execute(&mut *upgrade)
            .await
            .unwrap();
            upgrade.commit().await.unwrap();
            let after: String = sqlx::query_scalar(
                "SELECT value_json FROM app_settings WHERE key='transaction:DRAFT-TEST-01'",
            )
            .fetch_one(&pool)
            .await
            .unwrap();
            assert_eq!(
                before, after,
                "upgrade must preserve historical invoice payload"
            );
            let violations = sqlx::query("PRAGMA foreign_key_check")
                .fetch_all(&pool)
                .await
                .unwrap();
            assert!(violations.is_empty());
            let (paper, header, footer, show_note, width, height): (String,String,String,i64,i64,i64) = sqlx::query_as("SELECT paper_format,header,footer,show_note,custom_width_mm,custom_height_mm FROM receipt_settings WHERE id='default'").fetch_one(&pool).await.unwrap();
            assert_eq!(
                (
                    paper.as_str(),
                    header.as_str(),
                    footer.as_str(),
                    show_note,
                    width,
                    height
                ),
                ("A5", "Header QA", "Footer QA", 0, 210, 330)
            );
            pool.close().await;
        });
    }

    #[test]
    fn repeated_final_save_request_keeps_one_invoice_and_sequence() {
        tauri::async_runtime::block_on(async {
            let pool = SqlitePoolOptions::new()
                .max_connections(1)
                .connect_with(
                    SqliteConnectOptions::new()
                        .filename(":memory:")
                        .foreign_keys(true),
                )
                .await
                .unwrap();
            migrate(&pool).await;
            let mut request = sample_transaction(1000);
            request["draft"] = serde_json::json!(false);
            let first = persist_transaction(&pool, request.clone()).await.unwrap();
            let retry = persist_transaction(&pool, request).await.unwrap();
            assert_eq!(first, retry);
            let count: i64 = sqlx::query_scalar("SELECT count(*) FROM transactions")
                .fetch_one(&pool)
                .await
                .unwrap();
            assert_eq!(count, 1);
            let sequence: String = sqlx::query_scalar(
                "SELECT value_json FROM app_settings WHERE key='invoice_sequence'",
            )
            .fetch_one(&pool)
            .await
            .unwrap();
            assert_eq!(sequence, "2");
            pool.close().await;
        });
    }

    #[test]
    fn invoice_workspace_does_not_commit_finances_and_clears_atomically() {
        tauri::async_runtime::block_on(async {
            let pool = SqlitePoolOptions::new()
                .max_connections(1)
                .connect_with(
                    SqliteConnectOptions::new()
                        .filename(":memory:")
                        .foreign_keys(true),
                )
                .await
                .unwrap();
            migrate(&pool).await;
            let workspace = serde_json::json!({"version":1,"requestId":"DRAFT-TEST-01","items":[],"paidAmount":"1000","notes":"Belum dikomit"});
            write_invoice_session(&pool, workspace.clone())
                .await
                .unwrap();
            let count: i64 = sqlx::query_scalar("SELECT count(*) FROM transactions")
                .fetch_one(&pool)
                .await
                .unwrap();
            assert_eq!(count, 0);
            let payments: i64 = sqlx::query_scalar("SELECT count(*) FROM payments")
                .fetch_one(&pool)
                .await
                .unwrap();
            assert_eq!(payments, 0);
            assert!(
                write_invoice_session(&pool, serde_json::json!({"version":99}))
                    .await
                    .is_err()
            );
            let mut failed = sample_transaction(0);
            failed["draft"] = serde_json::json!(false);
            assert!(persist_transaction(&pool, failed).await.is_err());
            let raw: String = sqlx::query_scalar(
                "SELECT value_json FROM app_settings WHERE key='invoice_workspace'",
            )
            .fetch_one(&pool)
            .await
            .unwrap();
            assert_eq!(serde_json::from_str::<Value>(&raw).unwrap(), workspace);
            let mut final_note = sample_transaction(1000);
            final_note["draft"] = serde_json::json!(false);
            persist_transaction(&pool, final_note.clone())
                .await
                .unwrap();
            let left: i64 = sqlx::query_scalar(
                "SELECT count(*) FROM app_settings WHERE key='invoice_workspace'",
            )
            .fetch_one(&pool)
            .await
            .unwrap();
            assert_eq!(left, 0);
            write_invoice_session(&pool, workspace.clone())
                .await
                .unwrap();
            persist_transaction(&pool, final_note).await.unwrap();
            let left: i64 = sqlx::query_scalar(
                "SELECT count(*) FROM app_settings WHERE key='invoice_workspace'",
            )
            .fetch_one(&pool)
            .await
            .unwrap();
            assert_eq!(left, 0, "retry idempoten harus membersihkan sesi lama");
            let count: i64 = sqlx::query_scalar("SELECT count(*) FROM transactions")
                .fetch_one(&pool)
                .await
                .unwrap();
            assert_eq!(count, 1);
            write_invoice_session(&pool, workspace).await.unwrap();
            write_invoice_session(&pool, Value::Null).await.unwrap();
            let left: i64 = sqlx::query_scalar(
                "SELECT count(*) FROM app_settings WHERE key='invoice_workspace'",
            )
            .fetch_one(&pool)
            .await
            .unwrap();
            assert_eq!(left, 0);
        });
    }
}

#[cfg(test)]
mod transaction_trash_tests;

#[cfg(test)]
mod price_range_tests;

#[cfg(test)]
mod restore_merge_tests;

#[cfg(test)]
mod backup_delete_tests {
 use super::*;
 #[test]
 fn local_delete_is_limited_to_valid_managed_backups_in_selected_directory(){
  tauri::async_runtime::block_on(async{
   let root=crate::tests::test_directory("delete-backup");let directory=root.join("backups");fs::create_dir_all(&directory).unwrap();
   let pool=SqlitePool::connect_with(SqliteConnectOptions::new().filename(root.join("qa.sqlite")).create_if_missing(true)).await.unwrap();crate::tests::migrate(&pool).await;
   let target=directory.join("NotaCopy_2026-12-29_01-00-00-001.sqlite");backup::create_snapshot(&pool,&target).await.unwrap();backup::write_manifest_for(&target,"manual").unwrap();
   assert!(remove_managed_local_backup(&root,&target).is_err());assert!(target.exists());
   let foreign=directory.join("foreign.sqlite");fs::write(&foreign,b"not a backup").unwrap();assert!(remove_managed_local_backup(&directory,&foreign).is_err());assert!(foreign.exists());
   assert!(remove_managed_local_backup(&directory,&target).unwrap());assert!(!target.exists());assert!(!backup::manifest_path(&target).exists());
   pool.close().await;let _=fs::remove_dir_all(root);
  })
 }
}

#[cfg(test)]
mod transaction_policy_tests;

#[cfg(target_os="windows")]
pub fn background_entry()->Option<i32>{background_backup::windows_entry()}

#[cfg(any(target_os="windows",target_os="android"))]
fn native_drive_random_id()->String{oauth2::CsrfToken::new_random().secret().clone()}
