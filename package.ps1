# Chrome 插件打包脚本
$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Chrome 插件打包脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 设置变量
$pluginDir = "d:\Project\workbuddyProject\something\chrome-txt-reader-plugin"
$packageDir = Join-Path $pluginDir "package"
$zipFile = Join-Path $pluginDir "chrome-txt-reader-plugin.zip"

# 清理旧的打包目录
Write-Host "[1/4] 清理旧的打包目录..." -ForegroundColor Yellow
if (Test-Path $packageDir) {
    Remove-Item -Recurse -Force $packageDir
}

# 创建打包目录
Write-Host "[2/4] 创建打包目录..." -ForegroundColor Yellow
New-Item -ItemType Directory -Force -Path $packageDir | Out-Null

# 复制必需文件
Write-Host "[3/4] 复制必需文件..." -ForegroundColor Yellow

# 复制 manifest.json
Copy-Item -Path (Join-Path $pluginDir "manifest.json") -Destination $packageDir

# 复制 icons 目录
Copy-Item -Path (Join-Path $pluginDir "icons") -Destination $packageDir -Recurse

# 复制 lib 目录
Copy-Item -Path (Join-Path $pluginDir "lib") -Destination $packageDir -Recurse

# 复制 src 目录
Copy-Item -Path (Join-Path $pluginDir "src") -Destination $packageDir -Recurse

# 复制 background 目录
Copy-Item -Path (Join-Path $pluginDir "background") -Destination $packageDir -Recurse

# 复制 reader 目录
Copy-Item -Path (Join-Path $pluginDir "reader") -Destination $packageDir -Recurse

# 复制 shelf 相关文件
Copy-Item -Path (Join-Path $pluginDir "shelf.html") -Destination $packageDir
Copy-Item -Path (Join-Path $pluginDir "shelf.css") -Destination $packageDir
Copy-Item -Path (Join-Path $pluginDir "shelf.js") -Destination $packageDir

# 复制 options 目录
Copy-Item -Path (Join-Path $pluginDir "options") -Destination $packageDir -Recurse

# 打包成 ZIP 文件
Write-Host "[4/4] 打包成 ZIP 文件..." -ForegroundColor Yellow
Compress-Archive -Path (Join-Path $packageDir "*") -DestinationPath $zipFile -Force

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "打包完成！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "ZIP 文件位置: $zipFile" -ForegroundColor White
Write-Host ""
Write-Host "安装方法:" -ForegroundColor Cyan
Write-Host "1. 打开 Chrome 浏览器" -ForegroundColor White
Write-Host "2. 访问 chrome://extensions/" -ForegroundColor White
Write-Host "3. 开启"开发者模式"" -ForegroundColor White
Write-Host "4. 点击"加载已解压的扩展程序"" -ForegroundColor White
Write-Host "5. 选择 ZIP 文件: $zipFile" -ForegroundColor White
Write-Host ""
Write-Host "按任意键退出..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
