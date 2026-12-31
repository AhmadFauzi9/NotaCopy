$ErrorActionPreference='Stop'
$qaRoot=Join-Path (Split-Path -Parent $PSScriptRoot) 'src-tauri/target/qa019-independent'
$qaId=[Guid]::NewGuid().ToString('N')
$qaTask='NotaCopy-QA019-Isolated-Probe-'+$qaId
$qaScript=Join-Path $qaRoot ('natural-probe-'+$qaId+'.ps1')
$qaOutput=Join-Path $qaRoot ('natural-proof-'+$qaId+'.json')
$qaStart=(Get-Date).AddSeconds(45)
$qaContent="[pscustomobject]@{kind='OS natural trigger diagnostic only';at=(Get-Date).ToUniversalTime().ToString('o');pid=`$PID} | ConvertTo-Json | Set-Content -LiteralPath '"+$qaOutput.Replace("'","''")+"'"
[IO.File]::WriteAllText($qaScript,$qaContent)
$qaIdentity=[Security.Principal.WindowsIdentity]::GetCurrent().Name
$qaAction=New-ScheduledTaskAction -Execute "$env:WINDIR/System32/WindowsPowerShell/v1.0/powershell.exe" -Argument ('-NoProfile -NonInteractive -WindowStyle Hidden -File "'+$qaScript+'"')
$qaTrigger=New-ScheduledTaskTrigger -Once -At $qaStart
$qaPrincipal=New-ScheduledTaskPrincipal -UserId $qaIdentity -LogonType Interactive -RunLevel Limited
try{
 Register-ScheduledTask -TaskName $qaTask -Action $qaAction -Trigger $qaTrigger -Principal $qaPrincipal -Description 'Isolated one-shot QA probe; no user DB, Google or NotaCopy schedule.' | Out-Null
 Register-ScheduledTask -TaskName $qaTask -Action $qaAction -Trigger $qaTrigger -Principal $qaPrincipal -Force | Out-Null
 if(@(Get-ScheduledTask -TaskName $qaTask).Count -ne 1){throw 'Task duplikat'}
 # Tidak memanggil Start-ScheduledTask; tunggu pemicu waktu OS.
 $qaDeadline=(Get-Date).AddSeconds(80)
 while(-not(Test-Path -LiteralPath $qaOutput)-and(Get-Date)-lt $qaDeadline){Start-Sleep -Milliseconds 500}
 if(-not(Test-Path -LiteralPath $qaOutput)){throw 'Pemicu alami tidak menghasilkan bukti pada batas waktu'}
 $qaInfo=Get-ScheduledTaskInfo -TaskName $qaTask
 Disable-ScheduledTask -TaskName $qaTask | Out-Null
 [pscustomobject]@{status='PASS_AUTO';scope='OS Task Scheduler infrastructure, NOT NotaCopy Google backup';task=$qaTask;trigger=$qaStart.ToUniversalTime().ToString('o');proof=(Get-Content -LiteralPath $qaOutput -Raw|ConvertFrom-Json);lastRun=$qaInfo.LastRunTime.ToUniversalTime().ToString('o');disabled=((Get-ScheduledTask -TaskName $qaTask).State -eq 'Disabled');manualTriggerUsed=$false} | ConvertTo-Json -Depth 5 | Set-Content (Join-Path $qaRoot 'natural-task-result.json')
 Write-Output 'PASS natural OS trigger/register-update unique/disable; no user schedule or Google'
}finally{if(Get-ScheduledTask -TaskName $qaTask -ErrorAction SilentlyContinue){Unregister-ScheduledTask -TaskName $qaTask -Confirm:$false}}
