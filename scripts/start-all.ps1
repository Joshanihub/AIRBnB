param(
  [string]$BackendPort = "5000",
  [string]$WebPort = "3000",
  [string]$MobilePort = "8081"
)

$ErrorActionPreference = "Stop"

function Start-App {
  param(
    [string]$Name,
    [string]$Directory,
    [string[]]$Command
  )

  $outLogPath = Join-Path $Directory "$Name-dev.out.log"
  $errLogPath = Join-Path $Directory "$Name-dev.err.log"
  Write-Host "Starting $Name in $Directory"
  Write-Host "  Logs: $outLogPath / $errLogPath"

  Start-Process `
    -FilePath $Command[0] `
    -ArgumentList $Command[1..($Command.Length - 1)] `
    -WorkingDirectory $Directory `
    -WindowStyle Hidden `
    -RedirectStandardOutput $outLogPath `
    -RedirectStandardError $errLogPath
}

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$backend = Join-Path $root "bnb-backend"
$mobile = Join-Path $root "bnb-mobile"

$env:PORT = $BackendPort
$env:NEXT_PUBLIC_API_URL = "http://localhost:$BackendPort/api/v1"
$env:EXPO_DEVTOOLS_LISTEN_ADDRESS = "127.0.0.1"

Start-App -Name "backend" -Directory $backend -Command @("npm.cmd", "run", "dev")
Start-Sleep -Seconds 2
Start-App -Name "web" -Directory $root -Command @("npm.cmd", "run", "dev", "--", "-p", $WebPort)
Start-Sleep -Seconds 2
Start-App -Name "mobile" -Directory $mobile -Command @("npx.cmd", "expo", "start", "--port", $MobilePort)

Write-Host ""
Write-Host "Apps are starting:"
Write-Host "  Backend: http://localhost:$BackendPort"
Write-Host "  Web:     http://localhost:$WebPort"
Write-Host "  Mobile:  Expo dev server on port $MobilePort"
Write-Host ""
Write-Host "Logs:"
Write-Host "  $backend\backend-dev.out.log"
Write-Host "  $backend\backend-dev.err.log"
Write-Host "  $root\web-dev.out.log"
Write-Host "  $root\web-dev.err.log"
Write-Host "  $mobile\mobile-dev.out.log"
Write-Host "  $mobile\mobile-dev.err.log"
