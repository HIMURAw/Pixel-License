@echo off
cd /d "%~dp0"
if not exist "node_modules" (
    echo Dependencies are missing: run setup.bat first.
    pause
    exit /b
)
node index.js
pause
