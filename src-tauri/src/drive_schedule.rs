//! Persisted policy/journal shared by in-app and future OS triggers. No OAuth secrets here.
use chrono::{DateTime, Datelike, Duration, FixedOffset, NaiveTime, TimeZone};
use serde::{Deserialize, Serialize};
use std::{
    collections::BTreeMap,
    fs::{self, File, OpenOptions},
    io::Write,
    path::Path,
};

#[derive(Clone, Serialize, Deserialize, Debug)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Config {
    pub enabled: bool,
    #[serde(default)]
    pub background: bool,
    pub frequency: String,
    pub weekday: u32,
    pub time: String,
}
impl Default for Config {
    fn default() -> Self {
        Self {
            enabled: false,
            background: false,
            frequency: "daily".into(),
            weekday: 0,
            time: "21:00".into(),
        }
    }
}
impl Config {
    pub fn validate(&self) -> Result<(), String> {
        if !["daily", "weekly"].contains(&self.frequency.as_str())
            || self.weekday > 6
            || self.time.len() != 5
            || NaiveTime::parse_from_str(&self.time, "%H:%M").is_err()
        {
            return Err("Pilih jadwal harian/mingguan, hari, dan jam yang valid.".into());
        }
        Ok(())
    }
    // Calendar calculations use the device's current local offset, never an elapsed 24-hour timer.
    pub fn latest(&self, now: DateTime<FixedOffset>) -> DateTime<FixedOffset> {
        let time = NaiveTime::parse_from_str(&self.time, "%H:%M").expect("validated schedule");
        let mut date = now.date_naive();
        if self.frequency == "weekly" {
            date -= Duration::days(
                (date.weekday().num_days_from_monday() + 7 - self.weekday) as i64 % 7,
            );
        }
        let mut slot = now
            .offset()
            .from_local_datetime(&date.and_time(time))
            .unwrap();
        if slot > now {
            slot -= Duration::days(if self.frequency == "weekly" { 7 } else { 1 });
        }
        slot
    }
    pub fn next(&self, now: DateTime<FixedOffset>) -> DateTime<FixedOffset> {
        self.latest(now) + Duration::days(if self.frequency == "weekly" { 7 } else { 1 })
    }
}
pub fn slot_key(slot: DateTime<FixedOffset>) -> String {
    slot.format("%Y-%m-%dT%H:%M").to_string()
}

