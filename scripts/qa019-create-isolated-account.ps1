param([Parameter(Mandatory=$true)][string]$Workspace)
$ErrorActionPreference='Stop'
$qaAccount='NotaCopyQA019'
$qaRoot='C:/Users/Public/NotaCopy-QA019-20261231'
try{
 if(-not([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){throw 'Administrator diperlukan'}
 if(Get-LocalUser -Name $qaAccount -ErrorAction SilentlyContinue){throw 'Akun QA sudah ada; tidak menimpa atau reset password'}
 if(Test-Path -LiteralPath $qaRoot){throw 'Folder QA sudah ada; tidak memakai folder lama'}
 $qaBytes=New-Object byte[] 36;[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($qaBytes)
 $qaPlain=[Convert]::ToBase64String($qaBytes)+'aA1!';$qaSecure=ConvertTo-SecureString $qaPlain -AsPlainText -Force;$qaPlain=$null
 $qaUser=New-LocalUser -Name $qaAccount -Password $qaSecure -Description 'Isolated NotaCopy QA019 tests; no business data' -AccountNeverExpires
 Add-LocalGroupMember -SID 'S-1-5-32-545' -Member $qaUser
 New-Item -ItemType Directory -Path $qaRoot | Out-Null
 $qaAcl=Get-Acl -LiteralPath $qaRoot
 $qaAcl.SetAccessRuleProtection($true,$false)
 foreach($qaSid in @('S-1-5-18','S-1-5-32-544',$qaUser.SID.Value,[Security.Principal.WindowsIdentity]::GetCurrent().User.Value)){
  $qaAcl.AddAccessRule((New-Object Security.AccessControl.FileSystemAccessRule((New-Object Security.Principal.SecurityIdentifier($qaSid)),'FullControl','ContainerInherit,ObjectInherit','None','Allow')))
 }
 Set-Acl -LiteralPath $qaRoot -AclObject $qaAcl
 Copy-Item -LiteralPath (Join-Path $Workspace 'scripts/qa019-isolated-worker.ps1') -Destination (Join-Path $qaRoot 'worker.ps1')
 $qaCredential=New-Object Management.Automation.PSCredential(('.\'+$qaAccount),$qaSecure)
 Start-Process -FilePath "$env:WINDIR/System32/WindowsPowerShell/v1.0/powershell.exe" -Credential $qaCredential -LoadUserProfile -WorkingDirectory $qaRoot -WindowStyle Hidden -ArgumentList @('-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',(Join-Path $qaRoot 'worker.ps1'),'-Root',$qaRoot) -RedirectStandardOutput (Join-Path $qaRoot 'worker.log') -RedirectStandardError (Join-Path $qaRoot 'worker-error.log')
 $qaCredential=$null;$qaSecure=$null
 [pscustomobject]@{ok=$true;account=$qaAccount;root=$qaRoot;passwordStored=$false;at=(Get-Date).ToUniversalTime().ToString('o')}|ConvertTo-Json|Set-Content (Join-Path $Workspace 'src-tauri/target/qa019-independent/account-setup.json')
}catch{[pscustomobject]@{ok=$false;error=$_.Exception.Message;at=(Get-Date).ToUniversalTime().ToString('o')}|ConvertTo-Json|Set-Content (Join-Path $Workspace 'src-tauri/target/qa019-independent/account-setup.json')}
