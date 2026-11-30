@echo off
cd /d "%~dp0"
if not exist node_modules call npm install
call npm run build
start "Fahri Agent Office Server" cmd /k "node server/officeServer.mjs"
timeout /t 3 /nobreak >nul
start "" http://127.0.0.1:4177
