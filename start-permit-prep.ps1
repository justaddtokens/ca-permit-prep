$ErrorActionPreference = 'Stop'
$AppDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$Port = 5173
$Url = "http://localhost:$Port"

Set-Location $AppDir
$Host.UI.RawUI.WindowTitle = 'California Permit Prep'

function Test-ServerReady {
  param([string]$TargetUrl)
  try {
    $req = [System.Net.HttpWebRequest]::Create($TargetUrl)
    $req.Method = 'HEAD'
    $req.Timeout = 400
    $req.ReadWriteTimeout = 400
    $resp = $req.GetResponse()
    $resp.Close()
    return $true
  } catch {
    return $false
  }
}

function Get-BravePath {
  $candidates = @(
    'C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe',
    'C:\Program Files (x86)\BraveSoftware\Brave-Browser\Application\brave.exe',
    "$env:LOCALAPPDATA\BraveSoftware\Brave-Browser\Application\brave.exe"
  )
  foreach ($path in $candidates) {
    if (Test-Path $path) { return $path }
  }
  $cmd = Get-Command brave.exe -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  return $null
}

function Open-InBrave {
  param([string]$TargetUrl, [string]$BraveExe)
  if ($BraveExe) {
    Start-Process -FilePath $BraveExe -ArgumentList $TargetUrl
  } else {
    Write-Host "Brave not found; opening in default browser instead." -ForegroundColor Yellow
    Start-Process $TargetUrl
  }
}

try {
  $BravePath = Get-BravePath

  if (Test-ServerReady -TargetUrl $Url) {
    Write-Host "California Permit Prep is already running at $Url" -ForegroundColor Green
    Write-Host "Opening in Brave..." -ForegroundColor Cyan
    Open-InBrave -TargetUrl $Url -BraveExe $BravePath
    Start-Sleep -Seconds 2
    exit 0
  }

  if (-not (Test-Path (Join-Path $AppDir 'node_modules'))) {
    Write-Host "Installing dependencies for first run..." -ForegroundColor Yellow
    npm install
  }

  Write-Host ""
  Write-Host "==========================================================" -ForegroundColor DarkGreen
  Write-Host "  California Permit Prep - 2025 CA Driver's Handbook" -ForegroundColor Green
  Write-Host "  URL: $Url" -ForegroundColor Cyan
  Write-Host "  Keep this window open while studying." -ForegroundColor Gray
  Write-Host "  Close this window (or press Ctrl+C) to stop the server." -ForegroundColor Gray
  Write-Host "==========================================================" -ForegroundColor DarkGreen
  Write-Host ""

  $viteEntry = Join-Path $AppDir 'node_modules\vite\bin\vite.js'
  $viteProc = Start-Process -FilePath 'node.exe' -ArgumentList "`"$viteEntry`" --port $Port --strictPort" -WorkingDirectory $AppDir -NoNewWindow -PassThru

  $opened = $false
  for ($i = 0; $i -lt 80; $i++) {
    if ($viteProc.HasExited) {
      throw "Vite server exited unexpectedly (exit code $($viteProc.ExitCode))."
    }
    if (Test-ServerReady -TargetUrl $Url) {
      Write-Host "Server ready! Launching Brave..." -ForegroundColor Green
      Open-InBrave -TargetUrl $Url -BraveExe $BravePath
      $opened = $true
      break
    }
    Start-Sleep -Milliseconds 150
  }

  if (-not $opened) {
    Write-Host "Server took too long to respond; attempting to open Brave anyway..." -ForegroundColor Yellow
    Open-InBrave -TargetUrl $Url -BraveExe $BravePath
  }

  try {
    Wait-Process -Id $viteProc.Id
  } finally {
    if ($viteProc -and -not $viteProc.HasExited) {
      Stop-Process -Id $viteProc.Id -Force -ErrorAction SilentlyContinue
    }
  }
} catch {
  Write-Host ""
  Write-Host "Error starting California Permit Prep: $_" -ForegroundColor Red
  Read-Host "Press Enter to close"
  exit 1
}
