#[cfg(target_os = "android")]
use crate::native_drive_android as oauth;
#[cfg(target_os = "windows")]
use crate::native_drive_oauth as oauth;
use crate::{
    native_backup_engine::{BackupEngine, MAX_ARCHIVE},
    Database,
};
use serde_json::{json, Value};
#[cfg(target_os = "windows")]
use std::time::Instant;
use std::{
    collections::HashMap,
    fs,
    path::{Path, PathBuf},
};
use tauri::{AppHandle, Manager, State};

#[derive(Default)]
pub struct NativeDriveState(pub tokio::sync::Mutex<Runtime>);
#[derive(Default)]
pub struct Runtime {
    session: Option<oauth::Session>,
    downloads: HashMap<String, PathBuf>,
}
const API: &str = "https://www.googleapis.com/drive/v3/files";
const PLATFORM: &str = if cfg!(target_os = "android") {
    "Android"
} else {
    "Windows"
};
fn guard(app: &AppHandle) -> Result<PathBuf, String> {
    let allowed = if cfg!(target_os = "android") {
        cfg!(feature = "drive-android-qa")
    } else {
        cfg!(feature = "drive-windows-qa") && app.config().identifier == "id.notacopy.driveqa"
    };
    if !allowed {
        return Err("Google Drive native hanya aktif pada NotaCopy Drive QA.".into());
    }
    let path = app
        .path()
        .app_config_dir()
        .map_err(|_| "Folder QA tidak tersedia.")?
        .join("drive-qa");
    fs::create_dir_all(&path).map_err(|_| "Folder QA tidak dapat dibuat.")?;
    Ok(path)
}
fn metadata(path: &Path) -> Result<Value, String> {
    if path.exists() {
        serde_json::from_slice(
            &fs::read(path).map_err(|_| "Identitas perangkat tidak dapat dibaca.")?,
        )
        .map_err(|_| "Identitas perangkat rusak; jangan menghapus folder Drive.".into())
    } else {
        let value = json!({"deviceId":oauth::random_id(),"accounts":{}});
        persist(path, &value)?;
        Ok(value)
    }
}
fn persist(path: &Path, value: &Value) -> Result<(), String> {
    let bytes = serde_json::to_vec(value).map_err(|_| "Metadata tidak dapat disimpan.")?;
    // Atomic replacement on Windows through rename after temporary write (no token in this file).
    let temp = path.with_extension("tmp");
    fs::write(&temp, bytes).map_err(|_| "Metadata QA tidak dapat ditulis.")?;
    fs::rename(temp, path).map_err(|_| "Metadata QA tidak dapat disimpan.".into())
}
async fn accepted(response: reqwest::Response) -> Result<reqwest::Response, String> {
    let status = response.status();
    if status.is_success() {
        return Ok(response);
    }
    Err(match status.as_u16() {
        401 => "Izin Google berakhir. Hubungkan akun kembali.",
        403 => "Google menolak akses. Periksa izin drive.file dan akun penguji.",
        404 => "File atau folder tidak ditemukan di Drive akun ini.",
        429 => "Google sedang membatasi permintaan. Coba beberapa saat lagi.",
        _ => "Permintaan Google Drive gagal. Coba lagi nanti.",
    }
    .into())
}
async fn value(request: reqwest::RequestBuilder) -> Result<Value, String> {
    accepted(request.send().await.map_err(oauth::network)?)
        .await?
        .json()
        .await
        .map_err(|_| "Jawaban Drive tidak dapat dibaca.".into())
}
async fn access(
    runtime: &mut Runtime,
    client: &reqwest::Client,
    _app: &AppHandle,
) -> Result<String, String> {
    #[cfg(target_os = "windows")]
    if runtime
        .session
        .as_ref()
        .is_none_or(|s| s.expires <= Instant::now())
    {
        runtime.session = Some(oauth::refresh(client).await?);
    }
    #[cfg(target_os = "android")]
    {
        let _ = client;
        runtime.session = Some(oauth::authorize(_app, false).await?);
    }
    Ok(runtime
        .session
        .as_ref()
        .ok_or("Hubungkan akun kembali.")?
        .access
        .clone())
}
async fn account(client: &reqwest::Client, token: &str) -> Result<Value, String> {
    value(
        client
            .get("https://www.googleapis.com/drive/v3/about")
            .bearer_auth(token)
            .query(&[("fields", "user(emailAddress,permissionId)")]),
    )
    .await
}
async fn ensure_folder(
    client: &reqwest::Client,
    token: &str,
    meta_path: &Path,
    meta: &mut Value,
    account: &str,
    device: bool,
) -> Result<String, String> {
    let key = if device { "folder" } else { "root" };
    let parent = meta["accounts"][account]["root"]
        .as_str()
        .unwrap_or("")
        .to_owned();
    let name = if device {
        format!(
            "{PLATFORM}-{}",
            meta["deviceId"]
                .as_str()
                .ok_or("Identitas perangkat tidak tersedia.")?
        )
    } else {
        "NotaCopy QA".into()
    };
    if let Some(id) = meta["accounts"][account][key].as_str() {
        let response = client
            .get(format!("{API}/{id}"))
            .bearer_auth(token)
            .query(&[("fields", "id,trashed,mimeType")])
            .send()
            .await
            .map_err(oauth::network)?;
        if response.status().is_success() {
            let info: Value = response
                .json()
                .await
                .map_err(|_| "Folder Drive tidak dapat diperiksa.")?;
            if info["trashed"] == false && info["mimeType"] == "application/vnd.google-apps.folder"
            {
                return Ok(id.into());
            }
            return Err(
                "Folder QA dipindahkan ke sampah. Pulihkan folder di Drive terlebih dahulu.".into(),
            );
        }
        if response.status().as_u16() != 404 {
            return Err("Folder QA belum dapat diperiksa. Coba lagi.".into());
        }
        // A pre-generated ID may be recorded before a network failure. Reuse it for creation.
    } else {
        let query = if device {
            format!("trashed = false and mimeType = 'application/vnd.google-apps.folder' and name = '{name}' and '{parent}' in parents")
        } else {
            "trashed = false and mimeType = 'application/vnd.google-apps.folder' and name = 'NotaCopy QA' and 'root' in parents".into()
        };
        let found = value(client.get(API).bearer_auth(token).query(&[
            ("q", query.as_str()),
            ("fields", "files(id)"),
            ("pageSize", "1000"),
            ("orderBy", "createdTime"),
        ]))
        .await?;
        if let Some(id) = found["files"]
            .as_array()
            .and_then(|a| a.first())
            .and_then(|f| f["id"].as_str())
        {
            let id = id.to_owned();
            meta["accounts"][account][key] = json!(id);
            persist(meta_path, meta)?;
            return Ok(id);
        }
        let ids = value(
            client
                .get(format!("{API}/generateIds"))
                .bearer_auth(token)
                .query(&[("count", "1"), ("space", "drive")]),
        )
        .await?;
        let id = ids["ids"][0]
            .as_str()
            .ok_or("ID folder Drive tidak tersedia.")?;
        meta["accounts"][account][key] = json!(id);
        persist(meta_path, meta)?;
    }
    let id = meta["accounts"][account][key]
        .as_str()
        .ok_or("ID folder belum tersedia.")?
        .to_owned();
    let mut body = json!({"id":id,"name":name,"mimeType":"application/vnd.google-apps.folder","appProperties":{"application":"NotaCopy","environment":"qa"}});
    if device {
        body["parents"] = json!([parent]);
    }
    value(client.post(API).bearer_auth(token).json(&body)).await?;
    Ok(id)
}
async fn folder(
    client: &reqwest::Client,
    token: &str,
    directory: &Path,
) -> Result<(String, String), String> {
    let info = account(client, token).await?;
    let account = info["user"]["permissionId"]
        .as_str()
        .ok_or("Identitas akun Google tidak tersedia.")?;
    let path = directory.join("device.json");
    let mut meta = metadata(&path)?;
    ensure_folder(client, token, &path, &mut meta, account, false).await?;
    let id = ensure_folder(client, token, &path, &mut meta, account, true).await?;
    Ok((id, meta["deviceId"].as_str().unwrap_or_default().to_owned()))
}
async fn download(
    client: &reqwest::Client,
    token: &str,
    id: &str,
    parent: &str,
    path: &Path,
    engine: &BackupEngine,
) -> Result<Value, String> {
    if id.is_empty()
        || !id
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
    {
        return Err("ID backup tidak valid.".into());
    }
    let info = value(
        client
            .get(format!("{API}/{id}"))
            .bearer_auth(token)
            .query(&[("fields", "id,name,size,parents,appProperties,trashed")]),
    )
    .await?;
    if info["trashed"] == true
        || !info["parents"]
            .as_array()
            .is_some_and(|p| p.iter().any(|v| v == parent))
        || info["appProperties"]["environment"] != "qa"
    {
        return Err("Pilih backup dari folder QA perangkat ini.".into());
    }
    let size = info["size"]
        .as_str()
        .and_then(|s| s.parse::<u64>().ok())
        .ok_or("Ukuran backup tidak tersedia.")?;
    if size == 0 || size > MAX_ARCHIVE {
        return Err("Ukuran backup tidak didukung (maksimal 128 MB).".into());
    }
    let mut response = accepted(
        client
            .get(format!("{API}/{id}"))
            .bearer_auth(token)
            .query(&[("alt", "media")])
            .send()
            .await
            .map_err(oauth::network)?,
    )
    .await?;
    let mut bytes = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(oauth::network)? {
        if bytes.len() as u64 + chunk.len() as u64 > size {
            return Err("Ukuran unduhan berbeda dari metadata Drive.".into());
        }
        bytes.extend_from_slice(&chunk);
    }
    if bytes.len() as u64 != size {
        return Err("Unduhan belum lengkap. Coba lagi.".into());
    }
    fs::write(path, &bytes).map_err(|_| "Unduhan tidak dapat disimpan.")?;
    let result = async {
        let checked = engine.inspect(path, &oauth::random_id()).await?;
        if checked["sha256"] != info["appProperties"]["sha256"] {
            return Err("Checksum unduhan tidak cocok. Backup tidak dapat dipakai.".into());
        }
        Ok(checked)
    }
    .await;
    if result.is_err() {
        let _ = fs::remove_file(path);
    }
    result
}

