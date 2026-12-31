use sha2::{Digest, Sha256};
use sqlx::SqlitePool;
use std::io::{Read, Write};
use std::path::Path;
use std::path::PathBuf;

pub const SCHEMA_VERSION: u64 = 5;
const FORMAT: &str = "NotaCopy local backup";
const PORTABLE_ARCHIVE_MAGIC: &[u8] = b"NOTACOPY-BACKUP\0\x01";
const MAX_PORTABLE_MANIFEST_BYTES: u32 = 64 * 1024;

/// Writes a single-file portable backup containing the current SQLite snapshot
/// and its manifest. This is used by mobile document providers that return a
/// `content://` URI and cannot create a sibling manifest file.
pub fn write_portable_archive<W: Write>(
    database: &Path,
    destination: &mut W,
) -> Result<u64, String> {
    verify_manifest(database)?;
    let manifest = std::fs::read(manifest_path(database))
        .map_err(|error| format!("Manifest cadangan tidak dapat dibaca: {error}"))?;
    let manifest_length =
        u32::try_from(manifest.len()).map_err(|_| "Manifest cadangan terlalu besar.".to_owned())?;
    if manifest_length == 0 || manifest_length > MAX_PORTABLE_MANIFEST_BYTES {
        return Err("Ukuran manifest cadangan tidak valid.".into());
    }
    let database_length = std::fs::metadata(database)
        .map_err(|error| format!("Snapshot cadangan tidak dapat dibaca: {error}"))?
        .len();
    destination
        .write_all(PORTABLE_ARCHIVE_MAGIC)
        .and_then(|_| destination.write_all(&manifest_length.to_be_bytes()))
        .and_then(|_| destination.write_all(&database_length.to_be_bytes()))
        .and_then(|_| destination.write_all(&manifest))
        .map_err(|error| format!("File cadangan gagal ditulis: {error}"))?;
    let mut file = std::fs::File::open(database)
        .map_err(|error| format!("Snapshot cadangan tidak dapat dibaca: {error}"))?;
    let copied = std::io::copy(&mut file, destination)
        .map_err(|error| format!("Snapshot gagal disalin ke file cadangan: {error}"))?;
    if copied != database_length {
        return Err("Ukuran snapshot berubah saat file cadangan ditulis.".into());
    }
    Ok(PORTABLE_ARCHIVE_MAGIC.len() as u64 + 12 + manifest_length as u64 + copied)
}

