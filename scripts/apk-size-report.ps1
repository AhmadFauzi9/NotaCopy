param([Parameter(Mandatory=$true)][string]$ApkPath, [Parameter(Mandatory=$true)][string]$OutputPath)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive=[IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $ApkPath).Path)
try {
    $entries=@($archive.Entries | ForEach-Object { [pscustomobject]@{Name=$_.FullName;Bytes=$_.Length;CompressedBytes=$_.CompressedLength} })
    $groups=@($entries | Group-Object { if ($_.Name -like 'lib/*') {'native'} elseif ($_.Name -match '^classes.*\.dex$') {'dex'} elseif ($_.Name -match '^(res/|resources.arsc)') {'resources'} elseif ($_.Name -like 'assets/*') {'assets'} else {'other'} } | ForEach-Object { [pscustomobject]@{Category=$_.Name;Bytes=($_.Group|Measure-Object Bytes -Sum).Sum;CompressedBytes=($_.Group|Measure-Object CompressedBytes -Sum).Sum} })
    $apkBytes=(Get-Item -LiteralPath $ApkPath).Length
    $payload=($entries|Measure-Object CompressedBytes -Sum).Sum
    $abis=@($entries | Where-Object Name -Like 'lib/*/*.so' | ForEach-Object {($_.Name -split '/')[1]} | Sort-Object -Unique)
    $report=[pscustomobject]@{ApkBytes=$apkBytes;SHA256=(Get-FileHash -LiteralPath $ApkPath -Algorithm SHA256).Hash;ABIs=$abis;CompressedPayloadBytes=$payload;ArchiveNonPayloadBytes=($apkBytes-$payload);Groups=$groups;Entries=$entries}
    [IO.File]::WriteAllText([IO.Path]::GetFullPath($OutputPath),($report|ConvertTo-Json -Depth 6),[Text.UTF8Encoding]::new($false))
    $report | Select-Object ApkBytes,ABIs,CompressedPayloadBytes,ArchiveNonPayloadBytes
    $groups | Format-Table -AutoSize
    $entries | Sort-Object Bytes -Descending | Select-Object -First 12 | Format-Table -AutoSize
} finally { $archive.Dispose() }