#[tauri::command]
pub async fn native_drive(
    action: String,
    path: Option<String>,
    id: Option<String>,
    confirmed: Option<bool>,
    app: AppHandle,
    db: State<'_, Database>,
    state: State<'_, NativeDriveState>,
) -> Result<Value, String> {
    #[cfg(target_os = "android")]
    let _ = &path;
    #[cfg(target_os = "android")]
    let android_status = oauth::status(&app).await?;
    if action == "available" {
        #[cfg(target_os = "android")]
        return Ok(
            json!({"available":cfg!(feature="drive-android-qa")&&android_status["qa"]==true,"platform":"Android"}),
        );
        #[cfg(target_os = "windows")]
        return Ok(
            json!({"available":cfg!(feature="drive-windows-qa")&&app.config().identifier=="id.notacopy.driveqa"}),
        );
    }
    #[cfg(target_os = "android")]
    if android_status["qa"] != true {
        return Err("Google Drive Android hanya tersedia pada aplikasi QA.".into());
    }
    let directory = guard(&app)?;
    let mut runtime = state.0.lock().await;
    let client = oauth::http()?;
    if action == "status" {
        #[cfg(target_os = "android")]
        return Ok(android_status);
        #[cfg(target_os = "windows")]
        return Ok(
            json!({"configured":oauth::configured()?,"connected":oauth::load("refresh")?.is_some(),"environment":"QA","directory":directory}),
        );
    }
    if action == "configure" {
        #[cfg(target_os = "android")]
        return Err(
            "Android memakai konfigurasi package/SHA-1 Google Cloud, bukan JSON Desktop.".into(),
        );
        #[cfg(target_os = "windows")]
        {
            let path = path.ok_or("Pilih JSON OAuth Desktop.")?;
            crate::require_dialog_granted_path(&app, Path::new(&path))?;
            let file = Path::new(&path);
            if fs::metadata(file)
                .map_err(|_| "File konfigurasi tidak ditemukan.")?
                .len()
                > 8192
            {
                return Err("File konfigurasi terlalu besar.".into());
            }
            let client_id =
                oauth::import(&fs::read(file).map_err(|_| "Konfigurasi tidak dapat dibaca.")?)?;
            runtime.session = None;
            return Ok(json!({"configured":true,"clientId":client_id}));
        }
    }
    if action == "disconnect" {
        #[cfg(target_os = "windows")]
        oauth::disconnect()?;
        #[cfg(target_os = "android")]
        oauth::disconnect(&app).await?;
        runtime.session = None;
        runtime.downloads.clear();
        return Ok(json!({"connected":false}));
    }
    let engine = BackupEngine::new(db.0.clone(), directory.join("archives"))?;
    if action == "restore" || action == "restoreLocal" {
        if confirmed != Some(true) {
            return Err(
                "Konfirmasi pemulihan diperlukan. Versi sekarang tetap dipertahankan.".into(),
            );
        }
        let source = if action == "restoreLocal" {
            #[cfg(target_os = "android")]
            return Err("Gunakan Pulihkan data pada bagian Cadangan lokal Android.".into());
            #[cfg(target_os = "windows")]
            {
                let path = path.ok_or("Pilih file .notacopy.")?;
                crate::require_dialog_granted_path(&app, Path::new(&path))?;
                PathBuf::from(path)
            }
        } else {
            runtime
                .downloads
                .get(&id.ok_or("Unduh dan periksa backup terlebih dahulu.")?)
                .cloned()
                .ok_or("Unduh dan periksa ulang backup sebelum dipulihkan.")?
        };
        let _lock = db.1.lock().await;
        return engine.restore(&source, &oauth::random_id()).await;
    }
    if action == "export" {
        #[cfg(target_os = "android")]
        return Err("Gunakan Cadangkan sekarang pada bagian Cadangan lokal Android.".into());
        #[cfg(target_os = "windows")]
        {
            let destination = path.ok_or("Pilih lokasi cadangan.")?;
            crate::require_dialog_granted_path(&app, Path::new(&destination))?;
            if !destination.to_lowercase().ends_with(".notacopy") {
                return Err("Gunakan ekstensi .notacopy.".into());
            }
            let _lock = db.1.lock().await;
            let created = engine.create(&oauth::random_id()).await?;
            let mut source = fs::File::open(
                created["path"]
                    .as_str()
                    .ok_or("Cadangan tidak ditemukan.")?,
            )
            .map_err(|_| "Cadangan tidak dapat dibuka.")?;
            let mut target = fs::File::options()
                .write(true)
                .create_new(true)
                .open(&destination)
                .map_err(|_| "Pilih nama baru; file tujuan sudah ada atau tidak dapat ditulis.")?;
            if std::io::copy(&mut source, &mut target)
                .and_then(|_| target.sync_all())
                .is_err()
            {
                let _ = fs::remove_file(destination);
                return Err("Ekspor belum selesai. Coba lagi.".into());
            }
            return Ok(created);
        }
    }
    if action == "connect" {
        #[cfg(target_os = "android")]
        {
            runtime.downloads.clear();
            runtime.session = Some(oauth::authorize(&app, true).await?);
        }
        #[cfg(target_os = "windows")]
        {
            runtime.session = Some(oauth::connect(&client).await?);
            if oauth::load("refresh")?.is_none() {
                runtime.session = None;
                return Err("Google belum memberi izin pembaruan sesi. Hubungkan kembali dan setujui izin backup.".into());
            }
        }
    }
    // Connect already obtained an interactive token; later actions ask Google Play Services silently.
    let token = if action == "connect" {
        runtime
            .session
            .as_ref()
            .ok_or("Izin Google belum tersedia.")?
            .access
            .clone()
    } else {
        access(&mut runtime, &client, &app).await?
    };
    if action == "connect" {
        let info = account(&client, &token).await?;
        #[cfg(target_os = "android")]
        oauth::bind(
            &app,
            info["user"]["emailAddress"]
                .as_str()
                .ok_or("Email akun Google belum tersedia.")?,
        )
        .await?;
        return Ok(json!({"connected":true,"email":info["user"]["emailAddress"]}));
    }
    let (folder, device) = folder(&client, &token, &directory).await?;
    if action == "history" {
        let query=format!("trashed = false and '{folder}' in parents and appProperties has {{ key='environment' and value='qa' }}");
        let mut files = Vec::new();
        let mut page = String::new();
        loop {
            let result = value(client.get(API).bearer_auth(&token).query(&[
                ("q", query.as_str()),
                (
                    "fields",
                    "nextPageToken,files(id,name,size,createdTime,appProperties)",
                ),
                ("pageSize", "100"),
                ("orderBy", "createdTime desc"),
                ("pageToken", page.as_str()),
            ]))
            .await?;
            if let Some(items) = result["files"].as_array() {
                files.extend(items.iter().cloned());
            }
            page = result["nextPageToken"]
                .as_str()
                .unwrap_or_default()
                .to_owned();
            if page.is_empty() {
                break;
            }
        }
        // Verification status is local evidence, never trusted from remote metadata alone.
        let verified_path = directory.join("verified.json");
        let verified: Value = fs::read(&verified_path)
            .ok()
            .and_then(|b| serde_json::from_slice(&b).ok())
            .unwrap_or(json!({}));
        for item in &mut files {
            item["verified"] = json!(
                verified[item["id"].as_str().unwrap_or_default()]
                    == item["appProperties"]["sha256"]
                    && item["appProperties"]["sha256"].is_string()
            );
        }
        return Ok(json!({"files":files,"deviceId":device,"folderId":folder}));
    }
    let operation = oauth::random_id();
    let local = directory.join(format!("download-{operation}.notacopy"));
    let file_id = if action == "upload" {
        let created = {
            let _lock = db.1.lock().await;
            engine.create(&operation).await?
        };
        let source = PathBuf::from(created["path"].as_str().ok_or("Cadangan tidak tersedia.")?);
        let body = json!({"name":source.file_name().and_then(|s|s.to_str()),"parents":[folder],"appProperties":{"application":"NotaCopy","environment":"qa","deviceId":device,"sha256":created["sha256"].as_str()}});
        let form = reqwest::multipart::Form::new()
            .part(
                "metadata",
                reqwest::multipart::Part::text(body.to_string())
                    .mime_str("application/json")
                    .map_err(|_| "Metadata backup tidak valid.")?,
            )
            .part(
                "file",
                reqwest::multipart::Part::bytes(
                    fs::read(source).map_err(|_| "Backup tidak dapat dibaca.")?,
                )
                .mime_str("application/octet-stream")
                .map_err(|_| "Format backup tidak valid.")?,
            );
        let result = value(
            client
                .post("https://www.googleapis.com/upload/drive/v3/files")
                .bearer_auth(&token)
                .query(&[("uploadType", "multipart"), ("fields", "id")])
                .multipart(form),
        )
        .await?;
        result["id"]
            .as_str()
            .ok_or(
                "Google belum mengembalikan ID backup. Muat ulang riwayat sebelum mencoba ulang.",
            )?
            .to_owned()
    } else if action == "download" {
        id.ok_or("Pilih backup dari riwayat.")?
    } else {
        return Err("Aksi backup tidak dikenal.".into());
    };
    let checked = download(&client, &token, &file_id, &folder, &local, &engine).await?;
    let verified_path = directory.join("verified.json");
    let mut verified: Value = fs::read(&verified_path)
        .ok()
        .and_then(|b| serde_json::from_slice(&b).ok())
        .unwrap_or(json!({}));
    verified[&file_id] = checked["sha256"].clone();
    persist(&verified_path, &verified)?;
    runtime.downloads.insert(operation.clone(), local.clone());
    Ok(
        json!({"ticket":operation,"path":local,"bytes":checked["bytes"],"verified":true,"id":file_id}),
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::{Read, Write};
    #[test]
    fn api_failures_have_simple_messages_without_response_secrets() {
        tauri::async_runtime::block_on(async {
            for (status, expected) in [
                (401, "Izin Google berakhir"),
                (403, "menolak akses"),
                (429, "membatasi"),
                (500, "gagal"),
            ] {
                let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
                let address = listener.local_addr().unwrap();
                let server = std::thread::spawn(move || {
                    let (mut stream, _) = listener.accept().unwrap();
                    let mut request = [0; 4096];
                    let _ = stream.read(&mut request);
                    write!(stream,"HTTP/1.1 {status} Error\r\nContent-Length: 12\r\nConnection: close\r\n\r\nsecret-token").unwrap();
                });
                let error = value(oauth::http().unwrap().get(format!("http://{address}")))
                    .await
                    .unwrap_err();
                assert!(error.contains(expected));
                assert!(!error.contains("secret-token"));
                server.join().unwrap();
            }
            let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
            let address = listener.local_addr().unwrap();
            drop(listener);
            let error = value(oauth::http().unwrap().get(format!("http://{address}")))
                .await
                .unwrap_err();
            assert!(error.contains("Periksa internet"));
        });
    }
    #[test]
    fn device_identity_survives_restart_and_metadata_replacement() {
        let directory = crate::tests::test_directory("drive-identity");
        let path = directory.join("device.json");
        let mut first = metadata(&path).unwrap();
        let device = first["deviceId"].clone();
        first["accounts"]["account-a"] = json!({"root":"folder-a"});
        persist(&path, &first).unwrap();
        let second = metadata(&path).unwrap();
        assert_eq!(second["deviceId"], device);
        assert_eq!(second["accounts"]["account-a"]["root"], "folder-a");
        assert!(second["accounts"]["account-b"].is_null());
        let _ = fs::remove_dir_all(directory);
    }
}