/// Extracts a portable backup to a new staging directory and verifies the
/// manifest checksum before returning the SQLite file path.
pub fn extract_portable_archive<R: Read>(
    source: &mut R,
    staging_directory: &Path,
) -> Result<PathBuf, String> {
    let mut database_for_cleanup = None;
    let mut manifest_for_cleanup = None;
    let result = (|| {
        let mut magic = vec![0; PORTABLE_ARCHIVE_MAGIC.len()];
        source
            .read_exact(&mut magic)
            .map_err(|error| format!("File cadangan tidak lengkap: {error}"))?;
        if magic != PORTABLE_ARCHIVE_MAGIC {
            return Err("Format file cadangan tidak dikenali.".into());
        }
        let mut manifest_length = [0; 4];
        let mut database_length = [0; 8];
        source
            .read_exact(&mut manifest_length)
            .and_then(|_| source.read_exact(&mut database_length))
            .map_err(|error| format!("Header file cadangan tidak lengkap: {error}"))?;
        let manifest_length = u32::from_be_bytes(manifest_length);
        let database_length = u64::from_be_bytes(database_length);
        if manifest_length == 0
            || manifest_length > MAX_PORTABLE_MANIFEST_BYTES
            || database_length == 0
        {
            return Err("Ukuran data file cadangan tidak valid.".into());
        }
        let mut manifest_bytes = vec![0; manifest_length as usize];
        source
            .read_exact(&mut manifest_bytes)
            .map_err(|error| format!("Manifest file cadangan tidak lengkap: {error}"))?;
        let manifest: serde_json::Value = serde_json::from_slice(&manifest_bytes)
            .map_err(|error| format!("Format manifest cadangan tidak valid: {error}"))?;
        let database_name = manifest
            .get("databaseFile")
            .and_then(serde_json::Value::as_str)
            .filter(|name| {
                !name.is_empty()
                    && !name.contains(['/', '\\'])
                    && Path::new(name).file_name().and_then(|part| part.to_str()) == Some(*name)
                    && Path::new(name)
                        .extension()
                        .and_then(|extension| extension.to_str())
                        .is_some_and(|extension| extension.eq_ignore_ascii_case("sqlite"))
            })
            .ok_or_else(|| "Nama database pada manifest tidak valid.".to_owned())?;
        std::fs::create_dir_all(staging_directory)
            .map_err(|error| format!("Folder pemulihan sementara gagal dibuat: {error}"))?;
        let database = staging_directory.join(database_name);
        let manifest_path = manifest_path(&database);
        let mut output = std::fs::OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&database)
            .map_err(|error| format!("File pemulihan sementara gagal dibuat: {error}"))?;
        database_for_cleanup = Some(database.clone());
        let copied = std::io::copy(&mut source.take(database_length), &mut output)
            .map_err(|error| format!("Isi cadangan gagal diekstrak: {error}"))?;
        if copied != database_length {
            return Err("Isi database pada file cadangan tidak lengkap.".into());
        }
        output
            .sync_all()
            .map_err(|error| format!("Snapshot sementara gagal disimpan: {error}"))?;
        drop(output);
        let mut extra = [0; 1];
        if source
            .read(&mut extra)
            .map_err(|error| format!("File cadangan gagal diperiksa: {error}"))?
            != 0
        {
            return Err("File cadangan memiliki data tambahan yang tidak dikenal.".into());
        }
        let mut manifest_file = std::fs::OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&manifest_path)
            .map_err(|error| format!("Manifest sementara gagal dibuat: {error}"))?;
        manifest_for_cleanup = Some(manifest_path);
        manifest_file
            .write_all(&manifest_bytes)
            .and_then(|_| manifest_file.sync_all())
            .map_err(|error| format!("Manifest sementara gagal disimpan: {error}"))?;
        verify_manifest(&database)?;
        Ok(database)
    })();
    if result.is_err() {
        if let Some(path) = database_for_cleanup {
            let _ = std::fs::remove_file(path);
        }
        if let Some(path) = manifest_for_cleanup {
            let _ = std::fs::remove_file(path);
        }
    }
    result
}

/// Creates a consistent SQLite snapshot, including committed WAL data.
pub async fn create_snapshot(pool: &SqlitePool, destination: &Path) -> Result<(), String> {
    let _maintenance=maintenance(pool,false).await?;
    if destination.exists() {
        return Err("File cadangan sudah ada.".into());
    }
    let destination_text = destination
        .to_str()
        .ok_or_else(|| "Lokasi cadangan tidak valid.".to_owned())?;
    sqlx::query("VACUUM INTO ?")
        .bind(destination_text)
        .execute(pool)
        .await
        .map_err(|error| format!("Snapshot SQLite gagal dibuat: {error}"))?;

    let result = async {
        let snapshot = SqlitePool::connect_with(
            sqlx::sqlite::SqliteConnectOptions::new()
                .filename(destination)
                .read_only(true),
        )
        .await
        .map_err(|error| format!("Snapshot tidak dapat dibuka kembali: {error}"))?;
        let check: String = sqlx::query_scalar("PRAGMA integrity_check")
            .fetch_one(&snapshot)
            .await
            .map_err(|error| format!("Pemeriksaan snapshot gagal: {error}"))?;
        if check != "ok" {
            snapshot.close().await;
            return Err("Snapshot SQLite tidak lolos pemeriksaan integritas.".into());
        }
        snapshot.close().await;
        Ok(())
    }
    .await;
    if result.is_err() {
        let _ = std::fs::remove_file(destination);
    }
    result
}

fn sha256_file(path: &Path) -> Result<String, String> {
    let mut file = std::fs::File::open(path)
        .map_err(|error| format!("File cadangan tidak dapat dibaca: {error}"))?;
    let mut hasher = Sha256::new();
    let mut buffer = [0_u8; 64 * 1024];
    loop {
        let bytes = file
            .read(&mut buffer)
            .map_err(|error| format!("File cadangan gagal diperiksa: {error}"))?;
        if bytes == 0 {
            break;
        }
        hasher.update(&buffer[..bytes]);
    }
    Ok(hasher
        .finalize()
        .iter()
        .map(|byte| format!("{byte:02x}"))
        .collect())
}

