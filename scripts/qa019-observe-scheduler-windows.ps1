param([string]$Suffix='current')
$ErrorActionPreference='Stop'
if($Suffix -notmatch '^[a-z0-9-]+$'){throw 'Invalid evidence suffix'}
$qaProfile=[Environment]::GetFolderPath('ApplicationData')
if($qaProfile -ne 'C:\Users\Jipau\AppData\Roaming'){throw 'Unexpected Windows QA profile'}
$qaSid=[Security.Principal.WindowsIdentity]::GetCurrent().User.Value
$qaTask=Get-ScheduledTask -TaskName ('NotaCopy-Drive-QA-Backup-'+$qaSid) -ErrorAction SilentlyContinue
$qaTaskInfo=if($qaTask){$qaTask|Get-ScheduledTaskInfo}else{$null}
$qaDir=Join-Path $qaProfile 'id.notacopy.driveqa/drive-qa'
$qaSchedule=Get-Content -LiteralPath (Join-Path $qaDir 'schedule.json') -Raw | ConvertFrom-Json
$qaReceiptPath=Join-Path $qaDir 'background-last.json'
$qaReceipt=if(Test-Path -LiteralPath $qaReceiptPath){Get-Content -LiteralPath $qaReceiptPath -Raw | ConvertFrom-Json}else{$null}
$qaProcesses=@(Get-CimInstance Win32_Process -Filter "Name='notacopy.exe'")
$qaVerified=if($qaSchedule.account){$qaSchedule.accounts.($qaSchedule.account).verified}else{$null}
$qaResult=[pscustomobject]@{at=(Get-Date).ToUniversalTime().ToString('o');taskExists=[bool]$qaTask;state=if($qaTask){[string]$qaTask.State}else{'Absent'};lastRun=if($qaTaskInfo){$qaTaskInfo.LastRunTime.ToUniversalTime().ToString('o')}else{$null};lastResult=if($qaTaskInfo){$qaTaskInfo.LastTaskResult}else{$null};nextRun=if($qaTaskInfo){$qaTaskInfo.NextRunTime.ToUniversalTime().ToString('o')}else{$null};uiProcesses=@($qaProcesses|Where-Object {$_.CommandLine -notmatch '--background-backup'}).Count;headlessProcesses=@($qaProcesses|Where-Object {$_.CommandLine -match '--background-backup'}).Count;receipt=$qaReceipt;schedule=[pscustomobject]@{config=$qaSchedule.config;status=$qaSchedule.status;attempts=$qaSchedule.attempts;blocked=$qaSchedule.blocked;verified=$qaVerified};manualTriggerUsed=$false;appLaunchUsed=$false}
$qaOut='E:\xampp\htdocs\NotaCopy\src-tauri\target\qa019-independent\scheduler-second'
$qaResult|ConvertTo-Json -Depth 8|Set-Content -LiteralPath (Join-Path $qaOut ('windows-probe-'+$Suffix+'.json')) -Encoding utf8
$qaResult|ConvertTo-Json -Depth 8
