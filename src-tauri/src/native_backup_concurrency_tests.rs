//! Host integration tests only: real invoice repository, SQLite, scheduler snapshot boundary,
//! portable archive and transfer protocol. Only Google IO and the clock are isolated.
use super::*;
use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};
use sqlx::SqlitePool;
use std::{
    future::Future,
    pin::pin,
    sync::{Arc, Condvar, Mutex},
    task::Poll,
    time::Duration,
};
use tokio::sync::oneshot;

const LIMIT: Duration = Duration::from_secs(20);
type Trace = Arc<Mutex<Vec<&'static str>>>;

async fn bounded<T>(f: impl Future<Output = T>) -> T {
    tokio::time::timeout(LIMIT, f)
        .await
        .expect("operasi melewati timeout 20 detik")
}
fn event(trace: &Trace, name: &'static str) {
    trace.lock().unwrap().push(name);
}
fn ordered(trace: &Trace, names: &[&'static str]) {
    let trace = trace.lock().unwrap();
    let positions: Vec<_> = names
        .iter()
        .map(|name| trace.iter().position(|e| e == name).unwrap())
        .collect();
    assert!(positions.windows(2).all(|p| p[0] < p[1]), "{trace:?}");
    println!("BUKTI URUTAN: {}", trace.join(" -> "));
}

// SQLite worker blocks here, never the async executor. Drop also releases the gate on panic.
struct Gate(Arc<(Mutex<bool>, Condvar)>);
impl Gate {
    fn new() -> Self {
        Self(Arc::new((Mutex::new(false), Condvar::new())))
    }
    fn release(&self) {
        *self.0 .0.lock().unwrap() = true;
        self.0 .1.notify_all();
    }
    fn release_traced(&self, trace: &Trace, label: &'static str) {
        let mut open = self.0 .0.lock().unwrap();
        *open = true;
        event(trace, label);
        self.0 .1.notify_all();
        // Waiting SQLite cannot resume before the release event has been recorded.
    }
    fn callback(
        &self,
        trace: Trace,
        label: &'static str,
    ) -> (impl FnMut() -> bool + Send + 'static, oneshot::Receiver<()>) {
        let gate = self.0.clone();
        let (tx, rx) = oneshot::channel();
        let mut tx = Some(tx);
        (
            move || {
                if let Some(tx) = tx.take() {
                    event(&trace, label);
                    let _ = tx.send(());
                    let (released, timeout) = gate
                        .1
                        .wait_timeout_while(gate.0.lock().unwrap(), LIMIT, |open| !*open)
                        .unwrap();
                    return *released && !timeout.timed_out();
                }
                true
            },
            rx,
        )
    }
}
impl Drop for Gate {
    fn drop(&mut self) {
        self.release();
    }
}

struct Fixture {
    dir: PathBuf,
    db: Arc<Database>,
    engine: Arc<BackupEngine>,
    trace: Trace,
}
impl Fixture {
    async fn new(name: &str) -> Self {
        let dir = std::env::temp_dir().join(format!(
            "notacopy-concurrency-{name}-{}-{}",
            std::process::id(),
            oauth::random_id()
        ));
        fs::create_dir_all(&dir).unwrap();
        // Match native startup options. A single stable connection makes the test-only SQL hook
        // unambiguous; the production invoice mutex already serializes writes and snapshots.
        let pool = SqlitePoolOptions::new()
            .max_connections(1)
            .min_connections(1)
            .test_before_acquire(false)
            .idle_timeout(None)
            .max_lifetime(None)
            .connect_with(
                SqliteConnectOptions::new()
                    .filename(dir.join("live.sqlite"))
                    .create_if_missing(true)
                    .foreign_keys(true),
            )
            .await
            .unwrap();
        crate::tests::migrate(&pool).await;
        let db = Arc::new(Database(pool.clone(), tokio::sync::Mutex::new(())));
        for name in ["awal-1", "awal-2", "awal-3"] {
            crate::save_serialized(&db, invoice(name)).await.unwrap();
        }
        let engine = Arc::new(BackupEngine::new(pool, dir.join("archives")).unwrap());
        Self {
            dir,
            db,
            engine,
            trace: Trace::default(),
        }
    }
    fn schedule(&self) -> Schedule {
        let mut s = Schedule::default();
        s.config.enabled = true;
        s.account = Some("akun-uji".into());
        s
    }
    async fn prepare(&self, s: &mut Schedule, op: &mut Operation) {
        assert!(s.due(clock()));
        s.begin_attempt().unwrap();
        prepare_archive(&self.db, &self.engine, &self.dir, s, "akun-uji", op)
            .await
            .unwrap();
    }
    async fn inspect(&self, op: &Operation, expected: i64) {
        let archive = op.archive.as_ref().unwrap();
        let path = Path::new(archive["path"].as_str().unwrap());
        let checked = self
            .engine
            .inspect(path, &format!("inspect-{}", oauth::random_id()))
            .await
            .unwrap();
        assert_eq!(checked["sha256"], archive["sha256"]);
        assert_eq!(checked["bytes"], archive["bytes"]);
        let stage = self.dir.join(format!("extract-{}", oauth::random_id()));
        fs::create_dir_all(&stage).unwrap();
        let sqlite =
            crate::backup::extract_portable_archive(&mut fs::File::open(path).unwrap(), &stage)
                .unwrap();
        crate::backup::verify_database(&sqlite).await.unwrap();
        let pool =
            SqlitePool::connect_with(SqliteConnectOptions::new().filename(sqlite).read_only(true))
                .await
                .unwrap();
        check_database(&pool, expected).await;
        assert_eq!(
            archive["businessFingerprint"],
            crate::business_fingerprint::fingerprint(&pool)
                .await
                .unwrap()
        );
        pool.close().await;
    }
    async fn close(self) {
        self.db.0.close().await;
        fs::remove_dir_all(&self.dir).unwrap();
    }
}
fn clock() -> chrono::DateTime<chrono::FixedOffset> {
    chrono::DateTime::parse_from_rfc3339("2026-12-29T21:01:00+07:00").unwrap()
}
fn operation() -> Operation {
    Operation {
        id: oauth::random_id(),
        account: "akun-uji".into(),
        folder: "folder-uji".into(),
        device: "host-uji".into(),
        remote_id: None,
        archive: None,
        phase: "snapshot".into(),
    }
}
fn invoice(name: &str) -> Value {
    let mut v = crate::tests::sample_transaction(1000);
    v["id"] = json!(format!("request-{name}"));
    v["draft"] = json!(false);
    v["items"][0]["id"] = json!(format!("item-{name}"));
    v["payments"][0]["id"] = json!(format!("payment-{name}"));
    v["history"][0]["id"] = json!(format!("history-{name}"));
    v
}
async fn check_database(pool: &SqlitePool, expected: i64) {
    let integrity: String = sqlx::query_scalar("PRAGMA integrity_check")
        .fetch_one(pool)
        .await
        .unwrap();
    assert_eq!(integrity, "ok");
    assert!(sqlx::query("PRAGMA foreign_key_check")
        .fetch_all(pool)
        .await
        .unwrap()
        .is_empty());
    for query in [
        "SELECT count(*) FROM transactions",
        "SELECT count(*) FROM transaction_items",
        "SELECT count(*) FROM payments",
        "SELECT count(*) FROM issued_invoice_numbers",
    ] {
        let count: i64 = sqlx::query_scalar(query).fetch_one(pool).await.unwrap();
        assert_eq!(count, expected, "{query}");
    }
    let wrong: i64 = sqlx::query_scalar("SELECT count(*) FROM transactions WHERE total != 7770 OR subtotal != 7770 OR is_draft != 0 OR order_status != 'Menunggu'").fetch_one(pool).await.unwrap();
    assert_eq!(wrong, 0);
    let paid: i64 = sqlx::query_scalar("SELECT sum(amount) FROM payments")
        .fetch_one(pool)
        .await
        .unwrap();
    assert_eq!(paid, expected * 1000);
    let details: i64 = sqlx::query_scalar("SELECT count(*) FROM transaction_items WHERE quantity != 10 OR total != 7770 OR service_name_snapshot != 'Fotokopi A4' OR paper_size_snapshot != 'A4' OR unit_snapshot != 'lembar' OR actual_one_side_price_snapshot != 777 OR one_side_sheets != 10 OR two_side_sheets != 0").fetch_one(pool).await.unwrap();
    assert_eq!(details, 0);
    let original: i64 = sqlx::query_scalar("SELECT count(*) FROM transaction_items WHERE id IN ('item-awal-1','item-awal-2','item-awal-3')").fetch_one(pool).await.unwrap();
    assert_eq!(
        original, 3,
        "semua nota awal harus tetap ada di database dan snapshot"
    );
    let refs: i64 = sqlx::query_scalar("SELECT count(*) FROM issued_invoice_numbers n JOIN transactions t ON t.id=n.transaction_id AND t.id=n.invoice_number").fetch_one(pool).await.unwrap();
    assert_eq!(refs, expected);
    println!("INTEGRITAS: {expected} nota/referensi/item/pembayaran; SQLite=ok; FK=0; total=7770/nota; pembayaran=1000/nota");
}

// Google adapter: immutable remote files with fixed IDs; downloads are verified by the real engine.
struct Remote {
    dir: PathBuf,
    engine: Arc<BackupEngine>,
    trace: Trace,
    gate: Option<oneshot::Receiver<()>>,
    entered: Option<oneshot::Sender<()>>,
    fail_after_accept: bool,
    uploads: usize,
    allocations: usize,
}
impl crate::drive_transfer::Port for Remote {
    fn check(&self) -> Result<(), String> {
        Ok(())
    }
    fn checkpoint(&mut self, op: &Operation) -> Result<(), String> {
        let mut s = policy::load(&self.dir)?;
        checkpoint(&self.dir, &mut s, "akun-uji", op)
    }
    async fn allocate(&mut self) -> Result<String, String> {
        self.allocations += 1;
        Ok(format!("remote-{}", self.allocations))
    }
    async fn exists(&mut self, id: &str) -> Result<bool, String> {
        Ok(self.dir.join(id).exists())
    }
    async fn upload(&mut self, op: &Operation) -> Result<(), String> {
        event(&self.trace, "upload_masuk");
        if let Some(tx) = self.entered.take() {
            let _ = tx.send(());
        }
        if let Some(rx) = self.gate.take() {
            bounded(rx).await.map_err(|e| e.to_string())?;
        }
        fs::copy(
            op.archive.as_ref().unwrap()["path"].as_str().unwrap(),
            self.dir.join(op.remote_id.as_ref().unwrap()),
        )
        .map_err(|e| e.to_string())?;
        self.uploads += 1;
        event(&self.trace, "upload_diterima");
        if self.fail_after_accept {
            Err("internet putus setelah server menerima".into())
        } else {
            Ok(())
        }
    }
    async fn verify(&mut self, op: &Operation) -> Result<Value, String> {
        self.engine
            .inspect(
                &self.dir.join(op.remote_id.as_ref().unwrap()),
                &format!("remote-check-{}", oauth::random_id()),
            )
            .await
    }
}
fn remote(f: &Fixture) -> Remote {
    Remote {
        dir: f.dir.clone(),
        engine: f.engine.clone(),
        trace: f.trace.clone(),
        gate: None,
        entered: None,
        fail_after_accept: false,
        uploads: 0,
        allocations: 0,
    }
}
fn verified(
    f: &Fixture,
    s: &mut Schedule,
    op: &Operation,
    checked: &Value,
    now: chrono::DateTime<chrono::FixedOffset>,
) {
    record_verification(
        &f.dir,
        s,
        "akun-uji",
        op.archive.as_ref().unwrap(),
        op.remote_id.as_deref().unwrap(),
        checked,
        now.timestamp(),
    )
    .unwrap();
    s.finish_slot(now);
}

#[test]
fn s01_save_overlaps_sqlite_snapshot_and_serializes_without_loss() {
    tauri::async_runtime::block_on(bounded(async {
        let f = Fixture::new("snapshot").await;
        let _scheduler_lock = policy::claim(&f.dir).unwrap();
        let _upload_lock = policy::claim_upload(&f.dir).unwrap();
        let gate = Gate::new();
        let (callback, entered) = gate.callback(f.trace.clone(), "sqlite_snapshot_aktif");
        {
            let mut conn = f.db.0.acquire().await.unwrap();
            conn.lock_handle()
                .await
                .unwrap()
                .set_progress_handler(1, callback);
        }
        // No database operation occurs between installing the callback and VACUUM INTO.
        let db = f.db.clone();
        let engine = f.engine.clone();
        let dir = f.dir.clone();
        let trace = f.trace.clone();
        let mut s = f.schedule();
        let task = tauri::async_runtime::spawn(async move {
            let mut op = operation();
            s.begin_attempt().unwrap();
            prepare_archive(&db, &engine, &dir, &mut s, "akun-uji", &mut op)
                .await
                .unwrap();
            event(&trace, "snapshot_selesai");
            op
        });
        bounded(entered).await.unwrap();
        assert!(f.db.1.try_lock().is_err());
        event(&f.trace, "simpan_dimulai");
        let id = {
            let mut save = pin!(crate::save_serialized(&f.db, invoice("bersamaan")));
            std::future::poll_fn(|cx| {
                assert!(
                    save.as_mut().poll(cx).is_pending(),
                    "simpan harus menunggu snapshot yang ditahan"
                );
                Poll::Ready(())
            })
            .await;
            event(&f.trace, "simpan_menunggu_mutex");
            gate.release_traced(&f.trace, "snapshot_dilepas");
            let id = bounded(save).await.unwrap();
            event(&f.trace, "simpan_selesai");
            id
        };
        let op = bounded(task).await.unwrap();
        assert_eq!(
            crate::save_serialized(&f.db, invoice("bersamaan"))
                .await
                .unwrap(),
            id
        );
        check_database(&f.db.0, 4).await;
        f.inspect(&op, 3).await;
        ordered(
            &f.trace,
            &[
                "sqlite_snapshot_aktif",
                "simpan_dimulai",
                "simpan_menunggu_mutex",
                "snapshot_dilepas",
                "simpan_selesai",
            ],
        );
        drop(_upload_lock);
        drop(_scheduler_lock);
        f.close().await;
    }));
}

async fn upload_overlap(next: bool) {
    let f = Fixture::new(if next { "next" } else { "upload" }).await;
    let scheduler_lock = policy::claim(&f.dir).unwrap();
    let upload_lock = policy::claim_upload(&f.dir).unwrap();
    let mut s = f.schedule();
    let mut op = operation();
    f.prepare(&mut s, &mut op).await;
    let (release, wait) = oneshot::channel();
    let (entered, ready) = oneshot::channel();
    let mut io = remote(&f);
    io.gate = Some(wait);
    io.entered = Some(entered);
    let task = tauri::async_runtime::spawn(async move {
        let checked = crate::drive_transfer::transfer(&mut op, &mut io)
            .await
            .unwrap();
        (op, io, checked)
    });
    bounded(ready).await.unwrap();
    event(&f.trace, "simpan_dimulai");
    let id = bounded(crate::save_serialized(&f.db, invoice("saat-upload")))
        .await
        .unwrap();
    event(&f.trace, "simpan_selesai");
    assert_eq!(
        crate::save_serialized(&f.db, invoice("saat-upload"))
            .await
            .unwrap(),
        id
    );
    // This send occurs only after save has completed: save cannot rely on upload finishing.
    event(&f.trace, "upload_dilepas");
    release.send(()).unwrap();
    let (op, mut io, checked) = bounded(task).await.unwrap();
    assert_eq!(checked["sha256"], op.archive.as_ref().unwrap()["sha256"]);
    let mut s = policy::load(&f.dir).unwrap();
    verified(&f, &mut s, &op, &checked, clock());
    policy::save(&f.dir, &s).unwrap();
    f.inspect(&op, 3).await;
    check_database(&f.db.0, 4).await;
    let current = crate::business_fingerprint::fingerprint(&f.db.0)
        .await
        .unwrap();
    assert!(!s.unchanged("akun-uji", &current));
    assert!(!s.due(clock()));
    if next {
        let tomorrow = clock() + chrono::Duration::days(1);
        assert!(s.due(tomorrow));
        s.begin_attempt().unwrap();
        let mut op2 = operation();
        prepare_archive(&f.db, &f.engine, &f.dir, &mut s, "akun-uji", &mut op2)
            .await
            .unwrap();
        let checked = crate::drive_transfer::transfer(&mut op2, &mut io)
            .await
            .unwrap();
        let mut s = policy::load(&f.dir).unwrap();
        verified(&f, &mut s, &op2, &checked, tomorrow);
        policy::save(&f.dir, &s).unwrap();
        f.inspect(&op2, 4).await;
        assert!(s.unchanged("akun-uji", &current));
        assert!(!s.due(tomorrow));
        assert_eq!(io.uploads, 2);
        assert_eq!(io.allocations, 2);
        assert_ne!(op.remote_id, op2.remote_id);
        assert!(s.accounts["akun-uji"].pending.is_none());
        let history: Value =
            serde_json::from_slice(&fs::read(f.dir.join("verified.json")).unwrap()).unwrap();
        assert_eq!(history.as_object().unwrap().len(), 2);
        assert_eq!(history[op2.remote_id.as_ref().unwrap()], checked["sha256"]);
        event(&f.trace, "jadwal_berikut_memuat_nota_baru");
    }
    ordered(
        &f.trace,
        &[
            "upload_masuk",
            "simpan_dimulai",
            "simpan_selesai",
            "upload_dilepas",
            "upload_diterima",
        ],
    );
    drop(upload_lock);
    drop(scheduler_lock);
    f.close().await;
}
#[test]
fn s02_save_completes_while_drive_upload_is_held() {
    tauri::async_runtime::block_on(bounded(upload_overlap(false)));
}
#[test]
fn s03_next_valid_schedule_captures_changes_during_previous_upload() {
    tauri::async_runtime::block_on(bounded(upload_overlap(true)));
}

#[test]
fn s04_upload_failure_during_invoice_commit_retries_without_duplicates() {
    tauri::async_runtime::block_on(bounded(async {
        let f = Fixture::new("failure").await;
        let scheduler_lock = policy::claim(&f.dir).unwrap();
        let upload_lock = policy::claim_upload(&f.dir).unwrap();
        let mut s = f.schedule();
        let mut op = operation();
        f.prepare(&mut s, &mut op).await;
        let (release_upload, wait) = oneshot::channel();
        let (entered_upload, upload_ready) = oneshot::channel();
        let mut io = remote(&f);
        io.gate = Some(wait);
        io.entered = Some(entered_upload);
        io.fail_after_accept = true;
        let task = tauri::async_runtime::spawn(async move {
            let result = crate::drive_transfer::transfer(&mut op, &mut io).await;
            (op, io, result)
        });
        bounded(upload_ready).await.unwrap();
        let gate = Gate::new();
        let (callback, commit_entered) = gate.callback(f.trace.clone(), "commit_nota_aktif");
        {
            let mut conn = f.db.0.acquire().await.unwrap();
            conn.lock_handle().await.unwrap().set_commit_hook(callback);
        }
        let db = f.db.clone();
        let trace = f.trace.clone();
        let save = tauri::async_runtime::spawn(async move {
            let id = crate::save_serialized(&db, invoice("gagal-upload"))
                .await
                .unwrap();
            event(&trace, "simpan_selesai");
            id
        });
        bounded(commit_entered).await.unwrap();
        release_upload.send(()).unwrap();
        let (op, mut io, result) = bounded(task).await.unwrap();
        let error = result.unwrap_err();
        event(&f.trace, "upload_gagal_saat_commit");
        let mut s = policy::load(&f.dir).unwrap();
        s.fail(&error, clock().timestamp());
        policy::save(&f.dir, &s).unwrap();
        assert_eq!(s.status, "deferred");
        assert_eq!(s.retry_at, Some(clock().timestamp() + 60));
        assert!(s.accounts["akun-uji"].verified.is_none());
        assert!(!s.due(clock()));
        gate.release_traced(&f.trace, "commit_dilepas");
        let id = bounded(save).await.unwrap();
        assert_eq!(
            crate::save_serialized(&f.db, invoice("gagal-upload"))
                .await
                .unwrap(),
            id
        );
        check_database(&f.db.0, 4).await;
        let retry = clock() + chrono::Duration::seconds(60);
        let mut s = policy::load(&f.dir).unwrap();
        assert!(s.due(retry));
        s.begin_attempt().unwrap();
        policy::save(&f.dir, &s).unwrap();
        let mut resumed = s.accounts["akun-uji"].pending.clone().unwrap();
        assert_eq!(resumed.remote_id, op.remote_id);
        io.fail_after_accept = false;
        let checked = crate::drive_transfer::transfer(&mut resumed, &mut io)
            .await
            .unwrap();
        let mut s = policy::load(&f.dir).unwrap();
        verified(&f, &mut s, &resumed, &checked, retry);
        policy::save(&f.dir, &s).unwrap();
        let s = policy::load(&f.dir).unwrap();
        assert_eq!(s.status, "verified");
        assert!(s.retry_at.is_none());
        assert!(s.accounts["akun-uji"].pending.is_none());
        assert_eq!(io.uploads, 1);
        assert_eq!(io.allocations, 1);
        let history: Value =
            serde_json::from_slice(&fs::read(f.dir.join("verified.json")).unwrap()).unwrap();
        assert_eq!(history.as_object().unwrap().len(), 1);
        assert_eq!(
            history[resumed.remote_id.as_ref().unwrap()],
            checked["sha256"]
        );
        assert!(!s.unchanged(
            "akun-uji",
            &crate::business_fingerprint::fingerprint(&f.db.0)
                .await
                .unwrap()
        ));
        f.inspect(&resumed, 3).await;
        ordered(
            &f.trace,
            &[
                "upload_masuk",
                "commit_nota_aktif",
                "upload_gagal_saat_commit",
                "commit_dilepas",
                "simpan_selesai",
            ],
        );
        drop(upload_lock);
        drop(scheduler_lock);
        f.close().await;
    }));
}
