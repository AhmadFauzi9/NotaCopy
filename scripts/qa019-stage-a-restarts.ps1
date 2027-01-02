param([int]$Count=20)
$ErrorActionPreference='Stop'
$qaInstall='C:\Users\Jipau\AppData\Local\NotaCopy-Scheduler-QA019\notacopy.exe'
$qaOut=Join-Path $PSScriptRoot '../src-tauri/target/qa019-stage-a-r8'
$qaResources=@()
& node scripts/qa019-stage-a-restart-verify.mjs baseline
if($LASTEXITCODE -ne 0){throw 'Baseline restart gagal'}
for($qaCycle=1;$qaCycle -le $Count;$qaCycle++){
 $qaProcesses=@(Get-Process notacopy -ErrorAction SilentlyContinue | Where-Object {$_.Path -eq $qaInstall})
 if($qaProcesses.Count -ne 1){throw 'Harus tepat satu proses QA'}
 if(-not $qaProcesses[0].CloseMainWindow()){throw 'Gagal tutup normal'}
 if(-not $qaProcesses[0].WaitForExit(15000)){throw 'Proses QA tidak keluar normal; jangan kill'}
 $env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS='--remote-debugging-port=9239 --remote-debugging-address=127.0.0.1'
 $qaProcess=Start-Process -FilePath $qaInstall -WindowStyle Hidden -PassThru
 Start-Sleep -Seconds 2
 & node scripts/qa019-stage-a-restart-verify.mjs $qaCycle
 if($LASTEXITCODE -ne 0){throw ('Data berubah atau runtime gagal pada siklus '+$qaCycle)}
 $qaProcess.Refresh()
 $qaResources+=@{cycle=$qaCycle;privateBytes=$qaProcess.PrivateMemorySize64;handles=$qaProcess.HandleCount;responding=$qaProcess.Responding;status='PASS_NATIVE_WINDOWS';at=(Get-Date).ToUniversalTime().ToString('o')}
 $qaResources | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $qaOut 'windows-restarts.json') -Encoding UTF8
}
