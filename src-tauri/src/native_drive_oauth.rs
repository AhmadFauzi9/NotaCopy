//! OAuth Desktop uniquement: system browser + loopback + PKCE. Secrets never leave Rust.
use oauth2::{CsrfToken, PkceCodeChallenge};
use serde::Deserialize;
use serde_json::Value;
use std::io::{Read, Write};
use std::net::TcpListener;
use std::time::{Duration, Instant};

const SERVICE: &str = "id.notacopy.driveqa.google";
const WEB_CLIENT: &str = "217919245890-ql1lvb98f8f35vicavuismelrujfd9vm.apps.googleusercontent.com";
pub const SCOPE: &str = "https://www.googleapis.com/auth/drive.file";
#[derive(Deserialize)]
pub struct DesktopConfig {
    pub client_id: String,
    #[serde(default)]
    pub client_secret: String,
}
pub struct Session {
    pub access: String,
    pub expires: Instant,
}
pub struct Grant { pub session: Session, refresh: Option<String> }
pub fn commit(grant: Grant) -> Result<Session,String> {
    let refresh=grant.refresh.as_deref().filter(|s|!s.is_empty()).ok_or("Google belum memberi izin pembaruan sesi. Hubungkan kembali dan setujui izin backup.")?;
    store("refresh",refresh)?; Ok(grant.session)
}

fn entry(name: &str) -> Result<keyring::Entry, String> {
    keyring::Entry::new(SERVICE, name)
        .map_err(|_| "Windows Credential Manager tidak tersedia.".into())
}
pub fn load(name: &str) -> Result<Option<String>, String> {
    match entry(name)?.get_password() {
        Ok(value) => Ok(Some(value)),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(_) => Err("Kredensial Google tidak dapat dibaca dari Windows.".into()),
    }
}
fn store(name: &str, value: &str) -> Result<(), String> {
    entry(name)?
        .set_password(value)
        .map_err(|_| "Kredensial Google tidak dapat disimpan di Windows.".into())
}
pub fn disconnect() -> Result<(), String> {
    match entry("refresh")?.delete_credential() {
        Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
        Err(_) => Err("Kredensial belum berhasil dihapus dari Windows.".into()),
    }
}
pub fn import(bytes: &[u8]) -> Result<String, String> {
    let value: Value =
        serde_json::from_slice(bytes).map_err(|_| "Pilih JSON OAuth Desktop dari Google Cloud.")?;
    let installed = value
        .get("installed")
        .ok_or("Konfigurasi harus bertipe Desktop app, bukan Web application.")?;
    let config: DesktopConfig = serde_json::from_value(installed.clone())
        .map_err(|_| "Client ID Desktop tidak ditemukan.")?;
    if config.client_id == WEB_CLIENT
        || !config.client_id.ends_with(".apps.googleusercontent.com")
        || config.client_id.len() > 180
    {
        return Err(
            "Client ID Browser tidak dapat dipakai. Buat OAuth client baru bertipe Desktop app."
                .into(),
        );
    }
    // Credential Manager has a bounded record size; config and refresh token are separate.
    let text = serde_json::to_string(&installed).map_err(|_| "Konfigurasi tidak dapat dibaca.")?;
    if text.len() > 1200 {
        return Err("File konfigurasi OAuth terlalu besar.".into());
    }
    disconnect()?;
    store("desktop", &text)?;
    Ok(config.client_id)
}
pub fn configured() -> Result<bool, String> {
    Ok(load("desktop")?.is_some())
}
fn config() -> Result<DesktopConfig, String> {
    serde_json::from_str(
        &load("desktop")?.ok_or("Impor konfigurasi OAuth Desktop terlebih dahulu.")?,
    )
    .map_err(|_| "Impor ulang konfigurasi OAuth Desktop.".into())
}
pub fn http() -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .timeout(Duration::from_secs(90))
        .build()
        .map_err(|_| "Koneksi aman tidak dapat disiapkan.".into())
}
pub fn network(_: reqwest::Error) -> String {
    "Tidak dapat terhubung ke Google. Periksa internet lalu coba lagi.".into()
}
async fn token(form: Vec<(&str, String)>, client: &reqwest::Client, persist_refresh: bool) -> Result<Grant, String> {
    let response = client
        .post("https://oauth2.googleapis.com/token")
        .form(&form)
        .send()
        .await
        .map_err(network)?;
    let status = response.status();
    if status.as_u16() == 429 || status.is_server_error() {
        return Err("Layanan Google sementara belum tersedia. Coba lagi nanti.".into());
    }
    let success = status.is_success();
    let value: Value = response
        .json()
        .await
        .map_err(|_| "Jawaban otorisasi Google tidak dapat dibaca.")?;
    if !success {
        if value["error"] == "invalid_grant" {
            if persist_refresh { disconnect()?; }
            return Err("Izin Google berakhir. Hubungkan akun kembali.".into());
        }
        if value["error"] == "access_denied" {return Err(crate::oauth_attempt::denied());}
        return Err(
            "Google menolak otorisasi. Periksa konfigurasi Desktop dan izin akun penguji.".into(),
        );
    }
    let access = value["access_token"]
        .as_str()
        .filter(|v| !v.is_empty())
        .ok_or("Token Google tidak tersedia.")?
        .to_owned();
    let refresh=value["refresh_token"].as_str().map(str::to_owned);
    if persist_refresh {
        if let Some(refresh)=refresh.as_deref() {store("refresh", refresh)?;}
    }
    Ok(Grant {session:Session {
        access,
        expires: Instant::now()
            + Duration::from_secs(
                value["expires_in"]
                    .as_u64()
                    .unwrap_or(300)
                    .min(86400)
                    .saturating_sub(60),
            ),
    },refresh})
}
pub async fn refresh(client: &reqwest::Client) -> Result<Session, String> {
    let config = config()?;
    let refresh = load("refresh")?.ok_or("Hubungkan akun Google terlebih dahulu.")?;
    token(
        vec![
            ("client_id", config.client_id),
            ("client_secret", config.client_secret),
            ("refresh_token", refresh),
            ("grant_type", "refresh_token".into()),
        ],
        client,
        true,
    )
    .await.map(|grant|grant.session)
}
pub fn random_id() -> String {
    CsrfToken::new_random().secret().replace(['-', '_'], "")
}

