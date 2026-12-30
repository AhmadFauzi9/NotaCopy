//! Native execution adapter. Caller owns the OS file lock for the entire operation.
use super::*;
use crate::drive_schedule::{self as policy, Config, Operation, Schedule, Verified};

pub(super) fn view(directory: &Path) -> Result<Value, String> {
    let s = policy::load(directory)?;
    let running = policy::claim_upload(directory).is_err();
    let now = chrono::Local::now().fixed_offset();
    let identity: Value = fs::read(directory.join("account.json"))
        .ok()
        .and_then(|bytes| serde_json::from_slice(&bytes).ok())
        .unwrap_or(json!({}));
    let selected = identity["accountId"].as_str().or(s.account.as_deref());
    let last = selected
        .as_ref()
        .and_then(|a| s.accounts.get(*a))
        .and_then(|a| a.verified.as_ref());
    let latest = s.config.latest(now);
    let next = if !s.handled_slots.contains(&policy::slot_key(latest)) {
        latest
    } else {
        s.config.next(now)
    };
    Ok(
        json!({"config":s.config,"email":s.email,"status":if running{"running"}else if s.status=="running"{"deferred"}else if s.status.is_empty(){"disabled"}else{&s.status},"message":if !running&&s.status=="running"{"Proses sebelumnya terhenti. Operasi akan diperiksa kembali tanpa membuat upload baru."}else{&s.message},"nextAt":if s.config.enabled{Some(next.to_rfc3339())}else{None},"retryAt":s.retry_at,"lastVerifiedAt":last.map(|v|v.at),"attempts":s.attempts,"blocked":s.blocked}),
    )
}
pub(super) fn stop(directory: &Path) -> Result<(), String> {
    let mut s = policy::load(directory)?;
    // Only clear the selection/consent, never per-account journals or verification records.
    s.revoke_consent();
    s.message = "Jadwal dihentikan. Aktifkan kembali setelah memilih akun yang sesuai.".into();
    policy::save(directory, &s)
}
fn current(state: &NativeDriveState, generation: u64) -> Result<(), String> {
    if state.1.load(Ordering::SeqCst) != generation || state.3.as_ref().is_some_and(|(dir,id)|dir.join(format!("cancel-{id}")).exists()) {
        return Err(
            "Pekerjaan dihentikan karena pengaturan atau akun berubah. Periksa kembali jadwal."
                .into(),
        );
    }
    Ok(())
}
#[allow(clippy::too_many_arguments)]
pub(super) async fn run(
    action: &str,
    config: Option<Config>,
    app: Option<&AppHandle>,
    db: &Database,
    state: &NativeDriveState,
    runtime: &mut Runtime,
    client: &reqwest::Client,
    directory: &Path,
    engine: &BackupEngine,
) -> Result<Value, String> {
    let mut s = policy::load(directory)?;
    if s.normalize_clock(chrono::Local::now().timestamp()) {
        policy::save(directory, &s)?;
    }
    let generation = state.1.load(Ordering::SeqCst);
    let epoch=crate::background_backup::generation(directory)?;
    if action == "scheduleSave" {
        let config = config.ok_or("Pengaturan jadwal belum diisi.")?;
        config.validate()?;
        let (account, email) = if config.enabled {
            let token = access_for(runtime, client, app).await?;
            let user = account(client, &token).await?;
            crate::drive_identity::remember(directory, &user)?;
            (
                Some(
                    user["user"]["permissionId"]
                        .as_str()
                        .ok_or("Identitas akun belum tersedia.")?
                        .to_string(),
                ),
                user["user"]["emailAddress"].as_str().map(str::to_owned),
            )
        } else {
            (s.account.clone(), s.email.clone())
        };
        current(state, generation)?;
    crate::background_backup::check(directory, &epoch)?;
        s.reconfigure(config, account, email, chrono::Local::now().fixed_offset());
        policy::save(directory, &s)?;
        return view_unlocked(directory);
    }
    let manual = action == "upload";
    if action == "scheduleRetry" {
        if !s.config.enabled {
            return Err("Aktifkan jadwal dan setujui akun terlebih dahulu.".into());
        }
        s.blocked = false;
        s.attempts = 0;
        s.retry_at = None;
        s.handled_slots.retain(|slot| {
            slot != &policy::slot_key(s.config.latest(chrono::Local::now().fixed_offset()))
        });
    }
    if !manual && !s.due(chrono::Local::now().fixed_offset()) {
        return view_unlocked(directory);
    }
    let _upload_activity = policy::claim_upload(directory)?;
    if manual {
        s.attempts = 0;
        s.blocked = false;
    }
    if let Err(error) = s.begin_attempt() {
        policy::save(directory, &s)?;
        return if manual {
            Err(error)
        } else {
            view_unlocked(directory)
        };
    }
    s.status = "running".into();
    s.last_attempt_at = Some(chrono::Local::now().timestamp());
    s.message.clear();
    policy::save(directory, &s)?;
    let result = execute(
        manual, app, db, state, generation, &epoch, runtime, client, directory, engine, &mut s,
    )
    .await;
    match result {
        Ok(result) => {
            if !manual && result["needsCatchup"] == true {
                let slot = policy::slot_key(s.config.latest(chrono::Local::now().fixed_offset()));
                s.handled_slots.retain(|value| value != &slot);
                s.attempts = 0;
                s.retry_at = None;
                s.blocked = false;
                s.status = "waiting".into();
                s.message="Backup tertunda sudah diperiksa. Perubahan setelah snapshot akan dicadangkan pada pemeriksaan berikutnya.".into();
            } else {
                s.finish_slot(chrono::Local::now().fixed_offset());
            }
            policy::save(directory, &s)?;
            Ok(if manual {
                result
            } else {
                view_unlocked(directory)?
            })
        }
        Err(error) => {
            if error == SESSION_EXPIRED {
                runtime.session = None;
                #[cfg(target_os = "android")]
                if let Some(app)=app {let _ = oauth::clear_access(app).await;}
            }
            if error == "Akun Google berubah. Aktifkan kembali jadwal untuk menyetujui akun ini." {
                s.config.enabled = false;
                s.account = None;
                s.email = None;
                s.retry_at = None;
                s.attempts = 0;
                s.blocked = false;
                s.status = "disabled".into();
                s.message = error.clone();
            } else if state.1.load(Ordering::SeqCst) != generation || crate::background_backup::check(directory,&epoch).is_err() {
                s.config.enabled = false;
                s.status = "disabled".into();
                s.message = error.clone();
            } else {
                s.fail(&error, chrono::Local::now().timestamp());
                if manual && !s.config.enabled && s.status == "deferred" {
                    s.retry_at = None;
                    s.blocked = true;
                    s.status = "failed".into();
                }
            }
            policy::save(directory, &s)?;
            if manual || action == "scheduleRetry" {
                Err(error)
            } else {
                view_unlocked(directory)
            }
        }
    }
}
// The command already holds the lock; don't label its completed result as still running.
fn view_unlocked(directory: &Path) -> Result<Value, String> {
    let mut v = view(directory)?;
    let s = policy::load(directory)?;
    v["status"] = json!(if s.status.is_empty() {
        "disabled"
    } else {
        &s.status
    });
    Ok(v)
}

