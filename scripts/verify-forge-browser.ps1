$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$test = Join-Path $root "echo-forge-creator\tests\forge-browser-e2e.html"
$candidates = @(
  "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
  "C:\Program Files\Microsoft\Edge\Application\msedge.exe",
  "C:\Program Files\Google\Chrome\Application\chrome.exe"
)
$browser = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { throw "Browser E2E requires Microsoft Edge or Google Chrome." }
$temp = Join-Path $env:TEMP ("echo-forge-e2e-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $temp | Out-Null
try {
  $dump = Join-Path $temp "dom.html"
  $log = Join-Path $temp "browser.log"
  $profile = Join-Path $temp "profile"
  $url = "file:///" + ($test -replace "\\","/")
  $arguments = @("--headless=new","--disable-gpu","--no-first-run","--no-default-browser-check","--disable-extensions","--allow-file-access-from-files","--user-data-dir=$profile","--dump-dom",$url)
  $process = Start-Process -FilePath $browser -ArgumentList $arguments -Wait -PassThru -NoNewWindow -RedirectStandardOutput $dump -RedirectStandardError $log
  if ($process.ExitCode -ne 0) { throw ("Browser process exited with code " + $process.ExitCode + ". " + (Get-Content $log -Raw)) }
  $html = Get-Content $dump -Raw
  if ($html -notmatch 'data-e2e="PASS"') {
    $errorMatch = [regex]::Match($html, 'data-e2e-error="([^"]*)"')
    if ($errorMatch.Success) { throw ("Browser E2E failed: " + $errorMatch.Groups[1].Value) }
    throw "Browser E2E did not report PASS. Browser log: $log"
  }
  Write-Output "PASS: 58-category editor, Enemy Loot Designer save/undo, Combat Attack Designer save/undo, runtime usage, Runtime Adapter UI, relations, asset rules, Inspector and Validation Center."
} finally {
  Remove-Item -LiteralPath $temp -Recurse -Force -ErrorAction SilentlyContinue
}
