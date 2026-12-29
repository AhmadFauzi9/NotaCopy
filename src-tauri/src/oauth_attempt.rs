//! One interactive OAuth attempt, independent of the Drive upload mutex. No credentials here.
use std::{
    future::{poll_fn, Future},
    pin::pin,
    sync::{
        atomic::{AtomicBool, Ordering},
        Arc, Mutex,
    },
    task::Poll,
    time::{Duration, Instant},
};
use tokio::sync::Notify;
pub const CANCELLED: &str = "Penghubungan akun Google dibatalkan.";
pub const TIMED_OUT: &str =
    "Penghubungan belum selesai dalam 3 menit. Coba hubungkan kembali atau periksa internet.";
#[derive(Clone, Default)]
pub struct Control(Arc<Mutex<Option<Arc<Attempt>>>>);
pub struct Attempt {
    pub id: String,
    cancelled: AtomicBool,
    committing: AtomicBool,
    done: AtomicBool,
    wake: Notify,
    finished: Notify,
    deadline: Instant,
}
pub struct Lease {
    owner: Control,
    pub attempt: Arc<Attempt>,
}
impl Control {
    pub fn begin(&self, id: &str) -> Result<Lease, String> {
        self.begin_for(id, Duration::from_secs(180))
    }
    pub(super) fn begin_for(&self, id: &str, timeout: Duration) -> Result<Lease, String> {
        if id.is_empty()
            || id.len() > 100
            || !id.chars().all(|c| c.is_ascii_alphanumeric() || c == '-')
        {
            return Err("Identitas percobaan login tidak valid.".into());
        }
        let mut current = self.0.lock().map_err(|_| "Status login tidak tersedia.")?;
        if current.is_some() {
            return Err(
                "Penghubungan Google masih berlangsung. Batalkan atau tunggu hingga selesai."
                    .into(),
            );
        }
        let attempt = Arc::new(Attempt {
            id: id.into(),
            cancelled: AtomicBool::new(false),
            committing: AtomicBool::new(false),
            done: AtomicBool::new(false),
            wake: Notify::new(),
            finished: Notify::new(),
            deadline: Instant::now() + timeout,
        });
        *current = Some(attempt.clone());
        Ok(Lease {
            owner: self.clone(),
            attempt,
        })
    }
    pub fn cancel(&self, id: &str) -> Option<Arc<Attempt>> {
        let current = self.0.lock().ok()?;
        let attempt = current
            .as_ref()
            .filter(|a| a.id == id && !a.committing.load(Ordering::SeqCst))?;
        attempt.cancelled.store(true, Ordering::SeqCst);
        attempt.wake.notify_one();
        Some(attempt.clone())
    }
}
impl Attempt {
    pub fn check(&self) -> Result<(), String> {
        if self.cancelled.load(Ordering::SeqCst) {
            Err(CANCELLED.into())
        } else if Instant::now() >= self.deadline {
            Err(TIMED_OUT.into())
        } else {
            Ok(())
        }
    }
    pub async fn run<T>(
        &self,
        future: impl Future<Output = Result<T, String>>,
    ) -> Result<T, String> {
        self.check()?;
        let mut future = pin!(future);
        let mut wake = pin!(self.wake.notified());
        tokio::time::timeout_at(
            self.deadline.into(),
            poll_fn(|cx| {
                let _ = wake.as_mut().poll(cx);
                if let Err(error) = self.check() {
                    return Poll::Ready(Err(error));
                }
                future.as_mut().poll(cx)
            }),
        )
        .await
        .map_err(|_| TIMED_OUT.to_string())?
    }
    pub async fn wait_finished(&self) -> Result<(), String> {
        let mut wake = pin!(self.finished.notified());
        tokio::time::timeout(
            Duration::from_secs(10),
            poll_fn(|cx| {
                let _ = wake.as_mut().poll(cx);
                if self.done.load(Ordering::SeqCst) {
                    Poll::Ready(())
                } else {
                    Poll::Pending
                }
            }),
        )
        .await
        .map_err(|_| "Pembatalan login masih diselesaikan. Coba lagi sebentar.".to_string())
    }
}
impl Lease {
    #[cfg(any(target_os = "windows", test))]
    pub fn commit<T>(&self, persist: impl FnOnce() -> Result<T, String>) -> Result<T, String> {
        self.committing()?;
        persist()
    }
    /// Linearization point: after this, cancellation reports 'already finishing' rather than
    /// falsely claiming success while OS credential persistence is committing.
    pub fn committing(&self) -> Result<(), String> {
        let current = self
            .owner
            .0
            .lock()
            .map_err(|_| "Status login tidak tersedia.")?;
        if !current
            .as_ref()
            .is_some_and(|a| Arc::ptr_eq(a, &self.attempt))
        {
            return Err(CANCELLED.into());
        }
        self.attempt.check()?;
        self.attempt.committing.store(true, Ordering::SeqCst);
        Ok(())
    }
}
impl Drop for Lease {
    fn drop(&mut self) {
        self.attempt.cancelled.store(true, Ordering::SeqCst);
        self.attempt.wake.notify_one();
        if let Ok(mut current) = self.owner.0.lock() {
            if current
                .as_ref()
                .is_some_and(|a| Arc::ptr_eq(a, &self.attempt))
            {
                *current = None;
            }
        }
        self.attempt.done.store(true, Ordering::SeqCst);
        self.attempt.finished.notify_waiters();
    }
}
pub fn denied() -> String {
    "Google menolak akses (access_denied). Izin mungkin ditolak atau akun dibatasi. Jika aplikasi masih dalam pengujian, periksa daftar Test users di Google Cloud.".into()
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn cancel_reconnect_stale_callback_and_active_credentials_are_isolated() {
        tauri::async_runtime::block_on(async {
            let control = Control::default();
            let old = control.begin("attempt-a").unwrap();
            assert!(control.begin("duplicate").is_err());
            let mut active_credential = "account-existing";
            let cancelled = control.cancel("attempt-a").unwrap();
            assert_eq!(
                old.attempt
                    .run(async { Ok("candidate-token") })
                    .await
                    .unwrap_err(),
                CANCELLED
            );
            assert!(old
                .commit(|| {
                    active_credential = "cancelled-account";
                    Ok(())
                })
                .is_err());
            drop(old);
            cancelled.wait_finished().await.unwrap();
            let new = control.begin("attempt-b").unwrap();
            assert!(control.cancel("attempt-a").is_none());
            assert!(cancelled.check().is_err());
            assert_eq!(active_credential, "account-existing");
            new.attempt.check().unwrap();
            new.commit(|| {
                active_credential = "new-account";
                Ok(())
            })
            .unwrap();
            assert_eq!(active_credential, "new-account");
            assert!(control.cancel("attempt-b").is_none());
        });
    }
    #[test]
    fn cancel_racing_commit_has_one_winner_and_never_persists_a_cancelled_candidate() {
        for _ in 0..32 {
            let control = Control::default();
            let lease = control.begin("race").unwrap();
            let gate = Arc::new(std::sync::Barrier::new(2));
            let other = gate.clone();
            let handle = std::thread::spawn(move || {
                other.wait();
                control.cancel("race").is_some()
            });
            let mut credential = "previous";
            gate.wait();
            let result = lease.commit(|| {
                credential = "candidate";
                Ok(())
            });
            let cancelled = handle.join().unwrap();
            if cancelled {
                assert!(result.is_err());
                assert_eq!(credential, "previous");
            } else {
                assert!(result.is_ok());
                assert_eq!(credential, "candidate");
            }
        }
    }
    #[test]
    fn cancelled_network_future_is_dropped_and_timeout_does_not_commit() {
        tauri::async_runtime::block_on(async {
            let control = Control::default();
            let lease = control.begin("network").unwrap();
            let signal = lease.attempt.clone();
            let (entered, ready) = tokio::sync::oneshot::channel();
            let task = tauri::async_runtime::spawn(async move {
                signal
                    .run(async {
                        let _ = entered.send(());
                        std::future::pending::<Result<(), String>>().await
                    })
                    .await
            });
            ready.await.unwrap();
            control.cancel("network").unwrap();
            assert_eq!(
                tokio::time::timeout(Duration::from_secs(2), task)
                    .await
                    .unwrap()
                    .unwrap()
                    .unwrap_err(),
                CANCELLED
            );
            drop(lease);
            let expired = control.begin_for("timeout", Duration::ZERO).unwrap();
            assert_eq!(
                expired.attempt.run(async { Ok(()) }).await.unwrap_err(),
                TIMED_OUT
            );
            assert!(expired.committing().is_err());
        });
    }
}
