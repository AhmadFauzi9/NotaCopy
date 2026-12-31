$ErrorActionPreference='Stop'
$qaOut='E:\xampp\htdocs\NotaCopy\src-tauri\target\qa019-independent\scheduler-second'
$qaSetup=Get-Content -LiteralPath (Join-Path $qaOut 'windows-r6-setup.json') -Raw|ConvertFrom-Json
$qaDeadline=(Get-Date).AddMinutes(8)
$qaFirst=$null
while((Get-Date) -lt $qaDeadline){
 $qaProbe=(& (Join-Path $PSScriptRoot 'qa019-observe-scheduler-windows.ps1') -Suffix r6-current)|ConvertFrom-Json
 if($qaProbe.uiProcesses -ne 0){throw 'UI reopened during natural trial'}
 $qaNewFile=$qaProbe.schedule.verified -and $qaProbe.schedule.verified.fileId -notin $qaSetup.historyBeforeIds
 if($qaProbe.receipt.status -eq 'verified' -and $qaProbe.lastResult -eq 0 -and $qaNewFile){
  if(-not $qaFirst){$qaFirst=$qaProbe;$qaProbe|ConvertTo-Json -Depth 8|Set-Content -LiteralPath (Join-Path $qaOut 'windows-probe-r6-after-target.json') -Encoding utf8;Write-Output 'r6 natural verified receipt and new file observed'}
  elseif($qaProbe.lastRun -ne $qaFirst.lastRun -and $qaProbe.receipt.at -gt $qaFirst.receipt.at){$qaProbe|ConvertTo-Json -Depth 8|Set-Content -LiteralPath (Join-Path $qaOut 'windows-probe-r6-second-cycle.json') -Encoding utf8;Write-Output 'r6 following natural cycle observed; ready for remote checksum verification';exit 0}
 }
 Start-Sleep -Seconds 30
}
throw 'Natural r6 observation window ended without two verified cycles'