pub fn manifest_path(destination: &Path) -> std::path::PathBuf {
    destination.with_extension("notacopy.json")
}

pub fn write_manifest_for(destination: &Path, backup_type: &str) -> Result<(), String> {
    if !["manual", "automatic", "safety"].contains(&backup_type) {
        return Err("Jenis cadangan tidak valid.".into());
    }
    let manifest_path = manifest_path(destination);
    if manifest_path.exists() {
        return Err("Manifest cadangan sudah ada.".into());
    }
    let created_at_unix = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map_err(|_| "Waktu sistem tidak valid.".to_owned())?
        .as_secs();
    let manifest = serde_json::json!({
        "format": FORMAT,
        "formatVersion": 1,
        "applicationVersion": env!("CARGO_PKG_VERSION"),
        "schemaVersion": SCHEMA_VERSION,
        "createdAtUnix": created_at_unix,
        "backupType": backup_type,
        "databaseFile": destination.file_name().and_then(|name| name.to_str()).unwrap_or("backup.sqlite"),
        "sha256": sha256_file(destination)?
    });
    let temporary = manifest_path.with_extension("tmp");
    let encoded = serde_json::to_vec_pretty(&manifest)
        .map_err(|error| format!("Manifest tidak dapat dibuat: {error}"))?;
    use std::io::Write;
    let write_result = (|| -> Result<(), String> {
        let mut file = std::fs::OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&temporary)
            .map_err(|error| format!("Manifest sementara gagal dibuat: {error}"))?;
        file.write_all(&encoded)
            .and_then(|_| file.sync_all())
            .map_err(|error| format!("Manifest gagal ditulis: {error}"))?;
        if manifest_path.exists() {
            return Err("Manifest cadangan sudah ada.".into());
        }
        std::fs::rename(&temporary, &manifest_path)
            .map_err(|error| format!("Manifest cadangan gagal diselesaikan: {error}"))
    })();
    if write_result.is_err() {
        let _ = std::fs::remove_file(temporary);
    }
    write_result
}

pub fn verify_manifest(destination: &Path) -> Result<(), String> {
    let manifest: serde_json::Value = serde_json::from_slice(
        &std::fs::read(manifest_path(destination))
            .map_err(|error| format!("Manifest tidak dapat dibaca: {error}"))?,
    )
    .map_err(|error| format!("Format manifest tidak valid: {error}"))?;
    if manifest.get("format").and_then(serde_json::Value::as_str) != Some(FORMAT)
        || manifest
            .get("formatVersion")
            .and_then(serde_json::Value::as_u64)
            != Some(1)
        || manifest
            .get("schemaVersion")
            .and_then(serde_json::Value::as_u64)
            .is_none_or(|version| !(3..=SCHEMA_VERSION).contains(&version))
        || !manifest
            .get("backupType")
            .and_then(serde_json::Value::as_str)
            .is_some_and(|kind| ["manual", "automatic", "safety"].contains(&kind))
        || manifest
            .get("applicationVersion")
            .and_then(serde_json::Value::as_str)
            .is_none_or(str::is_empty)
        || manifest
            .get("createdAtUnix")
            .and_then(serde_json::Value::as_u64)
            .is_none()
        || manifest
            .get("databaseFile")
            .and_then(serde_json::Value::as_str)
            != destination.file_name().and_then(|name| name.to_str())
    {
        return Err("Versi atau format cadangan tidak didukung.".into());
    }
    let expected = manifest
        .get("sha256")
        .and_then(serde_json::Value::as_str)
        .ok_or_else(|| "Checksum manifest tidak tersedia.".to_owned())?;
    if sha256_file(destination)? != expected {
        return Err("Checksum cadangan tidak cocok; file mungkin berubah atau rusak.".into());
    }
    Ok(())
}

