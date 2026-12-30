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
#[path="native_drive_scheduler.rs"]
mod scheduler;
use std::sync::atomic::{AtomicU64,Ordering};

#[derive(Default)]
pub struct NativeDriveState(pub tokio::sync::Mutex<Runtime>, pub AtomicU64, pub crate::oauth_attempt::Control, pub Option<(PathBuf,String)>);
#[derive(Default)]
pub struct Runtime {
    session: Option<oauth::Session>,
    downloads: HashMap<String, PathBuf>,
}
const API: &str = "https://www.googleapis.com/drive/v3/files";
const SESSION_EXPIRED:&str="Sesi Google perlu diperbarui. Permintaan akan dicoba kembali.";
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
pub(crate) fn persist(path: &Path, value: &Value) -> Result<(), String> {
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
        401 => SESSION_EXPIRED,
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
    access_for(runtime,client,Some(_app)).await
}
async fn access_for(runtime:&mut Runtime,client:&reqwest::Client,app:Option<&AppHandle>)->Result<String,String>{
    #[cfg(target_os="windows")] let _=app;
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
        if let Some(app)=app {runtime.session = Some(oauth::authorize(app, false).await?);}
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
    crate::drive_identity::remember(directory,&info)?;
    let account = info["user"]["permissionId"]
        .as_str()
        .ok_or("Identitas akun Google tidak tersedia.")?;
    let path = directory.join("device.json");
    let mut meta = metadata(&path)?;
    ensure_folder(client, token, &path, &mut meta, account, false).await?;
    let id = ensure_folder(client, token, &path, &mut meta, account, true).await?;
    Ok((id, meta["deviceId"].as_str().unwrap_or_default().to_owned()))
}
fn validate_deletable_backup(info:&Value,parent:&str,device:&str)->Result<(),String>{
 if info["trashed"]==true || info["mimeType"]=="application/vnd.google-apps.folder"
  || !info["parents"].as_array().is_some_and(|items|items.iter().any(|v|v==parent))
  || info["appProperties"]["application"]!="NotaCopy" || info["appProperties"]["environment"]!="qa" || info["appProperties"]["deviceId"]!=device {
  return Err("Hanya backup NotaCopy pada folder QA perangkat ini yang dapat dihapus.".into());
 }
 Ok(())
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
    let original_name = crate::backup_filename::downloaded_name(
        info["name"].as_str().ok_or("Nama file backup tidak tersedia.")?,
    )?;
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
        let mut checked = engine.inspect(path, &oauth::random_id()).await?;
        if checked["sha256"] != info["appProperties"]["sha256"] {
            return Err("Checksum unduhan tidak cocok. Backup tidak dapat dipakai.".into());
        }
        checked["name"] = json!(original_name);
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
    config: Option<crate::drive_schedule::Config>,
    app: AppHandle,
    db: State<'_, Database>,
    state: State<'_, NativeDriveState>,
) -> Result<Value, String> {
    let interactive=action=="connect";
    let result=native_drive_action(action,path,id,confirmed,config,app.clone(),&db,&state).await;
    // A cancelled/failed candidate must never disconnect a valid previously connected account.
    if !interactive && result.as_ref().is_err_and(|error|error==SESSION_EXPIRED){
        state.0.lock().await.session=None;
        #[cfg(target_os="android")]
        let _=oauth::clear_access(&app).await;
    }
    result
}
#[allow(clippy::too_many_arguments)]
async fn native_drive_action(action:String,path:Option<String>,id:Option<String>,confirmed:Option<bool>,config:Option<crate::drive_schedule::Config>,app:AppHandle,db:&Database,state:&NativeDriveState)->Result<Value,String>{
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
    if action=="scheduleStatus" {let mut v=scheduler::view(&directory)?;v["background"]=crate::background_backup::platform_status(&app,&directory).await;return Ok(v);}
    if action=="backgroundReconcile" {crate::background_backup::sync(&app,&directory).await?;return scheduler::view(&directory);}
    // Cached account status must not wait for an upload/history network request.
    if action=="status" {
        #[cfg(target_os="android")]
        return Ok(android_status);
        #[cfg(target_os="windows")]
        return crate::drive_identity::status(&directory,oauth::configured()?,oauth::load("refresh")?.is_some());
    }
    if action=="cancelConnect" {
        let id=id.ok_or("Identitas login tidak tersedia.")?;
        if let Some(attempt)=state.2.cancel(&id) {
            #[cfg(target_os="android")]
            oauth::cancel_attempt(&app,&id).await?;
            attempt.wait_finished().await?;
            return Ok(json!({"cancelled":true}));
        }
        return Ok(json!({"cancelled":false}));
    }
    if action=="connect" {
        return connect_account(&app,db,state,&directory,&id.ok_or("Identitas login tidak tersedia.")?).await;
    }
    // Cancellation is signalled before waiting for an existing network operation.
    if ["disconnect","configure","scheduleSave"].contains(&action.as_str()) {state.1.fetch_add(1,Ordering::SeqCst);crate::background_backup::invalidate(&directory)?;}
    if action=="scheduleTick" {
        let mut schedule=crate::drive_schedule::load(&directory)?;
        let clock_changed=schedule.normalize_clock(chrono::Local::now().timestamp());
        if !schedule.due(chrono::Local::now().fixed_offset())&&!clock_changed {return scheduler::view(&directory);}
        if state.0.try_lock().is_err(){return scheduler::view(&directory);}
    }
    // Competing manual/automatic uploads do not queue a second snapshot after the first one.
    let mut runtime = if action=="upload"||action=="scheduleTick" {
        match state.0.try_lock(){Ok(guard)=>guard,Err(_)=>{if action=="scheduleTick"{return scheduler::view(&directory);}return Err("Permintaan Drive sedang berjalan. Tunggu hingga selesai sebelum membuat backup lagi.".into());}}
    }else{state.0.lock().await};
    let _execution=if action=="status"{None}else{match crate::drive_schedule::claim(&directory){Ok(lock)=>Some(lock),Err(error)=>{if action=="scheduleTick" {return scheduler::view(&directory);}return Err(error);}}};
    let client = oauth::http()?;
    if action == "configure" {
        scheduler::stop(&directory)?;crate::background_backup::invalidate(&directory)?;crate::background_backup::sync(&app,&directory).await?;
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
            crate::drive_identity::forget(&directory)?;
            return Ok(json!({"configured":true,"clientId":client_id}));
        }
    }
    if action == "disconnect" {
        scheduler::stop(&directory)?;crate::background_backup::invalidate(&directory)?;crate::background_backup::sync(&app,&directory).await?;
        #[cfg(target_os = "windows")]
        oauth::disconnect()?;
        #[cfg(target_os = "android")]
        oauth::disconnect(&app).await?;
        runtime.session = None;
        runtime.downloads.clear();
        crate::drive_identity::forget(&directory)?;
        return Ok(json!({"connected":false}));
    }
    let engine = BackupEngine::new(db.0.clone(), directory.join("archives"))?;
    if ["scheduleSave","scheduleTick","scheduleRetry","upload"].contains(&action.as_str()) {
        let result=scheduler::run(&action,config,Some(&app),&db,&state,&mut runtime,&client,&directory,&engine).await;
        if action=="scheduleSave" {crate::background_backup::sync(&app,&directory).await?;}
        let mut v=result?;v["background"]=crate::background_backup::platform_status(&app,&directory).await;return Ok(v);
    }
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
    let token = access(&mut runtime, &client, &app).await?;
    let (folder, device) = folder(&client, &token, &directory).await?;
    if action == "trash" {
        if confirmed!=Some(true) { return Err("Konfirmasi penghapusan diperlukan.".into()); }
        let file_id=id.ok_or("Pilih backup dari riwayat.")?;
        if file_id.is_empty() || !file_id.chars().all(|c|c.is_ascii_alphanumeric()||c=='-'||c=='_') { return Err("ID backup tidak valid.".into()); }
        let info=value(client.get(format!("{API}/{file_id}")).bearer_auth(&token).query(&[("fields","id,mimeType,parents,appProperties,trashed")])).await?;
        validate_deletable_backup(&info,&folder,&device)?;
        value(client.patch(format!("{API}/{file_id}")).bearer_auth(&token).json(&json!({"trashed":true}))).await?;
        runtime.downloads.clear();
        return Ok(json!({"trashed":true}));
    }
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
    // Isolate repeated downloads by operation, retaining the original filename inside each one.
    let downloads=directory.join("downloads").join(&operation);fs::create_dir_all(&downloads).map_err(|_|"Folder unduhan tidak dapat dibuat.")?;
    let staged = downloads.join("download.part");
    let file_id=if action=="download"{id.ok_or("Pilih backup dari riwayat.")?}else{return Err("Aksi backup tidak dikenal.".into());};
    let checked = download(&client, &token, &file_id, &folder, &staged, &engine).await?;
    let local = finish_download(&staged, checked["name"].as_str().ok_or("Nama file backup tidak tersedia.")?)?;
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

