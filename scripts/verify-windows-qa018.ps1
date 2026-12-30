param([string]$FrontendPath='src-tauri/target/qa018-final/frontend')
$ErrorActionPreference='Stop'
$workspaceRoot=Split-Path -Parent $PSScriptRoot
$exe=Join-Path $workspaceRoot 'src-tauri/target/release/notacopy.exe'
$info=(Get-Item -LiteralPath $exe).VersionInfo
if($info.ProductVersion -ne '0.1.8' -or $info.FileVersion -ne '0.1.8'){throw 'Versi executable Windows tidak sesuai QA0.1.8.'}
$frontend=Join-Path $workspaceRoot $FrontendPath
$html=[IO.File]::ReadAllText((Join-Path $frontend 'index.html'))
$asset=[regex]::Match($html,'/assets/(index-[^" ]+[.]js)').Groups[1].Value
$css=[regex]::Match($html,'/assets/(index-[^" ]+[.]css)').Groups[1].Value
$symbols=[Text.Encoding]::ASCII.GetString([IO.File]::ReadAllBytes($exe))
foreach($required in @($asset,$css,'--background-backup','id.notacopy.driveqa')){if(-not $symbols.Contains($required)){throw 'Executable belum memuat aset/runner/identity final.'}}
$signature=(Get-AuthenticodeSignature -LiteralPath $exe).Status.ToString()
[pscustomobject]@{ProductVersion=$info.ProductVersion;FileVersion=$info.FileVersion;authenticode=$signature;frontendAsset=$asset;frontendCssAsset=$css;headlessEntrypoint='PRESENT';runtimeGoogle='NOT VERIFIED';sha256=(Get-FileHash -LiteralPath $exe -Algorithm SHA256).Hash} | ConvertTo-Json