/// Managed Android history entries do not originate from a document-picker grant.
/// Trust only a direct, regular snapshot and manifest in the app-owned directory.
#[cfg(any(target_os = "android", test))]
pub fn verify_managed_snapshot(source: &Path, directory: &Path) -> Result<bool, String> {
    let directory_meta = std::fs::symlink_metadata(directory)
        .map_err(|_| "Folder cadangan internal tidak dapat diperiksa.".to_owned())?;
    if directory_meta.file_type().is_symlink() || !directory_meta.is_dir() {
        return Ok(false);
    }
    let Ok(source_meta) = std::fs::symlink_metadata(source) else { return Ok(false) };
    if source_meta.file_type().is_symlink() || !source_meta.is_file() {
        return Ok(false);
    }
    let directory = directory.canonicalize().map_err(|_| "Folder cadangan internal tidak valid.".to_owned())?;
    let source = source.canonicalize().map_err(|_| "Lokasi cadangan internal tidak valid.".to_owned())?;
    if source.parent() != Some(directory.as_path())
        || source.extension().and_then(|s| s.to_str()).is_none_or(|s| !s.eq_ignore_ascii_case("sqlite"))
    {
        return Ok(false);
    }
    let manifest = manifest_path(&source);
    let metadata = std::fs::symlink_metadata(&manifest)
        .map_err(|_| "Manifest cadangan internal tidak ditemukan.".to_owned())?;
    if metadata.file_type().is_symlink() || !metadata.is_file()
        || manifest.canonicalize().ok().and_then(|p| p.parent().map(Path::to_path_buf)).as_deref() != Some(directory.as_path())
    {
        return Err("Lokasi manifest cadangan internal tidak valid.".into());
    }
    verify_manifest(&source)?;
    Ok(true)
}

pub fn manifest_backup_type(destination: &Path) -> Option<String> {
    verify_manifest(destination).ok()?;
    let manifest: serde_json::Value =
        serde_json::from_slice(&std::fs::read(manifest_path(destination)).ok()?).ok()?;
    manifest
        .get("backupType")
        .and_then(serde_json::Value::as_str)
        .map(str::to_owned)
}

pub async fn verify_database(destination: &Path) -> Result<(), String> {
    verify_manifest(destination)?;
    let pool = SqlitePool::connect_with(
        sqlx::sqlite::SqliteConnectOptions::new()
            .filename(destination)
            .read_only(true),
    )
    .await
    .map_err(|error| format!("File cadangan tidak dapat dibuka: {error}"))?;
    let check: String = sqlx::query_scalar("PRAGMA integrity_check")
        .fetch_one(&pool)
        .await
        .map_err(|error| format!("Pemeriksaan integritas gagal: {error}"))?;
    if check != "ok" {
        pool.close().await;
        return Err("File cadangan tidak lolos pemeriksaan integritas.".into());
    }
    let violations: Vec<(String, i64, String, i64)> = sqlx::query_as("PRAGMA foreign_key_check")
        .fetch_all(&pool)
        .await
        .map_err(|error| format!("Pemeriksaan relasi gagal: {error}"))?;
    pool.close().await;
    if !violations.is_empty() {
        return Err("File cadangan memiliki relasi data yang tidak lengkap.".into());
    }
    Ok(())
}

/// Adds missing backup records, preserving current aggregates atomically. Migration
/// bookkeeping remains owned by the installed application version.
pub async fn restore_snapshot(pool: &SqlitePool, source: &Path) -> Result<(), String> {
    let _maintenance=maintenance(pool,true).await?;
    verify_database(source).await?;
    let manifest: serde_json::Value =
        serde_json::from_slice(&std::fs::read(manifest_path(source)).map_err(|e| e.to_string())?)
            .map_err(|e| e.to_string())?;
    if manifest["schemaVersion"]
        .as_u64()
        .is_some_and(|version| version < SCHEMA_VERSION)
    {
        let nonce = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map_err(|e| e.to_string())?
            .as_nanos();
        let directory =
            std::env::temp_dir().join(format!("notacopy-migration-{}-{nonce}", std::process::id()));
        std::fs::create_dir(&directory).map_err(|e| e.to_string())?;
        let copy = directory.join("migration.sqlite");
        let result = async {
            std::fs::copy(source, &copy).map_err(|e| e.to_string())?;
            let staging =
                SqlitePool::connect_with(sqlx::sqlite::SqliteConnectOptions::new().filename(&copy))
                    .await
                    .map_err(|e| e.to_string())?;
            let migrated = async {
                if manifest["schemaVersion"].as_u64() == Some(3) {
                    sqlx::raw_sql(include_str!("../migrations/004_transaction_trash.sql"))
                        .execute(&staging)
                        .await
                        .map_err(|error| error.to_string())?;
                }
                sqlx::raw_sql(include_str!("../migrations/005_explicit_price_ranges.sql"))
                    .execute(&staging)
                    .await
                    .map_err(|error| error.to_string())?;
                Ok::<(), String>(())
            }
            .await;
            staging.close().await;
            migrated?;
            write_manifest_for(&copy, "manual")?;
            restore_prepared(pool, &copy).await
        }
        .await;
        let _ = std::fs::remove_dir_all(&directory);
        return result;
    }
    restore_prepared(pool, source).await
}

