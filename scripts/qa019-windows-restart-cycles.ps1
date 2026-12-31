param([int]$Count=20)
$ErrorActionPreference='Stop'
$qaRoot='C:\Users\Public\NotaCopy-QA019-20261231'
function Invoke-QaCommand([string]$Action,[string]$Id){
 @{id=$Id;action=$Action}|ConvertTo-Json|Set-Content -LiteralPath (Join-Path $qaRoot 'command.json')
 $qaDeadline=(Get-Date).AddSeconds(25)
 do{Start-Sleep -Milliseconds 250;$qaResult=Get-Content -LiteralPath (Join-Path $qaRoot 'result.json') -Raw|ConvertFrom-Json}while($qaResult.id -ne $Id -and (Get-Date)-lt $qaDeadline)
 if($qaResult.id -ne $Id -or -not $qaResult.ok){throw "QA command failed $Id"}
 return $qaResult
}
$qaResources=@()
for($qaCycle=1;$qaCycle-le $Count;$qaCycle++){
 $null=Invoke-QaCommand 'close' "restart-close-$qaCycle"
 $qaLaunch=Invoke-QaCommand 'launch' "restart-launch-$qaCycle"
 Start-Sleep -Seconds 2
 & node scripts/qa019-windows-restart-verify.mjs $qaCycle
 if($LASTEXITCODE -ne 0){throw "Native verification failed at cycle $qaCycle"}
 $qaProcess=Get-Process -Id $qaLaunch.pid
 $qaResources+=@{cycle=$qaCycle;pid=$qaLaunch.pid;privateBytes=$qaProcess.PrivateMemorySize64;handles=$qaProcess.HandleCount;responding=$qaProcess.Responding}
 $qaResources|ConvertTo-Json|Set-Content -LiteralPath 'src-tauri/target/qa019-independent/windows-native-restart-resources.json'
}
