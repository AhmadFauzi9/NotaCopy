# Add project specific ProGuard rules here.
-keep class id.notacopy.app.GoogleDriveAuthPlugin { *; }
-keep class id.notacopy.app.DriveAuthorizationArgs { *; }
-keep,includedescriptorclasses class org.rustls.platformverifier.** { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# If your project uses WebView with JS, uncomment the following
# and specify the fully qualified class name to the JavaScript interface
# class:
#-keepclassmembers class fqcn.of.javascript.interface.for.webview {
#   public *;
#}

# Uncomment this to preserve the line number information for
# debugging stack traces.
#-keepattributes SourceFile,LineNumberTable

# If you keep the line number information, uncomment this to
# hide the original source file name.
#-renamesourcefileattribute SourceFile

-keep class id.notacopy.app.BackgroundScheduleArgs { *; }
-keep class id.notacopy.app.BackgroundBackupBridge { *; }
-keep class id.notacopy.app.DriveBackupWorker { *; }
# Room loads this generated database using reflection during WorkManager startup.
# Keep its public no-argument constructor in optimized release APKs.
-keep class androidx.work.impl.WorkDatabase_Impl {
    public <init>();
}