// Catalog JSON is the UI source of truth; merge its records as well as SQL rows.
async fn merge_catalog(connection: &mut sqlx::SqliteConnection) -> Result<(), String> {
    let current: Option<String> =
        sqlx::query_scalar("SELECT value_json FROM main.app_settings WHERE key='catalog'")
            .fetch_optional(&mut *connection)
            .await
            .map_err(|e| e.to_string())?;
    let backup: Option<String> =
        sqlx::query_scalar("SELECT value_json FROM restore_db.app_settings WHERE key='catalog'")
            .fetch_optional(&mut *connection)
            .await
            .map_err(|e| e.to_string())?;
    if let (Some(current), Some(backup)) = (current, backup) {
        if current == backup {
            return Ok(());
        }
        let mut current: serde_json::Value =
            serde_json::from_str(&current).map_err(|_| "Katalog saat ini tidak valid.")?;
        let backup: serde_json::Value =
            serde_json::from_str(&backup).map_err(|_| "Katalog cadangan tidak valid.")?;
        for key in ["services", "paperSizes"] {
            let old = current
                .get_mut(key)
                .and_then(serde_json::Value::as_array_mut)
                .ok_or("Daftar katalog saat ini tidak valid.")?;
            let incoming = backup
                .get(key)
                .and_then(serde_json::Value::as_array)
                .ok_or("Daftar katalog cadangan tidak valid.")?;
            let has_default = key == "paperSizes" && old.iter().any(|v| v["default"] == true);
            for record in incoming {
                let id = record["id"]
                    .as_str()
                    .ok_or("ID katalog cadangan tidak valid.")?;
                if !old.iter().any(|v| v["id"].as_str() == Some(id)) {
                    let mut record = record.clone();
                    if has_default {
                        record["default"] = serde_json::json!(false);
                    }
                    old.push(record);
                }
            }
        }
        sqlx::query("UPDATE main.app_settings SET value_json=? WHERE key='catalog'")
            .bind(current.to_string())
            .execute(&mut *connection)
            .await
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

async fn restore_prepared(pool: &SqlitePool, source: &Path) -> Result<(), String> {
    verify_database(source).await?;
    let source_text = source
        .to_str()
        .ok_or_else(|| "Lokasi cadangan tidak valid.".to_owned())?;
    let mut connection = pool.acquire().await.map_err(|error| error.to_string())?;
    sqlx::query("PRAGMA foreign_keys = OFF")
        .execute(&mut *connection)
        .await
        .map_err(|error| error.to_string())?;
    let attach_result = sqlx::query("ATTACH DATABASE ? AS restore_db")
        .bind(source_text)
        .execute(&mut *connection)
        .await;
    if let Err(error) = attach_result {
        let _ = sqlx::query("PRAGMA foreign_keys = ON")
            .execute(&mut *connection)
            .await;
        return Err(format!("Cadangan tidak dapat dipasang: {error}"));
    }

    let tables = [
        "paper_sizes",
        "services",
        "service_prices",
        "price_tiers",
        "customers",
        "business_profile",
        "receipt_settings",
        "transactions",
        "transaction_items",
        "payments",
        "transaction_history",
        "app_settings",
        "issued_invoice_numbers",
    ];
    let operation = async {
        for table in tables {
            let main_columns: Vec<String> =
                sqlx::query_scalar("SELECT name FROM pragma_table_info(?, 'main') ORDER BY cid")
                    .bind(table)
                    .fetch_all(&mut *connection)
                    .await
                    .map_err(|error| error.to_string())?;
            let backup_columns: Vec<String> = sqlx::query_scalar(
                "SELECT name FROM pragma_table_info(?, 'restore_db') ORDER BY cid",
            )
            .bind(table)
            .fetch_all(&mut *connection)
            .await
            .map_err(|error| error.to_string())?;
            if main_columns.is_empty() || main_columns != backup_columns {
                return Err(format!(
                    "Struktur tabel {table} tidak cocok dengan aplikasi."
                ));
            }
        }

        sqlx::query("BEGIN IMMEDIATE")
            .execute(&mut *connection)
            .await
            .map_err(|error| error.to_string())?;
        let replace_result = async {
            let conflicts: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM main.issued_invoice_numbers a JOIN restore_db.issued_invoice_numbers b ON a.invoice_number = b.invoice_number OR a.transaction_id = b.transaction_id WHERE a.invoice_number != b.invoice_number OR a.transaction_id != b.transaction_id").fetch_one(&mut *connection).await.map_err(|e|e.to_string())?;
            if conflicts > 0 { return Err("Reservasi nomor nota bertentangan dengan cadangan. Data tidak dipulihkan.".into()); }
            let sequences: Vec<String> = sqlx::query_scalar("SELECT value_json FROM main.app_settings WHERE key='invoice_sequence' UNION ALL SELECT value_json FROM restore_db.app_settings WHERE key='invoice_sequence'").fetch_all(&mut *connection).await.map_err(|e|e.to_string())?;
            let high_water = sequences.iter().filter_map(|s| serde_json::from_str::<i64>(s).ok()).max().unwrap_or(1).max(1);
            sqlx::raw_sql(include_str!("restore_merge.sql"))
                .execute(&mut *connection).await.map_err(|error| format!("Data cadangan tidak dapat digabungkan tanpa konflik: {error}"))?;
            merge_catalog(&mut connection).await?;
            sqlx::query("INSERT INTO main.app_settings(key,value_json,updated_at) VALUES ('invoice_sequence',?,datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json").bind(high_water.to_string()).execute(&mut *connection).await.map_err(|e|e.to_string())?;
            sqlx::query("UPDATE main.issued_invoice_numbers SET purged_at=NULL WHERE transaction_id IN (SELECT id FROM main.transactions)").execute(&mut *connection).await.map_err(|e|e.to_string())?;
            sqlx::query("INSERT INTO main.issued_invoice_numbers(invoice_number,transaction_id,issued_at) SELECT invoice_number,id,created_at FROM main.transactions WHERE is_draft=0 ON CONFLICT(invoice_number) DO NOTHING").execute(&mut *connection).await.map_err(|e|e.to_string())?;
            let conflicts: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM main.transactions t JOIN main.issued_invoice_numbers r ON r.invoice_number=t.invoice_number WHERE t.is_draft=0 AND r.transaction_id!=t.id").fetch_one(&mut *connection).await.map_err(|e|e.to_string())?;
            if conflicts > 0 { return Err("Nomor transaksi cadangan sudah digunakan oleh transaksi lain.".into()); }
            let inconsistent: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM main.transactions t LEFT JOIN main.app_settings s ON s.key='transaction:'||t.id WHERE (t.deleted_at IS NOT NULL OR CASE WHEN json_valid(s.value_json) THEN json_extract(s.value_json,'$.deletedAt') IS NOT NULL ELSE 0 END) AND (NOT coalesce(json_valid(s.value_json),0) OR CASE WHEN json_valid(s.value_json) THEN json_extract(s.value_json,'$.deletedAt') IS NOT t.deleted_at ELSE 1 END)").fetch_one(&mut *connection).await.map_err(|e|e.to_string())?;
            if inconsistent > 0 { return Err("Metadata Tempat Sampah dalam cadangan tidak konsisten.".into()); }
            let violations: Vec<(String, i64, String, i64)> =
                sqlx::query_as("PRAGMA main.foreign_key_check")
                    .fetch_all(&mut *connection)
                    .await
                    .map_err(|error| error.to_string())?;
            if !violations.is_empty() {
                return Err("Cadangan memiliki hubungan data yang tidak lengkap.".into());
            }
            let check: String = sqlx::query_scalar("PRAGMA main.integrity_check")
                .fetch_one(&mut *connection)
                .await
                .map_err(|error| error.to_string())?;
            if check != "ok" {
                return Err("Database gagal pemeriksaan integritas setelah pemulihan.".into());
            }
            Ok(())
        }
        .await;
        if let Err(error) = replace_result {
            let _ = sqlx::query("ROLLBACK").execute(&mut *connection).await;
            return Err(error);
        }
        if let Err(error) = sqlx::query("COMMIT").execute(&mut *connection).await {
            let _ = sqlx::query("ROLLBACK").execute(&mut *connection).await;
            return Err(format!("Pemulihan gagal diselesaikan: {error}"));
        }
        Ok(())
    }
    .await;
    let _ = sqlx::query("DETACH DATABASE restore_db")
        .execute(&mut *connection)
        .await;
    let _ = sqlx::query("PRAGMA foreign_keys = ON")
        .execute(&mut *connection)
        .await;
    operation
}

#[cfg(test)]
mod tests {
    use super::*;

    fn fixture(name: &str) -> (std::path::PathBuf, std::path::PathBuf) {
        let directory =
            std::env::temp_dir().join(format!("notacopy-manifest-{}-{name}", std::process::id()));
        let _ = std::fs::remove_dir_all(&directory);
        std::fs::create_dir_all(&directory).unwrap();
        (directory.clone(), directory.join("snapshot.sqlite"))
    }

    #[test]
    fn managed_snapshot_accepts_direct_file_with_valid_manifest() {
        let (directory, source) = fixture("managed-valid");
        std::fs::write(&source, b"owned snapshot").unwrap();
        write_manifest_for(&source, "manual").unwrap();
        assert!(verify_managed_snapshot(&source, &directory).unwrap());
        assert_eq!(std::fs::read(&source).unwrap(), b"owned snapshot");
        std::fs::remove_dir_all(directory).unwrap();
    }

    #[test]
    fn managed_snapshot_rejects_outside_and_nested_paths() {
        let (root, outside) = fixture("managed-boundary");
        let directory = root.join("backups");
        let nested = directory.join("nested");
        std::fs::create_dir_all(&nested).unwrap();
        for source in [&outside, &nested.join("snapshot.sqlite")] {
            std::fs::write(source, b"outside direct managed directory").unwrap();
            write_manifest_for(source, "manual").unwrap();
            assert!(!verify_managed_snapshot(source, &directory).unwrap());
        }
        std::fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn managed_snapshot_requires_manifest() {
        let (directory, source) = fixture("managed-no-manifest");
        std::fs::write(&source, b"snapshot without metadata").unwrap();
        assert!(verify_managed_snapshot(&source, &directory).unwrap_err().contains("Manifest"));
        std::fs::remove_dir_all(directory).unwrap();
    }

    #[test]
    fn managed_snapshot_rejects_modified_checksum() {
        let (directory, source) = fixture("managed-corrupt");
        std::fs::write(&source, b"original snapshot").unwrap();
        write_manifest_for(&source, "automatic").unwrap();
        std::fs::write(&source, b"tampered snapshot").unwrap();
        assert!(verify_managed_snapshot(&source, &directory).unwrap_err().contains("Checksum"));
        std::fs::remove_dir_all(directory).unwrap();
    }

    #[test]
    fn manifest_detects_file_changes_and_incompatible_schema() {
        let (directory, database) = fixture("integrity");
        std::fs::write(&database, b"snapshot bytes").unwrap();
        write_manifest_for(&database, "manual").unwrap();
        verify_manifest(&database).unwrap();

        std::fs::write(&database, b"modified bytes").unwrap();
        assert!(verify_manifest(&database).unwrap_err().contains("Checksum"));

        let manifest_path = manifest_path(&database);
        let mut manifest: serde_json::Value =
            serde_json::from_slice(&std::fs::read(&manifest_path).unwrap()).unwrap();
        manifest["schemaVersion"] = serde_json::json!(SCHEMA_VERSION + 1);
        std::fs::write(&manifest_path, serde_json::to_vec(&manifest).unwrap()).unwrap();
        assert!(verify_manifest(&database)
            .unwrap_err()
            .contains("tidak didukung"));
        let _ = std::fs::remove_dir_all(directory);
    }

    #[test]
    fn portable_archive_round_trips_and_rejects_corruption() {
        let (directory, database) = fixture("portable");
        std::fs::write(&database, b"sqlite snapshot test bytes").unwrap();
        write_manifest_for(&database, "manual").unwrap();
        let mut archive = Vec::new();
        let written = write_portable_archive(&database, &mut archive).unwrap();
        assert_eq!(written as usize, archive.len());

        let extracted_directory = directory.join("extracted");
        let extracted = extract_portable_archive(
            &mut std::io::Cursor::new(archive.clone()),
            &extracted_directory,
        )
        .unwrap();
        assert_eq!(
            std::fs::read(&extracted).unwrap(),
            b"sqlite snapshot test bytes"
        );
        verify_manifest(&extracted).unwrap();

        let collision_directory = directory.join("collision");
        std::fs::create_dir_all(&collision_directory).unwrap();
        let collision_file = collision_directory.join("snapshot.sqlite");
        std::fs::write(&collision_file, b"keep existing file").unwrap();
        assert!(extract_portable_archive(
            &mut std::io::Cursor::new(archive.clone()),
            &collision_directory
        )
        .is_err());
        assert_eq!(
            std::fs::read(&collision_file).unwrap(),
            b"keep existing file"
        );

        let mut corrupted = archive;
        *corrupted.last_mut().unwrap() ^= 0x01;
        let corrupt_directory = directory.join("corrupted");
        std::fs::create_dir_all(&corrupt_directory).unwrap();
        let unrelated_file = corrupt_directory.join("untouched.txt");
        std::fs::write(&unrelated_file, b"preserve unrelated file").unwrap();
        assert!(
            extract_portable_archive(&mut std::io::Cursor::new(corrupted), &corrupt_directory)
                .unwrap_err()
                .contains("Checksum")
        );
        assert!(!corrupt_directory.join("snapshot.sqlite").exists());
        assert_eq!(
            std::fs::read(unrelated_file).unwrap(),
            b"preserve unrelated file"
        );

        let _ = std::fs::remove_dir_all(directory);
    }
}

/// File lock shared by snapshot/restore across UI and background processes. SQLite owns transaction consistency.
async fn maintenance(pool:&SqlitePool,exclusive:bool)->Result<Option<std::fs::File>,String>{
 let rows=sqlx::query_as::<_,(i64,String,String)>("PRAGMA database_list").fetch_all(pool).await.map_err(|_|"Lokasi database belum dapat diperiksa.")?;
 let Some((_,_,path))=rows.iter().find(|(_,name,p)|name=="main"&&!p.is_empty()) else{return Ok(None)};
 let path=std::path::Path::new(path).with_extension("maintenance.lock");
 let file=std::fs::OpenOptions::new().create(true).truncate(false).read(true).write(true).open(path).map_err(|_|"Kunci pemeliharaan database tidak tersedia.")?;
 if exclusive{file.try_lock()}else{file.try_lock_shared()}.map_err(|_|"Database sedang dicadangkan atau dipulihkan. Coba lagi setelah selesai.".to_string())?;
 Ok(Some(file))
}

#[cfg(test)]mod maintenance_tests{use super::*;#[test]fn restore_and_snapshot_respect_cross_connection_maintenance_lock(){tauri::async_runtime::block_on(async{
 let d=crate::tests::test_directory("maintenance-lock");let pool=crate::tests::test_pool(&d.join("live.sqlite")).await;let shared=maintenance(&pool,false).await.unwrap();assert!(maintenance(&pool,true).await.is_err());drop(shared);let exclusive=maintenance(&pool,true).await.unwrap();assert!(create_snapshot(&pool,&d.join("blocked.sqlite")).await.is_err());assert!(!d.join("blocked.sqlite").exists());drop(exclusive);assert!(maintenance(&pool,false).await.is_ok());pool.close().await;let _=std::fs::remove_dir_all(d);
 })}}

#[cfg(test)]mod maintenance_process_test{
 use super::*;
 #[test]fn maintenance_lock_is_respected_by_a_second_process(){
  if let Some(root)=std::env::var_os("NOTACOPY_MAINTENANCE_CHILD"){
   tauri::async_runtime::block_on(async{let pool=crate::tests::test_pool(&std::path::PathBuf::from(root).join("live.sqlite")).await;assert!(maintenance(&pool,true).await.is_err());pool.close().await;});return
  }
  tauri::async_runtime::block_on(async{
   let root=crate::tests::test_directory("maintenance-process");let pool=crate::tests::test_pool(&root.join("live.sqlite")).await;let guard=maintenance(&pool,false).await.unwrap();
   let result=std::process::Command::new(std::env::current_exe().unwrap()).args(["--exact","backup::maintenance_process_test::maintenance_lock_is_respected_by_a_second_process"]).env("NOTACOPY_MAINTENANCE_CHILD",&root).output().unwrap();assert!(result.status.success(),"second-process maintenance lock failed");drop(guard);assert!(maintenance(&pool,true).await.is_ok());pool.close().await;let _=std::fs::remove_dir_all(root);
  });
 }
}
