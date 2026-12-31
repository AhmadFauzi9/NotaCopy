param(
 [string]$FrontendConfig='src-tauri/target/qa019-final-r3/assets.conf.json',
 [string]$LogPath='src-tauri/target/qa019-independent/android-r4-explicit-feature-build.log',
 [string]$FeatureEvidence='src-tauri/target/qa019-independent/android-r4-feature-verification.json'
)
$ErrorActionPreference='Stop'
if(-not (Test-Path -LiteralPath $FrontendConfig)){throw 'Konfigurasi frontend beku tidak ditemukan'}
$qaStart=Get-Date
$env:NOTACOPY_ANDROID_QA='1'
$env:CARGO_BUILD_JOBS='2'
# Android/Gradle must receive this CLI feature explicitly; config alone is insufficient.
$qaPreference=$ErrorActionPreference
try{
 $ErrorActionPreference='Continue'
 & pnpm.cmd tauri android build --target aarch64 --apk --features drive-android-qa --config src-tauri/tauri.android-driveqa.conf.json --config $FrontendConfig --ci *> $LogPath
 $qaExit=$LASTEXITCODE
}finally{$ErrorActionPreference=$qaPreference}
if($qaExit-ne 0){throw "Build Android gagal; lihat $LogPath"}
$qaFingerprint=Get-ChildItem -Path 'src-tauri/target/aarch64-linux-android/release/build/notacopy/*/fingerprint/lib-notacopy_lib.json'|Sort-Object LastWriteTime -Descending|Select-Object -First 1
if(-not $qaFingerprint){throw 'Fingerprint kompilasi Android tidak ditemukan'}
$qaBuild=Get-Content -LiteralPath $qaFingerprint.FullName -Raw -Encoding UTF8|ConvertFrom-Json
if($qaBuild.features -notmatch '"drive-android-qa"'){throw 'Build ditolak: fitur Drive Android tidak aktif pada kompilasi terbaru'}
[pscustomobject]@{started=$qaStart.ToUniversalTime().ToString('o');finished=(Get-Date).ToUniversalTime().ToString('o');features=$qaBuild.features;fingerprint=$qaFingerprint.FullName;status='PASS_AUTO';scope='compiled feature assertion; runtime requires device test'}|ConvertTo-Json|Set-Content -LiteralPath $FeatureEvidence -Encoding UTF8
