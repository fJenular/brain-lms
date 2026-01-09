param(
  [int]$Port = 3020,
  [int]$TimeoutSeconds = 60
)

# Ensure we're running from the scripts directory and start dev in background using ensure-dev.ps1
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $scriptDir
Write-Host "Starting dev server in background on port $Port..."
powershell -ExecutionPolicy Bypass -File (Join-Path $scriptDir 'ensure-dev.ps1') -Port $Port -Background

# Wait for port to be ready
$deadline = (Get-Date).AddSeconds($TimeoutSeconds)
Write-Host "Waiting for http://127.0.0.1:$Port to accept connections (timeout $TimeoutSeconds s)..."
while (-not (Test-NetConnection -ComputerName '127.0.0.1' -Port $Port -WarningAction SilentlyContinue).TcpTestSucceeded) {
  if ((Get-Date) -gt $deadline) {
    Write-Error "Timed out waiting for port $Port to be ready"
    exit 1
  }
  Start-Sleep -Seconds 1
}
Write-Host "Server is up; running Playwright tests..."

# Load .env.test into environment (without overwriting existing values) and override BASE_URL
$repoRoot = Resolve-Path (Join-Path $scriptDir '..')
Set-Location $repoRoot
$envFile = Join-Path $repoRoot '.env.test'
if (Test-Path $envFile) {
  Get-Content $envFile | ForEach-Object {
    if ($_ -match '^\s*([^#=]+)=(.*)$') {
      $k = $matches[1].Trim()
      $v = $matches[2].Trim()
      $current = (Get-Item -Path "env:$k" -ErrorAction SilentlyContinue).Value
      if (-not $current) { Set-Item -Path "env:$k" -Value $v }
    }
  }
}
# Ensure BASE_URL points to the started server (override)
$env:BASE_URL = "http://127.0.0.1:$Port"

# Ensure BASE_URL points to the started server (override)
$env:BASE_URL = "http://127.0.0.1:$Port"
# Run Playwright tests directly (using env vars set above) from repo root so test files are discovered
Set-Location $repoRoot
& npx playwright test
$code = $LASTEXITCODE

Write-Host "Playwright finished with exit code $code; cleaning up..."

# Try to find PID listening on the port and kill it (best-effort)
$tcp = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
if ($tcp) {
  $ownerPid = $tcp.OwningProcess
  try {
    Stop-Process -Id $ownerPid -Force -ErrorAction Stop
    Write-Host "Stopped process $ownerPid listening on port $Port"
  } catch {
    Write-Warning ("Failed to stop process {0}: {1}" -f $ownerPid, $_)
  }
}

exit $code
