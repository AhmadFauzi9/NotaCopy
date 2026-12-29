//! Satu jalur snapshot/archive/verify/restore. Adapter scheduler kelak memanggil
//! API ini, tidak menyalin logika SQLite atau membuat scheduler sekarang.
use crate::backup;
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use sqlx::SqlitePool;
use std::fs::{self, File};
use std::io::Read;
use std::path::{Path, PathBuf};

pub const MAX_ARCHIVE: u64 = 128 * 1024 * 1024;
pub struct BackupEngine {
    pub pool: SqlitePool,
    pub directory: PathBuf,
}
impl BackupEngine {
    pub fn new(pool: SqlitePool, directory: PathBuf) -> Result<Self, String> {
        fs::create_dir_all(&directory).map_err(|_| "Folder backup QA tidak dapat dibuat.")?;
        Ok(Self { pool, directory })
    }
    pub async fn create(&self, id: &str) -> Result<Value, String> {
        self.create_kind(id, "manual").await
    }
    async fn create_kind(&self, id: &str, kind: &str) -> Result<Value, String> {
        let staging = self.directory.join(format!("snapshot-{id}"));
        fs::create_dir(&staging).map_err(|_| "Area snapshot sedang digunakan.")?;
        let snapshot = staging.join("data.sqlite");
        let archive = self.directory.join(crate::backup_filename::name("NotaCopy-QA", "notacopy", id));
        let marker = self.directory.join(format!(".operation-{id}"));
        let mut created = false;
        let mut claimed = false;
        let result = async {
            let mut receipt=File::options().write(true).create_new(true).open(&marker).map_err(|_| "Permintaan backup ini sudah diproses.")?;
            claimed=true;
            std::io::Write::write_all(&mut receipt,archive.file_name().unwrap_or_default().as_encoded_bytes()).map_err(|_| "Penanda backup tidak dapat disimpan.")?;
            // Keep operation IDs idempotent even when a retry gets a different timestamp.
            let suffix = format!("-{id}.notacopy");
            for entry in fs::read_dir(&self.directory).map_err(|_| "Folder cadangan tidak dapat dibaca.")? {
                let entry = entry.map_err(|_| "Daftar cadangan tidak dapat dibaca.")?;
                let name = entry.file_name().to_string_lossy().into_owned();
                let timestamp = name.strip_prefix("NotaCopy-QA-").and_then(|name| name.strip_suffix(&suffix));
                if name == format!("NotaCopy-QA-{id}.notacopy") || timestamp.is_some_and(|stamp| chrono::DateTime::parse_from_str(stamp, "%Y-%m-%d_%H-%M-%S%z").is_ok()) {
                    return Err("File cadangan sudah ada atau tidak dapat dibuat.".into());
                }
            }
            backup::create_snapshot(&self.pool, &snapshot).await?;
            let snapshot_pool=SqlitePool::connect_with(sqlx::sqlite::SqliteConnectOptions::new().filename(&snapshot).read_only(true)).await.map_err(|_|"Snapshot tidak dapat dibaca.")?;
            let fingerprint=crate::business_fingerprint::fingerprint(&snapshot_pool).await;
            snapshot_pool.close().await;
            let fingerprint=fingerprint?;
            backup::write_manifest_for(&snapshot, kind)?;
            let mut file = File::options().write(true).create_new(true).open(&archive)
                .map_err(|_| "File cadangan sudah ada atau tidak dapat dibuat.")?;
            created=true;
            let bytes = backup::write_portable_archive(&snapshot, &mut file)?;
            file.sync_all().map_err(|_| "Cadangan belum selesai ditulis.")?;
            if bytes > MAX_ARCHIVE { return Err("Batas backup QA adalah 128 MB.".into()); }
            let info = self.inspect(&archive, &format!("check-{id}")).await?;
            Ok(json!({"path":archive,"bytes":bytes,"sha256":hash_file(&archive)?,"businessFingerprint":fingerprint,"schemaVersion":info["schemaVersion"],"createdAtUnix":crate::unix_now()}))
        }.await;
        let _ = fs::remove_dir_all(staging);
        if result.is_err() && created {
            let _ = fs::remove_file(&archive);
        }
        if result.is_err() && claimed { let _=fs::remove_file(marker); }
        result
    }
    pub async fn inspect(&self, path: &Path, id: &str) -> Result<Value, String> {
        let length = fs::metadata(path)
            .map_err(|_| "File cadangan tidak ditemukan.")?
            .len();
        if length == 0 || length > MAX_ARCHIVE {
            return Err("Ukuran cadangan tidak didukung (maksimal 128 MB).".into());
        }
        let staging = self.directory.join(id);
        if staging.exists() {
            return Err("Pemeriksaan cadangan masih berjalan.".into());
        }
        fs::create_dir(&staging).map_err(|_| "Area pemeriksaan tidak dapat dibuat.")?;
        let result = async {
            let mut file = File::open(path).map_err(|_| "File cadangan tidak dapat dibaca.")?;
            let source = backup::extract_portable_archive(&mut file, &staging)?;
            backup::verify_database(&source).await?;
            Ok(json!({"bytes":length,"sha256":hash_file(path)?,"schemaVersion":backup::SCHEMA_VERSION}))
        }.await;
        let _ = fs::remove_dir_all(staging);
        result
    }
    pub async fn restore(&self, path: &Path, id: &str) -> Result<Value, String> {
        self.inspect(path, &format!("validate-{id}")).await?;
        // Pengaman berada di luar DB sumber/tujuan; format dan engine sama.
        let safety = self.create_kind(&format!("safety-{id}"), "safety").await?;
        let staging = self.directory.join(format!("restore-{id}"));
        fs::create_dir(&staging).map_err(|_| "Area pemulihan tidak dapat dibuat.")?;
        let result = async {
            let mut file = File::open(path).map_err(|_| "Cadangan tidak dapat dibaca.")?;
            let source = backup::extract_portable_archive(&mut file, &staging)?;
            backup::restore_snapshot(&self.pool, &source)
                .await
                .map_err(|_| {
                    format!(
                        "Pemulihan gagal; perubahan dibatalkan. Cadangan pengaman: {}",
                        safety["path"].as_str().unwrap_or("folder QA")
                    )
                })?;
            Ok(json!({"restored":true,"safetyBackup":safety["path"]}))
        }
        .await;
        let _ = fs::remove_dir_all(staging);
        result
    }
}
pub fn hash_file(path: &Path) -> Result<String, String> {
    let mut input = File::open(path).map_err(|_| "Cadangan tidak dapat dibaca.")?;
    let mut digest = Sha256::new();
    let mut bytes = [0u8; 65536];
    loop {
        let count = input
            .read(&mut bytes)
            .map_err(|_| "Cadangan gagal dibaca.")?;
        if count == 0 {
            break;
        }
        digest.update(&bytes[..count]);
    }
    Ok(digest
        .finalize()
        .iter()
        .map(|byte| format!("{byte:02x}"))
        .collect())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn portable_engine_restores_and_keeps_safety_snapshot() {
        tauri::async_runtime::block_on(async {
            let directory = crate::tests::test_directory("drive-engine");
            let pool = SqlitePool::connect_with(
                sqlx::sqlite::SqliteConnectOptions::new()
                    .filename(directory.join("qa.sqlite"))
                    .create_if_missing(true),
            )
            .await
            .unwrap();
            crate::tests::migrate(&pool).await;
            sqlx::query("INSERT INTO app_settings(key,value_json,updated_at) VALUES ('qa-marker','before','2026-12-28')")
                .execute(&pool)
                .await
                .unwrap();
            let engine = BackupEngine::new(pool.clone(), directory.join("archives")).unwrap();
            let archive = engine.create("first").await.unwrap();
            let path = PathBuf::from(archive["path"].as_str().unwrap());
            assert!(archive["bytes"].as_u64().unwrap() > 100);
            assert_eq!(
                hash_file(&path).unwrap(),
                archive["sha256"].as_str().unwrap()
            );
            assert!(engine.create("first").await.is_err());
            // A failed second create must not remove the original existing archive.
            assert!(path.exists());
            // A backup from the older filename convention still restores and reserves its ID.
            let legacy = engine.directory.join("NotaCopy-QA-first.notacopy");
            fs::rename(&path, &legacy).unwrap();
            assert!(engine.create("first").await.is_err());
            assert!(legacy.exists());
            let path = legacy;
            sqlx::query("UPDATE app_settings SET value_json='after' WHERE key='qa-marker'")
                .execute(&pool)
                .await
                .unwrap();
            let restored = engine.restore(&path, "roundtrip").await.unwrap();
            let value: String =
                sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key='qa-marker'")
                    .fetch_one(&pool)
                    .await
                    .unwrap();
            assert_eq!(value, "after");
            let safety = PathBuf::from(restored["safetyBackup"].as_str().unwrap());
            assert!(safety.exists());
            let staging = directory.join("safety-check");
            let source =
                backup::extract_portable_archive(&mut File::open(&safety).unwrap(), &staging)
                    .unwrap();
            assert_eq!(
                backup::manifest_backup_type(&source).as_deref(),
                Some("safety")
            );
            let saved = SqlitePool::connect_with(
                sqlx::sqlite::SqliteConnectOptions::new()
                    .filename(source)
                    .read_only(true),
            )
            .await
            .unwrap();
            let value: String =
                sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key='qa-marker'")
                    .fetch_one(&saved)
                    .await
                    .unwrap();
            assert_eq!(value, "after");
            saved.close().await;
            let mut corrupt = fs::read(&path).unwrap();
            *corrupt.last_mut().unwrap() ^= 1;
            let corrupted = directory.join("corrupt.notacopy");
            fs::write(&corrupted, corrupt).unwrap();
            assert!(engine.restore(&corrupted, "corrupt").await.is_err());
            let value: String =
                sqlx::query_scalar("SELECT value_json FROM app_settings WHERE key='qa-marker'")
                    .fetch_one(&pool)
                    .await
                    .unwrap();
            assert_eq!(value, "after");
            pool.close().await;
            let _ = fs::remove_dir_all(directory);
        });
    }
}
