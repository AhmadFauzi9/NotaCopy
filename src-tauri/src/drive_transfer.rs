//! Restartable transfer protocol; platform IO is injected, shared by manual and scheduled uploads.
use crate::drive_schedule::Operation;
use serde_json::Value;
pub trait Port {
    fn check(&self) -> Result<(), String>;
    fn checkpoint(&mut self, operation: &Operation) -> Result<(), String>;
    async fn allocate(&mut self) -> Result<String, String>;
    async fn exists(&mut self, id: &str) -> Result<bool, String>;
    async fn upload(&mut self, operation: &Operation) -> Result<(), String>;
    async fn verify(&mut self, operation: &Operation) -> Result<Value, String>;
}
pub async fn transfer(op: &mut Operation, port: &mut impl Port) -> Result<Value, String> {
    port.check()?;
    if op.remote_id.is_none() {
        op.remote_id = Some(port.allocate().await?);
        port.checkpoint(op)?;
    }
    let id = op
        .remote_id
        .as_ref()
        .ok_or("ID Drive belum tersimpan.")?
        .clone();
    port.check()?;
    if !port.exists(&id).await? {
        op.phase = "uploading".into();
        port.checkpoint(op)?;
        port.check()?;
        port.upload(op).await?;
    }
    op.phase = "verifying".into();
    port.checkpoint(op)?;
    port.check()?;
    let checked = port.verify(op).await?;
    let created = op.archive.as_ref().ok_or("Snapshot belum tersimpan.")?;
    if checked["sha256"] != created["sha256"] || checked["bytes"] != created["bytes"] {
        return Err(
            "Isi backup Drive berbeda dari snapshot. Backup belum dinyatakan berhasil.".into(),
        );
    }
    port.check()?;
    Ok(checked)
}
#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    #[derive(Default)]
    struct Fake {
        exists: bool,
        uploads: u32,
        allocations: u32,
        fail_upload: bool,
        bad_hash: bool,
        cancel: bool,
        saved: Option<Operation>,
    }
    impl Port for Fake {
        fn check(&self) -> Result<(), String> {
            if self.cancel {
                Err("dibatalkan".into())
            } else {
                Ok(())
            }
        }
        fn checkpoint(&mut self, op: &Operation) -> Result<(), String> {
            self.saved = Some(op.clone());
            Ok(())
        }
        async fn allocate(&mut self) -> Result<String, String> {
            self.allocations += 1;
            Ok("fixed-id".into())
        }
        async fn exists(&mut self, _: &str) -> Result<bool, String> {
            Ok(self.exists)
        }
        async fn upload(&mut self, _: &Operation) -> Result<(), String> {
            self.uploads += 1;
            self.exists = true;
            if self.fail_upload {
                Err("koneksi putus setelah server menyimpan".into())
            } else {
                Ok(())
            }
        }
        async fn verify(&mut self, _: &Operation) -> Result<Value, String> {
            Ok(json!({"sha256":if self.bad_hash{"bad"}else{"hash"},"bytes":20}))
        }
    }
    fn op() -> Operation {
        Operation {
            id: "op".into(),
            account: "a".into(),
            folder: "folder".into(),
            device: "device".into(),
            remote_id: None,
            archive: Some(json!({"sha256":"hash","bytes":20})),
            phase: "prepared".into(),
        }
    }
    #[test]
    fn ambiguous_upload_restart_reconciles_without_duplicate() {
        tauri::async_runtime::block_on(async {
            let mut op = op();
            let mut io = Fake {
                fail_upload: true,
                ..Default::default()
            };
            assert!(transfer(&mut op, &mut io).await.is_err());
            assert_eq!(io.uploads, 1);
            let mut restored = io.saved.clone().unwrap();
            io.fail_upload = false;
            transfer(&mut restored, &mut io).await.unwrap();
            assert_eq!(io.uploads, 1);
            assert_eq!(io.allocations, 1);
            assert_eq!(restored.remote_id, Some("fixed-id".into()));
        });
    }
    #[test]
    fn checksum_error_and_cancellation_never_report_success() {
        tauri::async_runtime::block_on(async {
            assert!(transfer(
                &mut op(),
                &mut Fake {
                    bad_hash: true,
                    ..Default::default()
                }
            )
            .await
            .is_err());
            let mut io = Fake {
                cancel: true,
                ..Default::default()
            };
            assert!(transfer(&mut op(), &mut io).await.is_err());
            assert_eq!(io.uploads, 0);
            assert_eq!(io.allocations, 0);
        });
    }
}
