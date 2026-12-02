$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
function Invoke-Git {
    & git @args
    if ($LASTEXITCODE -ne 0) { throw "Git operation failed. See the message above." }
}
$expected = 'https://github.com/scalisecredille/Iris1021.git'
$current = & git remote get-url origin
if ($LASTEXITCODE -ne 0) { throw 'Cannot read origin; no changes made.' }
$remotes = @(& git remote)
if ($current -ne $expected -and $remotes -notcontains 'previous-origin') {
    Invoke-Git remote add previous-origin $current
}
Invoke-Git remote set-url origin $expected
Invoke-Git config --local credential.https://github.com.username scalisecredille
Write-Host 'Remote repaired. Sign in as scalisecredille in the browser when prompted.'
Invoke-Git credential-manager github login --username scalisecredille --device
Invoke-Git fetch origin
Write-Host 'Connection verified. Local and remote differences:'
Invoke-Git log --oneline --left-right --max-count=12 main...origin/main
Write-Host 'No commits, merges, or pushes were performed. Review divergent history before syncing.'
