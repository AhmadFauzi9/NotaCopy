package id.notacopy.app

import android.content.Context

/** Private JNI boundary; no token in WebView, WorkData or logs. */
class BackgroundBackupBridge {
    external fun initializeTls(context: Context)
    external fun run(root: String, token: String, job: String, epoch: String): String
    external fun plan(root: String): String
    external fun failure(root: String, epoch: String, auth: Boolean)
    companion object { init { System.loadLibrary("notacopy_lib") } }
}
