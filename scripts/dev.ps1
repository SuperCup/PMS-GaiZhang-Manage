# 启动开发服务器
# 用法：在 PowerShell 中执行  .\scripts\dev.ps1

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$NodeDir = Join-Path $ProjectRoot ".tools\node"
$NodeExe = Join-Path $NodeDir "node.exe"

if (-not (Test-Path $NodeExe)) {
    Write-Host "未检测到 Node.js，请先运行: .\scripts\setup.ps1" -ForegroundColor Red
    exit 1
}

$env:PATH = "$NodeDir;$NodeDir\node_modules\npm\bin;" + $env:PATH
Set-Location (Join-Path $ProjectRoot "frontend")

Write-Host "启动开发服务器..." -ForegroundColor Cyan
Write-Host "访问地址: http://localhost:5173" -ForegroundColor Cyan
Write-Host "按 Ctrl+C 停止" -ForegroundColor Gray
Write-Host ""

npm run dev
