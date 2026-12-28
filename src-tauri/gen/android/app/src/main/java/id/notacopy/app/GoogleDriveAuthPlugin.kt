package id.notacopy.app

import android.accounts.Account
import android.app.Activity
import android.content.Context
import android.os.Handler
import android.os.Looper
import androidx.activity.result.ActivityResult
import androidx.activity.result.IntentSenderRequest
import app.tauri.annotation.ActivityCallback
import app.tauri.annotation.Command
import app.tauri.annotation.InvokeArg
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSObject
import app.tauri.plugin.Plugin
import com.google.android.gms.auth.api.identity.AuthorizationRequest
import com.google.android.gms.auth.api.identity.AuthorizationResult
import com.google.android.gms.auth.api.identity.ClearTokenRequest
import com.google.android.gms.auth.api.identity.Identity
import com.google.android.gms.common.GoogleApiAvailability
import com.google.android.gms.common.ConnectionResult
import com.google.android.gms.common.api.Scope

@InvokeArg
class DriveAuthorizationArgs { var interactive: Boolean = false; var email: String = "" }

/** Tokens cross the private Kotlin/Rust plugin channel only, never the WebView. */
@TauriPlugin
class GoogleDriveAuthPlugin(private val activity: Activity): Plugin(activity) {
  private external fun initializeTls(context: Context)
  private val scope = "https://www.googleapis.com/auth/drive.file"
  private val prefs get() = activity.getSharedPreferences("notacopy-drive-qa", Context.MODE_PRIVATE)
  private val qa get() = activity.packageName == "id.notacopy.app.goal04qa"
  private var pending: Invoke? = null
  private var accessToken: String? = null
  private val handler = Handler(Looper.getMainLooper())
  private val timeout = Runnable { pending?.reject("Izin Google belum selesai. Coba hubungkan kembali."); pending = null }

  @Command
  fun status(invoke: Invoke) {
    invoke.resolve(JSObject().put("configured", true).put("connected", qa && prefs.getBoolean("connected", false))
      .put("email", prefs.getString("email", "")).put("qa", qa).put("platform", "Android"))
  }

  @Command
  fun authorize(invoke: Invoke) {
    if (!qa) { invoke.reject("Google Drive Android hanya tersedia pada aplikasi QA."); return }
    if (pending != null) { invoke.reject("Permintaan izin Google masih terbuka."); return }
    val args = invoke.parseArgs(DriveAuthorizationArgs::class.java)
    if (!args.interactive && !prefs.getBoolean("connected", false)) { invoke.reject("Hubungkan Akun Google terlebih dahulu."); return }
    if (GoogleApiAvailability.getInstance().isGooglePlayServicesAvailable(activity) != ConnectionResult.SUCCESS) {
      invoke.reject("Google Play Services belum tersedia atau perlu diperbarui."); return
    }
    try { initializeTls(activity.applicationContext) }
    catch (_: LinkageError) { invoke.reject("Komponen koneksi aman Android belum tersedia pada build ini."); return }
    catch (_: Exception) { invoke.reject("Koneksi aman Android belum dapat disiapkan."); return }
    pending = invoke
    handler.postDelayed(timeout, 180000)
    val request = AuthorizationRequest.builder().setRequestedScopes(listOf(Scope(scope)))
    val email = prefs.getString("email", "").orEmpty()
    if (email.isNotBlank()) request.setAccount(Account(email, "com.google"))
    Identity.getAuthorizationClient(activity).authorize(request.build())
      .addOnSuccessListener { result ->
        if (pending !== invoke) return@addOnSuccessListener
        if (result.hasResolution()) {
          if (!args.interactive) { fail(invoke, "Izin Google perlu diperbarui. Putuskan lalu hubungkan akun kembali."); return@addOnSuccessListener }
          val resolution = result.pendingIntent
          if (resolution == null) { fail(invoke, "Pilihan akun Google belum tersedia."); return@addOnSuccessListener }
          try { startIntentSenderForResult(invoke, IntentSenderRequest.Builder(resolution.intentSender).build(), "authorizationResult") }
          catch (_: Exception) { fail(invoke, "Pilihan akun Google belum dapat dibuka.") }
        } else complete(invoke, result)
      }.addOnFailureListener { error ->
        val code = (error as? com.google.android.gms.common.api.ApiException)?.statusCode
        fail(invoke, if (code == 10) "Konfigurasi OAuth Android belum cocok. Periksa package dan SHA-1 di Google Cloud."
          else "Tidak dapat meminta izin Google. Periksa internet dan akun Google lalu coba lagi.")
      }
  }

  @ActivityCallback
  private fun authorizationResult(invoke: Invoke, result: ActivityResult) {
    if (pending !== invoke) return
    if (result.resultCode != Activity.RESULT_OK) { fail(invoke, "Login Google dibatalkan. Data lokal tetap aman."); return }
    try { complete(invoke, Identity.getAuthorizationClient(activity).getAuthorizationResultFromIntent(result.data)) }
    catch (_: Exception) { fail(invoke, "Izin Google belum diberikan. Coba hubungkan kembali.") }
  }

  private fun complete(invoke: Invoke, result: AuthorizationResult) {
    if (pending !== invoke) return
    val token = result.accessToken
    if (token.isNullOrBlank() || !result.grantedScopes.contains(scope)) {
      fail(invoke, "Izin file Drive belum diberikan."); return
    }
    accessToken = token
    pending = null; handler.removeCallbacks(timeout)
    invoke.resolve(JSObject().put("access", token))
  }

  private fun fail(invoke: Invoke, message: String) {
    if (pending !== invoke) return
    pending = null; handler.removeCallbacks(timeout); invoke.reject(message)
  }

  @Command
  fun bindAccount(invoke: Invoke) {
    val email = invoke.parseArgs(DriveAuthorizationArgs::class.java).email
    if (!qa || accessToken == null || email.isBlank()) { invoke.reject("Akun Google belum dapat dikonfirmasi."); return }
    // Non-secret account selector only. Google Play Services owns authorization persistence.
    prefs.edit().putString("email", email).putBoolean("connected", true).apply()
    invoke.resolve()
  }

  @Command
  fun disconnect(invoke: Invoke) {
    pending?.let { fail(it, "Permintaan izin dibatalkan.") }
    prefs.edit().clear().apply()
    val token = accessToken; accessToken = null
    if (token == null) { invoke.resolve(); return }
    Identity.getAuthorizationClient(activity).clearToken(ClearTokenRequest.builder().setToken(token).build())
      .addOnCompleteListener { invoke.resolve() }
  }
}
