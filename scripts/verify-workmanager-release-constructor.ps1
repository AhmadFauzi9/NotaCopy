param([Parameter(Mandatory=$true)][string]$ApkPath)
$ErrorActionPreference='Stop'
$workspaceRoot=Split-Path -Parent $PSScriptRoot
$apk=(Resolve-Path -LiteralPath $ApkPath).Path
$folder=Join-Path $workspaceRoot ('src-tauri/target/qa018-startup-investigation/dex-'+[IO.Path]::GetFileNameWithoutExtension($apk))
[IO.Directory]::CreateDirectory($folder) | Out-Null
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip=[IO.Compression.ZipFile]::OpenRead($apk)
try{foreach($entry in $zip.Entries){if($entry.FullName -match '^classes[0-9]*[.]dex$'){[IO.Compression.ZipFileExtensions]::ExtractToFile($entry,(Join-Path $folder $entry.Name),$true)}}}finally{$zip.Dispose()}
& node (Join-Path $PSScriptRoot 'verify-workmanager-release-constructor.mjs') $folder
if($LASTEXITCODE -ne 0){throw 'Regresi constructor WorkManager pada APK release: FAIL.'}