fn authorization_url(
    client_id: &str,
    redirect: &str,
    state: &str,
    challenge: &str,
) -> Result<reqwest::Url, String> {
    let mut url = reqwest::Url::parse("https://accounts.google.com/o/oauth2/v2/auth")
        .map_err(|_| "Alamat Google tidak valid.")?;
    url.query_pairs_mut().extend_pairs([
        ("client_id", client_id),
        ("redirect_uri", redirect),
        ("response_type", "code"),
        ("scope", SCOPE),
        ("state", state),
        ("code_challenge", challenge),
        ("code_challenge_method", "S256"),
        ("access_type", "offline"),
        ("prompt", "select_account consent"),
    ]);
    Ok(url)
}
pub async fn connect(client: &reqwest::Client, attempt: std::sync::Arc<crate::oauth_attempt::Attempt>) -> Result<Grant, String> {
    attempt.check()?;
    let config = config()?;
    let listener = TcpListener::bind("127.0.0.1:0")
        .map_err(|_| "Callback login Windows tidak dapat dibuka.")?;
    listener
        .set_nonblocking(true)
        .map_err(|_| "Callback login tidak tersedia.")?;
    let port = listener
        .local_addr()
        .map_err(|_| "Port login tidak tersedia.")?
        .port();
    let callback_path = format!("/oauth/{}", random_id());
    let redirect = format!("http://127.0.0.1:{port}{callback_path}");
    let state = CsrfToken::new_random();
    let state_secret = state.secret().clone();
    let (challenge, verifier) = PkceCodeChallenge::new_random_sha256();
    let url = authorization_url(
        &config.client_id,
        &redirect,
        state.secret(),
        challenge.as_str(),
    )?;
    open_browser(url.as_str())?;
    let code = receive_code(listener, port, callback_path, state_secret, attempt.clone()).await?;
    attempt.run(token(
        vec![
            ("client_id", config.client_id),
            ("client_secret", config.client_secret),
            ("code", code),
            ("redirect_uri", redirect),
            ("code_verifier", verifier.secret().clone()),
            ("grant_type", "authorization_code".into()),
        ],
        client,
        false,
    )).await
}
async fn receive_code(listener:TcpListener,port:u16,callback_path:String,state_secret:String,callback_attempt:std::sync::Arc<crate::oauth_attempt::Attempt>)->Result<String,String> {
    tauri::async_runtime::spawn_blocking(move || -> Result<String,String> {
        let start = Instant::now();
        while start.elapsed() < Duration::from_secs(180) {
            callback_attempt.check()?;
            match listener.accept() {
                Ok((mut stream, peer)) => {
                    if !peer.ip().is_loopback() { continue; }
                    let _ = stream.set_read_timeout(Some(Duration::from_millis(200)));
                    let _ = stream.set_write_timeout(Some(Duration::from_millis(200)));
                    let mut request = [0u8;8192];
                    let count = match stream.read(&mut request) { Ok(count) => count, Err(_) => continue };
                    let raw = String::from_utf8_lossy(&request[..count]);
                    let first = raw.lines().next().unwrap_or("");
                    let mut parts = first.split_whitespace();
                    if parts.next()!=Some("GET") { continue; }
                    let target = parts.next().unwrap_or("");
                    let parsed = match reqwest::Url::parse(&format!("http://127.0.0.1:{port}{target}")) { Ok(url)=>url, Err(_)=>continue };
                    if parsed.path()!=callback_path { continue; }
                    let pairs:std::collections::HashMap<_,_> = parsed.query_pairs().into_owned().collect();
                    let returned = CsrfToken::new(pairs.get("state").cloned().unwrap_or_default());
                    if returned != CsrfToken::new(state_secret.clone()) { continue; }
                    callback_attempt.check()?;
                    let text = "Login NotaCopy selesai. Kembali ke aplikasi Windows.";
                    let _=write!(stream,"HTTP/1.1 200 OK\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: {}\r\nConnection: close\r\nCache-Control: no-store\r\n\r\n{}",text.len(),text);
                    if pairs.get("error").is_some_and(|error|error=="access_denied") { return Err(crate::oauth_attempt::denied()); }
                    if pairs.contains_key("error") { return Err("Login Google dibatalkan atau izin belum diberikan.".into()); }
                    return pairs.get("code").cloned().filter(|s| !s.is_empty()).ok_or("Kode login Google tidak tersedia.".into());
                }
                Err(error) if error.kind()==std::io::ErrorKind::WouldBlock => std::thread::sleep(Duration::from_millis(100)),
                Err(_) => return Err("Callback login terputus. Silakan coba lagi.".into()),
            }
        }
        Err("Login belum selesai dalam 3 menit. Silakan hubungkan kembali.".into())
    }).await.map_err(|_| "Login Windows terhenti.")?
}
fn open_browser(url: &str) -> Result<(), String> {
    use std::os::windows::process::CommandExt;
    std::process::Command::new("rundll32.exe")
        .arg("url.dll,FileProtocolHandler")
        .arg(url)
        .creation_flags(0x08000000)
        .spawn()
        .map(|_| ())
        .map_err(|_| "Browser sistem tidak dapat dibuka.".into())
}

