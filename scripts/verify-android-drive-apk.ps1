param([Parameter(Mandatory=$true)][string]$ApkPath,[string]$FrontendPath,[string]$ExpectedVersion,[int]$ExpectedVersionCode,[switch]$ExpectedBackgroundScheduler)
$ErrorActionPreference='Stop'
$driveWorkspace=Split-Path -Parent $PSScriptRoot
if(-not $FrontendPath){$FrontendPath=Join-Path $driveWorkspace 'dist'}
$driveSdk=$env:ANDROID_HOME
if(-not $driveSdk){throw 'ANDROID_HOME belum tersedia.'}
$driveTools=Join-Path $driveSdk 'build-tools/37.0.0'
$driveApk=(Resolve-Path -LiteralPath $ApkPath).Path
$badging=& (Join-Path $driveTools 'aapt.exe') dump badging $driveApk
if($LASTEXITCODE -ne 0){throw 'Manifest APK tidak dapat diperiksa.'}
if(-not ($badging -match "^package: name='id.notacopy.app.goal04qa' ")){throw 'APK bukan package QA.'}
$versionLine=($badging | Where-Object {$_ -match '^package:'} | Select-Object -First 1)
$actualVersion=[regex]::Match($versionLine,"versionName='([^']+)'").Groups[1].Value
$actualCode=[int][regex]::Match($versionLine,"versionCode='([0-9]+)'").Groups[1].Value
if($ExpectedVersion -and $actualVersion -ne $ExpectedVersion){throw 'Versi APK tidak sesuai delivery.'}
if($ExpectedVersionCode -and $actualCode -ne $ExpectedVersionCode){throw 'Version code APK tidak sesuai delivery.'}
if(-not ($badging -match "^native-code: 'arm64-v8a'$")){throw 'APK harus ARM64 saja.'}
# Windows PowerShell turns Java stderr warnings into terminating errors under Stop,
# even when apksigner exits successfully. Preserve warnings and check its exit code.
$signaturePreference=$ErrorActionPreference
try{
 $ErrorActionPreference='Continue'
 $signature=@(& (Join-Path $driveTools 'apksigner.bat') verify --verbose --print-certs $driveApk 2>&1)
 $signatureExit=$LASTEXITCODE
}finally{$ErrorActionPreference=$signaturePreference}
foreach($notice in ($signature | Where-Object {$_ -is [Management.Automation.ErrorRecord]})){Write-Warning ([string]$notice)}
if($signatureExit -ne 0){throw 'Signature APK tidak valid.'}
if(-not ($signature -match 'certificate SHA-1 digest: d22f29f040b572ecad955183365e81a6f125318a')){throw 'Sertifikat APK tidak cocok OAuth Android QA.'}
& (Join-Path $driveTools 'zipalign.exe') -c -P 16 4 $driveApk
if($LASTEXITCODE -ne 0){throw 'Alignment APK tidak valid.'}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive=[IO.Compression.ZipFile]::OpenRead($driveApk)
try{
 $entries=@($archive.Entries)
 $library=$entries | Where-Object FullName -eq 'lib/arm64-v8a/libnotacopy_lib.so'
 if(-not $library){throw 'Library aplikasi tidak ditemukan.'}
 $nativeMemory=[IO.MemoryStream]::new()
 $nativeStream=$library.Open()
 try{$nativeStream.CopyTo($nativeMemory)}finally{$nativeStream.Dispose()}
 $nativeBytes=$nativeMemory.ToArray();$nativeMemory.Dispose()
 if($nativeBytes.Length -lt 64 -or $nativeBytes[4] -ne 2 -or $nativeBytes[5] -ne 1){throw 'Library bukan ELF64 little-endian.'}
 $programOffset=[BitConverter]::ToUInt64($nativeBytes,32)
 $programSize=[BitConverter]::ToUInt16($nativeBytes,54)
 $programCount=[BitConverter]::ToUInt16($nativeBytes,56)
 $loadCount=0
 for($programIndex=0;$programIndex -lt $programCount;$programIndex++){
  $offset=[int]($programOffset+$programIndex*$programSize)
  if([BitConverter]::ToUInt32($nativeBytes,$offset) -eq 1){
   $loadCount++
   if([BitConverter]::ToUInt64($nativeBytes,$offset+48) -lt 16384){throw 'Segment LOAD ELF belum aligned 16 KB.'}
  }
 }
 if($loadCount -eq 0){throw 'Segment LOAD ELF tidak ditemukan.'}
 $symbols=[Text.Encoding]::ASCII.GetString($nativeBytes)
 if(-not $symbols.Contains('Java_id_notacopy_app_GoogleDriveAuthPlugin_initializeTls')){throw 'JNI verifier TLS Android tidak ditemukan.'}
 if(-not $symbols.Contains('https://www.googleapis.com/drive/v3/files')){throw 'Adapter Drive native tidak ditemukan.'}
 $asset=([regex]::Match([IO.File]::ReadAllText((Join-Path $FrontendPath 'index.html')),'/assets/(index-[^"]+.js)')).Groups[1].Value
 if(-not $asset -or -not $symbols.Contains($asset)){throw 'Asset frontend APK tidak cocok dist terbaru.'}
 $cssAsset=([regex]::Match([IO.File]::ReadAllText((Join-Path $FrontendPath 'index.html')),'/assets/(index-[^"]+.css)')).Groups[1].Value
 if(-not $cssAsset -or -not $symbols.Contains($cssAsset)){throw 'Asset CSS APK tidak cocok frontend yang dibekukan.'}
 $combinedDex=''
 foreach($dex in ($entries | Where-Object FullName -match '^classes[0-9]*[.]dex$')){
  $memory=[IO.MemoryStream]::new();$stream=$dex.Open()
  try{$stream.CopyTo($memory)}finally{$stream.Dispose()}
  $combinedDex += [Text.Encoding]::ASCII.GetString($memory.ToArray());$memory.Dispose()
 }
 foreach($required in @('Lid/notacopy/app/GoogleDriveAuthPlugin;','Lorg/rustls/platformverifier/CertificateVerifier;')){
  if(-not $combinedDex.Contains($required)){throw "Kelas native yang diperlukan tidak ditemukan: $required"}
 }
 if($ExpectedBackgroundScheduler){
  foreach($entry in @('run','plan','failure','initializeTls')){if(-not $symbols.Contains('Java_id_notacopy_app_BackgroundBackupBridge_'+$entry)){throw 'JNI runner background tidak lengkap.'}}
  foreach($entry in @('Lid/notacopy/app/BackgroundBackupBridge;','Lid/notacopy/app/DriveBackupWorker;')){if(-not $combinedDex.Contains($entry)){throw 'Kelas background scheduler tidak ditemukan.'}}
  if($combinedDex.Contains('Lid/notacopy/app/DriveBackgroundSchedulerTest;')){throw 'Kelas pengujian tidak boleh masuk APK release.'}
 }
 $privateEntries=@($entries | Where-Object FullName -match '(?i)(client_secret|[.]sqlite$|notacopy[.]db$|(^|/)[.]env($|[.]))')
 if($privateEntries.Count -gt 0){throw 'APK mengandung nama file data/config pribadi yang tidak diharapkan.'}
}finally{$archive.Dispose()}
[pscustomobject]@{file=$driveApk;bytes=(Get-Item -LiteralPath $driveApk).Length;sha256=(Get-FileHash -LiteralPath $driveApk -Algorithm SHA256).Hash;package='id.notacopy.app.goal04qa';version=$actualVersion;versionCode=$actualCode;abi='arm64-v8a';sha1='D2:2F:29:F0:40:B5:72:EC:AD:95:51:83:36:5E:81:A6:F1:25:31:8A';signature='PASS';alignment16KB='PASS';elfAlignment16KB='PASS';nativeDrive='PASS';tlsJni='PASS';frontendAsset=$asset;frontendCssAsset=$cssAsset;privateFileNames='NONE';backgroundScheduler=$(if($ExpectedBackgroundScheduler){'PASS packaged JNI and Worker; runtime NOT VERIFIED'}else{'NOT CHECKED'});accountLogin='BELUM DIUJI'} | ConvertTo-Json

if($ExpectedBackgroundScheduler){
 & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'verify-workmanager-release-constructor.ps1') -ApkPath $driveApk | Write-Verbose
 if($LASTEXITCODE -ne 0){throw 'Constructor WorkManager tidak tersedia pada release APK.'}
}
