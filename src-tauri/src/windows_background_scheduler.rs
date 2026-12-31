//! Per-user Task Scheduler registration. No SYSTEM/password/S4U, no shell interpolation.
use serde_json::{json, Value};
use std::os::windows::process::CommandExt;
use std::{
    fs,
    path::Path,
    process::{Command, Output},
};
fn cmd(program: &str, args: &[&str]) -> Result<Output, String> {
    Command::new(
        std::path::PathBuf::from(
            std::env::var_os("WINDIR").unwrap_or_else(|| r"C:\Windows".into()),
        )
        .join("System32")
        .join(program),
    )
    .args(args)
    .creation_flags(0x08000000)
    .output()
    .map_err(|_| "Task Scheduler Windows belum dapat diakses.".into())
}
fn sid() -> Result<String, String> {
    let o = cmd("whoami.exe", &["/user", "/fo", "csv", "/nh"])?;
    String::from_utf8_lossy(&o.stdout)
        .split('"')
        .find(|v| {
            v.starts_with("S-1-")
                && v.chars()
                    .all(|c| c.is_ascii_digit() || c == 'S' || c == '-')
        })
        .map(str::to_owned)
        .ok_or("Identitas pengguna Windows belum tersedia.".into())
}
fn name(sid: &str) -> String {
    format!("NotaCopy-Drive-QA-Backup-{sid}")
}
fn xml_escape(s: &str) -> String {
    s.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
        .replace('\'', "&apos;")
}
// Task Scheduler removes default-valued <Enabled>true</Enabled> elements when
// exporting XML. Their absence means enabled, not an unregistered task.
fn exported_task_enabled(xml: &str) -> bool {
    let compact: String = xml.chars().filter(|c| !c.is_ascii_whitespace()).collect();
    compact.starts_with("<?xml")
        && compact.contains("<Task")
        && compact.ends_with("</Task>")
        && !compact.contains("<Enabled>false</Enabled>")
        && !compact.contains("<Enabled>0</Enabled>")
}
pub fn definition(exe: &str, sid: &str) -> String {
    format!(
        r#"<?xml version="1.0" encoding="UTF-16"?><Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task"><RegistrationInfo><Description>Cadangan NotaCopy Drive QA milik pengguna Windows.</Description></RegistrationInfo><Triggers><CalendarTrigger><Repetition><Interval>PT1M</Interval><Duration>P1D</Duration><StopAtDurationEnd>false</StopAtDurationEnd></Repetition><StartBoundary>2026-01-01T00:00:00</StartBoundary><Enabled>true</Enabled><ScheduleByDay><DaysInterval>1</DaysInterval></ScheduleByDay></CalendarTrigger><LogonTrigger><Enabled>true</Enabled><UserId>{sid}</UserId></LogonTrigger></Triggers><Principals><Principal id="Owner"><UserId>{sid}</UserId><LogonType>InteractiveToken</LogonType><RunLevel>LeastPrivilege</RunLevel></Principal></Principals><Settings><MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy><DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries><StopIfGoingOnBatteries>false</StopIfGoingOnBatteries><StartWhenAvailable>true</StartWhenAvailable><ExecutionTimeLimit>PT8M</ExecutionTimeLimit><Enabled>true</Enabled></Settings><Actions Context="Owner"><Exec><Command>{exe}</Command><Arguments>--background-backup</Arguments></Exec></Actions></Task>"#,
        sid = xml_escape(sid),
        exe = xml_escape(exe)
    )
}
pub fn sync(directory: &Path, enabled: bool) -> Result<(), String> {
    let sid = sid()?;
    let name = name(&sid);
    let exists = cmd("schtasks.exe", &["/Query", "/TN", &name, "/XML"])?;
    if !enabled {
        if exists.status.success()
            && !cmd("schtasks.exe", &["/Delete", "/TN", &name, "/F"])?
                .status
                .success()
        {
            return Err(
                "Task backup belum dapat dibatalkan. Jadwal internal sudah dinonaktifkan.".into(),
            );
        }
        return Ok(());
    }
    let exe = std::env::current_exe().map_err(|_| "Lokasi aplikasi belum tersedia.")?;
    let xml = definition(&exe.to_string_lossy(), &sid);
    // Registration is idempotent, including executable-path repair after update.
    if exists.status.success() {
        let actual = String::from_utf8_lossy(&exists.stdout);
        if actual.contains(&xml_escape(&exe.to_string_lossy()))
            && actual.contains("--background-backup")
            && exported_task_enabled(&actual)
            && actual.contains("InteractiveToken")
            && actual.contains(&sid)
            && actual.contains("IgnoreNew")
        {
            return Ok(());
        }
    }
    let path = directory.join("background-task.xml");
    let mut bytes = vec![255, 254];
    for c in xml.encode_utf16() {
        bytes.extend(c.to_le_bytes())
    }
    fs::write(&path, bytes).map_err(|_| "Definisi task gagal disimpan.")?;
    let o = cmd(
        "schtasks.exe",
        &[
            "/Create",
            "/TN",
            &name,
            "/XML",
            &path.to_string_lossy(),
            "/F",
        ],
    )?;
    if !o.status.success() {
        return Err("Task backup Windows gagal didaftarkan. Periksa izin Task Scheduler untuk pengguna ini.".into());
    }
    Ok(())
}
pub fn status(directory: &Path) -> Value {
    let registered = sid()
        .and_then(|sid| cmd("schtasks.exe", &["/Query", "/TN", &name(&sid), "/XML"]))
        .is_ok_and(|o| {
            o.status.success()
                && exported_task_enabled(&String::from_utf8_lossy(&o.stdout))
        });
    let last = fs::read(directory.join("background-last.json"))
        .ok()
        .and_then(|b| serde_json::from_slice::<Value>(&b).ok());
    json!({"platform":"Windows Task Scheduler","registered":registered,"lastRun":last,"message":if registered{"Berjalan tanpa membuka NotaCopy selama pengguna Windows sudah login."}else{"Task background belum terdaftar/aktif. Simpan jadwal untuk mendaftarkan ulang."}})
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn exported_default_enabled_task_is_active() {
        let xml = r#"<?xml version="1.0"?><Task><Settings></Settings><Triggers><CalendarTrigger/></Triggers></Task>"#;
        assert!(exported_task_enabled(xml));
        assert!(exported_task_enabled(&definition("notacopy.exe", "S-1-5-21-42")));
    }
    #[test]
    fn exported_disabled_task_or_trigger_is_not_active() {
        for element in ["<Enabled>false</Enabled>", "<Enabled> false </Enabled>", "<Enabled>0</Enabled>"] {
            assert!(!exported_task_enabled(&format!("<?xml version=\"1.0\"?><Task><Settings>{element}</Settings></Task>")));
            assert!(!exported_task_enabled(&format!("<?xml version=\"1.0\"?><Task><Triggers><CalendarTrigger>{element}</CalendarTrigger></Triggers></Task>")));
        }
        assert!(!exported_task_enabled("ERROR: task not found"));
        assert!(!exported_task_enabled("<?xml version=\"1.0\"?><Task>"));
    }
    #[test]
    fn actual_windows_export_with_default_enabled_is_active() {
        // Windows /Query /XML omits true Enabled values in both Settings and triggers.
        let xml = r#"<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
<Settings><MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy></Settings>
<Triggers><CalendarTrigger><ScheduleByDay><DaysInterval>1</DaysInterval></ScheduleByDay></CalendarTrigger><LogonTrigger/></Triggers>
<Actions><Exec><Command>notacopy.exe</Command><Arguments>--background-backup</Arguments></Exec></Actions></Task>"#;
        assert!(exported_task_enabled(xml));
    }
    #[test]
    fn task_uses_user_token_no_password_and_quotes_xml() {
        let x = definition(r#"C:\Program Files\A&B\NotaCopy.exe"#, "S-1-5-21-42");
        assert!(x.contains("A&amp;B"));
        for part in [
            "InteractiveToken",
            "IgnoreNew",
            "StartWhenAvailable",
            "--background-backup",
            "PT1M",
        ] {
            assert!(x.contains(part))
        }
        assert!(!x.contains("Password") && !x.contains("S4U") && !x.contains("SYSTEM"));
        assert_eq!(name("S-1-5-21-42"), name("S-1-5-21-42"));
    }
}
