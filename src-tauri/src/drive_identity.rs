//! Non-secret, last verified Google identity; never a replacement for credential checks.
use serde_json::{json, Value};
use std::{fs, path::Path};
pub fn remember(directory: &Path, user: &Value) -> Result<(), String> {
    let id = user["user"]["permissionId"]
        .as_str()
        .filter(|v| !v.is_empty())
        .ok_or("Identitas akun Google belum tersedia.")?;
    let email = user["user"]["emailAddress"]
        .as_str()
        .filter(|v| !v.is_empty())
        .ok_or("Email akun Google belum tersedia.")?;
    super::native_drive::persist(
        &directory.join("account.json"),
        &json!({"accountId":id,"email":email}),
    )
}
pub fn forget(directory: &Path) -> Result<(), String> {
    match fs::remove_file(directory.join("account.json")) {
        Ok(()) => Ok(()),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(()),
        Err(_) => Err("Identitas akun lokal belum dapat dilepas.".into()),
    }
}
#[cfg(any(target_os="windows",test))]
pub fn status(directory: &Path, configured: bool, credential: bool) -> Result<Value, String> {
    let path = directory.join("account.json");
    let identity: Value = if path.exists() {
        serde_json::from_slice(
            &fs::read(path).map_err(|_| "Identitas akun lokal tidak dapat dibaca.")?,
        )
        .map_err(|_| "Identitas akun lokal tidak valid.")?
    } else {
        // Upgrade from 0.1.2: its scheduler kept the last known identity, but the Windows panel did not.
        let schedule = crate::drive_schedule::load(directory)?;
        if credential {
            json!({"email":schedule.email,"accountId":schedule.account})
        } else {
            json!({})
        }
    };
    let reconnect = crate::drive_schedule::load(directory)
        .ok()
        .is_some_and(|s| {
            s.status == "reconnect" && s.account.as_deref() == identity["accountId"].as_str()
        });
    Ok(
        json!({"configured":configured,"connected":credential,"email":identity["email"],"accountId":identity["accountId"],"authState":if credential&&!reconnect{"connected"}else if identity["email"].is_string(){"reconnect"}else{"disconnected"}}),
    )
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn identity_survives_offline_restart_but_not_explicit_disconnect() {
        let d = crate::tests::test_directory("drive-offline-identity");
        remember(
            &d,
            &json!({"user":{"permissionId":"a","emailAddress":"a@example.test"}}),
        )
        .unwrap();
        let offline = status(&d, true, true).unwrap();
        assert_eq!(offline["email"], "a@example.test");
        assert_eq!(offline["connected"], true);
        assert_eq!(status(&d, true, false).unwrap()["authState"], "reconnect");
        forget(&d).unwrap();
        assert_eq!(
            status(&d, true, false).unwrap()["authState"],
            "disconnected"
        );
        remember(
            &d,
            &json!({"user":{"permissionId":"b","emailAddress":"b@example.test"}}),
        )
        .unwrap();
        assert_eq!(status(&d, true, true).unwrap()["accountId"], "b");
        let _ = fs::remove_dir_all(d);
    }
}
