//! Local schedule deduplication; independent from the native Google Drive scheduler.
use crate::{backup, backup_filename, read_backup_config};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sqlx::SqlitePool;
use std::{fs, io::Write, path::{Path, PathBuf}};

#[derive(Serialize, Deserialize)]
struct Pending {
    directory: PathBuf,
    filename: String,
    previous_at: u64,
    started_at: u64,
}

fn interval(config: &Value) -> Option<u64> {
    match config["schedule"].as_str()? {
        "daily" => Some(24 * 60 * 60),
        "weekly" => Some(7 * 24 * 60 * 60),
        _ => None,
    }
}

fn regular(path: &Path) -> Result<bool, String> {
    match fs::symlink_metadata(path) {
        Ok(meta) if meta.is_file() && !meta.file_type().is_symlink() => Ok(true),
        Ok(_) => Err("Lokasi cadangan terjadwal bukan berkas aplikasi yang valid.".into()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(false),
        Err(_) => Err("Berkas cadangan terjadwal belum dapat diperiksa.".into()),
    }
}

fn load_pending(path: &Path) -> Result<Option<Pending>, String> {
    if !regular(path)? { return Ok(None); }
    let bytes = fs::read(path).map_err(|_| "Status cadangan terjadwal tidak dapat dibaca.")?;
    let pending: Pending = serde_json::from_slice(&bytes)
        .map_err(|_| "Status cadangan terjadwal tidak valid. Periksa folder cadangan.".to_owned())?;
    let name = Path::new(&pending.filename);
    if name.file_name().and_then(|s| s.to_str()) != Some(pending.filename.as_str())
        || !pending.filename.starts_with("NotaCopy_") || !pending.filename.ends_with(".sqlite")
        || pending.filename.contains(['/', '\\', ':']) || pending.started_at <= pending.previous_at
    { return Err("Identitas cadangan terjadwal tidak valid.".into()); }
    Ok(Some(pending))
}

fn reserve(path: &Path, directory: PathBuf, previous_at: u64, now: u64) -> Result<Pending, String> {
    let pending = Pending { directory, filename: backup_filename::name("auto", "sqlite", ""), previous_at, started_at: now };
    if pending.directory.join(&pending.filename).exists()
        || backup::manifest_path(&pending.directory.join(&pending.filename)).exists()
    { return Err("Nama cadangan sedang digunakan. Pemeriksaan berikutnya akan mencoba lagi.".into()); }
    let bytes = serde_json::to_vec(&pending).map_err(|_| "Status cadangan tidak dapat disiapkan.")?;
    let temp = path.with_extension("tmp");
    // This is an app-owned control file, never a user backup or business database.
    if temp.exists() { fs::remove_file(&temp).map_err(|_| "Status sementara cadangan tidak dapat dibersihkan.")?; }
    let mut file = fs::OpenOptions::new().create_new(true).write(true).open(&temp)
        .map_err(|_| "Status cadangan tidak dapat disimpan.")?;
    file.write_all(&bytes).and_then(|_| file.sync_all()).map_err(|_| "Status cadangan tidak dapat disimpan.")?;
    drop(file);
    fs::rename(temp, path).map_err(|_| "Status cadangan tidak dapat diterapkan.")?;
    Ok(pending)
}

async fn materialize(pool: &SqlitePool, pending: &Pending) -> Result<Value, String> {
    let destination = pending.directory.join(&pending.filename);
    let manifest = backup::manifest_path(&destination);
    let staging = pending.directory.join(".notacopy-auto-pending");
    fs::create_dir_all(&staging).map_err(|_| "Folder sementara cadangan tidak dapat disiapkan.")?;
    let meta = fs::symlink_metadata(&staging).map_err(|_| "Folder sementara cadangan tidak dapat diperiksa.")?;
    if meta.file_type().is_symlink() || !meta.is_dir() { return Err("Folder sementara cadangan tidak valid.".into()); }
    let staged = staging.join(&pending.filename);
    let staged_manifest = backup::manifest_path(&staged);
    if !regular(&destination)? {
        if !regular(&staged)? || !regular(&staged_manifest)? {
            // Only unfinished, app-owned staging files are retried. Completed backups are never overwritten.
            for file in [&staged, &staged_manifest] {
                if regular(file)? { fs::remove_file(file).map_err(|_| "Cadangan sementara belum dapat diulang.")?; }
            }
            backup::create_snapshot(pool, &staged).await?;
            backup::write_manifest_for(&staged, "automatic")?;
        }
        backup::verify_database(&staged).await?;
        if regular(&manifest)? { return Err("Manifest tujuan cadangan sudah ada. Berkas lama dipertahankan.".into()); }
        fs::rename(&staged, &destination).map_err(|_| "Snapshot cadangan belum dapat dipindahkan.")?;
    }
    // Recover a process interruption between publishing SQLite and its manifest.
    if !regular(&manifest)? {
        if !regular(&staged_manifest)? { return Err("Manifest cadangan terjadwal belum tersedia.".into()); }
        fs::rename(&staged_manifest, &manifest).map_err(|_| "Manifest cadangan belum dapat dipindahkan.")?;
    }
    if backup::manifest_backup_type(&destination).as_deref() != Some("automatic") {
        return Err("Cadangan terjadwal tidak lolos pemeriksaan. Berkas dipertahankan.".into());
    }
    backup::verify_database(&destination).await?;
    let bytes = fs::metadata(&destination).map_err(|_| "Ukuran cadangan belum dapat dibaca.")?.len();
    Ok(json!({"path":destination.to_string_lossy(),"bytes":bytes,"createdAtUnix":pending.started_at,"kind":"auto"}))
}

pub async fn run(pool: &SqlitePool, app_directory: &Path, now: u64) -> Result<Option<Value>, String> {
    let lock = fs::OpenOptions::new().create(true).truncate(false).read(true).write(true)
        .open(app_directory.join("local-auto-backup.lock")).map_err(|_| "Kunci cadangan lokal tidak tersedia.")?;
    match lock.try_lock() {
        Ok(()) => (),
        Err(std::fs::TryLockError::WouldBlock) => return Ok(None),
        Err(_) => return Err("Kunci cadangan lokal belum dapat digunakan.".into()),
    }
    // Reload after the OS lock: separate app processes must not use stale settings.
    let mut config = read_backup_config(pool).await?;
    let Some(interval) = interval(&config) else { return Ok(None); };
    let Some(directory) = config["directory"].as_str() else { return Ok(None); };
    let directory = PathBuf::from(directory);
    fs::create_dir_all(&directory).map_err(|_| "Folder cadangan tidak dapat digunakan.")?;
    let directory = directory.canonicalize().map_err(|_| "Folder cadangan tidak dapat diperiksa.")?;
    let journal = app_directory.join("local-auto-backup-pending.json");
    let last = config["lastAutomaticAt"].as_u64().unwrap_or(0);
    let pending = load_pending(&journal)?;
    let pending = match pending {
        Some(p) if p.directory == directory && p.previous_at == last => Some(p),
        Some(p) if p.directory == directory && p.started_at == last => {
            // Commit succeeded but cleanup was interrupted; do not create another snapshot.
            crate::prune_automatic_backups(&directory, config["retention"].as_u64().unwrap_or(7) as usize)?;
            fs::remove_file(&journal).map_err(|_| "Status cadangan selesai belum dapat dirapikan.")?;
            None
        }
        Some(_) => { fs::remove_file(&journal).map_err(|_| "Status jadwal lama belum dapat disesuaikan.")?; None }
        None => None,
    };
    let pending = if let Some(p) = pending { p } else {
        if now.saturating_sub(last) < interval { return Ok(None); }
        reserve(&journal, directory.clone(), last, now)?
    };
    let result = materialize(pool, &pending).await?;
    config["lastAutomaticAt"] = json!(pending.started_at);
    let mut transaction = pool.begin().await.map_err(|_| "Status cadangan belum dapat disimpan.")?;
    for (key, value) in [("backup:config", config.clone()), ("backup:last", result.clone())] {
        sqlx::query("INSERT INTO app_settings(key,value_json,updated_at) VALUES(?,?,datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json,updated_at=excluded.updated_at")
            .bind(key).bind(value.to_string()).execute(&mut *transaction).await.map_err(|_| "Status cadangan belum dapat disimpan.")?;
    }
    transaction.commit().await.map_err(|_| "Status cadangan belum dapat diterapkan.")?;
    crate::prune_automatic_backups(&directory, config["retention"].as_u64().unwrap_or(7) as usize)?;
    fs::remove_file(&journal).map_err(|_| "Status cadangan selesai belum dapat dirapikan.")?;
    Ok(Some(result))
}

#[cfg(test)]
mod tests {
    use super::*;
    const DAY: u64 = 86400;
    async fn fixture(label: &str, schedule: &str, retention: u64) -> (PathBuf, PathBuf, SqlitePool) {
        let root = crate::tests::test_directory(&format!("local-schedule-{label}"));
        let directory = root.join("backups");
        fs::create_dir_all(&directory).unwrap();
        let pool = crate::tests::test_pool(&root.join("live.db")).await;
        crate::tests::migrate(&pool).await;
        crate::write_backup_config(&pool, &json!({"directory":directory,"schedule":schedule,"retention":retention,"lastAutomaticAt":null})).await.unwrap();
        (root, directory, pool)
    }
    fn count(directory: &Path) -> usize {
        fs::read_dir(directory).unwrap().filter_map(Result::ok)
            .filter(|e| e.path().extension().and_then(|s| s.to_str()) == Some("sqlite")
                && backup::manifest_backup_type(&e.path()).as_deref() == Some("automatic")).count()
    }
    async fn finish(pool: SqlitePool, root: PathBuf) { pool.close().await; fs::remove_dir_all(root).unwrap(); }

    #[test]
    fn daily_checks_create_one_new_file_per_due_interval_and_keep_history() {
        tauri::async_runtime::block_on(async {
            let (root, directory, pool) = fixture("daily", "daily", 7).await;
            let first = run(&pool, &root, 2 * DAY).await.unwrap().unwrap();
            for offset in [0, 1, 30, 3600, DAY - 1] { assert!(run(&pool, &root, 2 * DAY + offset).await.unwrap().is_none()); }
            assert_eq!(count(&directory), 1);
            assert!(run(&pool, &root, 3 * DAY).await.unwrap().is_some());
            assert_eq!(count(&directory), 2);
            assert!(Path::new(first["path"].as_str().unwrap()).exists());
            assert_eq!(read_backup_config(&pool).await.unwrap()["retention"], 7);
            finish(pool, root).await;
        });
    }
    #[test]
    fn weekly_checks_do_not_backfill_multiple_missed_intervals() {
        tauri::async_runtime::block_on(async {
            let (root, directory, pool) = fixture("weekly", "weekly", 7).await;
            assert!(run(&pool, &root, 7 * DAY).await.unwrap().is_some());
            for n in 0..7 { assert!(run(&pool, &root, (7 + n) * DAY).await.unwrap().is_none()); }
            assert!(run(&pool, &root, 35 * DAY).await.unwrap().is_some());
            assert!(run(&pool, &root, 35 * DAY).await.unwrap().is_none());
            assert_eq!(count(&directory), 2);
            finish(pool, root).await;
        });
    }
    #[test]
    fn separate_connections_and_overlapping_checks_create_only_one_snapshot() {
        tauri::async_runtime::block_on(async {
            let (root, directory, pool) = fixture("concurrent", "daily", 7).await;
            let other = crate::tests::test_pool(&root.join("live.db")).await;
            let a_pool = pool.clone();let a_root = root.clone();
            let b_pool = other.clone();let b_root = root.clone();
            let a = tauri::async_runtime::spawn(async move { run(&a_pool, &a_root, 2 * DAY).await });
            let b = tauri::async_runtime::spawn(async move { run(&b_pool, &b_root, 2 * DAY).await });
            assert_eq!(usize::from(a.await.unwrap().unwrap().is_some()) + usize::from(b.await.unwrap().unwrap().is_some()), 1);
            assert_eq!(count(&directory), 1);
            assert!(run(&other, &root, 2 * DAY).await.unwrap().is_none());
            other.close().await;
            finish(pool, root).await;
        });
    }
    #[test]
    fn interrupted_after_publication_recovers_same_file_without_new_snapshot() {
        tauri::async_runtime::block_on(async {
            let (root, directory, pool) = fixture("published", "daily", 7).await;
            let pending = reserve(&root.join("local-auto-backup-pending.json"), directory.canonicalize().unwrap(), 0, 2 * DAY).unwrap();
            let published = materialize(&pool, &pending).await.unwrap();
            assert!(read_backup_config(&pool).await.unwrap()["lastAutomaticAt"].is_null());
            let recovered = run(&pool, &root, 2 * DAY + 100).await.unwrap().unwrap();
            assert_eq!(published, recovered);
            assert_eq!(count(&directory), 1);
            assert!(run(&pool, &root, 2 * DAY + 101).await.unwrap().is_none());
            finish(pool, root).await;
        });
    }
    #[test]
    fn interruption_between_sqlite_and_manifest_publication_recovers_same_file() {
        tauri::async_runtime::block_on(async {
            let (root, directory, pool) = fixture("manifest", "daily", 7).await;
            let pending = reserve(&root.join("local-auto-backup-pending.json"), directory.canonicalize().unwrap(), 0, 2 * DAY).unwrap();
            let result = materialize(&pool, &pending).await.unwrap();
            let destination = Path::new(result["path"].as_str().unwrap());
            fs::rename(backup::manifest_path(destination), backup::manifest_path(&directory.join(".notacopy-auto-pending").join(&pending.filename))).unwrap();
            let recovered = run(&pool, &root, 2 * DAY + 1).await.unwrap().unwrap();
            assert_eq!(result, recovered);
            assert_eq!(count(&directory), 1);
            finish(pool, root).await;
        });
    }
    #[test]
    fn unfinished_staging_is_retried_without_extra_history_entry() {
        tauri::async_runtime::block_on(async {
            let (root, directory, pool) = fixture("staging", "daily", 7).await;
            let pending = reserve(&root.join("local-auto-backup-pending.json"), directory.canonicalize().unwrap(), 0, 2 * DAY).unwrap();
            let staging = directory.join(".notacopy-auto-pending");fs::create_dir_all(&staging).unwrap();
            fs::write(staging.join(&pending.filename), b"interrupted incomplete snapshot").unwrap();
            assert!(run(&pool, &root, 2 * DAY + 10).await.unwrap().is_some());
            assert_eq!(count(&directory), 1);
            finish(pool, root).await;
        });
    }
    #[test]
    fn completed_metadata_with_pending_cleanup_does_not_repeat_backup() {
        tauri::async_runtime::block_on(async {
            let (root, directory, pool) = fixture("committed", "daily", 7).await;
            let pending = reserve(&root.join("local-auto-backup-pending.json"), directory.canonicalize().unwrap(), 0, 2 * DAY).unwrap();
            let result = materialize(&pool, &pending).await.unwrap();
            let mut config = read_backup_config(&pool).await.unwrap();config["lastAutomaticAt"] = json!(pending.started_at);
            crate::write_backup_config(&pool, &config).await.unwrap();
            assert!(run(&pool, &root, 2 * DAY + 1).await.unwrap().is_none());
            assert_eq!(count(&directory), 1);
            assert!(Path::new(result["path"].as_str().unwrap()).exists());
            finish(pool, root).await;
        });
    }
    #[test]
    fn retentions_still_apply_only_to_old_automatic_backups() {
        tauri::async_runtime::block_on(async {
            let (root, directory, pool) = fixture("retention", "daily", 3).await;
            for (name, kind) in [("manual.sqlite", "manual"), ("safety.sqlite", "safety")] {
                let path = directory.join(name);backup::create_snapshot(&pool, &path).await.unwrap();backup::write_manifest_for(&path, kind).unwrap();
            }
            for n in 2..6 { assert!(run(&pool, &root, n * DAY).await.unwrap().is_some()); }
            assert_eq!(count(&directory), 3);
            assert!(directory.join("manual.sqlite").exists());assert!(directory.join("safety.sqlite").exists());
            assert_eq!(read_backup_config(&pool).await.unwrap()["retention"], 3);
            finish(pool, root).await;
        });
    }
    #[test]
    fn disabled_or_busy_schedule_does_not_create_backup() {
        tauri::async_runtime::block_on(async {
            let (root, directory, pool) = fixture("disabled", "off", 7).await;
            assert!(run(&pool, &root, 2 * DAY).await.unwrap().is_none());assert_eq!(count(&directory), 0);
            let mut config = read_backup_config(&pool).await.unwrap();config["schedule"] = json!("daily");crate::write_backup_config(&pool, &config).await.unwrap();
            let lock = fs::OpenOptions::new().read(true).write(true).open(root.join("local-auto-backup.lock")).unwrap();lock.try_lock().unwrap();
            assert!(run(&pool, &root, 2 * DAY).await.unwrap().is_none());assert_eq!(count(&directory), 0);drop(lock);
            assert!(run(&pool, &root, 2 * DAY).await.unwrap().is_some());
            finish(pool, root).await;
        });
    }
    #[test]
    fn corrupted_published_backup_is_preserved_and_not_duplicated() {
        tauri::async_runtime::block_on(async {
            let (root, directory, pool) = fixture("corruption", "daily", 7).await;
            let pending = reserve(&root.join("local-auto-backup-pending.json"), directory.canonicalize().unwrap(), 0, 2 * DAY).unwrap();
            let result = materialize(&pool, &pending).await.unwrap();let path = Path::new(result["path"].as_str().unwrap());fs::write(path, b"corrupted QA snapshot").unwrap();
            assert!(run(&pool, &root, 2 * DAY + 1).await.is_err());assert!(run(&pool, &root, 2 * DAY + 2).await.is_err());
            assert_eq!(fs::read(path).unwrap(), b"corrupted QA snapshot");
            assert_eq!(fs::read_dir(&directory).unwrap().filter_map(Result::ok).filter(|e|e.path().extension().and_then(|s|s.to_str())==Some("sqlite")).count(),1);
            assert!(read_backup_config(&pool).await.unwrap()["lastAutomaticAt"].is_null());
            finish(pool, root).await;
        });
    }
}
