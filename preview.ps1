param(
  [int]$Port = 4000,
  [switch]$NoBrowser,
  [switch]$BuildOnly
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $projectRoot

$rubyBin = 'C:\Ruby32-x64\bin'
$bundleExe = Join-Path $rubyBin 'bundle.bat'
if (Test-Path -LiteralPath (Join-Path $rubyBin 'ruby.exe')) {
  $env:Path = "$rubyBin;$env:Path"
}

if (-not (Get-Command ruby -ErrorAction SilentlyContinue)) {
  Write-Host 'Ruby was not found. Check C:\Ruby32-x64.' -ForegroundColor Red
  Read-Host 'Press Enter to exit'
  exit 1
}

if (-not (Test-Path -LiteralPath $bundleExe)) {
  Write-Host 'Bundler was not found. Run: gem install bundler -v 2.6.9' -ForegroundColor Red
  Read-Host 'Press Enter to exit'
  exit 1
}

Write-Host 'Checking Jekyll dependencies...' -ForegroundColor Cyan
& $bundleExe _2.6.9_ check
if ($LASTEXITCODE -ne 0) {
  Write-Host 'Installing dependencies for the first run...' -ForegroundColor Yellow
  & $bundleExe _2.6.9_ install
  if ($LASTEXITCODE -ne 0) {
    Write-Host 'Dependency installation failed. Check the network and retry.' -ForegroundColor Red
    Read-Host 'Press Enter to exit'
    exit $LASTEXITCODE
  }
}

$rubyExe = Join-Path $rubyBin 'ruby.exe'
Write-Host 'Building the complete Jekyll site...' -ForegroundColor Cyan
& $rubyExe (Join-Path $projectRoot 'scripts\jekyll-build.rb')
if ($LASTEXITCODE -ne 0) {
  Write-Host 'Jekyll build failed. Review the message above.' -ForegroundColor Red
  Read-Host 'Press Enter to exit'
  exit $LASTEXITCODE
}

if ($BuildOnly) {
  Write-Host 'Build complete: _site' -ForegroundColor Green
  exit 0
}

$url = "http://127.0.0.1:$Port/"
if (-not $NoBrowser) {
  Start-Job -ScriptBlock {
    param($previewUrl)
    Start-Sleep -Seconds 3
    Start-Process $previewUrl
  } -ArgumentList $url | Out-Null
}

Write-Host ''
Write-Host "Local preview: $url" -ForegroundColor Green
Write-Host 'After editing source files, stop with Ctrl+C and run preview.cmd again.' -ForegroundColor DarkGray
Write-Host ''

& node (Join-Path $projectRoot 'scripts\serve-site.js') $Port
exit $LASTEXITCODE
