$ErrorActionPreference='Stop'
$workspaceRoot=Split-Path -Parent $PSScriptRoot
$testRoot=Join-Path $workspaceRoot 'src-tauri/target/qa018'
$testName='NotaCopy-QA018-RegistrationTest-'+[Guid]::NewGuid().ToString('N')
$owner=[Security.Principal.WindowsIdentity]::GetCurrent().User.Value
$program=Join-Path $env:WINDIR 'System32/WindowsPowerShell/v1.0/powershell.exe'
$probe=Join-Path $testRoot 'task-probe.ps1'
$xml=[IO.File]::ReadAllText((Join-Path $testRoot 'windows-task-template.xml')).Replace('{sid}',[Security.SecurityElement]::Escape($owner)).Replace('{exe}',[Security.SecurityElement]::Escape($program)).Replace('--background-backup',[Security.SecurityElement]::Escape('-NoProfile -NonInteractive -WindowStyle Hidden -File "'+$probe+'"'))
$xmlPath=Join-Path $testRoot 'windows-task-host-test.xml'
[IO.File]::WriteAllText($xmlPath,$xml,[Text.Encoding]::Unicode)
try{
 & "$env:WINDIR/System32/schtasks.exe" /Create /TN $testName /XML $xmlPath /F | Out-Null
 if($LASTEXITCODE -ne 0){throw 'Registrasi Task Scheduler host gagal.'}
 & "$env:WINDIR/System32/schtasks.exe" /Create /TN $testName /XML $xmlPath /F | Out-Null
 if($LASTEXITCODE -ne 0){throw 'Update Task Scheduler host gagal.'}
 $tasks=@(Get-ScheduledTask -TaskName $testName)
 if($tasks.Count -ne 1){throw 'Task host tidak unik.'}
 Start-ScheduledTask -TaskName $testName
 $proof=Join-Path $testRoot 'task-probe-result.txt'
 $deadline=(Get-Date).AddSeconds(25)
 while(-not(Test-Path -LiteralPath $proof)-and (Get-Date)-lt $deadline){Start-Sleep -Milliseconds 250}
 if(-not(Test-Path -LiteralPath $proof)){throw 'Probe headless host tidak berjalan.'}
 if([IO.File]::ReadAllText($proof) -ne 'scheduler-host-probe'){throw 'Hasil probe tidak cocok.'}
 Disable-ScheduledTask -TaskName $testName | Out-Null
 if((Get-ScheduledTask -TaskName $testName).State -ne 'Disabled'){throw 'Task host tidak dinonaktifkan.'}
 Write-Output 'PASS Task Scheduler API host: register, update unique, execute hidden probe, disable. No NotaCopy DB/Google used.'
}finally{
 $task=Get-ScheduledTask -TaskName $testName -ErrorAction SilentlyContinue
 if($task){Stop-ScheduledTask -TaskName $testName -ErrorAction SilentlyContinue;Unregister-ScheduledTask -TaskName $testName -Confirm:$false}
 if(Get-ScheduledTask -TaskName $testName -ErrorAction SilentlyContinue){throw 'Task pengujian belum dibersihkan.'}
}
