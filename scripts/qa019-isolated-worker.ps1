param([Parameter(Mandatory=$true)][string]$Root)
$ErrorActionPreference='Stop'
$qaAccount=[Security.Principal.WindowsIdentity]::GetCurrent().Name
$qaRoaming=[Environment]::GetFolderPath('ApplicationData')
$qaLocal=[Environment]::GetFolderPath('LocalApplicationData')
if($qaAccount -notmatch '\\NotaCopyQA019$' -or $qaRoaming -match '\\Jipau\\' -or $qaLocal -match '\\Jipau\\'){throw 'Isolasi profil QA tidak benar; tidak menjalankan installer'}
$env:APPDATA=$qaRoaming;$env:LOCALAPPDATA=$qaLocal;$env:USERPROFILE=Split-Path -Parent (Split-Path -Parent $qaLocal)
$env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS='--remote-debugging-port=9239'
$qaInstall=Join-Path $Root 'installed'
$qaApp=$null
[pscustomobject]@{account=$qaAccount;roaming=$qaRoaming;local=$qaLocal;profile=$env:USERPROFILE;install=$qaInstall;controllerPid=$PID;state='ready'}|ConvertTo-Json|Set-Content (Join-Path $Root 'profile.json')
$qaLast='';$qaEnd=(Get-Date).AddHours(2)
while((Get-Date)-lt $qaEnd){
 $qaCommandFile=Join-Path $Root 'command.json'
 if(Test-Path -LiteralPath $qaCommandFile){
  try{$qaCommand=Get-Content -LiteralPath $qaCommandFile -Raw|ConvertFrom-Json}catch{Start-Sleep -Milliseconds 200;continue}
  if($qaCommand.id -ne $qaLast){
   $qaLast=$qaCommand.id;$qaResult=@{id=$qaLast;action=$qaCommand.action;at=(Get-Date).ToUniversalTime().ToString('o')}
   try{
    switch($qaCommand.action){
     'install-previous' {$qaName='previous.exe'}
     'install-fixed' {$qaName='fixed.exe'}
     'launch' {if($qaApp -and -not $qaApp.HasExited){throw 'QA app already running'};$qaApp=Start-Process -FilePath (Join-Path $qaInstall 'notacopy.exe') -WorkingDirectory $Root -PassThru -WindowStyle Hidden;$qaResult.pid=$qaApp.Id}
     'close' {if($qaApp -and -not $qaApp.HasExited){[void]$qaApp.CloseMainWindow();if(-not $qaApp.WaitForExit(12000)){throw 'QA app did not close normally'}}}
     'stop' {if($qaApp -and -not $qaApp.HasExited){[void]$qaApp.CloseMainWindow();[void]$qaApp.WaitForExit(12000)};$qaResult.ok=$true;$qaResult|ConvertTo-Json|Set-Content (Join-Path $Root 'result.json');break}
     default {throw 'Unsupported QA command'}
    }
    if($qaCommand.action -like 'install-*'){
     if($qaApp -and -not $qaApp.HasExited){throw 'Close QA app before update'}
     $qaPackage=Join-Path $Root $qaName
     $qaExpected=(Get-Content (Join-Path $Root 'packages.json') -Raw|ConvertFrom-Json).$qaName
     if(-not $qaExpected -or (Get-FileHash -LiteralPath $qaPackage -Algorithm SHA256).Hash -ne $qaExpected){throw 'Installer QA checksum mismatch'}
     $qaP=Start-Process -FilePath $qaPackage -ArgumentList @('/S',('/D='+$qaInstall)) -Wait -PassThru -WindowStyle Hidden
     $qaResult.exit=$qaP.ExitCode;if($qaP.ExitCode -ne 0){throw 'Installer failed'}
     $qaResult.version=(Get-Item (Join-Path $qaInstall 'notacopy.exe')).VersionInfo.ProductVersion
    }
    $qaResult.ok=$true
   }catch{$qaResult.ok=$false;$qaResult.error=$_.Exception.Message}
   $qaResult|ConvertTo-Json|Set-Content (Join-Path $Root 'result.json')
   if($qaCommand.action -eq 'stop'){break}
  }
 }
 Start-Sleep -Milliseconds 250
}
