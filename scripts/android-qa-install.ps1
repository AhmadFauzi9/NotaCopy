param(
    [string]$ApkPath = "$PSScriptRoot\..\src-tauri\gen\android\app\build\outputs\apk\universal\debug\app-universal-debug.apk"
)
$ErrorActionPreference = 'Stop'
$sdkPath = [Environment]::GetEnvironmentVariable('ANDROID_HOME', 'User')
if (-not $sdkPath) { throw 'ANDROID_HOME belum dikonfigurasi.' }
$adbPath = Join-Path $sdkPath 'platform-tools\adb.exe'
$aaptPath = Join-Path $sdkPath 'build-tools\37.0.0\aapt.exe'
if (-not (Test-Path -LiteralPath $ApkPath)) { throw 'APK QA belum tersedia.' }
$badging = & $aaptPath dump badging $ApkPath
if ($LASTEXITCODE -ne 0) { throw 'Identitas APK tidak dapat diperiksa.' }
if (-not ($badging -match "^package: name='id.notacopy.app.goal04qa' ")) {
    throw 'Instalasi ditolak: APK bukan paket QA id.notacopy.app.goal04qa.'
}
& $adbPath get-state
if ($LASTEXITCODE -ne 0) { throw 'Hubungkan satu HP dan izinkan USB debugging.' }
& $adbPath install -r $ApkPath
if ($LASTEXITCODE -ne 0) { throw 'Instalasi gagal. Periksa izin pemasangan pada HP.' }
& $adbPath shell am start -n 'id.notacopy.app.goal04qa/id.notacopy.app.MainActivity'
if ($LASTEXITCODE -ne 0) { throw 'Aplikasi QA belum dapat dibuka.' }
