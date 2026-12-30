package id.notacopy.app

import android.content.Context
import androidx.work.Configuration
import androidx.work.WorkManager
import androidx.work.testing.SynchronousExecutor
import androidx.work.testing.WorkManagerTestInitHelper
import org.junit.Assert.*
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [33])
class DriveBackgroundSchedulerTest {
    private lateinit var context: Context
    @Before fun setup() {
        context = RuntimeEnvironment.getApplication()
        WorkManagerTestInitHelper.initializeTestWorkManager(context,
            Configuration.Builder().setExecutor(SynchronousExecutor()).build())
    }
    @Test fun registration_update_disable_are_unique_without_running_native_code() {
        val wm = WorkManager.getInstance(context)
        val due = System.currentTimeMillis()/1000+3600
        DriveBackgroundScheduler.register(context,true,due)
        DriveBackgroundScheduler.register(context,true,due+7200)
        assertEquals(1,wm.getWorkInfosForUniqueWork("notacopy-drive-qa-background-reconcile").get().count{!it.state.isFinished})
        assertEquals(1,wm.getWorkInfosForUniqueWork("notacopy-drive-qa-background-wake").get().count{!it.state.isFinished})
        DriveBackgroundScheduler.register(context,false,null)
        assertTrue(wm.getWorkInfosForUniqueWork("notacopy-drive-qa-background-reconcile").get().all{it.state.isFinished})
        assertTrue(wm.getWorkInfosForUniqueWork("notacopy-drive-qa-background-wake").get().all{it.state.isFinished})
    }
    @Test fun retry_reconcile_does_not_add_second_pending_wake() {
        val wm=WorkManager.getInstance(context)
        DriveBackgroundScheduler.register(context,true,System.currentTimeMillis()/1000+60)
        DriveBackgroundScheduler.enqueueWake(context,System.currentTimeMillis()/1000+300,true)
        DriveBackgroundScheduler.enqueueWake(context,System.currentTimeMillis()/1000+600,true)
        assertEquals(1,wm.getWorkInfosForUniqueWork("notacopy-drive-qa-background-wake").get().count{!it.state.isFinished})
        // JVM WorkManager test: not a native Android execution or real Google test.
    }

    @Test fun tauri_config_root_is_private_application_data_directory_not_bundle_subdirectory() {
        val prefs=context.getSharedPreferences("notacopy-background-qa",Context.MODE_PRIVATE)
        prefs.edit().putString("root",context.dataDir.path).commit()
        assertEquals(context.dataDir.path,DriveBackgroundScheduler.root(context))
        prefs.edit().putString("root",java.io.File(context.dataDir,"id.notacopy.app").path).commit()
        assertNull(DriveBackgroundScheduler.root(context))
        prefs.edit().putString("root",context.cacheDir.path).commit()
        assertNull(DriveBackgroundScheduler.root(context))
        prefs.edit().putString("root",context.dataDir.parentFile!!.path).commit()
        assertNull(DriveBackgroundScheduler.root(context))
    }
}
