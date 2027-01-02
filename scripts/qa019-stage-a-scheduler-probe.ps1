$ErrorActionPreference='Stop'
$qaOut=Join-Path $PSScriptRoot '../src-tauri/target/qa019-stage-a-r8'
$qaClosed=Get-Content -LiteralPath (Join-Path $qaOut 'windows-scheduler-closed.json') -Raw | ConvertFrom-Json
$qaInfo=Get-ScheduledTaskInfo -TaskName $qaClosed.taskName -TaskPath $qaClosed.taskPath
$qaReceipt=Get-Content -LiteralPath 'C:\Users\Jipau\AppData\Roaming\id.notacopy.driveqa\drive-qa\background-last.json' -Raw | ConvertFrom-Json
$qaResult=[pscustomobject]@{at=(Get-Date).ToUniversalTime().ToString('o');uiProcesses=@(Get-Process notacopy -ErrorAction SilentlyContinue | Where-Object {$_.Path -eq 'C:\Users\Jipau\AppData\Local\NotaCopy-Scheduler-QA019\notacopy.exe'}).Count;status=$qaReceipt.status;receiptAtUnix=$qaReceipt.at;lastTaskResult=$qaInfo.LastTaskResult;taskLastRun=$qaInfo.LastRunTime.ToUniversalTime().ToString('o');nextRun=$qaInfo.NextRunTime.ToUniversalTime().ToString('o')}
$qaName=if($qaResult.status -eq 'verified'){'windows-scheduler-os-probe.json'}else{'windows-scheduler-latest-probe.json'}
$qaResult | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $qaOut $qaName) -Encoding UTF8
$qaResult | ConvertTo-Json
