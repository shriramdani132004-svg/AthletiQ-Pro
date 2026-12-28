$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
if (!(Test-Path '.env')) {
  function New-Secret {
    $bytes = New-Object byte[] 48
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    return [Convert]::ToBase64String($bytes).Replace('+','A').Replace('/','B').TrimEnd('=')
  }
  @("POSTGRES_PASSWORD=$(New-Secret)", "ATHLETIQ_JWT_SECRET=$(New-Secret)") | Set-Content -Encoding ascii '.env'
  Write-Host 'Created local .env with random secrets.'
} else { Write-Host 'Existing .env preserved.' }
docker compose up --build -d
if ($LASTEXITCODE -ne 0) { throw 'Docker Compose failed. Confirm Docker Desktop is running.' }
Write-Host 'AthletiQ: http://localhost:5173'
Write-Host 'Interactive demo: http://localhost:5173/demo/'
Write-Host 'For your newly registered local account: docker compose logs backend'
