package id.notacopy.app

import android.accounts.Account
import android.content.Context
import androidx.work.*
import com.google.android.gms.auth.api.identity.AuthorizationRequest
import com.google.android.gms.auth.api.identity.Identity
import com.google.android.gms.common.api.Scope
import com.google.android.gms.tasks.Tasks
import org.json.JSONObject
import java.io.File
import java.util.concurrent.TimeUnit

/** Default application process, no Activity or WebView. WorkManager owns reboot persistence. */
class DriveBackupWorker(context: Context, params: WorkerParameters): Worker(context, params) {
    override fun doWork(): Result {
        val context = applicationContext
        if (context.packageName != "id.notacopy.app.goal04qa") return Result.failure()
        val root = DriveBackgroundScheduler.root(context) ?: return Result.success()
        val bridge = BackgroundBackupBridge()
        File(root,"drive-qa/cancel-$id").delete()
        if(isStopped) return Result.success()
        val generation = File(root, "drive-qa/background-generation").let { if(it.exists()) it.readText() else "legacy" }
        try {
            val plan = JSONObject(bridge.plan(root))
            if (!plan.optBoolean("enabled") || plan.optBoolean("blocked")) return Result.success()
            val at = plan.optLong("dueAt", Long.MAX_VALUE)
            if (at > System.currentTimeMillis()/1000 + 1) { DriveBackgroundScheduler.ensureWake(context, root); return Result.success() }
            if (isStopped) return Result.success()
            val prefs = context.getSharedPreferences("notacopy-drive-qa", Context.MODE_PRIVATE)
            val email = prefs.getString("email", "").orEmpty()
            if (!prefs.getBoolean("connected", false) || email.isBlank()) { DriveBackgroundScheduler.authRequired(root,generation); return Result.success() }
            val request = AuthorizationRequest.builder().setAccount(Account(email, "com.google"))
                .setRequestedScopes(listOf(Scope("https://www.googleapis.com/auth/drive.file"))).build()
            val auth = try { Tasks.await(Identity.getAuthorizationClient(context).authorize(request), 60, TimeUnit.SECONDS) }
                catch (error: java.util.concurrent.ExecutionException) { throw (error.cause ?: error) }
            if (auth.hasResolution() || auth.accessToken.isNullOrBlank()) { DriveBackgroundScheduler.authRequired(root,generation); return Result.success() }
            if (isStopped || generation != File(root, "drive-qa/background-generation").let { if(it.exists()) it.readText() else "legacy" }) return Result.success()
            bridge.initializeTls(context)
            val result = JSONObject(bridge.run(root, auth.accessToken!!, id.toString(), generation))
            DriveBackgroundScheduler.receipt(root, result.optBoolean("ok"), result.optString("status", "failed"))
            if(result.optString("status") == "deferred") { try { Tasks.await(Identity.getAuthorizationClient(context).clearToken(com.google.android.gms.auth.api.identity.ClearTokenRequest.builder().setToken(auth.accessToken!!).build()),10,TimeUnit.SECONDS) } catch (_: Exception) { } }
            if (!isStopped) DriveBackgroundScheduler.ensureWake(context, root, append = true)
            return if(result.optBoolean("ok")) Result.success() else Result.retry()
        } catch (error: com.google.android.gms.common.api.ApiException) {
            val auth = error.statusCode in listOf(4, 6, 16, 12500, 12501)
            bridge.failure(root,generation,auth)
            if(!isStopped) DriveBackgroundScheduler.ensureWake(context,root,append=true)
            return Result.success()
        } catch (_: Exception) {
            // Never log exception bodies: Google errors can contain sensitive values.
            bridge.failure(root,generation,false)
            DriveBackgroundScheduler.receipt(root, false, "deferred")
            if(!isStopped) DriveBackgroundScheduler.ensureWake(context,root,append=true)
            return Result.success()
        }
    }
    override fun onStopped() {
        // Cooperative cancellation at native transfer checkpoints; preserve ambiguous upload journal.
        try { DriveBackgroundScheduler.root(applicationContext)?.let { File(it,"drive-qa/cancel-$id").writeText("cancelled") } } catch (_:Exception) { /* OS may stop the process; journal remains recoverable. */ }
    }
}