#[allow(clippy::too_many_arguments)]
async fn execute(
    manual: bool,
    app: Option<&AppHandle>,
    db: &Database,
    state: &NativeDriveState,
    generation: u64,
    epoch: &str,
    runtime: &mut Runtime,
    client: &reqwest::Client,
    directory: &Path,
    engine: &BackupEngine,
    s: &mut Schedule,
) -> Result<Value, String> {
    let token = access_for(runtime, client, app).await?;
    let user = account(client, &token).await?;
    let account = user["user"]["permissionId"]
        .as_str()
        .ok_or("Identitas akun Google belum tersedia.")?
        .to_string();
    current(state, generation)?;
    crate::background_backup::check(directory, epoch)?;
    if s.config.enabled && !s.accepts_account(&account) {
        s.revoke_consent();
        if !manual {
            return Err(
                "Akun Google berubah. Aktifkan kembali jadwal untuk menyetujui akun ini.".into(),
            );
        }
    }
    crate::drive_identity::remember(directory, &user)?;
    // A pending operation belongs to one account forever. Other accounts never receive its archive.
    let pending = s.accounts.get(&account).and_then(|a| a.pending.clone());
    if !manual && pending.is_none() {
        let fingerprint = crate::business_fingerprint::fingerprint(&db.0).await?;
        if s.unchanged(&account, &fingerprint) {
            s.status = "upToDate".into();
            s.message =
                "Belum ada perubahan data usaha sejak backup terverifikasi terakhir.".into();
            return Ok(json!({"unchanged":true}));
        }
    }
    let recovered = pending.is_some();
    let mut op = if let Some(op) = pending {
        op
    } else {
        let (folder, device) = folder(client, &token, directory).await?;
        current(state, generation)?;
    crate::background_backup::check(directory, epoch)?;
        let op = Operation {
            id: oauth::random_id(),
            account: account.clone(),
            folder,
            device,
            remote_id: None,
            archive: None,
            phase: "snapshot".into(),
        };
        s.accounts.entry(account.clone()).or_default().pending = Some(op.clone());
        policy::save(directory, s)?;
        op
    };
    if op.account != account {
        return Err("Akun backup berbeda. Hubungkan akun semula.".into());
    }
    prepare_archive(db, engine, directory, s, &account, &mut op).await?;
    let created = op
        .archive
        .as_ref()
        .ok_or("Snapshot tidak tersedia.")?
        .clone();
    let source = PathBuf::from(created["path"].as_str().ok_or("Snapshot tidak tersedia.")?);
    if crate::native_backup_engine::hash_file(&source)? != created["sha256"].as_str().unwrap_or("")
    {
        return Err("Checksum snapshot berubah. Backup dihentikan; periksa file cadangan.".into());
    }
    let downloads = directory.join("downloads").join(&op.id);
    fs::create_dir_all(&downloads).map_err(|_| "Folder pemeriksaan tidak tersedia.")?;
    let local = downloads.join(source.file_name().ok_or("Nama snapshot tidak tersedia.")?);
    let mut port = DrivePort {
        client,
        token: &token,
        engine,
        directory,
        state,
        generation,
        epoch,
        s,
        local: &local,
    };
    let checked = crate::drive_transfer::transfer(&mut op, &mut port).await?;
    let remote = op
        .remote_id
        .as_ref()
        .ok_or("ID backup tidak tersedia.")?
        .clone();
    current(state, generation)?;
    crate::background_backup::check(directory, epoch)?;
    record_verification(
        directory, s, &account, &created, &remote, &checked,
        chrono::Local::now().timestamp(),
    )?;
    if manual && s.account.is_none() {
        s.account = Some(account);
        s.email = user["user"]["emailAddress"].as_str().map(str::to_owned);
    }
    // Persist verified outcome before exposing success or a restore ticket.
    policy::save(directory, s)?;
    runtime.downloads.insert(op.id.clone(), local.clone());
    let needs_catchup = recovered
        && !manual
        && crate::business_fingerprint::fingerprint(&db.0)
            .await
            .map_or(true, |fingerprint| {
                fingerprint != created["businessFingerprint"].as_str().unwrap_or("")
            });
    Ok(
        json!({"ticket":op.id,"path":local,"bytes":checked["bytes"],"verified":true,"id":remote,"recovered":recovered,"needsCatchup":needs_catchup}),
    )
}
// Shared verification boundary; tests use the same persisted evidence as native execution.
#[allow(clippy::too_many_arguments)]
fn record_verification(
    directory: &Path,
    s: &mut Schedule,
    account: &str,
    created: &Value,
    remote: &str,
    checked: &Value,
    at: i64,
) -> Result<(), String> {
    let verified_path = directory.join("verified.json");
    let mut verified: Value = fs::read(&verified_path)
        .ok()
        .and_then(|b| serde_json::from_slice(&b).ok())
        .unwrap_or(json!({}));
    verified[remote] = checked["sha256"].clone();
    persist(&verified_path, &verified)?;
    s.record_verified(
        account,
        Verified {
            fingerprint: created["businessFingerprint"]
                .as_str()
                .ok_or("Fingerprint snapshot tidak tersedia.")?
                .into(),
            at,
            file_id: remote.into(),
        },
    );
    Ok(())
}

