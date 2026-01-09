param(
  [int]$Port = 3000,
  [switch]$Background
)

# Move to repository root (scripts folder is inside repo)
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location (Resolve-Path (Join-Path $scriptDir '..'))

Write-Host "Ensuring port $Port is free..."

# Find any listening connection on the requested port
$tcp = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
if ($tcp) {
  $ownerPid = $tcp.OwningProcess
  $proc = Get-Process -Id $ownerPid -ErrorAction SilentlyContinue
  if ($proc) {
    Write-Host "Killing process $($proc.ProcessName) (PID $ownerPid) listening on port $Port"
    try {
      Stop-Process -Id $ownerPid -Force -ErrorAction Stop
      Start-Sleep -Seconds 1
    } catch {
      Write-Warning ("Failed to stop process {0}: {1}" -f $ownerPid, $_)
    }
  }
}

Write-Host "Starting dev server on port $Port..."
$env:PORT = "$Port"

if ($Background) {
  # Start in background so your terminal is free (use cmd.exe to ensure proper execution on Windows)
  Start-Process -FilePath 'cmd.exe' -ArgumentList '/c npm run dev' -WorkingDirectory (Get-Location) -NoNewWindow -PassThru | Out-Null
  Write-Host "Dev server started in background (use Get-Process to inspect)."
} else {
  # Run in foreground so logs are visible
  npm run dev
}
