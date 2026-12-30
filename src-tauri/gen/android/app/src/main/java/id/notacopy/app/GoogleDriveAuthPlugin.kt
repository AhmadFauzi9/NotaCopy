package id.notacopy.app

import android.accounts.Account
import android.accounts.AccountManager
import android.app.Activity
import android.content.Context
import android.os.Handler
import android.os.Looper
import androidx.activity.result.ActivityResult
import androidx.activity.result.IntentSenderRequest
import androidx.appcompat.app.AppCompatActivity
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
import com.google.android.gms.common.AccountPicker
import com.google.android.gms.common.api.Scope

@InvokeArg
class BackgroundScheduleArgs { var root: String = ""; var enabled: Boolean = false }

@InvokeArg
class DriveAuthorizationArgs { var interactive: Boolean = false; var email: String = ""; var attemptId: String = "" }

/** Tokens cross the private Kotlin/Rust plugin channel only, never the WebView. */
@TauriPlugin
class GoogleDriveAuthPlugin(private val activity: Activity): Plugin(activity) {
  private external fun initializeTls(context: Context)
  private val scope = "https://www.googleapis.com/auth/drive.file"
  private val prefs get() = activity.getSharedPreferences("notacopy-drive-qa", Context.MODE_PRIVATE)
  private val qa get() = activity.packageName == "id.notacopy.app.goal04qa"
  private var pending: Invoke? = null
  private var accessToken: String? = null
  private var authorizedEmail: String? = null
  private var pendingAttemptId: String? = null
  private var candidateAttemptId: String? = null
  private var candidateToken: String? = null
  private var candidateEmail: String? = null
  private val handler = Handler(Looper.getMainLooper())
  private val timeout = Runnable { pending?.let { fail(it, "Izin Google belum selesai. Coba hubungkan kembali.") } }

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
    if (args.interactive && args.attemptId.isBlank()) { invoke.reject("Identitas login tidak tersedia."); return }
    if (!args.interactive && !prefs.getBoolean("connected", false)) { invoke.reject("Hubungkan Akun Google terlebih dahulu."); return }
    if (GoogleApiAvailability.getInstance().isGooglePlayServicesAvailable(activity) != ConnectionResult.SUCCESS) {
      invoke.reject("Google Play Services belum tersedia atau perlu diperbarui."); return
    }
    try { initializeTls(activity.applicationContext) }
    catch (_: LinkageError) { invoke.reject("Komponen koneksi aman Android belum tersedia pada build ini."); return }
    catch (_: Exception) { invoke.reject("Koneksi aman Android belum dapat disiapkan."); return }
    pending = invoke
    pendingAttemptId = if(args.interactive) args.attemptId else null
    handler.postDelayed(timeout, 180000)
    val email = prefs.getString("email", "").orEmpty()
    if (args.interactive) {
      // AuthorizationClient can silently reuse Google's default account. Choose explicitly first.
      val options = AccountPicker.AccountChooserOptions.Builder()
        .setAllowableAccountsTypes(listOf("com.google"))
        .setAlwaysShowAccountPicker(true).build()
      try { startActivityForResult(invoke, AccountPicker.newChooseAccountIntent(options), "accountChosen") }
      catch (_: Exception) { fail(invoke, "Pilihan akun Google belum dapat dibuka.") }
    } else {
      if (email.isBlank()) { fail(invoke, "Hubungkan akun Google kembali untuk memilih akun."); return }
      requestAuthorization(invoke, false, email)
    }
  }

  @ActivityCallback
  private fun accountChosen(invoke: Invoke, result: ActivityResult) {
    if (pending !== invoke) return
    if (result.resultCode != Activity.RESULT_OK) { fail(invoke, "Pemilihan akun Google dibatalkan. Data lokal tetap aman."); return }
    val email = result.data?.getStringExtra(AccountManager.KEY_ACCOUNT_NAME).orEmpty()
    val type = result.data?.getStringExtra(AccountManager.KEY_ACCOUNT_TYPE)
    if (email.isBlank() || type != "com.google") { fail(invoke, "Pilih akun Google yang valid."); return }
    requestAuthorization(invoke, true, email)
  }

  private fun requestAuthorization(invoke: Invoke, interactive: Boolean, email: String) {
    if (pending !== invoke) return
    authorizedEmail = email
    val request = AuthorizationRequest.builder().setRequestedScopes(listOf(Scope(scope)))
      .setAccount(Account(email, "com.google"))
    Identity.getAuthorizationClient(activity).authorize(request.build())
      .addOnSuccessListener { result ->
        if (pending !== invoke) return@addOnSuccessListener
        if (result.hasResolution()) {
          if (!interactive) { fail(invoke, "Izin Google perlu diperbarui. Putuskan lalu hubungkan akun kembali."); return@addOnSuccessListener }
          val resolution = result.pendingIntent
          if (resolution == null) { fail(invoke, "Pilihan akun Google belum tersedia."); return@addOnSuccessListener }
          try { startIntentSenderForResult(invoke, IntentSenderRequest.Builder(resolution.intentSender).build(), "authorizationResult") }
          catch (_: Exception) { fail(invoke, "Pilihan akun Google belum dapat dibuka.") }
        } else complete(invoke, result)
      }.addOnFailureListener { error ->
        val code = (error as? com.google.android.gms.common.api.ApiException)?.statusCode
        fail(invoke, if (code == 403) "Google menolak akses (403). Izin mungkin ditolak atau akun dibatasi. Jika aplikasi masih dalam pengujian, periksa Test users di Google Cloud."
          else if (code == 12500) "Login Google belum berhasil. Periksa izin dan konfigurasi akun. Jika aplikasi masih dalam pengujian, periksa Test users di Google Cloud."
          else if(code == 16 || code == 12501) "Penghubungan akun Google dibatalkan."
          else if (code == 10) "Konfigurasi OAuth Android belum cocok. Periksa package dan SHA-1 di Google Cloud."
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
    if (pendingAttemptId != null) {
      candidateAttemptId = pendingAttemptId; candidateToken = token; candidateEmail = authorizedEmail
    } else accessToken = token
    pendingAttemptId = null
    pending = null; handler.removeCallbacks(timeout)
    invoke.resolve(JSObject().put("access", token))
  }

  private fun fail(invoke: Invoke, message: String) {
    if (pending !== invoke) return
    pending = null; pendingAttemptId = null; authorizedEmail = null; handler.removeCallbacks(timeout); invoke.reject(message)
  }

  @Command
  fun bindAccount(invoke: Invoke) {
    val args = invoke.parseArgs(DriveAuthorizationArgs::class.java)
    val email = args.email
    if (!qa || candidateToken == null || email.isBlank() || args.attemptId != candidateAttemptId) { invoke.reject("Percobaan login sudah berakhir. Hubungkan kembali."); return }
    if (!email.equals(candidateEmail, ignoreCase = true)) { invoke.reject("Akun Google berbeda dari pilihan Anda. Hubungkan kembali."); return }
    // Non-secret account selector only. Google Play Services owns authorization persistence.
    prefs.edit().putString("email", email).putBoolean("connected", true).apply()
    accessToken = candidateToken; authorizedEmail = candidateEmail
    candidateAttemptId = null; candidateToken = null; candidateEmail = null
    invoke.resolve()
  }

  @Command
  fun cancelAuthorization(invoke: Invoke) {
    val id = invoke.parseArgs(DriveAuthorizationArgs::class.java).attemptId
    if (id.isNotBlank() && id == pendingAttemptId) pending?.let { fail(it, "Penghubungan akun Google dibatalkan.") }
    if (id.isNotBlank() && id == candidateAttemptId) { candidateAttemptId = null; candidateToken = null; candidateEmail = null }
    // Keep the valid connected account and Google global sessions intact.
    invoke.resolve()
  }

  override fun onDestroy(activity: AppCompatActivity) {
    pending?.let { fail(it, "Penghubungan akun Google dibatalkan.") }
    handler.removeCallbacks(timeout)
    candidateAttemptId = null; candidateToken = null; candidateEmail = null
    super.onDestroy(activity)
  }

  @Command
  fun clearAccessToken(invoke: Invoke) {
    val token = accessToken; accessToken = null; authorizedEmail = null
    if (token == null) { invoke.resolve(); return }
    Identity.getAuthorizationClient(activity).clearToken(ClearTokenRequest.builder().setToken(token).build())
      .addOnCompleteListener { invoke.resolve() }
  }

  @Command
  fun disconnect(invoke: Invoke) {
    pending?.let { fail(it, "Permintaan izin dibatalkan.") }
    prefs.edit().clear().apply()
    candidateAttemptId = null; candidateToken = null; candidateEmail = null
    val token = accessToken; accessToken = null; authorizedEmail = null
    if (token == null) { invoke.resolve(); return }
    Identity.getAuthorizationClient(activity).clearToken(ClearTokenRequest.builder().setToken(token).build())
      .addOnCompleteListener { invoke.resolve() }
  }

  @Command
  fun backgroundSync(invoke: Invoke) {
    val args=invoke.parseArgs(BackgroundScheduleArgs::class.java)
    Thread { try { DriveBackgroundScheduler.sync(activity.applicationContext,args.root,args.enabled);invoke.resolve() } catch (_:Exception) {invoke.reject("WorkManager belum dapat didaftarkan. Buka kembali Cadangan data dan simpan jadwal.")} }.start()
  }
  @Command
  fun backgroundStatus(invoke: Invoke) {
    Thread { try {invoke.resolve(JSObject(DriveBackgroundScheduler.status(activity.applicationContext).toString()))}catch (_:Exception){invoke.reject("Status WorkManager belum dapat diperiksa.")} }.start()
  }
}