async fn connect_account(app:&AppHandle,_db:&Database,state:&NativeDriveState,directory:&Path,id:&str)->Result<Value,String> {
    #[cfg(target_os="windows")]
    let _=app;
    let lease=state.2.begin(id)?;
    let attempt=lease.attempt.clone();
    let result=async {
        let mut runtime=state.0.try_lock().map_err(|_|"Permintaan Drive sedang berjalan. Tunggu hingga selesai sebelum menghubungkan akun.")?;
        let _execution=crate::drive_schedule::claim(directory)?;
        let client=oauth::http()?;
        #[cfg(target_os="windows")]
        let grant=oauth::connect(&client,attempt.clone()).await?;
        #[cfg(target_os="windows")]
        let token=grant.session.access.clone();
        #[cfg(target_os="android")]
        let candidate=attempt.run(oauth::authorize_attempt(app,id)).await?;
        #[cfg(target_os="android")]
        let token=candidate.access.clone();
        let info=attempt.run(account(&client,&token)).await?;
        let account_id=info["user"]["permissionId"].as_str().filter(|s|!s.is_empty()).ok_or("Identitas akun Google belum tersedia.")?;
        let _email=info["user"]["emailAddress"].as_str().filter(|s|!s.is_empty()).ok_or("Email akun Google belum tersedia.")?;
        lease.committing()?;
        // Account consent is changed only for a successful new account, never for cancellation.
        let schedule=crate::drive_schedule::load(directory)?;
        if schedule.account.as_deref().is_some_and(|old|old!=account_id) {crate::background_backup::invalidate(directory)?;scheduler::stop(directory)?;crate::background_backup::sync(app,directory).await?;}
        let identity_path=directory.join("account.json");
        let previous=fs::read(&identity_path).ok();
        crate::drive_identity::remember(directory,&info)?;
        #[cfg(target_os="windows")]
        let committed=lease.commit(||oauth::commit(grant));
        #[cfg(target_os="android")]
        let committed=tokio::time::timeout(std::time::Duration::from_secs(10),oauth::bind_attempt(app,_email,id)).await
            .map_err(|_|"Konfirmasi akun Google belum selesai. Coba hubungkan kembali.".to_string())
            .and_then(|r|r).map(|_|candidate);
        match committed {
            Ok(session)=>runtime.session=Some(session),
            Err(error)=>{
                if let Some(bytes)=previous {let _=fs::write(identity_path,bytes);}else{let _=crate::drive_identity::forget(directory);}
                return Err(error);
            }
        }
        runtime.downloads.clear();state.1.fetch_add(1,Ordering::SeqCst);
        Ok(json!({"connected":true,"configured":true,"email":info["user"]["emailAddress"],"accountId":account_id,"authState":"connected"}))
    }.await;
    #[cfg(target_os="android")]
    if result.is_err() {let _=oauth::cancel_attempt(app,id).await;}
    drop(lease);
    result
}