#[cfg(test)]
mod tests {
    use super::*;
    fn loopback() -> (TcpListener,u16) {
        let listener=TcpListener::bind("127.0.0.1:0").unwrap();listener.set_nonblocking(true).unwrap();
        let port=listener.local_addr().unwrap().port();(listener,port)
    }
    async fn callback(port:u16,query:&str) {
        let target=format!("GET /callback?{query} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n");
        tauri::async_runtime::spawn_blocking(move || {
            let mut socket=std::net::TcpStream::connect(("127.0.0.1",port)).unwrap();
            socket.set_read_timeout(Some(Duration::from_secs(2))).unwrap();
            socket.write_all(target.as_bytes()).unwrap();
            let mut response=String::new();let _=socket.read_to_string(&mut response);
        }).await.unwrap();
    }
    #[test]
    fn cancelled_loopback_closes_and_old_callback_cannot_complete_reconnect() {
        tauri::async_runtime::block_on(async {
            let control=crate::oauth_attempt::Control::default();let lease=control.begin("old").unwrap();
            let (listener,port)=loopback();
            let task=tauri::async_runtime::spawn(receive_code(listener,port,"/callback".into(),"old-state".into(),lease.attempt.clone()));
            control.cancel("old").unwrap();
            assert_eq!(tokio::time::timeout(Duration::from_secs(2),task).await.unwrap().unwrap().unwrap_err(),crate::oauth_attempt::CANCELLED);
            assert!(std::net::TcpStream::connect(("127.0.0.1",port)).is_err());drop(lease);
            let next=control.begin("new").unwrap();let (listener,port)=loopback();
            let task=tauri::async_runtime::spawn(receive_code(listener,port,"/callback".into(),"new-state".into(),next.attempt.clone()));
            callback(port,"state=old-state&code=stale-test-code").await;
            callback(port,"state=new-state&code=current-test-code").await;
            assert_eq!(tokio::time::timeout(Duration::from_secs(2),task).await.unwrap().unwrap().unwrap(),"current-test-code");
            next.committing().unwrap();
        });
    }
    #[test]
    fn callback_denial_and_no_callback_timeout_release_listener() {
        tauri::async_runtime::block_on(async {
            let control=crate::oauth_attempt::Control::default();let lease=control.begin("denied").unwrap();let (listener,port)=loopback();
            let task=tauri::async_runtime::spawn(receive_code(listener,port,"/callback".into(),"state".into(),lease.attempt.clone()));
            callback(port,"state=state&error=access_denied").await;
            let error=tokio::time::timeout(Duration::from_secs(2),task).await.unwrap().unwrap().unwrap_err();
            assert!(error.contains("access_denied")&&error.contains("mungkin")&&error.contains("Test users"));drop(lease);
            let lease=control.begin_for("timeout",Duration::ZERO).unwrap();let (listener,port)=loopback();
            assert_eq!(receive_code(listener,port,"/callback".into(),"state".into(),lease.attempt.clone()).await.unwrap_err(),crate::oauth_attempt::TIMED_OUT);
            assert!(std::net::TcpStream::connect(("127.0.0.1",port)).is_err());
        });
    }
    #[test]
    fn interactive_reconnect_always_requests_chooser_without_old_account_hint() {
        for state in ["state-a", "state-b"] {
            let url = authorization_url(
                "desktop.apps.googleusercontent.com",
                "http://127.0.0.1:1234/oauth/callback",
                state,
                "pkce",
            )
            .unwrap();
            let pairs: std::collections::HashMap<_, _> = url.query_pairs().into_owned().collect();
            assert_eq!(pairs["prompt"], "select_account consent");
            assert_eq!(pairs["scope"], SCOPE);
            assert_eq!(pairs["code_challenge_method"], "S256");
            assert!(!pairs.contains_key("login_hint"));
            assert!(!pairs.contains_key("authuser"));
        }
    }
    #[test]
    fn reject_web_config_and_existing_browser_id() {
        assert!(import(br#"{"web":{"client_id":"anything"}}"#)
            .unwrap_err()
            .contains("Desktop"));
        assert!(import(
            serde_json::to_string(&serde_json::json!({"installed":{"client_id":WEB_CLIENT}}))
                .unwrap()
                .as_bytes()
        )
        .unwrap_err()
        .contains("Browser"));
        assert!(random_id().chars().all(|c| c.is_ascii_alphanumeric()));
    }
    #[test]
    #[ignore = "Uses an isolated temporary Windows Credential Manager entry"]
    fn windows_credential_persists_when_entry_is_reopened() {
        let name = format!("test-{}", random_id());
        store(&name, "qa-test-not-a-real-token").unwrap();
        let result = load(&name);
        let deleted = entry(&name).unwrap().delete_credential();
        assert_eq!(result.unwrap().as_deref(), Some("qa-test-not-a-real-token"));
        deleted.unwrap();
        assert!(load(&name).unwrap().is_none());
    }
}