#[derive(Clone, Serialize, Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Operation {
    pub id: String,
    pub account: String,
    pub folder: String,
    pub device: String,
    pub remote_id: Option<String>,
    pub archive: Option<serde_json::Value>,
    pub phase: String,
}
#[derive(Default, Clone, Serialize, Deserialize, Debug)]
#[serde(default, rename_all = "camelCase")]
pub struct Verified {
    pub fingerprint: String,
    pub at: i64,
    pub file_id: String,
}
#[derive(Default, Clone, Serialize, Deserialize, Debug)]
#[serde(default, rename_all = "camelCase")]
pub struct AccountState {
    pub verified: Option<Verified>,
    pub pending: Option<Operation>,
}
#[derive(Default, Clone, Serialize, Deserialize, Debug)]
#[serde(default, rename_all = "camelCase")]
pub struct Schedule {
    pub config: Config,
    pub account: Option<String>,
    pub email: Option<String>,
    pub handled_slots: Vec<String>,
    pub accounts: BTreeMap<String, AccountState>,
    pub attempts: u32,
    pub retry_at: Option<i64>,
    pub last_attempt_at: Option<i64>,
    pub blocked: bool,
    pub status: String,
    pub message: String,
}
impl Schedule {
    pub fn revoke_consent(&mut self) {
        self.config.enabled = false;
        self.account = None;
        self.email = None;
        self.retry_at = None;
        self.attempts = 0;
        self.blocked = false;
        self.status = "disabled".into();
    }
    pub fn record_verified(&mut self, account: &str, verified: Verified) {
        let entry = self.accounts.entry(account.into()).or_default();
        entry.verified = Some(verified);
        entry.pending = None;
        self.retry_at = None;
        self.attempts = 0;
        self.blocked = false;
        self.status = "verified".into();
        self.message = "Backup Drive berhasil diunggah dan diperiksa.".into();
    }
    pub fn normalize_clock(&mut self, now: i64) -> bool {
        if let (Some(previous), Some(retry)) = (self.last_attempt_at, self.retry_at) {
            if previous > now {
                self.retry_at = Some(now + (retry - previous).clamp(0, 1800));
                self.last_attempt_at = Some(now);
                return true;
            }
        }
        false
    }
    pub fn accepts_account(&self, account: &str) -> bool {
        self.account.as_deref() == Some(account)
    }
    pub fn unchanged(&self, account: &str, fingerprint: &str) -> bool {
        self.accounts.get(account).is_some_and(|a| {
            a.pending.is_none()
                && a.verified
                    .as_ref()
                    .is_some_and(|v| v.fingerprint == fingerprint)
        })
    }
    pub fn begin_attempt(&mut self) -> Result<(), String> {
        if self.attempts >= 4 {
            self.blocked = true;
            self.status = "failed".into();
            self.message =
                "Batas percobaan tercapai. Periksa koneksi dan tekan Periksa & coba lagi.".into();
            return Err(self.message.clone());
        }
        self.attempts += 1;
        self.retry_at = None;
        Ok(())
    }
    pub fn due(&self, now: DateTime<FixedOffset>) -> bool {
        self.config.enabled
            && !self.blocked
            && self.retry_at.is_none_or(|at| at <= now.timestamp())
            && ((self.attempts > 0 && self.retry_at.is_some())
                || !self
                    .handled_slots
                    .contains(&slot_key(self.config.latest(now)))
                || self
                    .account
                    .as_ref()
                    .and_then(|a| self.accounts.get(a))
                    .is_some_and(|a| a.pending.is_some()))
    }
    pub fn finish_slot(&mut self, now: DateTime<FixedOffset>) {
        let key = slot_key(self.config.latest(now));
        if !self.handled_slots.contains(&key) {
            self.handled_slots.push(key);
        }
        if self.handled_slots.len() > 32 {
            self.handled_slots.remove(0);
        }
        self.attempts = 0;
        self.retry_at = None;
        self.blocked = false;
    }
    pub fn fail(&mut self, error: &str, now: i64) {
        self.attempts = self.attempts.max(1);
        let message = error.to_lowercase();
        let auth = !message.contains("internet")
            && (message.contains("hubungkan")
                || message.contains("izin")
                || message.contains("menolak akses")
                || message.contains("invalid_grant"));
        let delay = [60, 300, 1800].get((self.attempts - 1) as usize).copied();
        self.blocked = auth || delay.is_none();
        self.retry_at = if self.blocked {
            None
        } else {
            delay.map(|s| now + s)
        };
        self.status = if auth {
            "reconnect"
        } else if self.blocked {
            "failed"
        } else {
            "deferred"
        }
        .into();
        self.message = error.into();
    }
    pub fn reconfigure(
        &mut self,
        config: Config,
        account: Option<String>,
        email: Option<String>,
        now: DateTime<FixedOffset>,
    ) {
        self.config = config;
        self.account = account;
        self.email = email;
        self.handled_slots.clear();
        self.finish_slot(now);
        self.status = if self.config.enabled {
            "waiting"
        } else {
            "disabled"
        }
        .into();
        self.message = String::new();
    }
}
pub fn load(directory: &Path) -> Result<Schedule, String> {
    let path = directory.join("schedule.json");
    if !path.exists() {
        return Ok(Schedule::default());
    }
    let state: Schedule =
        serde_json::from_slice(&fs::read(path).map_err(|_| "Status jadwal tidak dapat dibaca.")?)
            .map_err(|_| {
            "Status jadwal rusak. Backup otomatis dihentikan; jangan menghapus file cadangan."
                .to_string()
        })?;
    state.config.validate()?;
    Ok(state)
}
pub fn save(directory: &Path, state: &Schedule) -> Result<(), String> {
    let temporary = directory.join("schedule.tmp");
    let mut file = File::create(&temporary).map_err(|_| "Status jadwal tidak dapat ditulis.")?;
    file.write_all(&serde_json::to_vec(state).map_err(|_| "Status jadwal tidak valid.")?)
        .and_then(|_| file.sync_all())
        .map_err(|_| "Status jadwal belum tersimpan.")?;
    fs::rename(temporary, directory.join("schedule.json"))
        .map_err(|_| "Status jadwal tidak dapat disimpan.".into())
}
/// OS advisory lock; released on process exit/crash. All upload entry points must hold this.
pub fn claim(directory: &Path) -> Result<File, String> {
    claim_named(directory, "execution.lock")
}
pub fn claim_upload(directory: &Path) -> Result<File, String> {
    claim_named(directory, "upload.lock")
}
fn claim_named(directory: &Path, name: &str) -> Result<File, String> {
    let file = OpenOptions::new()
        .create(true)
        .truncate(false)
        .read(true)
        .write(true)
        .open(directory.join(name))
        .map_err(|_| "Kunci backup tidak dapat dibuka.")?;
    file.try_lock()
        .map_err(|_| "Backup Drive sedang berjalan. Tunggu hingga selesai.".to_string())?;
    Ok(file)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn verified_retry_clears_only_its_operation_and_account_switch_requires_consent() {
        let mut s = Schedule::default();
        s.config.enabled = true;
        s.account = Some("a".into());
        let op = Operation {
            id: "pending-a".into(),
            account: "a".into(),
            folder: "folder-a".into(),
            device: "device".into(),
            remote_id: Some("fixed-a".into()),
            archive: None,
            phase: "uploading".into(),
        };
        s.accounts.entry("a".into()).or_default().pending = Some(op);
        s.fail("Periksa internet", 100);
        s.revoke_consent();
        assert!(!s.config.enabled);
        assert_eq!(s.retry_at, None);
        assert_eq!(
            s.accounts["a"].pending.as_ref().unwrap().remote_id,
            Some("fixed-a".into())
        );
        s.record_verified(
            "b",
            Verified {
                fingerprint: "b-hash".into(),
                at: 200,
                file_id: "b-file".into(),
            },
        );
        assert!(s.accounts["a"].pending.is_some());
        assert!(s.accounts["b"].pending.is_none());
        assert!(!s.config.enabled);
        assert_eq!(s.status, "verified");
        assert_eq!(s.retry_at, None);
        assert!(!s.blocked);
        s.record_verified(
            "a",
            Verified {
                fingerprint: "a-hash".into(),
                at: 300,
                file_id: "fixed-a".into(),
            },
        );
        assert!(s.accounts["a"].pending.is_none());
        assert_eq!(s.attempts, 0);
    }
    #[test]
    fn failed_preparation_retries_even_if_current_slot_was_already_handled() {
        let now = now("2026-12-29T10:00:00+07:00");
        let mut s = Schedule::default();
        s.reconfigure(
            Config {
                enabled: true,
                ..Config::default()
            },
            Some("a".into()),
            None,
            now,
        );
        assert!(!s.due(now));
        s.begin_attempt().unwrap();
        s.fail("Periksa internet", now.timestamp());
        assert!(!s.due(now + Duration::seconds(30)));
        assert!(s.due(now + Duration::seconds(61)));
    }
    fn now(s: &str) -> DateTime<FixedOffset> {
        DateTime::parse_from_rfc3339(s).unwrap()
    }
    #[test]
    fn defaults_off_and_daily_weekly_calendar() {
        let mut c = Config::default();
        assert!(!c.enabled);
        assert_eq!(
            slot_key(c.latest(now("2026-12-29T20:59:00+07:00"))),
            "2026-12-28T21:00"
        );
        assert_eq!(
            slot_key(c.latest(now("2026-12-29T21:00:00+07:00"))),
            "2026-12-29T21:00"
        );
        c.frequency = "weekly".into();
        c.weekday = 0;
        assert_eq!(
            slot_key(c.next(now("2026-12-29T22:00:00+07:00"))),
            "2027-01-04T21:00"
        );
    }
    #[test]
    fn restart_catchup_disable_clock_and_timezone() {
        let mut s = Schedule::default();
        let mut c = Config::default();
        c.enabled = true;
        s.reconfigure(c, Some("a".into()), None, now("2026-12-28T22:00:00+07:00"));
        assert!(!s.due(now("2026-12-29T20:00:00+07:00")));
        assert!(s.due(now("2027-01-02T08:00:00+07:00")));
        s.finish_slot(now("2027-01-02T08:00:00+07:00"));
        let mut restarted: Schedule =
            serde_json::from_str(&serde_json::to_string(&s).unwrap()).unwrap();
        assert!(!restarted.due(now("2027-01-02T08:00:00-03:00")));
        assert!(restarted.due(now("2027-01-02T22:00:00-03:00")));
        restarted.config.enabled = false;
        assert!(!restarted.due(now("2027-01-05T22:00:00+07:00")));
    }
    #[test]
    fn retry_is_bounded_auth_stops_immediately() {
        let mut s = Schedule::default();
        for (n, at) in [60, 300, 1800].iter().enumerate() {
            s.begin_attempt().unwrap();
            s.fail("Periksa internet", 100);
            assert_eq!(s.retry_at, Some(100 + at));
            assert_eq!(s.attempts, n as u32 + 1);
        }
        s.begin_attempt().unwrap();
        s.fail("Periksa internet", 100);
        assert!(s.blocked);
        assert_eq!(s.retry_at, None);
        assert!(s.begin_attempt().is_err());
        s = Schedule::default();
        s.fail("Izin Google berakhir. Hubungkan akun kembali.", 100);
        assert!(s.blocked);
        assert_eq!(s.status, "reconnect");
        s = Schedule::default();
        s.fail(
            "Tidak dapat meminta izin Google. Periksa internet dan akun Google lalu coba lagi.",
            100,
        );
        assert!(!s.blocked);
        assert_eq!(s.retry_at, Some(160));
        s = Schedule::default();
        s.fail("Izin file Drive belum diberikan.", 100);
        assert!(s.blocked);
        assert_eq!(s.status, "reconnect");
    }
    #[test]
    fn persistence_and_process_lock() {
        let d = crate::tests::test_directory("schedule-persist");
        let lock = claim(&d).unwrap();
        assert!(claim(&d).is_err());
        let child = std::process::Command::new(std::env::current_exe().unwrap())
            .args([
                "--exact",
                "drive_schedule::tests::lock_child_probe",
                "--nocapture",
            ])
            .env("NOTACOPY_TEST_LOCK_DIRECTORY", &d)
            .output()
            .unwrap();
        assert!(
            child.status.success(),
            "another process must reject the held backup lock"
        );
        let mut s = Schedule::default();
        s.config.enabled = true;
        s.account = Some("a".into());
        save(&d, &s).unwrap();
        s.message = "new".into();
        save(&d, &s).unwrap();
        assert_eq!(load(&d).unwrap().message, "new");
        assert_eq!(load(&d).unwrap().account, Some("a".into()));
        drop(lock);
        assert!(claim(&d).is_ok());
        let _ = fs::remove_dir_all(d);
    }
    #[test]
    fn lock_child_probe() {
        if let Some(path) = std::env::var_os("NOTACOPY_TEST_LOCK_DIRECTORY") {
            assert!(claim(Path::new(&path)).is_err());
        }
    }
    #[test]
    fn account_binding_and_change_detection_are_isolated() {
        let mut s = Schedule::default();
        s.account = Some("a".into());
        s.accounts.entry("a".into()).or_default().verified = Some(Verified {
            fingerprint: "hash".into(),
            at: 10,
            file_id: "file".into(),
        });
        assert!(s.accepts_account("a"));
        assert!(!s.accepts_account("b"));
        assert!(s.unchanged("a", "hash"));
        assert!(!s.unchanged("a", "new"));
        assert!(!s.unchanged("b", "hash"));
        s.reconfigure(
            Config {
                enabled: true,
                ..Config::default()
            },
            Some("b".into()),
            None,
            now("2026-12-29T10:00:00+07:00"),
        );
        assert!(s.accepts_account("b"));
        assert!(s.accounts["a"].verified.is_some());
        assert!(s.accounts.get("b").is_none());
    }
    #[test]
    fn crash_attempts_are_bounded_and_retry_survives_restart() {
        let mut s = Schedule::default();
        for _ in 0..4 {
            s.begin_attempt().unwrap();
            s = serde_json::from_str(&serde_json::to_string(&s).unwrap()).unwrap();
        }
        assert!(s.begin_attempt().is_err());
        let mut s = Schedule::default();
        s.reconfigure(
            Config {
                enabled: true,
                ..Config::default()
            },
            Some("a".into()),
            None,
            now("2026-12-28T10:00:00+07:00"),
        );
        s.begin_attempt().unwrap();
        s.fail(
            "Periksa internet",
            now("2026-12-29T22:00:00+07:00").timestamp(),
        );
        let s: Schedule = serde_json::from_str(&serde_json::to_string(&s).unwrap()).unwrap();
        assert!(!s.due(now("2026-12-29T22:00:30+07:00")));
        assert!(s.due(now("2026-12-29T22:01:01+07:00")));
    }
    #[test]
    fn moving_clock_back_does_not_postpone_retry_forever() {
        let mut s = Schedule::default();
        s.last_attempt_at = Some(1000);
        s.retry_at = Some(1300);
        assert!(s.normalize_clock(100));
        assert_eq!(s.retry_at, Some(400));
        assert!(!s.normalize_clock(150));
        assert_eq!(s.retry_at, Some(400));
    }
}
