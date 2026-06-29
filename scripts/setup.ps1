# PMS 盖章申请管理 - Windows 环境配置脚本
# 用法：在 PowerShell 中执行  .\scripts\setup.ps1

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$ToolsDir = Join-Path $ProjectRoot ".tools"
$NodeDir = Join-Path $ToolsDir "node"
$NodeVersion = "v20.19.2"
$ZipPath = Join-Path $ToolsDir "node.zip"
$NodeUrl = "https://nodejs.org/dist/$NodeVersion/node-$NodeVersion-win-x64.zip"

function Ensure-Node {
    $nodeExe = Join-Path $NodeDir "node.exe"
    if (Test-Path $nodeExe) {
        Write-Host "[OK] Node.js 已存在: $(& $nodeExe --version)"
        return
    }

    Write-Host "[1/3] 下载 Node.js $NodeVersion ..."
    New-Item -ItemType Directory -Force -Path $ToolsDir | Out-Null
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -Uri $NodeUrl -OutFile $ZipPath -UseBasicParsing

    Write-Host "[2/3] 解压 Node.js ..."
    Expand-Archive -Path $ZipPath -DestinationPath $ToolsDir -Force
    $extractedName = "node-$NodeVersion-win-x64"
    $extractedPath = Join-Path $ToolsDir $extractedName
    if (Test-Path $extractedPath) {
        if (Test-Path $NodeDir) { Remove-Item $NodeDir -Recurse -Force }
        Rename-Item $extractedPath "node"
    }
    Remove-Item $ZipPath -Force -ErrorAction SilentlyContinue
    Write-Host "[OK] Node.js 安装完成: $(& $nodeExe --version)"
}

function Install-Dependencies {
    $nodeDir = Join-Path $ProjectRoot ".tools\node"
    $env:PATH = "$nodeDir;$nodeDir\node_modules\npm\bin;" + $env:PATH

    Write-Host "[3/3] 安装前端依赖 ..."
    Push-Location (Join-Path $ProjectRoot "frontend")
    try {
        & npm install
        if ($LASTEXITCODE -ne 0) { throw "npm install 失败" }
        Write-Host "[OK] 依赖安装完成"
    } finally {
        Pop-Location
    }
}

Ensure-Node
Install-Dependencies

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host " 环境配置完成！" -ForegroundColor Green
Write-Host " 启动项目请执行: .\scripts\dev.ps1" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
