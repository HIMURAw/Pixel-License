@echo off
cd /d "%~dp0"
echo Installing dependencies...
npm install
echo Done. Edit config.json, then run start.bat.
pause
