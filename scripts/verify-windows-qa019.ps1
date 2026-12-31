param([string]$FrontendPath='src-tauri/target/qa019-final-r3/frontend')
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$exe=Join-Path $root 'src-tauri/target/release/notacopy.exe'
$info=(Get-Item -LiteralPath $exe).VersionInfo
if($info.ProductVersion -ne '0.1.9' -or $info.FileVersion -ne '0.1.9'){throw 'Versi executable tidak sesuai QA0.1.9.'}
$html=[IO.File]::ReadAllText((Join-Path $root ($FrontendPath+'/index.html')))
$asset=[regex]::Match($html,'/assets/(index-[^" ]+[.]js)').Groups[1].Value
$css=[regex]::Match($html,'/assets/(index-[^" ]+[.]css)').Groups[1].Value
$symbols=[Text.Encoding]::ASCII.GetString([IO.File]::ReadAllBytes($exe))
foreach($item in @($asset,$css,'--background-backup','id.notacopy.driveqa')){if(-not $item -or -not $symbols.Contains($item)){throw 'Aset/runner/identity Windows belum cocok snapshot.'}}
[pscustomobject]@{ProductVersion=$info.ProductVersion;FileVersion=$info.FileVersion;authenticode=(Get-AuthenticodeSignature -LiteralPath $exe).Status.ToString();frontendAsset=$asset;frontendCssAsset=$css;headlessEntrypoint='PRESENT';runtimeGoogle='NOT VERIFIED';sha256=(Get-FileHash -LiteralPath $exe -Algorithm SHA256).Hash} | ConvertTo-Json
