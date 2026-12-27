#![cfg_attr(not(target_os = "android"), allow(dead_code))]

use std::io::{Read, Write};
use tauri::AppHandle;
use tauri_plugin_fs::{FilePath, FsExt, OpenOptions};

fn content_uri(path: &str) -> Result<FilePath, String> {
    if !path.starts_with("content://") {
        return Err("Pilih file melalui dialog Android.".into());
    }
    Ok(path
        .parse::<FilePath>()
        .expect("parsing FilePath is infallible"))
}

pub fn read_limited(app: &AppHandle, path: &str, maximum_bytes: usize) -> Result<Vec<u8>, String> {
    let mut options = OpenOptions::new();
    options.read(true);
    let file_path = content_uri(path)?;
    let file = app
        .fs()
        .open(file_path, options)
        .map_err(|error| format!("File tidak dapat dibaca: {error}"))?;
    let mut bytes = Vec::with_capacity(maximum_bytes.min(64 * 1024));
    file.take(maximum_bytes as u64 + 1)
        .read_to_end(&mut bytes)
        .map_err(|error| format!("File gagal dibaca: {error}"))?;
    if bytes.len() > maximum_bytes {
        return Err("Ukuran file melebihi batas yang diizinkan.".into());
    }
    Ok(bytes)
}

pub fn write_all(app: &AppHandle, path: &str, bytes: &[u8]) -> Result<(), String> {
    let mut options = OpenOptions::new();
    options.read(false).write(true).truncate(true);
    let file_path = content_uri(path)?;
    let mut file = app
        .fs()
        .open(file_path, options)
        .map_err(|error| format!("File tidak dapat ditulis: {error}"))?;
    file.write_all(bytes)
        .and_then(|_| file.flush())
        .map_err(|error| format!("File gagal disimpan: {error}"))
}

pub fn export_backup(
    app: &AppHandle,
    path: &str,
    database: &std::path::Path,
) -> Result<u64, String> {
    let mut options = OpenOptions::new();
    options.read(false).write(true).truncate(true);
    let file_path = content_uri(path)?;
    let mut file = app
        .fs()
        .open(file_path, options)
        .map_err(|error| format!("File cadangan tidak dapat ditulis: {error}"))?;
    crate::backup::write_portable_archive(database, &mut file).and_then(|bytes| {
        file.flush()
            .map_err(|error| format!("File cadangan gagal disimpan: {error}"))?;
        Ok(bytes)
    })
}

pub async fn import_backup(
    app: &AppHandle,
    path: &str,
    staging_directory: &std::path::Path,
) -> Result<std::path::PathBuf, String> {
    let mut options = OpenOptions::new();
    options.read(true);
    let file_path = content_uri(path)?;
    let mut file = app
        .fs()
        .open(file_path, options)
        .map_err(|error| format!("File cadangan tidak dapat dibaca: {error}"))?;
    let database = crate::backup::extract_portable_archive(&mut file, staging_directory)?;
    if let Err(error) = crate::backup::verify_database(&database).await {
        let _ = std::fs::remove_dir_all(staging_directory);
        return Err(error);
    }
    Ok(database)
}