fn finish_download(staged: &Path, original_name: &str) -> Result<PathBuf, String> {
    let name = crate::backup_filename::downloaded_name(original_name)?;
    let local = staged.parent().ok_or("Folder unduhan tidak tersedia.")?.join(name);
    fs::rename(staged, &local).map_err(|_| "Unduhan tidak dapat disimpan dengan nama aslinya.")?;
    Ok(local)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn android_cancellation_is_scoped_and_never_discards_connected_account() {
        let source=include_str!("../gen/android/app/src/main/java/id/notacopy/app/GoogleDriveAuthPlugin.kt");
        let cancel=source.split("fun cancelAuthorization").nth(1).unwrap().split("override fun onDestroy").next().unwrap();
        assert!(cancel.contains("id == pendingAttemptId")&&cancel.contains("id == candidateAttemptId"));
        assert!(!cancel.contains("prefs.edit()")&&!cancel.contains("accessToken = null")&&!cancel.contains("clearToken("));
        let complete=source.split("private fun complete").nth(1).unwrap().split("private fun fail").next().unwrap();
        assert!(complete.contains("pending !== invoke")&&complete.contains("candidateToken = token"));
        let bind=source.split("fun bindAccount").nth(1).unwrap().split("fun cancelAuthorization").next().unwrap();
        assert!(bind.contains("args.attemptId != candidateAttemptId")&&bind.contains("candidateEmail"));
        assert!(source.contains("handler.removeCallbacks(timeout)"));
    }
    #[test]
    fn verified_download_preserves_original_name_without_overwriting_previous_ticket() {
        let directory = crate::tests::test_directory("original-download-name");
        let original = "NotaCopy_2026-12-29_12-54.notacopy";
        for operation in ["first-download-at-1256", "second-download-at-1300"] {
            let isolated = directory.join(operation);
            fs::create_dir_all(&isolated).unwrap();
            let staged = isolated.join("download.part");
            fs::write(&staged, operation.as_bytes()).unwrap();
            let local = finish_download(&staged, original).unwrap();
            assert_eq!(local.file_name().unwrap().to_str().unwrap(), original);
            assert_eq!(fs::read(local).unwrap(), operation.as_bytes());
            assert!(!staged.exists());
        }
        assert_eq!(fs::read(directory.join("first-download-at-1256").join(original)).unwrap(), b"first-download-at-1256");
        fs::remove_dir_all(directory).unwrap();
    }
    #[test]fn expired_access_is_retryable_but_revoked_permission_requires_reconnect(){
        let mut state=crate::drive_schedule::Schedule::default();state.fail(SESSION_EXPIRED,100);assert_eq!(state.status,"deferred");assert!(!state.blocked);assert_eq!(state.retry_at,Some(160));
        state.fail("Izin Google berakhir. Hubungkan akun kembali.",100);assert_eq!(state.status,"reconnect");assert!(state.blocked);assert_eq!(state.retry_at,None);
    }
    #[test]fn android_interactive_chooser_contract_does_not_sign_out_google_globally(){
        let source=include_str!("../gen/android/app/src/main/java/id/notacopy/app/GoogleDriveAuthPlugin.kt");
        let interactive=source.split("if (args.interactive) {").nth(1).unwrap().split("} else {").next().unwrap();
        assert!(interactive.contains("setAlwaysShowAccountPicker(true)"));assert!(interactive.contains("accountChosen"));assert!(!interactive.contains("requestAuthorization(invoke"));
        assert!(source.contains(".setAccount(Account(email, \"com.google\"))"));assert!(source.contains("email.equals(candidateEmail"));
        assert!(!source.contains(".signOut("));assert!(!source.contains(".revokeAccess("));
        let cancel=source.split("private fun accountChosen").nth(1).unwrap().split("private fun requestAuthorization").next().unwrap();assert!(cancel.contains("Activity.RESULT_OK"));assert!(!cancel.contains("putBoolean(\"connected\", true)"));
    }
    #[test]
    fn delete_rejects_other_device_foreign_folder_and_folders() {
      let owned=json!({"parents":["folder"],"mimeType":"application/octet-stream","appProperties":{"application":"NotaCopy","environment":"qa","deviceId":"device"}});
      assert!(validate_deletable_backup(&owned,"folder","device").is_ok());
      for field in ["folder","device","application","folder-type"] {
        let mut foreign=owned.clone();match field {"folder"=>foreign["parents"]=json!(["other"]),"device"=>foreign["appProperties"]["deviceId"]=json!("other"),"application"=>foreign["appProperties"]["application"]=json!("Other"),_=>foreign["mimeType"]=json!("application/vnd.google-apps.folder")};
        assert!(validate_deletable_backup(&foreign,"folder","device").is_err());
      }
    }
    use std::io::{Read, Write};
    #[test]
    fn api_failures_have_simple_messages_without_response_secrets() {
        tauri::async_runtime::block_on(async {
            for (status, expected) in [
                (401, "Sesi Google perlu diperbarui"),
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

pub(crate) async fn background_run(root:&Path,token:Option<String>,job:Option<(String,String)>)->Result<Value,String>{
    let directory=root.join("drive-qa");
    let _execution=match crate::drive_schedule::claim(&directory){Ok(lock)=>lock,Err(_)=>return Ok(json!({"status":"deferred"}))};
    if let Some((id,epoch))=&job{if id.len()>64||!id.chars().all(|c|c.is_ascii_alphanumeric()||c=='-'){return Err("Identitas Worker tidak valid.".into())}if crate::background_backup::check(&directory,epoch).is_err(){return Ok(json!({"status":"deferred"}))}}
    let mut schedule=crate::drive_schedule::load(&directory)?;
    if schedule.normalize_clock(chrono::Local::now().timestamp()){crate::drive_schedule::save(&directory,&schedule)?;}
    if !schedule.config.enabled||!schedule.config.background||!schedule.due(chrono::Local::now().fixed_offset()){return scheduler::view(&directory)}
    let options=sqlx::sqlite::SqliteConnectOptions::new().filename(root.join("notacopy.db")).create_if_missing(false).foreign_keys(true).busy_timeout(std::time::Duration::from_secs(5));
    let pool=sqlx::SqlitePool::connect_with(options).await.map_err(|_|"Database belum tersedia untuk backup latar belakang.")?;
    let valid=sqlx::query_scalar::<_,i64>("SELECT count(*) FROM sqlite_master WHERE type='table' AND name IN ('transactions','payments','app_settings')").fetch_one(&pool).await.map_err(|_|"Schema database belum siap.")?;
    if valid!=3 {pool.close().await;return Err("Schema database belum siap; buka aplikasi untuk menyelesaikan pembaruan.".into())}
    let db=Database(pool,tokio::sync::Mutex::new(()));let mut state=NativeDriveState::default();state.3=job.map(|(id,_)|(directory.clone(),id));let mut runtime=Runtime::default();
    #[cfg(target_os="android")] {runtime.session=token.map(|access|oauth::Session{access});}
    #[cfg(target_os="windows")] let _=token;
    let engine=BackupEngine::new(db.0.clone(),directory.join("archives"))?;
    let result=scheduler::run("scheduleTick",None,None,&db,&state,&mut runtime,&oauth::http()?,&directory,&engine).await;
    db.0.close().await;result
}
