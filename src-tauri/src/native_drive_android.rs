//! Google Play Services owns authorization persistence. No app refresh token/secret.
use serde::Deserialize;
use serde_json::{json, Value};
use std::time::Duration;
use tauri::{
    plugin::{PluginHandle, TauriPlugin},
    AppHandle, Manager,
};

struct AndroidAuth(PluginHandle<tauri::Wry>);
pub struct Session {
    pub access: String,
}
pub fn init() -> TauriPlugin<tauri::Wry> {
    tauri::plugin::Builder::<tauri::Wry>::new("google-drive-auth")
        .setup(|app, api| {
            app.manage(AndroidAuth(api.register_android_plugin(
                "id.notacopy.app",
                "GoogleDriveAuthPlugin",
            )?));
            Ok(())
        })
        .build()
}
async fn call(app: &AppHandle, command: &str, payload: Value) -> Result<Value, String> {
    app.state::<AndroidAuth>()
        .0
        .run_mobile_plugin_async(command, payload)
        .await
        .map_err(|error| error.to_string())
}
pub async fn status(app: &AppHandle) -> Result<Value, String> {
    call(app, "status", json!({})).await
}
pub async fn disconnect(app: &AppHandle) -> Result<(), String> {
    call(app, "disconnect", json!({})).await?;
    Ok(())
}
pub async fn clear_access(app:&AppHandle)->Result<(),String>{call(app,"clearAccessToken",json!({})).await?;Ok(())}
pub async fn bind_attempt(app:&AppHandle,email:&str,id:&str)->Result<(),String>{
    call(app,"bindAccount",json!({"email":email,"attemptId":id})).await?; Ok(())
}
pub async fn cancel_attempt(app:&AppHandle,id:&str)->Result<(),String>{
    tokio::time::timeout(Duration::from_secs(5),call(app,"cancelAuthorization",json!({"attemptId":id}))).await
        .map_err(|_|"Pembatalan izin Google belum selesai.".to_string())??; Ok(())
}
pub async fn authorize_attempt(app:&AppHandle,id:&str)->Result<Session,String>{
    #[derive(Deserialize)] struct Access {access:String}
    let result=app.state::<AndroidAuth>().0.run_mobile_plugin_async::<Access>("authorize",json!({"interactive":true,"attemptId":id})).await.map_err(|error|error.to_string())?;
    if result.access.is_empty(){return Err("Izin Google belum tersedia.".into());}
    Ok(Session{access:result.access})
}
pub async fn authorize(app: &AppHandle, interactive: bool) -> Result<Session, String> {
    #[derive(Deserialize)]
    struct Access {
        access: String,
    }
    let result = app
        .state::<AndroidAuth>()
        .0
        .run_mobile_plugin_async::<Access>("authorize", json!({"interactive":interactive}))
        .await
        .map_err(|error| error.to_string())?;
    if result.access.is_empty() {
        return Err("Izin Google belum tersedia.".into());
    }
    Ok(Session {
        access: result.access,
    })
}

// Initialize the Android system certificate verifier before any Drive HTTPS request.
#[jni::jni_mangle("id.notacopy.app.GoogleDriveAuthPlugin")]
pub fn initializeTls<'caller>(
    mut unowned_env: jni::EnvUnowned<'caller>,
    _instance: jni::objects::JObject<'caller>,
    context: jni::objects::JObject<'caller>,
) {
    unowned_env
        .with_env(|env| rustls_platform_verifier::android::init_with_env(env, context))
        .resolve::<jni::errors::ThrowRuntimeExAndDefault>();
}
pub fn random_id() -> String {
    oauth2::CsrfToken::new_random().secret().clone()
}
pub fn network(_: reqwest::Error) -> String {
    "Tidak dapat terhubung ke Google. Periksa internet lalu coba lagi.".into()
}
pub fn http() -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .timeout(Duration::from_secs(90))
        .build()
        .map_err(|_| "Koneksi aman tidak dapat disiapkan.".into())
}

pub async fn background_sync(app:&AppHandle,root:&std::path::Path,enabled:bool)->Result<(),String>{call(app,"backgroundSync",json!({"root":root,"enabled":enabled})).await?;Ok(())}
pub async fn background_status(app:&AppHandle)->Result<Value,String>{call(app,"backgroundStatus",json!({})).await}
