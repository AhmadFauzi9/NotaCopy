package id.notacopy.app

import android.content.Context
import androidx.work.*
import org.json.JSONObject
import java.io.File
import java.util.concurrent.TimeUnit

object DriveBackgroundScheduler {
    private const val PERIODIC = "notacopy-drive-qa-background-reconcile"
    private const val WAKE = "notacopy-drive-qa-background-wake"
    private const val PREFS = "notacopy-background-qa"
    fun root(context: Context): String? {
        if(context.packageName != "id.notacopy.app.goal04qa") return null
        val path=context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("root", null) ?: return null
        val file=File(path).canonicalFile
        // Tauri Android config_dir is the application dataDir itself, not dataDir/bundleIdentifier.
        if(file != context.dataDir.canonicalFile) return null
        return path
    }
    fun sync(context: Context, path: String, enabled: Boolean) {
        check(context.packageName == "id.notacopy.app.goal04qa")
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("root",path).commit()
        check(root(context) != null)
        val plan=if(enabled) JSONObject(BackgroundBackupBridge().plan(path)) else JSONObject()
        register(context,enabled,if(plan.has("dueAt")&&!plan.isNull("dueAt")) plan.getLong("dueAt") else null)
    }
    @Synchronized
    internal fun register(context: Context, enabled: Boolean, dueAt: Long?) {
        val wm=WorkManager.getInstance(context)
        if(!enabled) {
            wm.cancelUniqueWork(PERIODIC).result.get(10,TimeUnit.SECONDS)
            wm.cancelUniqueWork(WAKE).result.get(10,TimeUnit.SECONDS)
            return
        }
        val periodic=PeriodicWorkRequestBuilder<DriveBackupWorker>(15,TimeUnit.MINUTES)
            .setInitialDelay(15,TimeUnit.MINUTES)
            .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
            .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 1, TimeUnit.MINUTES).build()
        wm.enqueueUniquePeriodicWork(PERIODIC,ExistingPeriodicWorkPolicy.UPDATE,periodic).result.get(10,TimeUnit.SECONDS)
        // Changes invalidate pending wake timing, while the persisted journal still owns retries/slots.
        wm.cancelUniqueWork(WAKE).result.get(10,TimeUnit.SECONDS)
        if(dueAt!=null) enqueueWake(context,dueAt,false)
    }
    fun ensureWake(context: Context, path: String, append: Boolean=false) {
        val p=JSONObject(BackgroundBackupBridge().plan(path))
        if(!p.optBoolean("enabled") || p.optBoolean("blocked") || !p.has("dueAt") || p.isNull("dueAt")) return
        enqueueWake(context,p.getLong("dueAt"),append)
    }
    @Synchronized
    internal fun enqueueWake(context: Context, dueAt: Long, append: Boolean) {
        val wm=WorkManager.getInstance(context)
        if(append && wm.getWorkInfosForUniqueWork(WAKE).get(10,TimeUnit.SECONDS).any{it.state == WorkInfo.State.ENQUEUED || it.state == WorkInfo.State.BLOCKED}) return
        val delay=(dueAt-System.currentTimeMillis()/1000).coerceAtLeast(30)
        val request=OneTimeWorkRequestBuilder<DriveBackupWorker>().setInitialDelay(delay,TimeUnit.SECONDS)
            .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
            .setBackoffCriteria(BackoffPolicy.EXPONENTIAL,1,TimeUnit.MINUTES).build()
        wm.enqueueUniqueWork(WAKE,if(append) ExistingWorkPolicy.APPEND_OR_REPLACE else ExistingWorkPolicy.KEEP,request).result.get(10,TimeUnit.SECONDS)
    }
    fun status(context: Context): JSONObject {
        val wm=WorkManager.getInstance(context)
        val active=(wm.getWorkInfosForUniqueWork(PERIODIC).get(10,TimeUnit.SECONDS)+wm.getWorkInfosForUniqueWork(WAKE).get(10,TimeUnit.SECONDS)).any{!it.state.isFinished}
        val last=root(context)?.let{File(it,"drive-qa/background-last.json") }?.takeIf{it.exists()}?.let{try{JSONObject(it.readText())}catch(_:Exception){null}}
        return JSONObject().put("platform","Android WorkManager").put("registered",active).put("lastRun",last)
            .put("message",if(active) "Berjalan saat aplikasi ditutup normal; waktu dapat ditunda sistem. Tidak dijamin setelah force stop." else "Pekerjaan background belum aktif. Simpan jadwal untuk mendaftarkan ulang.")
    }
    fun receipt(root: String,ok: Boolean,status: String) {
        val dir=File(root,"drive-qa"); val tmp=File(dir,"background-last-android.tmp")
        tmp.writeText(JSONObject().put("at",System.currentTimeMillis()/1000).put("ok",ok).put("status",status).toString())
        android.system.Os.rename(tmp.path,File(dir,"background-last.json").path)
    }
    fun authRequired(root: String, epoch: String) { BackgroundBackupBridge().failure(root,epoch,true);receipt(root,false,"reconnect") }
}
