$ErrorActionPreference='Stop'
$qaRoot=Split-Path -Parent $PSScriptRoot
$qaOut=Join-Path $qaRoot 'src-tauri/target/qa019-final-r7'
$qaApk=Join-Path $qaRoot 'src-tauri/target/qa-delivery/qa-0.1.9-r7-code1014-2026-12-31/NotaCopy-QA-0.1.9-Android-ARM64-code1014-r7.apk'
$qaResult=@{at=(Get-Date).ToUniversalTime().ToString('o');exitCode=1;version='0.1.9';versionCode=1014}
try{
 & (Join-Path $PSScriptRoot 'verify-android-drive-apk.ps1') -ApkPath $qaApk -FrontendPath (Join-Path $qaOut 'frontend') -ExpectedVersion '0.1.9' -ExpectedVersionCode 1014 -ExpectedBackgroundScheduler *> (Join-Path $qaOut 'android-verification.log')
 $qaFeature=Get-Content -LiteralPath (Join-Path $qaOut 'android-feature-verification.json') -Raw -Encoding UTF8|ConvertFrom-Json
 if($qaFeature.features -notmatch 'drive-android-qa'){throw 'Compiled feature assertion missing'}
 $qaResult.exitCode=0;$qaResult.status='PASS_AUTO';$qaResult.sha256=(Get-FileHash -LiteralPath $qaApk -Algorithm SHA256).Hash
 $qaResult.scope='Package/version/signature/ARM64/ZIP+ELF16KB/JNI/TLS/Worker/releaseDEXconstructor/frozenr7JS+CSS;notdeviceinstallorruntime'
}catch{$qaResult.status='FAIL';$qaResult.error=$_.Exception.Message;throw}
finally{$qaResult|ConvertTo-Json|Set-Content -LiteralPath (Join-Path $qaOut 'android-verification-result.json') -Encoding UTF8}
$qaResult|ConvertTo-Json
