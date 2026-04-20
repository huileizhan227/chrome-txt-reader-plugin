@echo off
chcp 65001 >nul
echo ========================================
echo Chrome 插件打包脚本
echo ========================================
echo.

REM 设置变量
set PLUGIN_DIR=%~dp0
set PACKAGE_DIR=%PLUGIN_DIR%\package
set ZIP_FILE=%PLUGIN_DIR%\chrome-txt-reader-plugin.zip

echo [1/4] 清理旧的打包目录...
if exist "%PACKAGE_DIR%" (
    rmdir /s /q "%PACKAGE_DIR%"
)

echo [2/4] 创建打包目录...
mkdir "%PACKAGE_DIR%"

echo [3/4] 复制必需文件...

REM 复制 manifest.json
copy "%PLUGIN_DIR%\manifest.json" "%PACKAGE_DIR%\" >nul

REM 复制 icons 目录
xcopy /e /i /y "%PLUGIN_DIR%\icons" "%PACKAGE_DIR%\icons\" >nul

REM 复制 lib 目录
xcopy /e /i /y "%PLUGIN_DIR%\lib" "%PACKAGE_DIR%\lib\" >nul

REM 复制 src 目录
xcopy /e /i /y "%PLUGIN_DIR%\src" "%PACKAGE_DIR%\src\" >nul

REM 复制 background 目录
xcopy /e /i /y "%PLUGIN_DIR%\background" "%PACKAGE_DIR%\background\" >nul

REM 复制 reader 目录
xcopy /e /i /y "%PLUGIN_DIR%\reader" "%PACKAGE_DIR%\reader\" >nul

REM 复制 shelf 目录
xcopy /e /i /y "%PLUGIN_DIR%\shelf" "%PACKAGE_DIR%\shelf\" >nul

REM 复制 options 目录
xcopy /e /i /y "%PLUGIN_DIR%\options" "%PACKAGE_DIR%\options\" >nul

echo [4/4] 打包成 ZIP 文件...

REM 使用 PowerShell 创建 ZIP 文件
powershell -Command "Compress-Archive -Path '%PACKAGE_DIR%\*' -DestinationPath '%ZIP_FILE%' -Force"

echo.
echo ========================================
echo 打包完成！
echo ========================================
echo.
echo ZIP 文件位置: %ZIP_FILE%
echo.
echo 安装方法:
echo 1. 打开 Chrome 浏览器
echo 2. 访问 chrome://extensions/
echo 3. 开启"开发者模式"
echo 4. 点击"加载已解压的扩展程序"
echo 5. 选择 ZIP 文件: %ZIP_FILE%
echo.
echo 按任意键退出...
pause >nul