// Shared scheduler snapshot boundary; tests exercise this exact lock/engine/journal path.
async fn prepare_archive(
    db: &Database,
    engine: &BackupEngine,
    directory: &Path,
    s: &mut Schedule,
    account: &str,
    op: &mut Operation,
) -> Result<(), String> {
    if op.archive.is_none() {
        // A crash before archive journaling cannot have uploaded anything. A fresh local ID is safe.
        op.id = oauth::random_id();
        let created = {
            let _snapshot_guard = db.1.lock().await;
            engine.create(&op.id).await?
        };
        op.archive = Some(created);
        op.phase = "prepared".into();
        checkpoint(directory, s, account, op)?;
    }
    Ok(())
}

#[cfg(test)]
#[path = "native_backup_concurrency_tests.rs"]
mod concurrency;

fn checkpoint(
    directory: &Path,
    s: &mut Schedule,
    account: &str,
    op: &Operation,
) -> Result<(), String> {
    s.accounts.entry(account.into()).or_default().pending = Some(op.clone());
    policy::save(directory, s)
}

struct DrivePort<'a> {
    client: &'a reqwest::Client,
    token: &'a str,
    engine: &'a BackupEngine,
    directory: &'a Path,
    state: &'a NativeDriveState,
    generation: u64,
    epoch: &'a str,
    s: &'a mut Schedule,
    local: &'a Path,
}
impl crate::drive_transfer::Port for DrivePort<'_> {
    fn check(&self) -> Result<(), String> {
        current(self.state, self.generation)?;
        crate::background_backup::check(self.directory,self.epoch)
    }
    fn checkpoint(&mut self, op: &Operation) -> Result<(), String> {
        checkpoint(self.directory, self.s, &op.account, op)
    }
    async fn allocate(&mut self) -> Result<String, String> {
        let ids = value(
            self.client
                .get(format!("{API}/generateIds"))
                .bearer_auth(self.token)
                .query(&[("count", "1"), ("space", "drive")]),
        )
        .await?;
        Ok(ids["ids"][0]
            .as_str()
            .ok_or("ID backup Drive belum tersedia.")?
            .to_owned())
    }
    async fn exists(&mut self, id: &str) -> Result<bool, String> {
        let response = self
            .client
            .get(format!("{API}/{id}"))
            .bearer_auth(self.token)
            .query(&[("fields", "id,trashed")])
            .send()
            .await
            .map_err(oauth::network)?;
        if response.status().as_u16() == 404 {
            return Ok(false);
        }
        accepted(response).await?;
        Ok(true)
    }
    async fn upload(&mut self, op: &Operation) -> Result<(), String> {
        let created = op.archive.as_ref().ok_or("Snapshot tidak tersedia.")?;
        let source = PathBuf::from(created["path"].as_str().ok_or("Snapshot tidak tersedia.")?);
        let body = json!({"id":op.remote_id,"name":source.file_name().and_then(|n|n.to_str()),"parents":[op.folder],"appProperties":{"application":"NotaCopy","environment":"qa","deviceId":op.device,"sha256":created["sha256"],"operationId":op.id}});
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
                    fs::read(&source).map_err(|_| "Snapshot tidak dapat dibaca.")?,
                )
                .mime_str("application/octet-stream")
                .map_err(|_| "Format backup tidak valid.")?,
            );
        let response = self
            .client
            .post("https://www.googleapis.com/upload/drive/v3/files")
            .bearer_auth(self.token)
            .query(&[("uploadType", "multipart"), ("fields", "id")])
            .multipart(form)
            .send()
            .await
            .map_err(oauth::network)?;
        if response.status().as_u16() != 409 {
            accepted(response).await?;
        }
        Ok(())
    }
    async fn verify(&mut self, op: &Operation) -> Result<Value, String> {
        download(
            self.client,
            self.token,
            op.remote_id.as_deref().ok_or("ID backup tidak tersedia.")?,
            &op.folder,
            self.local,
            self.engine,
        )
        .await
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn history_lock_is_not_a_running_backup_and_crashed_upload_is_deferred() {
        let d = crate::tests::test_directory("history-is-not-upload");
        let mut s = Schedule::default();
        s.status = "deferred".into();
        policy::save(&d, &s).unwrap();
        let _history = policy::claim(&d).unwrap();
        assert_eq!(view(&d).unwrap()["status"], "deferred");
        s.status = "running".into();
        policy::save(&d, &s).unwrap();
        assert_eq!(view(&d).unwrap()["status"], "deferred");
        let active = policy::claim_upload(&d).unwrap();
        assert_eq!(view(&d).unwrap()["status"], "running");
        drop(active);
        assert_eq!(view(&d).unwrap()["status"], "deferred");
        drop(_history);
        let _ = fs::remove_dir_all(d);
    }
    #[test]
    fn changing_account_or_disabling_cancels_before_next_upload_checkpoint() {
        let state = NativeDriveState::default();
        assert!(current(&state, 0).is_ok());
        state.1.fetch_add(1, Ordering::SeqCst);
        assert!(current(&state, 0).is_err());
        assert!(current(&state, 1).is_ok());
    }
    #[test]
    fn snapshot_releases_invoice_lock_before_network_and_fingerprint_is_snapshot_content() {
        tauri::async_runtime::block_on(async {
            let d = crate::tests::test_directory("schedule-save-during-upload");
            let pool = crate::tests::test_pool(&d.join("live.sqlite")).await;
            crate::tests::migrate(&pool).await;
            crate::persist_transaction(&pool, crate::tests::sample_transaction(1000))
                .await
                .unwrap();
            let db = std::sync::Arc::new(Database(pool.clone(), tokio::sync::Mutex::new(())));
            let before = crate::business_fingerprint::fingerprint(&pool)
                .await
                .unwrap();
            let (ready, started) = tokio::sync::oneshot::channel();
            let (release, network) = tokio::sync::oneshot::channel();
            let other = db.clone();
            let archives = d.join("archives");
            let task = tauri::async_runtime::spawn(async move {
                let engine = BackupEngine::new(other.0.clone(), archives).unwrap();
                let created = {
                    let _guard = other.1.lock().await;
                    engine.create("scheduled").await.unwrap()
                };
                ready.send(created.clone()).unwrap();
                let _ = network.await;
                created
            });
            let created = started.await.unwrap();
            // Transfer is deliberately waiting; invoice repository remains writable.
            {
                let _guard =
                    db.1.try_lock()
                        .expect("network must not retain invoice mutex");
                let mut transaction = crate::tests::sample_transaction(1000);
                transaction["customer"] = json!("Nama setelah snapshot");
                crate::persist_transaction(&pool, transaction)
                    .await
                    .unwrap();
            }
            assert_eq!(created["businessFingerprint"], before);
            assert_ne!(
                before,
                crate::business_fingerprint::fingerprint(&pool)
                    .await
                    .unwrap()
            );
            release.send(()).unwrap();
            let _ = task.await.unwrap();
            pool.close().await;
            let _ = fs::remove_dir_all(d);
        });
    }
}

#[cfg(test)]mod job_cancellation_tests{use super::*;#[test]fn stopped_worker_does_not_cancel_manual_or_other_job(){let dir=crate::tests::test_directory("worker-stop");let manual=NativeDriveState::default();let mut job=NativeDriveState::default();job.3=Some((dir.clone(),"worker-a".into()));fs::write(dir.join("cancel-worker-a"),b"stop").unwrap();assert!(current(&job,0).is_err());assert!(current(&manual,0).is_ok());job.3=Some((dir.clone(),"worker-b".into()));assert!(current(&job,0).is_ok());let _=fs::remove_dir_all(dir);}}
