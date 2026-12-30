//! Background JNI does not create a Tauri app, Activity or WebView.
use jni::{
    objects::{JObject, JString},
    EnvUnowned,
};
use serde_json::json;
#[jni::jni_mangle("id.notacopy.app.BackgroundBackupBridge")]
pub fn initializeTls<'a>(
    mut unowned: EnvUnowned<'a>,
    _instance: JObject<'a>,
    context: JObject<'a>,
) {
    unowned
        .with_env(|env| rustls_platform_verifier::android::init_with_env(env, context))
        .resolve::<jni::errors::ThrowRuntimeExAndDefault>();
}
#[jni::jni_mangle("id.notacopy.app.BackgroundBackupBridge")]
pub fn run<'a>(
    mut unowned: EnvUnowned<'a>,
    _instance: JObject<'a>,
    root: JString<'a>,
    token: JString<'a>,
    job: JString<'a>,
    epoch: JString<'a>,
) -> JString<'a> {
    unowned
        .with_env(|env| {
            let root: String = root.try_to_string(env)?;
            let token: String = token.try_to_string(env)?;
            let job: String = job.try_to_string(env)?;
            let epoch: String = epoch.try_to_string(env)?;
            let path = std::path::PathBuf::from(root);
            let result = if cfg!(feature = "drive-android-qa")
                && path.file_name().is_some_and(|n| n == "id.notacopy.app.goal04qa")
                && path.join("notacopy.db").is_file()
            {
                tauri::async_runtime::block_on(crate::native_drive::background_run(
                    &path,
                    Some(token),
                    Some((job, epoch)),
                ))
            } else {
                Err("Konteks QA belum tersedia.".into())
            };
            let receipt = match result {
                Ok(v) => json!({"ok":true,"status":v["status"]}),
                Err(_) => json!({"ok":false,"status":"failed"}),
            };
            env.new_string(receipt.to_string())
        })
        .resolve::<jni::errors::ThrowRuntimeExAndDefault>()
}

#[jni::jni_mangle("id.notacopy.app.BackgroundBackupBridge")]
pub fn plan<'a>(
    mut unowned: EnvUnowned<'a>,
    _instance: JObject<'a>,
    root: JString<'a>,
) -> JString<'a> {
    unowned
        .with_env(|env| {
            let root: String = root.try_to_string(env)?;
            let result = crate::background_backup::plan(std::path::Path::new(&root));
            env.new_string(result.to_string())
        })
        .resolve::<jni::errors::ThrowRuntimeExAndDefault>()
}

#[jni::jni_mangle("id.notacopy.app.BackgroundBackupBridge")]
pub fn failure<'a>(
    mut unowned: EnvUnowned<'a>,
    _instance: JObject<'a>,
    root: JString<'a>,
    epoch: JString<'a>,
    auth: jni::sys::jboolean,
) {
    unowned
        .with_env(|env| {
            let root: String = root.try_to_string(env)?;
            let epoch: String = epoch.try_to_string(env)?;
            let _ = crate::background_backup::external_failure(
                std::path::Path::new(&root),
                &epoch,
                auth,
            );
            Ok::<(), jni::errors::Error>(())
        })
        .resolve::<jni::errors::ThrowRuntimeExAndDefault>();
}
